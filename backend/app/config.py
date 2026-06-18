from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Database connection string (SQLAlchemy / psycopg driver).
    database_url: str = "postgresql+psycopg://postgres:postgres@db:5432/inventory"

    # Comma separated list of allowed CORS origins, or "*" for all.
    cors_origins: str = "*"

    # Quantity threshold below which a product is considered "low stock".
    low_stock_threshold: int = 10

    @property
    def cors_origins_list(self) -> list[str]:
        if self.cors_origins.strip() == "*":
            return ["*"]
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
