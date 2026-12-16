from fastapi import Depends, HTTPException, status
from jose import jwt, JWTError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.security import oauth2_scheme
from app.core.config import DEMO_EMAIL, get_settings, jwt_secret
from app.core.database import get_db
from app.models.user import User

settings = get_settings()

async def get_current_user(token: str = Depends(oauth2_scheme), db: AsyncSession = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, jwt_secret(), algorithms=[settings.ALGORITHM])
        identifier: str = payload.get("sub")
        if identifier is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    query = select(User).where(User.id == identifier)
    result = await db.execute(query)
    user = result.scalars().first()
    
    if user is None:
        raise credentials_exception
        
    return user


def forbid_demo(user: User, action: str) -> None:
    """The public demo account is shared, so nobody may lock others out of it or wipe it."""
    if user.email == DEMO_EMAIL:
        raise HTTPException(status_code=403, detail=f"The demo account can't {action}. Create your own free account to do this.")
