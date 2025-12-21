import React, { useState, useEffect } from 'react';
import { Users, Briefcase, Calendar, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../utils/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    users: 0,
    projects: 0,
    pendingLeaves: 0,
    todayAttendance: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      if (user.role === 'admin') {
        const [usersRes, projectsRes, leavesRes] = await Promise.all([
          api.get('/users'),
          api.get('/projects'),
          api.get('/leaves/all')
        ]);

        setStats({
          users: usersRes.data.length,
          projects: projectsRes.data.length,
          pendingLeaves: leavesRes.data.filter(l => l.status === 'pending').length,
          todayAttendance: 0
        });
      }
    } catch (error) {
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="content-section">
      <h2>Dashboard</h2>
      <p className="section-subtitle">Welcome back, {user?.name}!</p>

      <div className="stats-grid">
        <div className="stat-card">
          <Users size={32} />
          <div>
            <h3>{stats.users}</h3>
            <p>Total Users</p>
          </div>
        </div>

        <div className="stat-card">
          <Briefcase size={32} />
          <div>
            <h3>{stats.projects}</h3>
            <p>Active Projects</p>
          </div>
        </div>

        <div className="stat-card">
          <Calendar size={32} />
          <div>
            <h3>{stats.pendingLeaves}</h3>
            <p>Pending Leaves</p>
          </div>
        </div>

        <div className="stat-card">
          <Clock size={32} />
          <div>
            <h3>{stats.todayAttendance}</h3>
            <p>Today's Attendance</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;