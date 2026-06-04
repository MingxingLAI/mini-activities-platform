# map - mini-activities-platform

一个基于微服务架构的活动管理平台。

## 前置条件

请确保已安装：
- Python 3
- Docker（例如，Windows: Rancher Desktop, Mac: colima, Linux: Podman）
- Docker Compose

## 执行步骤

```bash
# 1. 克隆仓库
git clone https://github.com/linziyu/mini-activities-platform
cd mini-activities-platform

# 2. 初始化测试数据
python init_data.py

# 3. 清除缓存并构建
docker compose build --no-cache

# 4. 启动服务
docker compose up -d

# 4. 访问网站
# 浏览器打开: http://{ip}:3000
```

## 测试账户

| 用户名 | 密码 |
|--------|------|
| linziyu | linziyu |
| zhangsan | zhangsan |
| lisi | lisi |

## 功能

- 活动浏览、发布、报名
- 用户注册/登录
- 个人中心（已报名活动）
- 活动管理（修改、删除）

## 命令

```bash
docker compose stop    # 停止服务
docker compose down    # 停止服务并删除容器
```

## 检查

* 确保测试数据初始化
* 确保所有服务都正常启动,并且可以访问

## 输出

* 输出各个服务的正确访问地址
* 输出测试的用户名和密码
