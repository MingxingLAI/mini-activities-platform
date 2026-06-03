import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { activityAPI } from '../api';

export default function ActivityList() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, [page]);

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
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {activities.map((activity) => (
        <div
          key={activity.id}
          className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
        >
          <div className="h-48 bg-gray-200 flex items-center justify-center">
            {activity.poster ? (
              <img
                src={`data:image/jpeg;base64,${activity.poster}`}
                alt={activity.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-gray-400 text-center">
                <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>暂无海报</span>
              </div>
            )}
          </div>
          <div className="p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2 truncate">
              {activity.title}
            </h3>
            <div className="text-sm text-gray-600 mb-2">
              <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {formatDate(activity.start_time)}
            </div>
            <div className="text-sm text-gray-600 mb-2">
              <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {activity.location}
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">
                剩余名额: <span className={`font-semibold ${activity.remaining_spots > 0 ? 'text-blue-600' : 'text-red-600'}`}>{activity.remaining_spots}</span>
                <span className="text-gray-400">/ {activity.max_participants}</span>
              </span>
              <Link
                to={`/activity/${activity.id}`}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                查看详情 →
              </Link>
            </div>
          </div>
        </div>
      ))}
      {hasMore && (
        <div className="col-span-full flex justify-center mt-8">
          <button
            onClick={() => setPage(prev => prev + 1)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
          >
            加载更多
          </button>
        </div>
      )}
      {activities.length === 0 && !loading && (
        <div className="col-span-full text-center py-16 text-gray-500">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p>暂无活动</p>
        </div>
      )}
    </div>
  );
}
