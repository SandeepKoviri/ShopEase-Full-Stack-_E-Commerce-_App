from datetime import datetime
from decimal import Decimal
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.core.security import validate_password_strength


# --- Auth & User ---
class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)

    @field_validator("full_name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        return v.strip()

    @field_validator("password")
    @classmethod
    def strong_password(cls, v: str) -> str:
        validate_password_strength(v)
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class RefreshTokenRequest(BaseModel):
    refresh_token: str = Field(..., min_length=10)


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    is_active: bool
    is_verified: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class RegisterResponse(BaseModel):
    message: str
    user: UserOut
    verification_preview_url: Optional[str] = None


class ResendVerificationRequest(BaseModel):
    email: EmailStr


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(..., min_length=10)
    new_password: str = Field(..., min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def strong_new_password(cls, v: str) -> str:
        validate_password_strength(v)
        return v


class UserProfileUpdate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)

    @field_validator("full_name")
    @classmethod
    def clean_profile_name(cls, v: str) -> str:
        return v.strip()


class MessageResponse(BaseModel):
    message: str
    preview_url: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserOut


# --- Category ---
class CategoryBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    slug: str = Field(..., min_length=2, max_length=100, pattern=r"^[a-z0-9-]+$")
    description: str = Field(default="", max_length=300)
    image_url: str = Field(default="", max_length=500)


class CategoryCreate(CategoryBase):
    pass


class CategoryOut(CategoryBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


# --- Review ---
class ReviewCreate(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=4, max_length=1000)

    @field_validator("comment")
    @classmethod
    def clean_comment(cls, v: str) -> str:
        return v.strip()


class ReviewOut(BaseModel):
    id: int
    product_id: int
    user_id: int
    user_name: str
    rating: int
    comment: str
    created_at: datetime


# --- Product ---
class ProductBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=160)
    slug: str = Field(..., min_length=2, max_length=180, pattern=r"^[a-z0-9-]+$")
    description: str = Field(..., min_length=10, max_length=5000)
    price: Decimal = Field(..., gt=0, max_digits=10, decimal_places=2)
    compare_at_price: Optional[Decimal] = Field(default=None, gt=0, max_digits=10, decimal_places=2)
    stock: int = Field(..., ge=0, le=100000)
    sku: str = Field(..., min_length=2, max_length=64)
    image_url: str = Field(..., min_length=5, max_length=500)
    badge: Optional[str] = Field(default=None, max_length=40)
    is_featured: bool = False
    is_active: bool = True
    category_id: int = Field(..., gt=0)


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=160)
    description: Optional[str] = Field(default=None, min_length=10, max_length=5000)
    price: Optional[Decimal] = Field(default=None, gt=0, max_digits=10, decimal_places=2)
    compare_at_price: Optional[Decimal] = Field(default=None, gt=0, max_digits=10, decimal_places=2)
    stock: Optional[int] = Field(default=None, ge=0, le=100000)
    image_url: Optional[str] = Field(default=None, min_length=5, max_length=500)
    badge: Optional[str] = Field(default=None, max_length=40)
    is_featured: Optional[bool] = None
    is_active: Optional[bool] = None
    category_id: Optional[int] = Field(default=None, gt=0)


class ProductOut(ProductBase):
    id: int
    rating: float
    review_count: int
    category: Optional[CategoryOut] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ProductListResponse(BaseModel):
    items: List[ProductOut]
    total: int
    page: int
    page_size: int


# --- Cart ---
class CartItemUpsert(BaseModel):
    product_id: int = Field(..., gt=0)
    quantity: int = Field(..., ge=1, le=50)


class CartItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    product: ProductOut

    model_config = ConfigDict(from_attributes=True)


class WishlistItemOut(BaseModel):
    id: int
    product_id: int
    product: ProductOut
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CartSummaryOut(BaseModel):
    items: List[CartItemOut]
    subtotal: Decimal
    tax_amount: Decimal
    shipping_amount: Decimal
    total_amount: Decimal
    item_count: int


# --- Orders ---
class OrderCreate(BaseModel):
    shipping_name: str = Field(..., min_length=2, max_length=120)
    shipping_address: str = Field(..., min_length=5, max_length=300)
    shipping_city: str = Field(..., min_length=2, max_length=100)
    shipping_postal_code: str = Field(..., min_length=3, max_length=24)
    shipping_country: str = Field(..., min_length=2, max_length=80)
    payment_method: str = Field(default="card", pattern=r"^(card|cod|upi)$")


class OrderStatusUpdate(BaseModel):
    status: str = Field(..., pattern=r"^(confirmed|processing|shipped|delivered|cancelled)$")


class OrderItemOut(BaseModel):
    id: int
    product_id: Optional[int]
    product_title: str
    product_image: str
    unit_price: Decimal
    quantity: int
    line_total: Decimal

    model_config = ConfigDict(from_attributes=True)


class OrderOut(BaseModel):
    id: int
    order_number: str
    user_id: int
    status: str
    subtotal: Decimal
    tax_amount: Decimal
    shipping_amount: Decimal
    total_amount: Decimal
    shipping_name: str
    shipping_address: str
    shipping_city: str
    shipping_postal_code: str
    shipping_country: str
    payment_method: str
    created_at: datetime
    items: List[OrderItemOut]

    model_config = ConfigDict(from_attributes=True)


# --- Admin Stats ---
class AdminStatsOut(BaseModel):
    total_users: int
    total_products: int
    total_orders: int
    total_revenue: Decimal
    low_stock_products: int
