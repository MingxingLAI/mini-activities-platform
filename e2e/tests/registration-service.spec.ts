import { test, expect } from '@playwright/test';

test.describe('报名服务 API', () => {
  test('POST /api/registrations - 报名活动', async ({ request }) => {
    const createResponse = await request.post('/api/activities', {
      data: {
        title: '报名测试活动_' + Date.now(),
        description: '用于测试报名功能',
        start_time: '2026-12-31T20:00:00',
        location: '测试地点',
        max_participants: 10,
        creator_id: 1,
      },
    });
    const createData = await createResponse.json();
    const activityId = createData.id;

    const response = await request.post('/api/registrations', {
      data: {
        activity_id: activityId,
        user_id: 1,
      },
    });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('id');
    expect(data).toHaveProperty('activity_id', activityId);
    expect(data).toHaveProperty('user_id', 1);
    expect(data).toHaveProperty('created_at');
  });

  test('POST /api/registrations - 重复报名', async ({ request }) => {
    const createResponse = await request.post('/api/activities', {
      data: {
        title: '重复报名测试_' + Date.now(),
        description: '描述',
        start_time: '2026-12-31T20:00:00',
        location: '地点',
        max_participants: 10,
        creator_id: 1,
      },
    });
    const createData = await createResponse.json();
    const activityId = createData.id;

    await request.post('/api/registrations', {
      data: { activity_id: activityId, user_id: 1 },
    });

    const response = await request.post('/api/registrations', {
      data: {
        activity_id: activityId,
        user_id: 1,
      },
    });
    expect(response.status()).toBe(400);
    const data = await response.json();
    expect(data).toHaveProperty('detail', '您已报名此活动');
  });

  test('GET /api/activities/{id}/registrations - 获取活动报名列表', async ({ request }) => {
    const createResponse = await request.post('/api/activities', {
      data: {
        title: '报名列表测试_' + Date.now(),
        description: '描述',
        start_time: '2026-12-31T20:00:00',
        location: '地点',
        max_participants: 10,
        creator_id: 1,
      },
    });
    const createData = await createResponse.json();
    const activityId = createData.id;

    await request.post('/api/registrations', {
      data: { activity_id: activityId, user_id: 1 },
    });

    const response = await request.get(`/api/activities/${activityId}/registrations`);
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    const registration = data[0];
    expect(registration).toHaveProperty('id');
    expect(registration).toHaveProperty('user_id');
    expect(registration).toHaveProperty('created_at');
  });

  test('GET /api/users/{id}/registrations - 获取用户报名列表', async ({ request }) => {
    const createResponse = await request.post('/api/activities', {
      data: {
        title: '用户报名列表测试_' + Date.now(),
        description: '描述',
        start_time: '2026-12-31T20:00:00',
        location: '地点',
        max_participants: 10,
        creator_id: 1,
      },
    });
    const createData = await createResponse.json();
    const activityId = createData.id;

    await request.post('/api/registrations', {
      data: { activity_id: activityId, user_id: 1 },
    });

    const response = await request.get('/api/users/1/registrations');
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    const registration = data[0];
    expect(registration).toHaveProperty('id');
    expect(registration).toHaveProperty('activity_id');
    expect(registration).toHaveProperty('created_at');
  });

  test('DELETE /api/registrations/{id} - 取消报名', async ({ request }) => {
    const createResponse = await request.post('/api/activities', {
      data: {
        title: '取消报名测试_' + Date.now(),
        description: '描述',
        start_time: '2026-12-31T20:00:00',
        location: '地点',
        max_participants: 10,
        creator_id: 1,
      },
    });
    const createData = await createResponse.json();
    const activityId = createData.id;

    const regResponse = await request.post('/api/registrations', {
      data: { activity_id: activityId, user_id: 1 },
    });
    const regData = await regResponse.json();
    const registrationId = regData.id;

    const response = await request.delete(`/api/registrations/${registrationId}`);
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('message', '取消报名成功');
  });

  test('DELETE /api/registrations/{id} - 删除不存在的报名', async ({ request }) => {
    const response = await request.delete('/api/registrations/99999');
    expect(response.status()).toBe(404);
    const data = await response.json();
    expect(data).toHaveProperty('detail', '报名不存在');
  });

  test('DELETE /api/activities/{id}/registrations/{user_id} - 按用户取消报名', async ({ request }) => {
    const createResponse = await request.post('/api/activities', {
      data: {
        title: '按用户取消测试_' + Date.now(),
        description: '描述',
        start_time: '2026-12-31T20:00:00',
        location: '地点',
        max_participants: 10,
        creator_id: 1,
      },
    });
    const createData = await createResponse.json();
    const activityId = createData.id;

    await request.post('/api/registrations', {
      data: { activity_id: activityId, user_id: 2 },
    });

    const response = await request.delete(`/api/activities/${activityId}/registrations/2`);
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('message', '取消报名成功');
  });

  test('DELETE /api/activities/{id}/registrations/{user_id} - 取消不存在的报名', async ({ request }) => {
    const createResponse = await request.post('/api/activities', {
      data: {
        title: '不存在报名测试_' + Date.now(),
        description: '描述',
        start_time: '2026-12-31T20:00:00',
        location: '地点',
        max_participants: 10,
        creator_id: 1,
      },
    });
    const createData = await createResponse.json();
    const activityId = createData.id;

    const response = await request.delete(`/api/activities/${activityId}/registrations/999`);
    expect(response.status()).toBe(404);
    const data = await response.json();
    expect(data).toHaveProperty('detail', '报名不存在');
  });
});
