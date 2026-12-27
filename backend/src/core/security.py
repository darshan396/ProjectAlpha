from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

ph = PasswordHasher()

def hash_password(password : str) -> str:
    return ph.hash(password)

def verify_password(password_hash : str | None , password : str) -> bool:
    if password_hash is None:
        return False 
    try: 
        return ph.verify(password_hash, password)
    except VerifyMismatchError:
        return False


def needs_rehash(password_hash : str) -> bool:
    return ph.check_needs_rehash(password_hash)