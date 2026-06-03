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
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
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
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          发布活动
        </h2>
        {error && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg mb-4 text-center">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">活动名称 *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请输入活动名称"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">活动时间 *</label>
            <input
              type="datetime-local"
              value={formData.start_time}
              onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">活动地点 *</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请输入活动地点"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">人数上限 *</label>
            <input
              type="number"
              min="1"
              value={formData.max_participants}
              onChange={(e) => setFormData({ ...formData, max_participants: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">活动海报</label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePosterChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
            {poster && (
              <div className="mt-2 text-sm text-gray-500">
                已选择: {poster.name}
              </div>
            )}
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 mb-2">活动描述</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="4"
              placeholder="请输入活动描述"
            ></textarea>
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            发布活动
          </button>
        </form>
      </div>
    </div>
  );
}
