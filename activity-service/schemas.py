from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ActivityBase(BaseModel):
    title: str
    description: Optional[str] = None
    start_time: datetime
    location: str
    max_participants: int


class ActivityCreate(ActivityBase):
    creator_id: int


class ActivityUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    start_time: Optional[datetime] = None
    location: Optional[str] = None
    max_participants: Optional[int] = None


class ActivityResponse(ActivityBase):
    id: int
    creator_id: int
    created_at: datetime
    poster: Optional[str] = None
    registered_count: int = 0
    remaining_spots: int = 0

    class Config:
        from_attributes = True
