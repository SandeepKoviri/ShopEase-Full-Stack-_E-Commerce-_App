import os
import sys
from pathlib import Path
from unittest.mock import patch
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


def test_register_activation_wishlist_and_checkout_flow(client: TestClient):
    captured = {}

    def fake_send_activation(to_email: str, full_name: str, token: str) -> bool:
        captured["token"] = token
        return True

    # 1. Register creates unverified user & sends activation email
    with patch("app.routers.auth.send_activation_email", side_effect=fake_send_activation):
        reg_res = client.post(
            f"{settings.API_PREFIX}/auth/register",
            json={"full_name": "Maya Lin", "email": "maya@example.com", "password": "Strong@Password1"},
        )
    assert reg_res.status_code == 201
    reg_data = reg_res.json()
    assert reg_data["user"]["is_verified"] is False
    assert "verification_preview_url" not in reg_data
    assert captured.get("token")

    # 2. Login is blocked before email verification
    blocked_login = client.post(
        f"{settings.API_PREFIX}/auth/login",
        json={"email": "maya@example.com", "password": "Strong@Password1"},
    )
    assert blocked_login.status_code == 403

    # 3. Activate account via token
    verify_res = client.get(f"{settings.API_PREFIX}/auth/verify-email", params={"token": captured["token"]})
    assert verify_res.status_code == 200

    # 4. Login now succeeds
    login_res = client.post(
        f"{settings.API_PREFIX}/auth/login",
        json={"email": "maya@example.com", "password": "Strong@Password1"},
    )
    assert login_res.status_code == 200
    tokens = login_res.json()
    headers = {"Authorization": f"Bearer {tokens['access_token']}"}

    # 5. Refresh token flow
    ref_res = client.post(f"{settings.API_PREFIX}/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert ref_res.status_code == 200
    assert ref_res.json()["user"]["is_verified"] is True

    # 6. RBAC: customer cannot access admin stats
    admin_denied = client.get(f"{settings.API_PREFIX}/admin/stats", headers=headers)
    assert admin_denied.status_code == 403

    # 7. Catalog & Wishlist
    prod_res = client.get(f"{settings.API_PREFIX}/products")
    assert prod_res.status_code == 200
    first_product = prod_res.json()["items"][0]
    initial_stock = first_product["stock"]

    wish_res = client.post(f"{settings.API_PREFIX}/wishlist/{first_product['id']}", headers=headers)
    assert wish_res.status_code == 200
    assert len(wish_res.json()) == 1

    # 8. Add to cart & Checkout
    cart_res = client.post(
        f"{settings.API_PREFIX}/cart/items",
        json={"product_id": first_product["id"], "quantity": 2},
        headers=headers,
    )
    assert cart_res.status_code == 200
    assert cart_res.json()["item_count"] == 2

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
    assert order_res.json()["order_number"].startswith("SE-")

    updated_prod = client.get(f"{settings.API_PREFIX}/products/{first_product['id']}").json()
    assert updated_prod["stock"] == initial_stock - 2


def test_forgot_and_reset_password(client: TestClient):
    captured = {}

    def fake_send_reset(to_email: str, full_name: str, token: str) -> bool:
        captured["token"] = token
        return True

    with patch("app.routers.auth.send_password_reset_email", side_effect=fake_send_reset):
        forgot_res = client.post(
            f"{settings.API_PREFIX}/auth/forgot-password",
            json={"email": "alex@shopease.com"},
        )
    assert forgot_res.status_code == 200
    assert "preview_url" not in forgot_res.json()
    assert captured.get("token")

    reset_res = client.post(
        f"{settings.API_PREFIX}/auth/reset-password",
        json={"token": captured["token"], "new_password": "NewStrong@Password2"},
    )
    assert reset_res.status_code == 200

    login_res = client.post(
        f"{settings.API_PREFIX}/auth/login",
        json={"email": "alex@shopease.com", "password": "NewStrong@Password2"},
    )
    assert login_res.status_code == 200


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
