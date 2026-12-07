from pydantic import BaseModel, Field, EmailStr


class UserCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)

    usn: str = Field(..., min_length=5, max_length=30)

    email: EmailStr

    password: str = Field(..., min_length=8, max_length=128)
class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)