"""Profile photos stored on disk as <upload_dir>/avatars/<user_id>.<ext>.

Keeping them as files means no database column (and no migration) is needed.
"""
from pathlib import Path

from app.config import settings

MEDIA_TYPES = {".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}


class AvatarError(Exception):
    def __init__(self, message: str, status: int = 400):
        super().__init__(message)
        self.status = status


def max_bytes() -> int:
    return settings.avatar_max_bytes


def avatar_dir() -> Path:
    return Path(settings.upload_dir) / "avatars"


def detect_extension(data: bytes) -> str | None:
    """Image type from magic bytes; None if it is not a JPEG, PNG or WebP."""
    if data.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    return None


def avatar_path(user_id: int) -> Path | None:
    for ext in MEDIA_TYPES:
        path = avatar_dir() / f"{user_id}{ext}"
        if path.is_file():
            return path
    return None


def delete_avatar(user_id: int) -> None:
    for ext in MEDIA_TYPES:
        (avatar_dir() / f"{user_id}{ext}").unlink(missing_ok=True)


def save_avatar(user_id: int, data: bytes) -> Path:
    if not data:
        raise AvatarError("Choose a photo to upload")
    if len(data) > max_bytes():
        raise AvatarError("The photo must be 2 MB or smaller", 413)
    ext = detect_extension(data)
    if ext is None:
        raise AvatarError("Upload a JPG, PNG or WebP image", 415)
    folder = avatar_dir()
    folder.mkdir(parents=True, exist_ok=True)
    delete_avatar(user_id)
    path = folder / f"{user_id}{ext}"
    tmp = path.with_suffix(ext + ".tmp")
    tmp.write_bytes(data)
    tmp.replace(path)
    return path
