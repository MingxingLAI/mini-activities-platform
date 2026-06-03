from datetime import datetime

from pydantic import BaseModel


class RegistrationCreate(BaseModel):
    activity_id: int
    user_id: int


class RegistrationResponse(BaseModel):
    id: int
    activity_id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class ActivityRegistrationResponse(BaseModel):
    id: int
    user_id: int
    created_at: datetime


class UserRegistrationResponse(BaseModel):
    id: int
    activity_id: int
    created_at: datetime
