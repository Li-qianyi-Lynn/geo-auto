import os
import base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from config import settings


def _get_key() -> bytes:
    if not settings.encryption_key:
        raise RuntimeError("ENCRYPTION_KEY not configured")
    return bytes.fromhex(settings.encryption_key)


def encrypt(plaintext: str) -> str:
    """AES-GCM encrypt. Returns base64(nonce + ciphertext)."""
    nonce = os.urandom(12)  # 96-bit nonce
    ct = AESGCM(_get_key()).encrypt(nonce, plaintext.encode(), b"")
    return base64.b64encode(nonce + ct).decode()


def decrypt(ciphertext: str) -> str:
    """AES-GCM decrypt. Input is base64(nonce + ciphertext)."""
    blob = base64.b64decode(ciphertext)
    nonce, ct = blob[:12], blob[12:]
    return AESGCM(_get_key()).decrypt(nonce, ct, b"").decode()
