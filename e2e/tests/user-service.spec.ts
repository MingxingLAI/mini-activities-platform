import { test, expect } from '@playwright/test';

test.describe('用户服务 API', () => {
  let accessToken: string;
  let testUsername: string;

  test.beforeEach(() => {
    testUsername = `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  });

  test('POST /api/users/register - 注册新用户', async ({ request }) => {
    const response = await request.post('/api/users/register', {
      data: {
        username: testUsername,
        password: 'testpass123',
        nickname: '测试用户',
      },
    });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('id');
    expect(data).toHaveProperty('username', testUsername);
    expect(data).toHaveProperty('nickname', '测试用户');
    expect(data).toHaveProperty('created_at');
  });

  test('POST /api/users/register - 重复注册同一用户名', async ({ request }) => {
    await request.post('/api/users/register', {
      data: {
        username: testUsername,
        password: 'testpass123',
        nickname: '测试用户',
      },
    });

    const response = await request.post('/api/users/register', {
      data: {
        username: testUsername,
        password: 'testpass123',
        nickname: '测试用户',
      },
    });
    expect(response.status()).toBe(400);
    const data = await response.json();
    expect(data).toHaveProperty('detail', '用户名已被注册');
  });

  test('POST /api/users/login - 正确用户名密码登录', async ({ request }) => {
    await request.post('/api/users/register', {
      data: {
        username: testUsername,
        password: 'testpass123',
        nickname: '测试用户',
      },
    });

    const response = await request.post('/api/users/login', {
      data: {
        username: testUsername,
        password: 'testpass123',
      },
    });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('access_token');
    expect(data).toHaveProperty('token_type', 'bearer');
    accessToken = data.access_token;
  });

  test('POST /api/users/login - 错误密码登录', async ({ request }) => {
    await request.post('/api/users/register', {
      data: {
        username: testUsername,
        password: 'testpass123',
        nickname: '测试用户',
      },
    });

    const response = await request.post('/api/users/login', {
      data: {
        username: testUsername,
        password: 'wrongpassword',
      },
    });
    expect(response.status()).toBe(401);
    const data = await response.json();
    expect(data).toHaveProperty('detail', '用户名或密码错误');
  });

  test('POST /api/users/login - 不存在的用户', async ({ request }) => {
    const response = await request.post('/api/users/login', {
      data: {
        username: 'nonexistent_' + Date.now(),
        password: 'password',
      },
    });
    expect(response.status()).toBe(401);
    const data = await response.json();
    expect(data).toHaveProperty('detail', '用户名或密码错误');
  });

  test('GET /api/users/me - 获取当前用户信息', async ({ request }) => {
    await request.post('/api/users/register', {
      data: {
        username: testUsername,
        password: 'testpass123',
        nickname: '测试用户',
      },
    });

    const loginResponse = await request.post('/api/users/login', {
      data: {
        username: testUsername,
        password: 'testpass123',
      },
    });
    const loginData = await loginResponse.json();
    accessToken = loginData.access_token;

    const response = await request.get('/api/users/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('id');
    expect(data).toHaveProperty('username', testUsername);
    expect(data).toHaveProperty('nickname');
  });

  test('GET /api/users/me - 无效 token', async ({ request }) => {
    const response = await request.get('/api/users/me', {
      headers: { Authorization: 'Bearer invalidtoken' },
    });
    expect(response.status()).toBe(401);
  });

  test('GET /api/users/me - 缺少 token', async ({ request }) => {
    const response = await request.get('/api/users/me');
    expect(response.status()).toBe(401);
  });

  test('PUT /api/users/me - 更新用户昵称', async ({ request }) => {
    await request.post('/api/users/register', {
      data: {
        username: testUsername,
        password: 'testpass123',
        nickname: '测试用户',
      },
    });

    const loginResponse = await request.post('/api/users/login', {
      data: {
        username: testUsername,
        password: 'testpass123',
      },
    });
    const loginData = await loginResponse.json();
    accessToken = loginData.access_token;

    const response = await request.put('/api/users/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
      data: { nickname: '更新后的昵称' },
    });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('nickname', '更新后的昵称');
    expect(data).toHaveProperty('username', testUsername);
  });

  test('POST /api/users/logout - 退出登录', async ({ request }) => {
    const response = await request.post('/api/users/logout');
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('message', '退出登录成功');
  });
});
