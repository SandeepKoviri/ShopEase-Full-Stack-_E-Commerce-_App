from decimal import Decimal
from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_admin
from app.models.catalog import Product
from app.models.order import Order
from app.models.user import User
from app.schemas.schemas import AdminStatsOut

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats", response_model=AdminStatsOut)
def get_admin_stats(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    """Return high-level storefront metrics for the admin dashboard."""
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_products = db.query(func.count(Product.id)).filter(Product.is_active.is_(True)).scalar() or 0
    total_orders = db.query(func.count(Order.id)).scalar() or 0
    total_revenue = db.query(func.coalesce(func.sum(Order.total_amount), 0)).scalar() or Decimal("0.00")
    low_stock_products = (
        db.query(func.count(Product.id)).filter(Product.is_active.is_(True), Product.stock <= 10).scalar() or 0
    )
    return AdminStatsOut(
        total_users=total_users,
        total_products=total_products,
        total_orders=total_orders,
        total_revenue=Decimal(str(total_revenue)),
        low_stock_products=low_stock_products,
    )
