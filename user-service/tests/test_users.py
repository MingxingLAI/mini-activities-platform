import os
import sys

from fastapi.testclient import TestClient

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import app

client = TestClient(app)


def test_register_user():
    response = client.post(
        "/api/users/register",
        json={
            "username": "testuser",
            "password": "testpass123",
            "nickname": "测试用户",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["username"] == "testuser"
    assert data["nickname"] == "测试用户"
    assert "id" in data
    assert "password" not in data


def test_register_duplicate_username():
    response = client.post(
        "/api/users/register",
        json={
            "username": "testuser",
            "password": "testpass123",
            "nickname": "重复用户",
        },
    )
    assert response.status_code == 400


def test_login_user():
    response = client.post(
        "/api/users/login", json={"username": "testuser", "password": "testpass123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_wrong_password():
    response = client.post(
        "/api/users/login", json={"username": "testuser", "password": "wrongpass"}
    )
    assert response.status_code == 401


def test_get_current_user():
    # 先登录获取token
    login_response = client.post(
        "/api/users/login", json={"username": "testuser", "password": "testpass123"}
    )
    token = login_response.json()["access_token"]

    response = client.get("/api/users/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    data = response.json()
    assert data["username"] == "testuser"
    assert data["nickname"] == "测试用户"


def test_get_current_user_without_token():
    response = client.get("/api/users/me")
    assert response.status_code == 401


def test_update_user():
    # 先登录获取token
    login_response = client.post(
        "/api/users/login", json={"username": "testuser", "password": "testpass123"}
    )
    token = login_response.json()["access_token"]

    response = client.put(
        "/api/users/me",
        headers={"Authorization": f"Bearer {token}"},
        json={"nickname": "新昵称"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["nickname"] == "新昵称"
