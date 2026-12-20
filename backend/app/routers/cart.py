from decimal import Decimal, ROUND_HALF_UP
from typing import Tuple
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.core.config import settings
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.catalog import Product
from app.models.order import CartItem
from app.models.user import User
from app.schemas.schemas import CartItemUpsert, CartSummaryOut

router = APIRouter(prefix="/cart", tags=["Cart"])


def compute_totals(subtotal: Decimal) -> Tuple[Decimal, Decimal, Decimal]:
    """Compute tax, shipping, and grand total strictly on the server from .env rates."""
    if subtotal <= Decimal("0.00"):
        return Decimal("0.00"), Decimal("0.00"), Decimal("0.00")

    tax_rate = Decimal(str(settings.TAX_RATE))
    threshold = Decimal(str(settings.FREE_SHIPPING_THRESHOLD))
    shipping_fee = Decimal(str(settings.SHIPPING_FEE))

    tax_amount = (subtotal * tax_rate).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    shipping_amount = Decimal("0.00") if subtotal >= threshold else shipping_fee.quantize(Decimal("0.01"))
    total_amount = (subtotal + tax_amount + shipping_amount).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    return tax_amount, shipping_amount, total_amount


def _build_cart_summary(user_id: int, db: Session) -> CartSummaryOut:
    items = (
        db.query(CartItem)
        .options(joinedload(CartItem.product).joinedload(Product.category))
        .filter(CartItem.user_id == user_id)
        .order_by(CartItem.created_at.asc())
        .all()
    )
    active_items = [item for item in items if item.product and item.product.is_active]
    subtotal = sum((Decimal(item.product.price) * item.quantity for item in active_items), Decimal("0.00"))
    tax_amount, shipping_amount, total_amount = compute_totals(subtotal)
    item_count = sum(item.quantity for item in active_items)
    return CartSummaryOut(
        items=active_items,
        subtotal=subtotal,
        tax_amount=tax_amount,
        shipping_amount=shipping_amount,
        total_amount=total_amount,
        item_count=item_count,
    )


@router.get("", response_model=CartSummaryOut)
def get_cart(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Return the authenticated user's cart with server-computed totals."""
    return _build_cart_summary(current_user.id, db)


@router.post("/items", response_model=CartSummaryOut)
def upsert_cart_item(
    payload: CartItemUpsert,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Add a product to cart or update its quantity after checking stock."""
    product = db.query(Product).filter(Product.id == payload.product_id, Product.is_active.is_(True)).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    if payload.quantity > product.stock:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only {product.stock} units available in stock.",
        )

    existing = (
        db.query(CartItem)
        .filter(CartItem.user_id == current_user.id, CartItem.product_id == payload.product_id)
        .first()
    )
    if existing:
        existing.quantity = payload.quantity
    else:
        db.add(CartItem(user_id=current_user.id, product_id=payload.product_id, quantity=payload.quantity))

    db.commit()
    return _build_cart_summary(current_user.id, db)


@router.delete("/items/{product_id}", response_model=CartSummaryOut)
def remove_cart_item(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Remove a product from the user's cart."""
    item = (
        db.query(CartItem)
        .filter(CartItem.user_id == current_user.id, CartItem.product_id == product_id)
        .first()
    )
    if item:
        db.delete(item)
        db.commit()
    return _build_cart_summary(current_user.id, db)


@router.delete("", response_model=CartSummaryOut)
def clear_cart(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Clear all items from the user's cart."""
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
    db.commit()
    return _build_cart_summary(current_user.id, db)
