from pathlib import Path
from typing import List
from urllib.parse import quote_plus
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT_DIR = Path(__file__).resolve().parents[3]
ENV_FILE = ROOT_DIR / ".env"


class Settings(BaseSettings):
    """Application settings loaded from the root .env file."""

    # Application
    APP_NAME: str = "ShopEase"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    API_PREFIX: str = "/api/v1"
    BACKEND_HOST: str = "127.0.0.1"
    BACKEND_PORT: int = 8000
    FRONTEND_URL: str = "http://127.0.0.1:5173"

    # Security & JWT
    SECRET_KEY: str = "change-this-secret-in-env"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    VERIFICATION_TOKEN_EXPIRE_HOURS: int = 24
    RESET_TOKEN_EXPIRE_MINUTES: int = 30
    BCRYPT_ROUNDS: int = 12

    # Database (MySQL or SQLite)
    DB_ENGINE: str = "sqlite"
    DB_HOST: str = "127.0.0.1"
    DB_PORT: int = 3306
    DB_USER: str = "root"
    DB_PASSWORD: str = ""
    DB_NAME: str = "shopease_db"
    DATABASE_URL: str = ""

    # Email / SMTP
    SMTP_ENABLED: bool = False
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = "noreply@shopease.com"
    SMTP_FROM_NAME: str = "ShopEase"
    SMTP_USE_TLS: bool = True

    # CORS & Hosts
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    TRUSTED_HOSTS: str = "localhost,127.0.0.1"

    # Rate Limiting
    RATE_LIMIT_AUTH_REQUESTS: int = 10
    RATE_LIMIT_WINDOW_SECONDS: int = 60
    RATE_LIMIT_API_REQUESTS: int = 120

    # Seed
    SEED_ON_STARTUP: bool = True
    ADMIN_EMAIL: str = "admin@shopease.com"
    ADMIN_PASSWORD: str = "Admin@ShopEase2026!"
    ADMIN_NAME: str = "ShopEase Admin"

    # Storefront Pricing & Tax
    CURRENCY_SYMBOL: str = "$"
    TAX_RATE: float = 0.08
    FREE_SHIPPING_THRESHOLD: float = 75.00
    SHIPPING_FEE: float = 6.99

    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=True,
    )

    @property
    def cors_origins(self) -> List[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]

    @property
    def trusted_hosts_list(self) -> List[str]:
        return [host.strip() for host in self.TRUSTED_HOSTS.split(",") if host.strip()]

    @property
    def resolved_database_url(self) -> str:
        """Build MySQL or SQLite SQLAlchemy URL from .env configuration."""
        if self.DATABASE_URL:
            if self.DATABASE_URL.startswith("sqlite:///./"):
                rel_path = self.DATABASE_URL.replace("sqlite:///./", "", 1)
                return f"sqlite:///{(ROOT_DIR / rel_path).as_posix()}"
            return self.DATABASE_URL

        if self.DB_ENGINE.lower() == "mysql":
            user = quote_plus(self.DB_USER)
            password = quote_plus(self.DB_PASSWORD)
            return f"mysql+pymysql://{user}:{password}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}?charset=utf8mb4"

        return f"sqlite:///{(ROOT_DIR / 'shopease.db').as_posix()}"


settings = Settings()
