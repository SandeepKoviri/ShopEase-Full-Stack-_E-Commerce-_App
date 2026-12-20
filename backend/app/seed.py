from datetime import datetime, timezone
from decimal import Decimal
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.models.catalog import Category, Product, Review
from app.models.user import User


def seed_database(db: Session) -> None:
    """Populate initial admin, demo customer, categories, products, and reviews if empty."""
    admin = db.query(User).filter(User.email == settings.ADMIN_EMAIL).first()
    if not admin:
        admin = User(
            full_name=settings.ADMIN_NAME,
            email=settings.ADMIN_EMAIL,
            hashed_password=hash_password(settings.ADMIN_PASSWORD),
            role="admin",
            is_active=True,
            is_verified=True,
            verified_at=datetime.now(timezone.utc),
        )
        db.add(admin)

    demo_email = "alex@shopease.com"
    demo_user = db.query(User).filter(User.email == demo_email).first()
    if not demo_user:
        demo_user = User(
            full_name="Alex Rivera",
            email=demo_email,
            hashed_password=hash_password("ShopEase@2026!"),
            role="customer",
            is_active=True,
            is_verified=True,
            verified_at=datetime.now(timezone.utc),
        )
        db.add(demo_user)

    db.flush()

    desired_categories = [
        Category(
            name="Audio & Tech",
            slug="audio-tech",
            description="Studio-grade headphones, tactile keyboards, and minimalist desk essentials.",
            image_url="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
        ),
        Category(
            name="Home & Living",
            slug="home-living",
            description="Handcrafted ceramics, warm ambient lighting, and organic textiles.",
            image_url="https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
        ),
        Category(
            name="Apparel",
            slug="apparel",
            description="Tailored heavyweight cottons, merino layers, and everyday essentials.",
            image_url="https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=80",
        ),
        Category(
            name="Carry & Travel",
            slug="carry-travel",
            description="Weatherproof backpacks, leather folios, and modular travel gear.",
            image_url="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
        ),
    ]
    cat_map = {}
    for cat in desired_categories:
        existing_cat = db.query(Category).filter(Category.slug == cat.slug).first()
        if not existing_cat:
            db.add(cat)
            db.flush()
            existing_cat = cat
        cat_map[existing_cat.slug] = existing_cat.id

    if db.query(Product).count() == 0:

        products = [
            Product(
                title="Aether ANC Studio Headphones",
                slug="aether-anc-studio-headphones",
                description="Precision-tuned 40mm planar drivers with hybrid active noise cancellation, memory-foam lambskin earcups, and 45-hour battery life.",
                price=Decimal("249.00"),
                compare_at_price=Decimal("299.00"),
                stock=28,
                sku="SE-AUD-001",
                image_url="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
                badge="Bestseller",
                is_featured=True,
                rating=4.9,
                review_count=1,
                category_id=cat_map["audio-tech"],
            ),
            Product(
                title="Keychron K2 Walnut Mechanical",
                slug="keychron-k2-walnut-mechanical",
                description="Hot-swappable 75% wireless mechanical keyboard framed in solid American walnut with double-shot PBT keycaps.",
                price=Decimal("139.00"),
                compare_at_price=Decimal("165.00"),
                stock=19,
                sku="SE-AUD-002",
                image_url="https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
                badge="New Arrival",
                is_featured=True,
                rating=4.8,
                review_count=1,
                category_id=cat_map["audio-tech"],
            ),
            Product(
                title="Solstice Ceramic Pour-Over Set",
                slug="solstice-ceramic-pour-over-set",
                description="Wheel-thrown stoneware dripper and carafe finished in a speckled matte mineral glaze for clean, aromatic brewing.",
                price=Decimal("68.00"),
                compare_at_price=None,
                stock=42,
                sku="SE-HOM-001",
                image_url="https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80",
                badge="Artisan",
                is_featured=True,
                rating=4.7,
                review_count=0,
                category_id=cat_map["home-living"],
            ),
            Product(
                title="Lumina Brass Desk Lamp",
                slug="lumina-brass-desk-lamp",
                description="Brushed solid brass architectural task lamp with stepless warm dimming (2700K-4000K) and weighted marble base.",
                price=Decimal("158.00"),
                compare_at_price=Decimal("189.00"),
                stock=14,
                sku="SE-HOM-002",
                image_url="https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
                badge="Limited",
                is_featured=True,
                rating=4.9,
                review_count=0,
                category_id=cat_map["home-living"],
            ),
            Product(
                title="Merino Field Overshirt",
                slug="merino-field-overshirt",
                description="Breathable 320gsm Australian merino wool overshirt with horn buttons, dual chest pockets, and relaxed tailored drape.",
                price=Decimal("145.00"),
                compare_at_price=None,
                stock=34,
                sku="SE-APP-001",
                image_url="https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
                badge="Bestseller",
                is_featured=False,
                rating=4.8,
                review_count=0,
                category_id=cat_map["apparel"],
            ),
            Product(
                title="Heavyweight Organic Crewneck",
                slug="heavyweight-organic-crewneck",
                description="480gsm GOTS-certified organic French terry sweatshirt garment-dyed in deep forest mineral tones.",
                price=Decimal("78.00"),
                compare_at_price=Decimal("92.00"),
                stock=55,
                sku="SE-APP-002",
                image_url="https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
                badge=None,
                is_featured=False,
                rating=4.6,
                review_count=0,
                category_id=cat_map["apparel"],
            ),
            Product(
                title="Nomad Waxed Canvas Pack 22L",
                slug="nomad-waxed-canvas-pack-22l",
                description="Weather-resistant Scottish waxed canvas commuter backpack with suspended 16-inch laptop sleeve and vegetable-tanned leather trim.",
                price=Decimal("185.00"),
                compare_at_price=Decimal("220.00"),
                stock=21,
                sku="SE-CAR-001",
                image_url="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
                badge="Bestseller",
                is_featured=True,
                rating=4.9,
                review_count=0,
                category_id=cat_map["carry-travel"],
            ),
            Product(
                title="Atelier Leather Tech Folio",
                slug="atelier-leather-tech-folio",
                description="Full-grain Italian leather organizer with magnetic cable loops, Apple Pencil dock, and RFID-shielded passport pocket.",
                price=Decimal("94.00"),
                compare_at_price=None,
                stock=7,
                sku="SE-CAR-002",
                image_url="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
                badge="Low Stock",
                is_featured=False,
                rating=4.7,
                review_count=0,
                category_id=cat_map["carry-travel"],
            ),
        ]
        db.add_all(products)
        db.flush()

        db.add_all(
            [
                Review(
                    product_id=products[0].id,
                    user_id=demo_user.id,
                    rating=5,
                    comment="Remarkable clarity and zero ear fatigue even after an 8-hour editing session.",
                ),
                Review(
                    product_id=products[1].id,
                    user_id=demo_user.id,
                    rating=5,
                    comment="The walnut frame feels substantial and the tactile switches sound crisp right out of the box.",
                ),
            ]
        )

    db.commit()
