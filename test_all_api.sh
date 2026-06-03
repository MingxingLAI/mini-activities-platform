#!/bin/bash

echo "=========================================="
echo "        校园活动平台 API 测试脚本"
echo "=========================================="

# 服务端口配置
USER_SERVICE_PORT=8001
ACTIVITY_SERVICE_PORT=8002
REGISTRATION_SERVICE_PORT=8003
NGINX_PORT=80

echo ""
echo "=== 1. 测试用户服务 API ==="
echo ""

# 1.1 用户注册
echo "[POST] /api/users/register"
curl -s -X POST http://localhost:$USER_SERVICE_PORT/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser_api","password":"testpass123","nickname":"API测试用户"}' | python3 -m json.tool

echo ""
echo "[POST] /api/users/login"
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:$USER_SERVICE_PORT/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser_api","password":"testpass123"}')
echo $LOGIN_RESPONSE | python3 -m json.tool

# 提取 token
TOKEN=$(echo $LOGIN_RESPONSE | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

echo ""
echo "[GET] /api/users/me"
curl -s -X GET http://localhost:$USER_SERVICE_PORT/api/users/me \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool

echo ""
echo "[PUT] /api/users/me"
curl -s -X PUT http://localhost:$USER_SERVICE_PORT/api/users/me \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nickname":"更新后的昵称"}' | python3 -m json.tool

echo ""
echo "=== 2. 测试活动服务 API ==="
echo ""

echo "[POST] /api/activities"
ACTIVITY_RESPONSE=$(curl -s -X POST http://localhost:$ACTIVITY_SERVICE_PORT/api/activities \
  -H "Content-Type: application/json" \
  -d '{"title":"API测试活动","description":"通过API创建的测试活动","start_time":"2026-12-25T14:00:00","location":"测试地点","max_participants":50,"creator_id":1}')
echo $ACTIVITY_RESPONSE | python3 -m json.tool

# 提取活动ID
ACTIVITY_ID=$(echo $ACTIVITY_RESPONSE | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")

echo ""
echo "[GET] /api/activities (列表)"
curl -s http://localhost:$ACTIVITY_SERVICE_PORT/api/activities | python3 -m json.tool

echo ""
echo "[GET] /api/activities/$ACTIVITY_ID (详情)"
curl -s http://localhost:$ACTIVITY_SERVICE_PORT/api/activities/$ACTIVITY_ID | python3 -m json.tool

echo ""
echo "[PUT] /api/activities/$ACTIVITY_ID (更新)"
curl -s -X PUT http://localhost:$ACTIVITY_SERVICE_PORT/api/activities/$ACTIVITY_ID \
  -H "Content-Type: application/json" \
  -d '{"title":"API测试活动(更新)","description":"更新后的描述","start_time":"2026-12-25T14:00:00","location":"新地点","max_participants":100}' | python3 -m json.tool

echo ""
echo "=== 3. 测试报名服务 API ==="
echo ""

echo "[POST] /api/registrations (报名活动)"
curl -s -X POST http://localhost:$REGISTRATION_SERVICE_PORT/api/registrations \
  -H "Content-Type: application/json" \
  -d "{\"activity_id\":$ACTIVITY_ID,\"user_id\":1}" | python3 -m json.tool

echo ""
echo "[POST] /api/registrations (重复报名，应失败)"
curl -s -X POST http://localhost:$REGISTRATION_SERVICE_PORT/api/registrations \
  -H "Content-Type: application/json" \
  -d "{\"activity_id\":$ACTIVITY_ID,\"user_id\":1}" | python3 -m json.tool

echo ""
echo "[GET] /api/activities/$ACTIVITY_ID/registrations (活动报名列表)"
curl -s http://localhost:$REGISTRATION_SERVICE_PORT/api/activities/$ACTIVITY_ID/registrations | python3 -m json.tool

echo ""
echo "[GET] /api/users/1/registrations (用户报名列表)"
curl -s http://localhost:$REGISTRATION_SERVICE_PORT/api/users/1/registrations | python3 -m json.tool

echo ""
echo "=== 4. 测试 Nginx 网关 ==="
echo ""

echo "[GET] 通过网关访问活动列表"
curl -s http://localhost:$NGINX_PORT/api/activities | python3 -m json.tool

echo ""
echo "[POST] 通过网关登录"
curl -s -X POST http://localhost:$NGINX_PORT/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser_api","password":"testpass123"}' | python3 -m json.tool

echo ""
echo "=========================================="
echo "              测试完成！"
echo "=========================================="
