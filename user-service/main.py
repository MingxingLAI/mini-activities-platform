import os
import time
from datetime import datetime, timedelta
from typing import Optional

import consul
from crud import create_user, get_user_by_username, update_user, verify_password
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from models import Base, User
from pydantic import BaseModel
from schemas import UserCreate, UserResponse, UserUpdate
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

load_dotenv()

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "campus-activity-secret-key")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

SQLALCHEMY_DATABASE_URL = "sqlite:///./users.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

CONSUL_HOST = os.getenv("CONSUL_HOST", "consul")
CONSUL_PORT = int(os.getenv("CONSUL_PORT", 8500))
SERVICE_NAME = os.getenv("SERVICE_NAME", "user-service")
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


async def lifespan(app: FastAPI):
    register_to_consul()
    yield


app = FastAPI(
    title="用户服务",
    description="校园活动平台用户管理服务",
    lifespan=lifespan
)


@app.get("/health")
def health_check():
    return {"status": "healthy"}


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/users/login")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


async def get_current_user(
    token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="无法验证凭据",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: Optional[str] = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = get_user_by_username(db, username=username)
    if user is None:
        raise credentials_exception
    return user


@app.post("/api/users/register", response_model=UserResponse)
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    db_user = get_user_by_username(db, username=user.username)
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="用户名已被注册"
        )
    return create_user(db=db, user=user)


class LoginRequest(BaseModel):
    username: str
    password: str


@app.post("/api/users/login")
def login_for_access_token(login_request: LoginRequest, db: Session = Depends(get_db)):
    user = get_user_by_username(db, username=login_request.username)
    if not user or not verify_password(login_request.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名或密码错误",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    user_response = UserResponse.from_orm(user)
    return {"access_token": access_token, "token_type": "bearer", "user": user_response}


@app.get("/api/users/me", response_model=UserResponse)
def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user


@app.put("/api/users/me", response_model=UserResponse)
def update_users_me(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return update_user(db=db, db_user=current_user, user_update=user_update)


@app.post("/api/users/logout")
def logout_user():
    return {"message": "退出登录成功"}
