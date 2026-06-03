# 校园活动平台 - 端到端测试

基于 Playwright Test 的端到端测试套件。

## 测试覆盖

### 用户服务
- ✅ POST /api/users/register - 用户注册
- ✅ POST /api/users/login - 用户登录
- ✅ GET /api/users/me - 获取当前用户信息
- ✅ PUT /api/users/me - 更新用户信息
- ✅ POST /api/users/logout - 退出登录

### 活动服务
- ✅ POST /api/activities - 创建活动
- ✅ GET /api/activities - 获取活动列表
- ✅ GET /api/activities/{id} - 获取活动详情
- ✅ PUT /api/activities/{id} - 更新活动
- ✅ DELETE /api/activities/{id} - 删除活动

### 报名服务
- ✅ POST /api/registrations - 报名活动
- ✅ DELETE /api/registrations/{id} - 取消报名
- ✅ GET /api/activities/{id}/registrations - 获取活动报名列表
- ✅ GET /api/users/{id}/registrations - 获取用户报名列表
- ✅ DELETE /api/activities/{id}/registrations/{user_id} - 按用户取消报名

## 安装依赖

```bash
cd e2e
npm install
npx playwright install
```

## 运行测试

### 前提条件

确保所有后端服务已启动：

```bash
cd ..
docker-compose up -d
```

### 运行所有测试

```bash
npm test
```

### 运行指定测试

```bash
# 只运行用户服务测试
npm run test:user

# 只运行活动服务测试
npm run test:activity

# 只运行报名服务测试
npm run test:registration
```

### 查看测试报告

```bash
npm run report
```

## 测试结构

```
e2e/
├── playwright.config.ts    # Playwright 配置
├── package.json           # 项目配置
├── README.md              # 说明文档
└── tests/
    ├── user-service.spec.ts        # 用户服务测试
    ├── activity-service.spec.ts    # 活动服务测试
    └── registration-service.spec.ts # 报名服务测试
```

## 测试特点

- ✅ 基于 Playwright Test 框架
- ✅ 使用内置 request API 发起请求
- ✅ 断言状态码和返回关键字段
- ✅ 支持正常和异常场景测试
- ✅ 自动生成 HTML 测试报告
