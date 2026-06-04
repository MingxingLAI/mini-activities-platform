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
      <div className="text-center py-20">
        <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
          <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h3 className="text-xl font-medium text-gray-900 mb-2">请先登录</h3>
        <p className="text-gray-500">登录后查看您的活动</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="relative">
          <div className="w-10 h-10 border-2 border-gray-200 rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-10 h-10 border-2 border-transparent border-t-gray-800 rounded-full animate-spin" style={{ animationDuration: '1s' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl border border-gray-100 p-8 mb-6">
        <div className="flex items-center space-x-6">
          <div className="w-24 h-24 bg-gradient-to-br from-gray-700 to-gray-900 rounded-2xl flex items-center justify-center shadow-lg">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-light text-gray-900 tracking-tight">{user.nickname}</h2>
            <p className="text-gray-500 mt-1">@{user.username}</p>
            <p className="text-gray-400 text-sm mt-1">用户 ID: {user.id}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
        <h3 className="text-xl font-medium text-gray-900 mb-5 flex items-center">
          <svg className="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          我报名的活动 ({registrations.length})
        </h3>
        {registrations.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-gray-500">暂无报名记录</p>
          </div>
        ) : (
          <div className="space-y-4">
            {registrations.map((reg) => (
              <div 
                key={reg.id} 
                className="group flex items-center justify-between p-5 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all duration-300"
              >
                <div className="flex items-center space-x-4">
                  <div className="relative w-14 h-14 bg-gray-200 rounded-xl overflow-hidden">
                    {reg.activity?.poster ? (
                      <img
                        src={`data:image/jpeg;base64,${reg.activity.poster}`}
                        alt={reg.activity.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">
                      <Link to={`/activity/${reg.activity_id}`} className="hover:text-gray-600 transition-colors">
                        {reg.activity?.title || '活动已删除'}
                      </Link>
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">{formatDate(reg.activity?.start_time)}</p>
                  </div>
                </div>
                <span className="px-4 py-1.5 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                  已报名
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="text-xl font-medium text-gray-900 mb-5 flex items-center">
          <svg className="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          我创建的活动 ({activities.length})
        </h3>
        {activities.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <p className="text-gray-500">暂无创建的活动</p>
            <Link 
              to="/create" 
              className="inline-block mt-3 text-gray-700 font-medium hover:text-gray-900 transition-colors"
            >
              创建第一个活动
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div 
                key={activity.id} 
                className="group flex items-center justify-between p-5 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all duration-300"
              >
                <div className="flex items-center space-x-4">
                  <div className="relative w-14 h-14 bg-gray-200 rounded-xl overflow-hidden group-hover:ring-2 group-hover:ring-gray-300 transition-all">
                    {activity.poster ? (
                      <img
                        src={`data:image/jpeg;base64,${activity.poster}`}
                        alt={activity.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePosterUpload(activity.id, e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">
                      <Link to={`/activity/${activity.id}`} className="hover:text-gray-600 transition-colors">
                        {activity.title}
                      </Link>
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">{formatDate(activity.start_time)} · {activity.location}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <label className="flex items-center space-x-1.5 text-gray-600 hover:text-gray-800 text-sm font-medium cursor-pointer transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{uploadingActivityId === activity.id ? '上传中...' : '修改海报'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePosterUpload(activity.id, e)}
                      className="hidden"
                    />
                  </label>
                  <span className="px-3 py-1 bg-gray-200 text-gray-700 text-xs font-medium rounded-full">
                    管理员
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}