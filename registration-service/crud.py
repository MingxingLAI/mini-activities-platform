from typing import List, Optional

from models import Registration
from schemas import RegistrationCreate
from sqlalchemy.orm import Session


def create_registration(db: Session, registration: RegistrationCreate) -> Registration:
    db_registration = Registration(
        activity_id=registration.activity_id,
        user_id=registration.user_id,
    )
    db.add(db_registration)
    db.commit()
    db.refresh(db_registration)
    return db_registration


def get_registration(db: Session, registration_id: int) -> Optional[Registration]:
    return db.query(Registration).filter(Registration.id == registration_id).first()


def get_registration_by_activity_and_user(
    db: Session, activity_id: int, user_id: int
) -> Optional[Registration]:
    return (
        db.query(Registration)
        .filter(
            Registration.activity_id == activity_id, Registration.user_id == user_id
        )
        .first()
    )


def get_registrations_by_activity(db: Session, activity_id: int) -> List[Registration]:
    return (
        db.query(Registration)
        .filter(Registration.activity_id == activity_id)
        .order_by(Registration.created_at.desc())
        .all()
    )


def get_registrations_by_user(db: Session, user_id: int) -> List[Registration]:
    return (
        db.query(Registration)
        .filter(Registration.user_id == user_id)
        .order_by(Registration.created_at.desc())
        .all()
    )


def count_registrations_by_activity(db: Session, activity_id: int) -> int:
    return (
        db.query(Registration).filter(Registration.activity_id == activity_id).count()
    )


def delete_registration(db: Session, registration: Registration) -> None:
    db.delete(registration)
    db.commit()


def delete_registrations_by_activity(db: Session, activity_id: int) -> int:
    count = (
        db.query(Registration).filter(Registration.activity_id == activity_id).delete()
    )
    db.commit()
    return count
