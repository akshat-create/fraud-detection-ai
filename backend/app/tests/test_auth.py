from app.core.security import create_access_token, decode_token, hash_password, verify_password


def test_password_hash_and_verify():
    hashed = hash_password("Secret123!")
    assert verify_password("Secret123!", hashed) is True


def test_token_roundtrip():
    token = create_access_token("analyst@bank.com")
    assert decode_token(token) == "analyst@bank.com"
