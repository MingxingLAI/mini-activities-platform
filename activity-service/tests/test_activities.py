import os
import sys

from fastapi.testclient import TestClient

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import app

client = TestClient(app)


def test_create_activity():
    response = client.post(
        "/api/activities",
        json={
            "title": "测试活动",
            "description": "这是一个测试活动",
            "start_time": "2024-01-15T10:00:00",
            "location": "教学楼A栋",
            "max_participants": 50,
            "creator_id": 1,
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "测试活动"
    assert data["location"] == "教学楼A栋"
    assert data["max_participants"] == 50
    assert "id" in data


def test_get_activity_list():
    response = client.get("/api/activities")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)


def test_get_activity_detail():
    # 先创建一个活动
    create_response = client.post(
        "/api/activities",
        json={
            "title": "详情测试活动",
            "description": "详情描述",
            "start_time": "2024-01-20T14:00:00",
            "location": "图书馆",
            "max_participants": 30,
            "creator_id": 1,
        },
    )
    activity_id = create_response.json()["id"]

    response = client.get(f"/api/activities/{activity_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "详情测试活动"
    assert data["id"] == activity_id


def test_update_activity():
    # 先创建一个活动
    create_response = client.post(
        "/api/activities",
        json={
            "title": "更新测试活动",
            "description": "原始描述",
            "start_time": "2024-01-25T09:00:00",
            "location": "体育馆",
            "max_participants": 100,
            "creator_id": 1,
        },
    )
    activity_id = create_response.json()["id"]

    response = client.put(
        f"/api/activities/{activity_id}",
        json={
            "title": "更新后的活动",
            "description": "更新后的描述",
            "location": "操场",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "更新后的活动"
    assert data["location"] == "操场"


def test_delete_activity():
    # 先创建一个活动
    create_response = client.post(
        "/api/activities",
        json={
            "title": "删除测试活动",
            "description": "将被删除",
            "start_time": "2024-02-01T10:00:00",
            "location": "食堂",
            "max_participants": 20,
            "creator_id": 1,
        },
    )
    activity_id = create_response.json()["id"]

    response = client.delete(f"/api/activities/{activity_id}")
    assert response.status_code == 200

    # 验证活动已被删除
    get_response = client.get(f"/api/activities/{activity_id}")
    assert get_response.status_code == 404


def test_get_nonexistent_activity():
    response = client.get("/api/activities/999")
    assert response.status_code == 404
