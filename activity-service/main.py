import base64
import os
import time

import consul
import requests
from crud import (
    create_activity,
    delete_activity,
    get_activities,
    get_activity,
    update_activity,
)
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, HTTPException, UploadFile, status
from models import Base
from schemas import ActivityCreate, ActivityResponse, ActivityUpdate
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

load_dotenv()

SQLALCHEMY_DATABASE_URL = "sqlite:///./activities.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

CONSUL_HOST = os.getenv("CONSUL_HOST", "consul")
CONSUL_PORT = int(os.getenv("CONSUL_PORT", 8500))
SERVICE_NAME = os.getenv("SERVICE_NAME", "activity-service")
SERVICE_PORT = int(os.getenv("SERVICE_PORT", 8000))


def register_to_consul():
    max_retries = 10
    retry_delay = 2
    for attempt in range(max_retries):
        try:
            c = consul.Consul(host=CONSUL_HOST, port=CONSUL_PORT)
            c.agent.service.register(
                name=SERVICE_NAME,
                service_id=f"{SERVICE_NAME}-{SERVICE_PORT}",
                address=SERVICE_NAME,
                port=SERVICE_PORT,
                check=consul.Check.http(
                    f"http://{SERVICE_NAME}:{SERVICE_PORT}/health", interval="10s"
                ),
            )
            print(f"Successfully registered {SERVICE_NAME} to Consul")
            return
        except Exception as e:
            print(f"Failed to register to Consul (attempt {attempt + 1}/{max_retries}): {e}")
            time.sleep(retry_delay)
    print("Failed to register to Consul after all retries")


def get_service_url(service_name):
    try:
        c = consul.Consul(host=CONSUL_HOST, port=CONSUL_PORT)
        index, services = c.health.service(service_name, passing=True)
        if services:
            service = services[0]["Service"]
            return f"http://{service['Address']}:{service['Port']}"
    except Exception as e:
        print(f"Failed to discover service {service_name}: {e}")
    return f"http://{service_name}:8000"


async def lifespan(app: FastAPI):
    register_to_consul()
    yield


app = FastAPI(
    title="活动服务",
    description="校园活动平台活动管理服务",
    lifespan=lifespan
)


@app.get("/health")
def health_check():
    return {"status": "healthy"}


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.post("/api/activities", response_model=ActivityResponse)
def create_new_activity(activity: ActivityCreate, db: Session = Depends(get_db)):
    return create_activity(db=db, activity=activity)


def get_registered_count(activity_id: int) -> int:
    try:
        registration_service_url = get_service_url("registration-service")
        response = requests.get(
            f"{registration_service_url}/api/activities/{activity_id}/registrations"
        )
        if response.status_code == 200:
            return len(response.json())
    except Exception:
        pass
    return 0


@app.get("/api/activities", response_model=list[ActivityResponse])
def read_activities(skip: int = 0, limit: int = 10, db: Session = Depends(get_db)):
    activities = get_activities(db, skip=skip, limit=limit)
    result = []
    for activity in activities:
        activity_dict = {
            "id": activity.id,
            "title": activity.title,
            "description": activity.description,
            "start_time": activity.start_time,
            "location": activity.location,
            "max_participants": activity.max_participants,
            "creator_id": activity.creator_id,
            "created_at": activity.created_at,
            "poster": (
                base64.b64encode(activity.poster).decode("utf-8")
                if activity.poster
                else None
            ),
            "registered_count": 0,
            "remaining_spots": 0,
        }
        response = ActivityResponse(**activity_dict)
        response.registered_count = get_registered_count(activity.id)
        response.remaining_spots = max(
            0, activity.max_participants - response.registered_count
        )
        result.append(response)
    return result


@app.get("/api/activities/{activity_id}", response_model=ActivityResponse)
def read_activity(activity_id: int, db: Session = Depends(get_db)):
    db_activity = get_activity(db, activity_id=activity_id)
    if db_activity is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="活动不存在")
    activity_dict = {
        "id": db_activity.id,
        "title": db_activity.title,
        "description": db_activity.description,
        "start_time": db_activity.start_time,
        "location": db_activity.location,
        "max_participants": db_activity.max_participants,
        "creator_id": db_activity.creator_id,
        "created_at": db_activity.created_at,
        "poster": (
            base64.b64encode(db_activity.poster).decode("utf-8")
            if db_activity.poster
            else None
        ),
        "registered_count": 0,
        "remaining_spots": 0,
    }
    response = ActivityResponse(**activity_dict)
    response.registered_count = get_registered_count(activity_id)
    response.remaining_spots = max(
        0, db_activity.max_participants - response.registered_count
    )
    return response


@app.put("/api/activities/{activity_id}", response_model=ActivityResponse)
def update_existing_activity(
    activity_id: int, activity_update: ActivityUpdate, db: Session = Depends(get_db)
):
    db_activity = get_activity(db, activity_id=activity_id)
    if db_activity is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="活动不存在")
    return update_activity(
        db=db, db_activity=db_activity, activity_update=activity_update
    )


@app.delete("/api/activities/{activity_id}")
def delete_existing_activity(activity_id: int, db: Session = Depends(get_db)):
    db_activity = get_activity(db, activity_id=activity_id)
    if db_activity is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="活动不存在")

    try:
        registration_service_url = get_service_url("registration-service")
        requests.delete(
            f"{registration_service_url}/api/activities/{activity_id}/registrations"
        )
    except Exception as e:
        print(f"Error deleting registrations for activity {activity_id}: {e}")

    delete_activity(db=db, db_activity=db_activity)
    return {"message": "活动删除成功"}


@app.post("/api/activities/{activity_id}/poster")
def upload_poster(
    activity_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)
):
    db_activity = get_activity(db, activity_id=activity_id)
    if db_activity is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="活动不存在")
    db_activity.poster = file.file.read()
    db.commit()
    db.refresh(db_activity)
    return {"message": "海报上传成功"}


@app.get("/api/activities/{activity_id}/poster")
def get_poster(activity_id: int, db: Session = Depends(get_db)):
    db_activity = get_activity(db, activity_id=activity_id)
    if db_activity is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="活动不存在")
    if db_activity.poster is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="海报不存在")
    return {"poster": base64.b64encode(db_activity.poster).decode("utf-8")}
