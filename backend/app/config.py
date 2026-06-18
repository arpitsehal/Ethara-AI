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
    def sqlalchemy_url(self) -> str:
        """Normalise the connection string to the psycopg v3 driver.

        Managed hosts (Render, Railway, Fly, Heroku) hand out URLs that begin
        with ``postgres://`` or ``postgresql://``, which SQLAlchemy maps to the
        psycopg2 driver. We ship psycopg v3, so rewrite the scheme accordingly.
        """
        url = self.database_url
        if url.startswith("postgresql+"):
            return url
        if url.startswith("postgresql://"):
            return url.replace("postgresql://", "postgresql+psycopg://", 1)
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql+psycopg://", 1)
        return url

    @property
    def cors_origins_list(self) -> list[str]:
        if self.cors_origins.strip() == "*":
            return ["*"]
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
