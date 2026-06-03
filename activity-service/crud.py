from typing import List, Optional

from models import Activity
from schemas import ActivityCreate, ActivityUpdate
from sqlalchemy.orm import Session


def create_activity(db: Session, activity: ActivityCreate) -> Activity:
    db_activity = Activity(
        title=activity.title,
        description=activity.description,
        start_time=activity.start_time,
        location=activity.location,
        max_participants=activity.max_participants,
        creator_id=activity.creator_id,
    )
    db.add(db_activity)
    db.commit()
    db.refresh(db_activity)
    return db_activity


def get_activity(db: Session, activity_id: int) -> Optional[Activity]:
    return db.query(Activity).filter(Activity.id == activity_id).first()


def get_activities(db: Session, skip: int = 0, limit: int = 10) -> List[Activity]:
    return (
        db.query(Activity)
        .order_by(Activity.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def update_activity(
    db: Session, db_activity: Activity, activity_update: ActivityUpdate
) -> Activity:
    if activity_update.title:
        db_activity.title = activity_update.title
    if activity_update.description:
        db_activity.description = activity_update.description
    if activity_update.start_time:
        db_activity.start_time = activity_update.start_time
    if activity_update.location:
        db_activity.location = activity_update.location
    if activity_update.max_participants:
        db_activity.max_participants = activity_update.max_participants
    db.commit()
    db.refresh(db_activity)
    return db_activity


def delete_activity(db: Session, db_activity: Activity) -> None:
    db.delete(db_activity)
    db.commit()


def get_activities_by_creator(
    db: Session, creator_id: int, skip: int = 0, limit: int = 10
) -> List[Activity]:
    return (
        db.query(Activity)
        .filter(Activity.creator_id == creator_id)
        .order_by(Activity.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
