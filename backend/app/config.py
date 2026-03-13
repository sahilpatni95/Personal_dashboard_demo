from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "personal_dashboard"
    JWT_SECRET: str = "dev-secret-key-change-in-production"

    class Config:
        env_file = ".env"


settings = Settings()
