import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Login from './components/Login';
import Register from './components/Register';
import ActivityList from './components/ActivityList';
import ActivityDetail from './components/ActivityDetail';
import CreateActivity from './components/CreateActivity';
import Profile from './components/Profile';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser && savedUser !== 'undefined') {
      try {
        const parsedUser = JSON.parse(savedUser);
        if (parsedUser && typeof parsedUser === 'object') {
          setUser(parsedUser);
        }
      } catch (e) {
        console.error('Failed to parse user from localStorage:', e);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-white">
        <Header user={user} setUser={setUser} />
        <main className="max-w-5xl mx-auto px-6 py-12">
          <Routes>
            <Route path="/" element={<ActivityList />} />
            <Route path="/login" element={<Login setUser={setUser} />} />
            <Route path="/register" element={<Register />} />
            <Route path="/activity/:id" element={<ActivityDetail user={user} />} />
            <Route path="/create" element={<CreateActivity user={user} />} />
            <Route path="/profile" element={<Profile user={user} />} />
          </Routes>
        </main>
        <footer className="bg-gray-50 border-t border-gray-100 mt-12">
          <div className="max-w-5xl mx-auto px-6 py-8">
            <div className="flex items-center justify-between">
              <p className="text-gray-400 text-sm">活动平台 © 2024</p>
              <p className="text-gray-400 text-sm">简约设计</p>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;