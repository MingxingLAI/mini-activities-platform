import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { activityAPI } from '../api';

export default function CreateActivity({ user }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_time: '',
    location: '',
    max_participants: 50,
  });
  const [poster, setPoster] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const activityData = {
        ...formData,
        creator_id: user.id,
      };
      const response = await activityAPI.create(activityData);

      if (poster) {
        const formData = new FormData();
        formData.append('file', poster);
        await activityAPI.uploadPoster(response.data.id, formData);
      }

      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || '创建活动失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePosterChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPoster(file);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-light text-amber-800 tracking-tight mb-2">发布活动</h1>
        <p className="text-gray-500">创建一个精彩的活动，与他人分享</p>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl p-8">
        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">活动名称 *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors bg-gray-50 hover:bg-white"
              placeholder="请输入活动名称"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">活动时间 *</label>
            <input
              type="datetime-local"
              value={formData.start_time}
              onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors bg-gray-50 hover:bg-white"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">活动地点 *</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors bg-gray-50 hover:bg-white"
              placeholder="请输入活动地点"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">人数上限 *</label>
            <input
              type="number"
              min="1"
              value={formData.max_participants}
              onChange={(e) => setFormData({ ...formData, max_participants: parseInt(e.target.value) })}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors bg-gray-50 hover:bg-white"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">活动海报</label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePosterChange}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 hover:bg-white cursor-pointer"
            />
            {poster && (
              <div className="mt-2 text-sm text-gray-500">
                已选择: {poster.name}
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">活动描述</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors bg-gray-50 hover:bg-white"
              rows="4"
              placeholder="请输入活动描述"
            ></textarea>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? '发布中...' : '发布活动'}
          </button>
        </form>
      </div>
    </div>
  );
}