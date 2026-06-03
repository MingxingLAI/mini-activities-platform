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
      <div className="min-h-screen bg-gray-100">
        <Header user={user} setUser={setUser} />
        <main className="max-w-6xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<ActivityList />} />
            <Route path="/login" element={<Login setUser={setUser} />} />
            <Route path="/register" element={<Register />} />
            <Route path="/activity/:id" element={<ActivityDetail user={user} />} />
            <Route path="/create" element={<CreateActivity user={user} />} />
            <Route path="/profile" element={<Profile user={user} />} />
          </Routes>
        </main>
        <footer className="bg-gray-800 text-white text-center py-4 mt-8">
          <p className="text-gray-400">校园活动平台 © 2024</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
