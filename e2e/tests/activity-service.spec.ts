import { test, expect } from '@playwright/test';

test.describe('活动服务 API', () => {
  test('POST /api/activities - 创建活动', async ({ request }) => {
    const response = await request.post('/api/activities', {
      data: {
        title: '测试活动_' + Date.now(),
        description: '测试活动描述',
        start_time: '2026-12-31T20:00:00',
        location: '测试地点',
        max_participants: 50,
        creator_id: 1,
      },
    });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('id');
    expect(data).toHaveProperty('title');
    expect(data).toHaveProperty('description', '测试活动描述');
    expect(data).toHaveProperty('location', '测试地点');
    expect(data).toHaveProperty('max_participants', 50);
    expect(data).toHaveProperty('creator_id', 1);
  });

  test('GET /api/activities - 获取活动列表', async ({ request }) => {
    await request.post('/api/activities', {
      data: {
        title: '列表测试活动_' + Date.now(),
        description: '描述',
        start_time: '2026-12-31T20:00:00',
        location: '地点',
        max_participants: 50,
        creator_id: 1,
      },
    });

    const response = await request.get('/api/activities');
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    const activity = data[0];
    expect(activity).toHaveProperty('id');
    expect(activity).toHaveProperty('title');
    expect(activity).toHaveProperty('description');
    expect(activity).toHaveProperty('start_time');
    expect(activity).toHaveProperty('location');
    expect(activity).toHaveProperty('max_participants');
    expect(activity).toHaveProperty('creator_id');
    expect(activity).toHaveProperty('created_at');
  });

  test('GET /api/activities/{id} - 获取活动详情', async ({ request }) => {
    const createResponse = await request.post('/api/activities', {
      data: {
        title: '详情测试活动_' + Date.now(),
        description: '详情描述',
        start_time: '2026-12-31T20:00:00',
        location: '详情地点',
        max_participants: 50,
        creator_id: 1,
      },
    });
    const createData = await createResponse.json();
    const activityId = createData.id;

    const response = await request.get(`/api/activities/${activityId}`);
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('id', activityId);
    expect(data).toHaveProperty('title');
    expect(data).toHaveProperty('description', '详情描述');
  });

  test('GET /api/activities/{id} - 获取不存在的活动', async ({ request }) => {
    const response = await request.get('/api/activities/99999');
    expect(response.status()).toBe(404);
    const data = await response.json();
    expect(data).toHaveProperty('detail', '活动不存在');
  });

  test('PUT /api/activities/{id} - 更新活动', async ({ request }) => {
    const createResponse = await request.post('/api/activities', {
      data: {
        title: '更新测试活动_' + Date.now(),
        description: '原始描述',
        start_time: '2026-12-31T20:00:00',
        location: '原始地点',
        max_participants: 50,
        creator_id: 1,
      },
    });
    const createData = await createResponse.json();
    const activityId = createData.id;

    const response = await request.put(`/api/activities/${activityId}`, {
      data: {
        title: '更新后的活动',
        description: '更新后的描述',
        location: '新地点',
        max_participants: 100,
      },
    });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('id', activityId);
    expect(data).toHaveProperty('title', '更新后的活动');
    expect(data).toHaveProperty('description', '更新后的描述');
    expect(data).toHaveProperty('location', '新地点');
    expect(data).toHaveProperty('max_participants', 100);
  });

  test('PUT /api/activities/{id} - 更新不存在的活动', async ({ request }) => {
    const response = await request.put('/api/activities/99999', {
      data: { title: '测试' },
    });
    expect(response.status()).toBe(404);
    const data = await response.json();
    expect(data).toHaveProperty('detail', '活动不存在');
  });

  test('DELETE /api/activities/{id} - 删除活动', async ({ request }) => {
    const createResponse = await request.post('/api/activities', {
      data: {
        title: '删除测试活动_' + Date.now(),
        description: '删除描述',
        start_time: '2026-12-31T20:00:00',
        location: '删除地点',
        max_participants: 50,
        creator_id: 1,
      },
    });
    const createData = await createResponse.json();
    const activityId = createData.id;

    const response = await request.delete(`/api/activities/${activityId}`);
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('message', '活动删除成功');
  });

  test('DELETE /api/activities/{id} - 删除不存在的活动', async ({ request }) => {
    const response = await request.delete('/api/activities/99999');
    expect(response.status()).toBe(404);
    const data = await response.json();
    expect(data).toHaveProperty('detail', '活动不存在');
  });
});
