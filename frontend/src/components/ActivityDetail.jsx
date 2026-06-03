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
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p>活动不存在</p>
      </div>
    );
  }

  const remainingSpots = activity.max_participants - registrationCount;

  return (
    <div className="max-w-4xl mx-auto">
      {message && (
        <div className={`fixed top-20 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg z-50 ${
          message.includes('成功') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {message}
        </div>
      )}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="h-80 bg-gray-200">
          {activity.poster ? (
            <img
              src={`data:image/jpeg;base64,${activity.poster}`}
              alt={activity.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">{activity.title}</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="flex items-center text-gray-600">
              <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{formatDate(activity.start_time)}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{activity.location}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>人数上限: {activity.max_participants} 人</span>
            </div>
            <div className="flex items-center text-gray-600">
              <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>已报名: {registrationCount} 人</span>
            </div>
          </div>
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-blue-800 font-semibold">剩余名额</span>
              <span className="text-2xl font-bold text-blue-600">{remainingSpots}</span>
            </div>
            <div className="w-full bg-blue-200 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all"
                style={{ width: `${(registrationCount / activity.max_participants) * 100}%` }}
              ></div>
            </div>
          </div>
          {activity.description && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">活动描述</h3>
              <p className="text-gray-600 whitespace-pre-wrap">{activity.description}</p>
            </div>
          )}
          <div className="flex justify-end">
            {registered ? (
              <button
                onClick={handleCancel}
                className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
              >
                取消报名
              </button>
            ) : (
              <button
                onClick={handleRegister}
                disabled={remainingSpots <= 0}
                className={`font-semibold py-2 px-6 rounded-lg transition-colors ${
                  remainingSpots > 0
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {remainingSpots > 0 ? '立即报名' : '名额已满'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
