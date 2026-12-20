import os
import sys
from pathlib import Path
from fastapi.testclient import TestClient
import pytest

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ["DATABASE_URL"] = "sqlite:///./test_shopease.db"
os.environ["SEED_ON_STARTUP"] = "true"

from app.core.config import settings
from app.core.database import Base, engine
from app.main import app


@pytest.fixture(scope="module")
def client():
    Base.metadata.drop_all(bind=engine)
    with TestClient(app, headers={"X-Test-Bypass": "true"}) as test_client:
        yield test_client
    Base.metadata.drop_all(bind=engine)
    engine.dispose()
    db_file = Path(__file__).resolve().parents[2] / "test_shopease.db"
    if db_file.exists():
        db_file.unlink()


def test_health_and_security_headers(client: TestClient):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"
    assert res.headers.get("X-Content-Type-Options") == "nosniff"
    assert res.headers.get("X-Frame-Options") == "DENY"


def test_weak_password_rejected(client: TestClient):
    res = client.post(
        f"{settings.API_PREFIX}/auth/register",
        json={"full_name": "Test User", "email": "weak@example.com", "password": "password"},
    )
    assert res.status_code == 422


def test_register_login_refresh_and_checkout_flow(client: TestClient):
    reg_res = client.post(
        f"{settings.API_PREFIX}/auth/register",
        json={"full_name": "Maya Lin", "email": "maya@example.com", "password": "Strong@Password1"},
    )
    assert reg_res.status_code == 201
    tokens = reg_res.json()
    access_token = tokens["access_token"]
    refresh_token = tokens["refresh_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    # Refresh token flow
    ref_res = client.post(f"{settings.API_PREFIX}/auth/refresh", json={"refresh_token": refresh_token})
    assert ref_res.status_code == 200
    assert ref_res.json()["user"]["email"] == "maya@example.com"

    # RBAC: customer cannot access admin stats
    admin_denied = client.get(f"{settings.API_PREFIX}/admin/stats", headers=headers)
    assert admin_denied.status_code == 403

    # Catalog listing
    prod_res = client.get(f"{settings.API_PREFIX}/products")
    assert prod_res.status_code == 200
    products = prod_res.json()["items"]
    assert len(products) >= 4
    first_product = products[0]
    initial_stock = first_product["stock"]

    # Add to cart
    cart_res = client.post(
        f"{settings.API_PREFIX}/cart/items",
        json={"product_id": first_product["id"], "quantity": 2},
        headers=headers,
    )
    assert cart_res.status_code == 200
    assert cart_res.json()["item_count"] == 2

    # Checkout
    order_res = client.post(
        f"{settings.API_PREFIX}/orders/checkout",
        json={
            "shipping_name": "Maya Lin",
            "shipping_address": "420 Market Street",
            "shipping_city": "San Francisco",
            "shipping_postal_code": "94105",
            "shipping_country": "United States",
            "payment_method": "card",
        },
        headers=headers,
    )
    assert order_res.status_code == 201
    order_data = order_res.json()
    assert order_data["order_number"].startswith("SE-")
    assert len(order_data["items"]) == 1

    # Stock was decremented atomically
    updated_prod = client.get(f"{settings.API_PREFIX}/products/{first_product['id']}").json()
    assert updated_prod["stock"] == initial_stock - 2

    # Cart is now empty
    empty_cart = client.get(f"{settings.API_PREFIX}/cart", headers=headers).json()
    assert empty_cart["item_count"] == 0


def test_admin_login_and_stats(client: TestClient):
    login_res = client.post(
        f"{settings.API_PREFIX}/auth/login",
        json={"email": settings.ADMIN_EMAIL, "password": settings.ADMIN_PASSWORD},
    )
    assert login_res.status_code == 200
    admin_headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}
    stats_res = client.get(f"{settings.API_PREFIX}/admin/stats", headers=admin_headers)
    assert stats_res.status_code == 200
    assert stats_res.json()["total_products"] >= 8
