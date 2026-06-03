import os
import sys

from fastapi.testclient import TestClient

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import app

client = TestClient(app)


def test_create_registration():
    response = client.post("/api/registrations", json={"activity_id": 1, "user_id": 1})
    assert response.status_code == 200
    data = response.json()
    assert data["activity_id"] == 1
    assert data["user_id"] == 1
    assert "id" in data


def test_create_duplicate_registration():
    # 先创建一个报名
    client.post("/api/registrations", json={"activity_id": 2, "user_id": 1})

    # 尝试重复报名
    response = client.post("/api/registrations", json={"activity_id": 2, "user_id": 1})
    assert response.status_code == 400
    assert "已报名" in response.json()["detail"]


def test_get_activity_registrations():
    # 先创建几个报名
    client.post("/api/registrations", json={"activity_id": 3, "user_id": 1})
    client.post("/api/registrations", json={"activity_id": 3, "user_id": 2})

    response = client.get("/api/activities/3/registrations")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 2


def test_get_user_registrations():
    # 先创建几个报名
    client.post("/api/registrations", json={"activity_id": 4, "user_id": 3})
    client.post("/api/registrations", json={"activity_id": 5, "user_id": 3})

    response = client.get("/api/users/3/registrations")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 2


def test_delete_registration():
    # 先创建一个报名
    create_response = client.post(
        "/api/registrations", json={"activity_id": 6, "user_id": 1}
    )
    registration_id = create_response.json()["id"]

    response = client.delete(f"/api/registrations/{registration_id}")
    assert response.status_code == 200

    # 验证报名已被删除
    get_response = client.get("/api/activities/6/registrations")
    assert get_response.status_code == 200
    data = get_response.json()
    assert registration_id not in [reg["id"] for reg in data]


def test_delete_nonexistent_registration():
    response = client.delete("/api/registrations/999")
    assert response.status_code == 404
