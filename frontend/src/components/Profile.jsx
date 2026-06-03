import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { activityAPI, registrationAPI } from '../api';

export default function Profile({ user }) {
  const [registrations, setRegistrations] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingActivityId, setUploadingActivityId] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      fetchRegistrations();
      fetchUserActivities();
    }
  }, [user]);

  const fetchRegistrations = async () => {
    try {
      const response = await registrationAPI.getUserRegistrations(user.id);
      const registrationsWithDetails = [];
      for (const reg of response.data) {
        try {
          const activityResponse = await activityAPI.get(reg.activity_id);
          registrationsWithDetails.push({
            ...reg,
            activity: activityResponse.data,
          });
        } catch (err) {
          console.warn(`活动 ${reg.activity_id} 不存在或已删除，跳过`);
        }
      }
      setRegistrations(registrationsWithDetails);
    } catch (err) {
      console.error('获取报名记录失败:', err);
    }
  };

  const fetchUserActivities = async () => {
    try {
      const response = await activityAPI.list({});
      const userActivities = response.data.filter(a => a.creator_id === user.id);
      setActivities(userActivities);
      setLoading(false);
    } catch (err) {
      console.error('获取用户活动失败:', err);
      setLoading(false);
    }
  };

  const handlePosterUpload = async (activityId, event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploadingActivityId(activityId);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await activityAPI.uploadPoster(activityId, formData);
      await fetchUserActivities();
    } catch (err) {
      console.error('上传海报失败:', err);
    } finally {
      setUploadingActivityId(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!user) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p>请先登录</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
        <div className="flex items-center">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div className="ml-6">
            <h2 className="text-2xl font-bold text-gray-800">{user.nickname}</h2>
            <p className="text-gray-600">用户名: {user.username}</p>
            <p className="text-gray-500 text-sm">ID: {user.id}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          我报名的活动 ({registrations.length})
        </h3>
        {registrations.length === 0 ? (
          <p className="text-gray-500 text-center py-8">暂无报名记录</p>
        ) : (
          <div className="space-y-4">
            {registrations.map((reg) => (
              <div key={reg.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center mr-4">
                    {reg.activity?.poster ? (
                      <img
                        src={`data:image/jpeg;base64,${reg.activity.poster}`}
                        alt={reg.activity.title}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800">
                      <Link to={`/activity/${reg.activity_id}`} className="hover:text-blue-600">
                        {reg.activity?.title || '活动已删除'}
                      </Link>
                    </h4>
                    <p className="text-sm text-gray-500">{formatDate(reg.activity?.start_time)}</p>
                  </div>
                </div>
                <span className="text-sm text-green-600 font-medium">已报名</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          我创建的活动 ({activities.length})
        </h3>
        {activities.length === 0 ? (
          <p className="text-gray-500 text-center py-8">暂无创建的活动</p>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="relative w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center mr-4">
                    {activity.poster ? (
                      <img
                        src={`data:image/jpeg;base64,${activity.poster}`}
                        alt={activity.title}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    )}
                    <label className="absolute inset-0 cursor-pointer opacity-0 hover:opacity-100 transition-opacity">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePosterUpload(activity.id, e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800">
                      <Link to={`/activity/${activity.id}`} className="hover:text-blue-600">
                        {activity.title}
                      </Link>
                    </h4>
                    <p className="text-sm text-gray-500">{formatDate(activity.start_time)} · {activity.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 cursor-pointer transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {uploadingActivityId === activity.id ? '上传中...' : '修改海报'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePosterUpload(activity.id, e)}
                      className="hidden"
                    />
                  </label>
                  <span className="text-sm text-blue-600 font-medium">管理员</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
