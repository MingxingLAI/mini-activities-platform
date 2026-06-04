import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { activityAPI } from '../api';

export default function ActivityList() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [visibleItems, setVisibleItems] = useState([]);

  useEffect(() => {
    fetchActivities();
  }, [page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisibleItems(activities.map((_, index) => index));
    }, 100);
    return () => clearTimeout(timer);
  }, [activities]);

  const fetchActivities = async () => {
    try {
      const response = await activityAPI.list({ skip: page * 10, limit: 10 });
      if (response.data.length < 10) {
        setHasMore(false);
      }
      setActivities(prev => [...prev, ...response.data]);
      setLoading(false);
    } catch (err) {
      console.error('获取活动列表失败:', err);
      setLoading(false);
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

  if (loading && activities.length === 0) {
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
    <div className="space-y-8">
      <div className="text-center mb-12">
          <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-6">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-4xl font-light text-amber-800 tracking-tight mb-4">发现活动</h1>
          <p className="text-gray-500 text-lg">探索身边精彩的活动体验</p>
        </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activities.map((activity, index) => (
          <Link
            key={activity.id}
            to={`/activity/${activity.id}`}
            className={`group block bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all duration-500 transform hover:-translate-y-2 ${
              visibleItems.includes(index) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
            style={{ transitionDelay: `${index * 80}ms` }}
          >
            <div className="relative h-56 bg-gray-50 overflow-hidden">
              {activity.poster ? (
                <img
                  src={`data:image/jpeg;base64,${activity.poster}`}
                  alt={activity.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                  <svg className="w-20 h-20 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute top-4 right-4">
                <span className={`px-4 py-1.5 text-xs font-medium rounded-full backdrop-blur-sm ${
                  activity.remaining_spots > 0 
                    ? 'bg-white/90 text-gray-700' 
                    : 'bg-red-500 text-white'
                }`}>
                  {activity.remaining_spots > 0 ? `${activity.remaining_spots} 个名额` : '已满'}
                </span>
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-3 line-clamp-1 group-hover:text-gray-700 transition-colors">
                {activity.title}
              </h3>
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {formatDate(activity.start_time)}
                </div>
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {activity.location}
                </div>
              </div>
              <div className="mt-5 pt-5 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  {activity.registrations_count} / {activity.max_participants} 人已报名
                </span>
                <span className="text-sm font-medium text-gray-800 group-hover:text-gray-600 transition-colors flex items-center">
                  查看详情
                  <svg className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center mt-12">
          <button
            onClick={() => setPage(prev => prev + 1)}
            className="group px-8 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-300 font-medium flex items-center space-x-2"
          >
            <span>加载更多活动</span>
            <svg className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      )}

      {activities.length === 0 && !loading && (
        <div className="text-center py-20">
          <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
            <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-medium text-gray-900 mb-2">暂无活动</h3>
          <p className="text-gray-500">快来创建第一个精彩活动吧！</p>
        </div>
      )}
    </div>
  );
}