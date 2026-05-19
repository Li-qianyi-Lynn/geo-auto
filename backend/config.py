from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    supabase_url: str = ""
    supabase_service_role_key: str = ""
    supabase_jwt_secret: str = ""
    encryption_key: str = ""  # 64-char hex → 32 bytes AES key
    gego_base_url: str = "http://localhost:8989"
    cors_origins: list[str] = ["http://localhost:3000"]
    gmail_address: str = "lynnliqianyi1215@gmail.com"
    gmail_app_password: str = ""

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
