#!/bin/bash

# 初始化数据脚本
# 创建三个用户、三个活动，以及交叉报名关系

BASE_URL="http://localhost"

echo "=========================================="
echo "        校园活动平台 - 数据初始化"
echo "=========================================="

# 1. 创建三个用户
echo ""
echo "=== 创建用户 ==="

# 用户1: 林子雨
USER1_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/users/register" \
  -H "Content-Type: application/json" \
  -d '{"username":"linziyu","password":"linziyu","nickname":"林子雨"}')
echo "用户1: 林子雨"
echo "$USER1_RESPONSE" | python3 -m json.tool || echo "Error: $USER1_RESPONSE"
USER1_ID=$(echo "$USER1_RESPONSE" | python3 -c "import sys, json; data=json.load(sys.stdin); print(data.get('id',''))")

# 用户2: 张三
USER2_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/users/register" \
  -H "Content-Type: application/json" \
  -d '{"username":"zhangsan","password":"zhangsan","nickname":"张三"}')
echo "用户2: 张三"
echo "$USER2_RESPONSE" | python3 -m json.tool || echo "Error: $USER2_RESPONSE"
USER2_ID=$(echo "$USER2_RESPONSE" | python3 -c "import sys, json; data=json.load(sys.stdin); print(data.get('id',''))")

# 用户3: 李四
USER3_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/users/register" \
  -H "Content-Type: application/json" \
  -d '{"username":"lisi","password":"lisi","nickname":"李四"}')
echo "用户3: 李四"
echo "$USER3_RESPONSE" | python3 -m json.tool || echo "Error: $USER3_RESPONSE"
USER3_ID=$(echo "$USER3_RESPONSE" | python3 -c "import sys, json; data=json.load(sys.stdin); print(data.get('id',''))")

echo ""
echo "用户ID: 林子雨=$USER1_ID, 张三=$USER2_ID, 李四=$USER3_ID"

# 检查用户是否创建成功
if [ -z "$USER1_ID" ] || [ -z "$USER2_ID" ] || [ -z "$USER3_ID" ]; then
    echo "用户创建失败，退出"
    exit 1
fi

# 2. 创建三个活动
echo ""
echo "=== 创建活动 ==="

# 活动1: 林子雨 - 桂林
ACT1_DATA=$(cat <<EOF
{
    "title": "桂林山水游",
    "description": "户外旅游 - 桂林山水甲天下，漓江风光美不胜收",
    "start_time": "2026-07-15T08:00:00",
    "location": "桂林",
    "max_participants": 5,
    "creator_id": $USER1_ID
}
EOF
)
ACT1_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/activities" \
  -H "Content-Type: application/json" \
  -d "$ACT1_DATA")
echo "活动1: 桂林山水游"
echo "$ACT1_RESPONSE" | python3 -m json.tool || echo "Error: $ACT1_RESPONSE"
ACT1_ID=$(echo "$ACT1_RESPONSE" | python3 -c "import sys, json; data=json.load(sys.stdin); print(data.get('id',''))")

# 活动2: 张三 - 稻城亚丁
ACT2_DATA=$(cat <<EOF
{
    "title": "稻城亚丁探险",
    "description": "户外旅游 - 蓝色星球上的最后一片净土，雪山草甸海子",
    "start_time": "2026-08-20T07:00:00",
    "location": "稻城亚丁",
    "max_participants": 10,
    "creator_id": $USER2_ID
}
EOF
)
ACT2_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/activities" \
  -H "Content-Type: application/json" \
  -d "$ACT2_DATA")
echo "活动2: 稻城亚丁探险"
echo "$ACT2_RESPONSE" | python3 -m json.tool || echo "Error: $ACT2_RESPONSE"
ACT2_ID=$(echo "$ACT2_RESPONSE" | python3 -c "import sys, json; data=json.load(sys.stdin); print(data.get('id',''))")

# 活动3: 李四 - 黔东南
ACT3_DATA=$(cat <<EOF
{
    "title": "黔东南苗寨风情",
    "description": "户外旅游 - 探索苗族侗族文化，体验原生态少数民族风情",
    "start_time": "2026-09-10T09:00:00",
    "location": "黔东南",
    "max_participants": 15,
    "creator_id": $USER3_ID
}
EOF
)
ACT3_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/activities" \
  -H "Content-Type: application/json" \
  -d "$ACT3_DATA")
echo "活动3: 黔东南苗寨风情"
echo "$ACT3_RESPONSE" | python3 -m json.tool || echo "Error: $ACT3_RESPONSE"
ACT3_ID=$(echo "$ACT3_RESPONSE" | python3 -c "import sys, json; data=json.load(sys.stdin); print(data.get('id',''))")

echo ""
echo "活动ID: 桂林=$ACT1_ID, 稻城亚丁=$ACT2_ID, 黔东南=$ACT3_ID"

# 检查活动是否创建成功
if [ -z "$ACT1_ID" ] || [ -z "$ACT2_ID" ] || [ -z "$ACT3_ID" ]; then
    echo "活动创建失败，退出"
    exit 1
fi

# 3. 交叉报名
echo ""
echo "=== 交叉报名 ==="

# 林子雨报名张三和李四的活动
echo "林子雨报名..."
curl -s -X POST "${BASE_URL}/api/registrations" \
  -H "Content-Type: application/json" \
  -d "{\"activity_id\":$ACT2_ID,\"user_id\":$USER1_ID}" | python3 -m json.tool

curl -s -X POST "${BASE_URL}/api/registrations" \
  -H "Content-Type: application/json" \
  -d "{\"activity_id\":$ACT3_ID,\"user_id\":$USER1_ID}" | python3 -m json.tool

# 张三报名林子雨和李四的活动
echo "张三报名..."
curl -s -X POST "${BASE_URL}/api/registrations" \
  -H "Content-Type: application/json" \
  -d "{\"activity_id\":$ACT1_ID,\"user_id\":$USER2_ID}" | python3 -m json.tool

curl -s -X POST "${BASE_URL}/api/registrations" \
  -H "Content-Type: application/json" \
  -d "{\"activity_id\":$ACT3_ID,\"user_id\":$USER2_ID}" | python3 -m json.tool

# 李四报名林子雨和张三的活动
echo "李四报名..."
curl -s -X POST "${BASE_URL}/api/registrations" \
  -H "Content-Type: application/json" \
  -d "{\"activity_id\":$ACT1_ID,\"user_id\":$USER3_ID}" | python3 -m json.tool

curl -s -X POST "${BASE_URL}/api/registrations" \
  -H "Content-Type: application/json" \
  -d "{\"activity_id\":$ACT2_ID,\"user_id\":$USER3_ID}" | python3 -m json.tool

echo ""
echo "=========================================="
echo "        数据初始化完成！"
echo "=========================================="
echo ""
echo "用户信息:"
echo "  林子雨 - 用户名: linziyu, 密码: linziyu"
echo "  张三   - 用户名: zhangsan, 密码: zhangsan"
echo "  李四   - 用户名: lisi, 密码: lisi"
echo ""
echo "活动信息:"
echo "  桂林山水游 (名额: 5) - 创建者: 林子雨"
echo "  稻城亚丁探险 (名额: 10) - 创建者: 张三"
echo "  黔东南苗寨风情 (名额: 15) - 创建者: 李四"
echo ""
echo "报名关系:"
echo "  林子雨 → 稻城亚丁、黔东南"
echo "  张三   → 桂林、黔东南"
echo "  李四   → 桂林、稻城亚丁"
