from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings. Values are read from the .env file or environment variables."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "ClubHub API"
    database_url: str = "sqlite:///./clubhub.db"
    jwt_secret: str = "change-me-in-production-use-at-least-32-chars"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24
    # How many minutes before the event starts check-in opens
    checkin_open_minutes_before: int = 60
    cors_origins: str = "*"
    # Profile photos are stored as files (<upload_dir>/avatars/<user_id>.<ext>), not in the database.
    upload_dir: str = "uploads"
    avatar_max_bytes: int = 2 * 1024 * 1024


settings = Settings()
