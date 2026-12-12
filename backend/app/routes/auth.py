from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from typing import Dict, Any, Optional
from backend.auth import (
    get_password_hash,
    verify_password,
    create_access_token,
    get_current_user,
    get_current_admin,
)
from backend.database import (
    get_user_by_email,
    get_user_by_username,
    create_user,
    get_user_by_id,
    count_admins,
)

router = APIRouter(tags=["Authentication"])

class SignupRequest(BaseModel):
    username: str
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class GoogleLoginRequest(BaseModel):
    credential: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

@router.post("/signup", response_model=TokenResponse)
async def signup(req: SignupRequest):
    # Check if email exists
    if get_user_by_email(req.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    # Check if username exists
    if get_user_by_username(req.username):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken"
        )
    
    # Hash password and create user
    hashed = get_password_hash(req.password)
    user_id = create_user(username=req.username, email=req.email, hashed_password=hashed)
    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create user record"
        )
    
    user_dict = dict(user)
    user_dict.pop("hashed_password", None)
    
    # Generate token
    token = create_access_token(data={"sub": user_id, "email": req.email, "role": "user"})
    return TokenResponse(access_token=token, user=user_dict)

@router.post("/login", response_model=TokenResponse)
async def login(req: LoginRequest):
    user = get_user_by_email(req.email)
    if not user or not verify_password(req.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    user_dict = dict(user)
    user_dict.pop("hashed_password", None)
    role = user_dict.get("role") or "user"
    user_dict["role"] = role
    
    # Generate token
    token = create_access_token(data={"sub": user["id"], "email": req.email, "role": role})
    return TokenResponse(access_token=token, user=user_dict)

@router.get("/admin/status")
async def admin_status():
    """Return whether at least one administrator account exists (never exposes user data)."""
    return {"has_admin": count_admins() > 0}

@router.post("/admin/setup", response_model=TokenResponse)
async def admin_setup(req: SignupRequest):
    """Create the initial administrator account only when no admin account exists yet."""
    if count_admins() > 0:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="An administrator account is already configured. Please sign in instead."
        )
    if len(req.password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrator password must be at least 8 characters long."
        )
    if get_user_by_email(req.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered."
        )
    if get_user_by_username(req.username):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken."
        )
    hashed = get_password_hash(req.password)
    user_id = create_user(username=req.username.strip(), email=req.email, hashed_password=hashed, role="admin")
    user = get_user_by_id(user_id)
    user_dict = dict(user)
    user_dict.pop("hashed_password", None)
    token = create_access_token(data={"sub": user_id, "email": req.email, "role": "admin"})
    return TokenResponse(access_token=token, user=user_dict)

@router.post("/admin/login", response_model=TokenResponse)
async def admin_login(req: LoginRequest):
    """Authenticate an administrator account and issue an admin JWT."""
    user = get_user_by_email(req.email)
    if not user or not verify_password(req.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect administrator email or password"
        )
    if (user.get("role") or "user") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account does not have administrator privileges."
        )
    user_dict = dict(user)
    user_dict.pop("hashed_password", None)
    token = create_access_token(data={"sub": user["id"], "email": req.email, "role": "admin"})
    return TokenResponse(access_token=token, user=user_dict)

@router.get("/admin/me")
async def get_admin_me(current_admin: Dict[str, Any] = Depends(get_current_admin)):
    return current_admin

@router.get("/me")
async def get_me(current_user: Dict[str, Any] = Depends(get_current_user)):
    return current_user
