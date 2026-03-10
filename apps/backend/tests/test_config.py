from app.config import Settings


def test_defaults():
    settings = Settings()
    assert settings.video_model
    assert settings.vision_model
    assert settings.storage_dir
