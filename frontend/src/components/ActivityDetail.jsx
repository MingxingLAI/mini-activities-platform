import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { activityAPI, registrationAPI } from '../api';

export default function ActivityDetail({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registered, setRegistered] = useState(false);
  const [registrationCount, setRegistrationCount] = useState(0);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchActivity();
    fetchRegistrationStatus();
  }, [id, user]);

  const fetchActivity = async () => {
    try {
      const response = await activityAPI.get(id);
      setActivity(response.data);
      setLoading(false);
    } catch (err) {
      console.error('获取活动详情失败:', err);
      setLoading(false);
    }
  };

  const fetchRegistrationStatus = async () => {
    if (!user) return;
    try {
      const response = await registrationAPI.getUserRegistrations(user.id);
      const userRegistrations = response.data;
      setRegistered(userRegistrations.some(r => r.activity_id === parseInt(id)));

      const activityResponse = await registrationAPI.getActivityRegistrations(id);
      setRegistrationCount(activityResponse.data.length);
    } catch (err) {
      console.error('获取报名状态失败:', err);
    }
  };

  const handleRegister = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await registrationAPI.create({ activity_id: parseInt(id), user_id: user.id });
      setRegistered(true);
      setRegistrationCount(prev => prev + 1);
      setMessage('报名成功！');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err.response?.data?.detail || '报名失败');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleCancel = async () => {
    try {
      await registrationAPI.cancelByUser(id, user.id);
      setRegistered(false);
      setRegistrationCount(prev => prev - 1);
      setMessage('取消报名成功！');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err.response?.data?.detail || '取消报名失败');
      setTimeout(() => setMessage(''), 3000);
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

  if (!activity) {
    return (
      <div className="text-center py-20">
        <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
          <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-xl font-medium text-gray-900 mb-2">活动不存在</h3>
        <p className="text-gray-500">您查找的活动不存在。</p>
      </div>
    );
  }

  const remainingSpots = activity.max_participants - registrationCount;

  return (
    <div className="max-w-4xl mx-auto">
      {message && (
        <div className={`fixed top-20 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-xl shadow-lg z-50 animate-fade-in ${
          message.includes('成功') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="relative h-80 bg-gray-50">
          {activity.poster ? (
            <img
              src={`data:image/jpeg;base64,${activity.poster}`}
              alt={activity.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
              <svg className="w-24 h-24 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
          <div className="absolute top-5 right-5">
            <span className={`px-4 py-2 text-sm font-medium rounded-full backdrop-blur-md ${
              remainingSpots > 0 
                ? 'bg-white/90 text-gray-800' 
                : 'bg-red-500 text-white'
            }`}>
              {remainingSpots > 0 ? `${remainingSpots} 个名额` : '已满'}
            </span>
          </div>
        </div>

        <div className="p-8">
          <h1 className="text-3xl font-light text-gray-900 tracking-tight mb-2">{activity.title}</h1>
          <p className="text-gray-500 text-sm mb-6">由管理员创建</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            <div className="group flex items-start space-x-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-gray-200 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">活动时间</p>
                <p className="text-gray-900 font-medium">{formatDate(activity.start_time)}</p>
              </div>
            </div>

            <div className="group flex items-start space-x-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-gray-200 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">活动地点</p>
                <p className="text-gray-900 font-medium">{activity.location}</p>
              </div>
            </div>

            <div className="group flex items-start space-x-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-gray-200 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">人数上限</p>
                <p className="text-gray-900 font-medium">{activity.max_participants} 人</p>
              </div>
            </div>

            <div className="group flex items-start space-x-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-gray-200 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">已报名</p>
                <p className="text-gray-900 font-medium">{registrationCount} 人</p>
              </div>
            </div>
          </div>

          <div className="mb-8 p-6 bg-gray-50 rounded-xl">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-medium text-gray-700">剩余名额</span>
              <span className="text-xl font-semibold text-gray-900">{remainingSpots} 个名额</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-700 ease-out ${
                  remainingSpots <= activity.max_participants * 0.2 ? 'bg-red-500' : 'bg-gray-800'
                }`}
                style={{ width: `${(registrationCount / activity.max_participants) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-400">
              <span>已报名 {registrationCount} 人</span>
              <span>上限 {activity.max_participants} 人</span>
            </div>
          </div>

          {activity.description && (
            <div className="mb-8">
              <h3 className="text-lg font-medium text-gray-900 mb-3">活动描述</h3>
              <p className="text-gray-600 leading-relaxed whitespace-pre-wrap bg-gray-50 p-4 rounded-xl">
                {activity.description}
              </p>
            </div>
          )}

          <div className="flex justify-end">
            {registered ? (
              <button
                onClick={handleCancel}
                className="group px-8 py-3.5 border border-red-200 text-red-600 font-medium rounded-xl hover:bg-red-50 hover:border-red-300 transition-all duration-300 flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>取消报名</span>
              </button>
            ) : (
              <button
                onClick={handleRegister}
                disabled={remainingSpots <= 0}
                className={`group px-8 py-3.5 font-medium rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                  remainingSpots > 0
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700 hover:shadow-lg hover:scale-105'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span>{remainingSpots > 0 ? '立即报名' : '名额已满'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}