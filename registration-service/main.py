import os

import requests
from crud import (
    count_registrations_by_activity,
    create_registration,
    delete_registration,
    delete_registrations_by_activity,
    get_registration,
    get_registration_by_activity_and_user,
    get_registrations_by_activity,
    get_registrations_by_user,
)
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, status
from models import Base
from schemas import (
    ActivityRegistrationResponse,
    RegistrationCreate,
    RegistrationResponse,
    UserRegistrationResponse,
)
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

load_dotenv()

SQLALCHEMY_DATABASE_URL = "sqlite:///./registrations.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="报名服务", description="校园活动平台报名管理服务")


@app.get("/health")
def health_check():
    return {"status": "healthy"}


ACTIVITY_SERVICE_URL = os.getenv("ACTIVITY_SERVICE_URL", "http://activity-service:8000")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_activity_max_participants(activity_id: int) -> int:
    try:
        response = requests.get(f"{ACTIVITY_SERVICE_URL}/api/activities/{activity_id}")
        if response.status_code == 200:
            return response.json().get("max_participants", 0)
        return 0
    except Exception:
        return 0


@app.post("/api/registrations", response_model=RegistrationResponse)
def create_new_registration(
    registration: RegistrationCreate, db: Session = Depends(get_db)
):
    existing_registration = get_registration_by_activity_and_user(
        db, activity_id=registration.activity_id, user_id=registration.user_id
    )
    if existing_registration:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="您已报名此活动"
        )

    current_count = count_registrations_by_activity(
        db, activity_id=registration.activity_id
    )
    max_participants = get_activity_max_participants(registration.activity_id)

    if max_participants > 0 and current_count >= max_participants:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="活动人数已满"
        )

    return create_registration(db=db, registration=registration)


@app.delete("/api/registrations/{registration_id}")
def delete_existing_registration(registration_id: int, db: Session = Depends(get_db)):
    db_registration = get_registration(db, registration_id=registration_id)
    if db_registration is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="报名不存在")
    delete_registration(db=db, registration=db_registration)
    return {"message": "取消报名成功"}


@app.get(
    "/api/activities/{activity_id}/registrations",
    response_model=list[ActivityRegistrationResponse],
)
def get_activity_registration_list(activity_id: int, db: Session = Depends(get_db)):
    registrations = get_registrations_by_activity(db, activity_id=activity_id)
    return registrations


@app.get(
    "/api/users/{user_id}/registrations", response_model=list[UserRegistrationResponse]
)
def get_user_registration_list(user_id: int, db: Session = Depends(get_db)):
    registrations = get_registrations_by_user(db, user_id=user_id)
    return registrations


@app.delete("/api/activities/{activity_id}/registrations/{user_id}")
def cancel_registration_by_user(
    activity_id: int, user_id: int, db: Session = Depends(get_db)
):
    db_registration = get_registration_by_activity_and_user(
        db, activity_id=activity_id, user_id=user_id
    )
    if db_registration is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="报名不存在")
    delete_registration(db=db, registration=db_registration)
    return {"message": "取消报名成功"}


@app.delete("/api/activities/{activity_id}/registrations")
def delete_all_registrations_by_activity(
    activity_id: int, db: Session = Depends(get_db)
):
    deleted_count = delete_registrations_by_activity(db, activity_id=activity_id)
    return {"message": f"成功删除 {deleted_count} 条报名记录"}
