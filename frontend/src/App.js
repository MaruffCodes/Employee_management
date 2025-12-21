import React, { useState, createContext, useContext, useEffect } from 'react';
import axios from 'axios';
import {
  AlertCircle, Users, Calendar, Clock, FileText, LogOut,
  Menu, X, Sun, Moon, CheckCircle, User, Briefcase, Home
} from 'lucide-react';
import './App.css';

// API Configuration - CHANGE THIS TO PORT 5000
const API_URL = 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add auth token to requests
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

// Context for Authentication
const AuthContext = createContext();
const ThemeContext = createContext();

// Theme Provider
const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Auth Provider
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', authToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom Hooks
const useAuth = () => useContext(AuthContext);
const useTheme = () => useContext(ThemeContext);

// Login Component
const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('🔄 Attempting login to:', API_URL);
      console.log('📧 Email:', email);

      const response = await api.post('/auth/login', { email, password });

      console.log('✅ Login successful:', response.data);
      login(response.data.user, response.data.token);

    } catch (err) {
      console.error('❌ Login error:', err);
      console.error('📡 Error response:', err.response);

      let errorMessage = 'Login failed';

      if (err.response) {
        // Server responded with error
        errorMessage = err.response.data?.message || `Server error: ${err.response.status}`;
      } else if (err.request) {
        // Request made but no response
        errorMessage = 'Cannot connect to server. Is the backend running on port 5000?';
      } else {
        // Something else happened
        errorMessage = err.message;
      }

      setError(errorMessage);
      console.error('🔴 Final error message:', errorMessage);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <Briefcase size={48} />
          <h1>Employee Management System</h1>
          <p>Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="alert alert-error" style={{ marginBottom: '20px' }}>
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-credentials">
          <p><strong>Demo Credentials:</strong></p>
          <p>Admin: admin@company.com / admin123</p>
          <p>Team Lead: lead@company.com / lead123</p>
          <p>Employee: emp@company.com / emp123</p>
        </div>
      </div>
    </div>
  );
};

// Header Component
const Header = ({ onMenuToggle, isSidebarOpen }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-btn" onClick={onMenuToggle}>
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <h1>EMS</h1>
      </div>

      <div className="header-right">
        <button className="icon-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        <div className="user-info">
          <span className="user-name">{user?.name}</span>
          <span className="user-role">{user?.role?.replace('_', ' ')}</span>
        </div>

        <button className="icon-btn" onClick={logout} title="Logout">
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
};

// Sidebar Component
const Sidebar = ({ isOpen, activeTab, setActiveTab }) => {
  const { user } = useAuth();

  const menuItems = {
    admin: [
      { id: 'dashboard', icon: Home, label: 'Dashboard' },
      { id: 'users', icon: Users, label: 'Users' },
      { id: 'projects', icon: Briefcase, label: 'Projects' },
      { id: 'attendance', icon: Clock, label: 'Attendance' },
      { id: 'timesheets', icon: FileText, label: 'Timesheets' },
      { id: 'leaves', icon: Calendar, label: 'Leaves' },
      { id: 'tasks', icon: CheckCircle, label: 'Tasks' }
    ],
    team_lead: [
      { id: 'dashboard', icon: Home, label: 'Dashboard' },
      { id: 'projects', icon: Briefcase, label: 'My Projects' },
      { id: 'tasks', icon: CheckCircle, label: 'Tasks' },
      { id: 'attendance', icon: Clock, label: 'Team Attendance' },
      { id: 'timesheets', icon: FileText, label: 'My Timesheet' },
      { id: 'leaves', icon: Calendar, label: 'Leave Requests' }
    ],
    employee: [
      { id: 'dashboard', icon: Home, label: 'Dashboard' },
      { id: 'attendance', icon: Clock, label: 'My Attendance' },
      { id: 'timesheets', icon: FileText, label: 'Timesheets' },
      { id: 'leaves', icon: Calendar, label: 'Leaves' },
      { id: 'tasks', icon: CheckCircle, label: 'My Tasks' }
    ]
  };

  const items = menuItems[user?.role] || [];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <nav className="sidebar-nav">
        {items.map(item => (
          <button
            key={item.id}
            className={`sidebar-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

// Dashboard Component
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
      if (user.role === 'admin' || user.role === 'team_lead') {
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

// Users Management Component
const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="content-section">
      <div className="section-header">
        <h2>User Management</h2>
        <button className="btn btn-primary">Add User</button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td><span className="badge">{user.role}</span></td>
                <td><span className={`status-badge status-${user.status}`}>{user.status}</span></td>
                <td>
                  <button className="btn-sm">Edit</button>
                  <button className="btn-sm btn-danger">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Attendance Component
const AttendanceManagement = () => {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [todayStatus, setTodayStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [attendanceRes, statusRes] = await Promise.all([
        api.get('/attendance/my-attendance'),
        api.get('/attendance/today-status')
      ]);
      setAttendance(attendanceRes.data);
      setTodayStatus(statusRes.data);
    } catch (error) {
      console.error('Error loading attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkIn = async () => {
    try {
      await api.post('/attendance/mark-in');
      alert('Marked in successfully!');
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error marking in');
    }
  };

  const handleMarkOut = async () => {
    try {
      await api.post('/attendance/mark-out');
      alert('Marked out successfully!');
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error marking out');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="content-section">
      <h2>Attendance</h2>

      {user?.role === 'employee' && todayStatus && (
        <div className="attendance-actions">
          <button
            className="btn btn-success"
            onClick={handleMarkIn}
            disabled={todayStatus.markedIn}
          >
            <Clock size={20} />
            {todayStatus.markedIn ? 'Marked In' : 'Mark In'}
          </button>
          <button
            className="btn btn-warning"
            onClick={handleMarkOut}
            disabled={!todayStatus.markedIn || todayStatus.markedOut || !todayStatus.timesheetSubmitted}
            title={!todayStatus.timesheetSubmitted ? 'Submit timesheet first' : ''}
          >
            <Clock size={20} />
            {todayStatus.markedOut ? 'Marked Out' : 'Mark Out'}
          </button>
          {!todayStatus.timesheetSubmitted && todayStatus.markedIn && (
            <p className="warning-text">⚠️ Submit today's timesheet before marking out</p>
          )}
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Mark In</th>
              <th>Mark Out</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {attendance.map(record => (
              <tr key={record.id}>
                <td>{new Date(record.date).toLocaleDateString()}</td>
                <td>{record.mark_in || '-'}</td>
                <td>{record.mark_out || '-'}</td>
                <td><span className="status-badge status-active">{record.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Timesheet Component
const TimesheetManagement = () => {
  const { user } = useAuth();
  const [timesheets, setTimesheets] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    project_id: '',
    hours: '',
    description: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const timesheetEndpoint = (user.role === 'admin' || user.role === 'team_lead')
        ? '/timesheets/all'
        : '/timesheets/my-timesheets';

      const [timesheetsRes, projectsRes] = await Promise.all([
        api.get(timesheetEndpoint),
        api.get('/projects')
      ]);
      setTimesheets(timesheetsRes.data);
      setProjects(projectsRes.data);
    } catch (error) {
      console.error('Error loading timesheets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/timesheets', formData);
      alert('Timesheet submitted successfully!');
      setShowForm(false);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        project_id: '',
        hours: '',
        description: ''
      });
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error submitting timesheet');
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(`/timesheets/${id}/approve`);
      alert('Timesheet approved!');
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error approving timesheet');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this timesheet?')) return;
    try {
      await api.put(`/timesheets/${id}/reject`);
      alert('Timesheet rejected!');
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error rejecting timesheet');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this timesheet?')) return;
    try {
      await api.delete(`/timesheets/${id}`);
      alert('Timesheet deleted!');
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error deleting timesheet');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="content-section">
      <div className="section-header">
        <h2>Timesheets</h2>
        {user.role === 'employee' && (
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Timesheet'}
          </button>
        )}
      </div>

      {showForm && user.role === 'employee' && (
        <div className="form-card">
          <h3>Submit Timesheet</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Date *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  max={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <div className="form-group">
                <label>Project *</label>
                <select
                  value={formData.project_id}
                  onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                  required
                >
                  <option value="">Select Project</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Hours *</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="24"
                  value={formData.hours}
                  onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                  placeholder="e.g., 8"
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Description *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your work for the day..."
                rows="4"
                required
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Submit Timesheet</button>
              <button type="button" className="btn" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              {(user.role === 'admin' || user.role === 'team_lead') && <th>Employee</th>}
              <th>Date</th>
              <th>Project</th>
              <th>Hours</th>
              <th>Description</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {timesheets.length === 0 ? (
              <tr>
                <td colSpan={(user.role === 'admin' || user.role === 'team_lead') ? "7" : "6"}
                  style={{ textAlign: 'center', padding: '40px' }}>
                  No timesheets found
                </td>
              </tr>
            ) : (
              timesheets.map(ts => (
                <tr key={ts.id}>
                  {(user.role === 'admin' || user.role === 'team_lead') && (
                    <td><strong>{ts.user_name}</strong></td>
                  )}
                  <td>{new Date(ts.date).toLocaleDateString()}</td>
                  <td>{ts.project_name || 'N/A'}</td>
                  <td>{ts.hours}h</td>
                  <td style={{ maxWidth: '250px' }}>{ts.description}</td>
                  <td>
                    <span className={`status-badge status-${ts.status}`}>
                      {ts.status}
                    </span>
                  </td>
                  <td>
                    {(user.role === 'admin' || user.role === 'team_lead') && ts.status === 'pending' && (
                      <>
                        <button
                          className="btn-sm btn-success"
                          onClick={() => handleApprove(ts.id)}
                          style={{ backgroundColor: 'var(--success)', color: 'white' }}
                        >
                          ✓ Approve
                        </button>
                        <button
                          className="btn-sm btn-danger"
                          onClick={() => handleReject(ts.id)}
                        >
                          ✗ Reject
                        </button>
                      </>
                    )}
                    {user.role === 'employee' && ts.status === 'pending' && (
                      <button
                        className="btn-sm btn-danger"
                        onClick={() => handleDelete(ts.id)}
                      >
                        🗑️ Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Leave Management Component
const LeaveManagement = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [balance, setBalance] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    type: 'vacation',
    reason: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const leaveEndpoint = (user.role === 'admin' || user.role === 'team_lead')
        ? '/leaves/all'
        : '/leaves/my-leaves';

      const requests = [api.get(leaveEndpoint)];

      if (user.role === 'employee') {
        requests.push(api.get('/leaves/balance'));
      }

      const responses = await Promise.all(requests);
      setLeaves(responses[0].data);

      if (responses.length > 1) {
        setBalance(responses[1].data);
      }
    } catch (error) {
      console.error('Error loading leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leaves', formData);
      alert('Leave application submitted successfully!');
      setShowForm(false);
      setFormData({ start_date: '', end_date: '', type: 'vacation', reason: '' });
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error applying for leave');
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(`/leaves/${id}/approve`);
      alert('Leave approved!');
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error approving leave');
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Please enter rejection reason:');
    if (!reason) return;

    try {
      await api.put(`/leaves/${id}/reject`, { rejection_reason: reason });
      alert('Leave rejected!');
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error rejecting leave');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to withdraw this leave application?')) return;
    try {
      await api.delete(`/leaves/${id}`);
      alert('Leave application withdrawn!');
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error deleting leave');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="content-section">
      <div className="section-header">
        <h2>Leave Management</h2>
        {user.role === 'employee' && (
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Apply Leave'}
          </button>
        )}
      </div>

      {balance && user.role === 'employee' && (
        <div className="leave-balance">
          <div className="balance-card">
            <h4>Annual Leave</h4>
            <p className="balance-days">{balance.annual} days</p>
          </div>
          <div className="balance-card">
            <h4>Sick Leave</h4>
            <p className="balance-days">{balance.sick} days</p>
          </div>
          <div className="balance-card">
            <h4>Total Available</h4>
            <p className="balance-days">{balance.total} days</p>
          </div>
        </div>
      )}

      {showForm && user.role === 'employee' && (
        <div className="form-card">
          <h3>Apply for Leave</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Start Date *</label>
                <input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Date *</label>
                <input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  min={formData.start_date || new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Leave Type *</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                required
              >
                <option value="vacation">Vacation Leave</option>
                <option value="sick">Sick Leave</option>
                <option value="personal">Personal Leave</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Reason *</label>
              <textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Please provide reason for leave..."
                rows="4"
                required
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Submit Application</button>
              <button type="button" className="btn" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              {(user.role === 'admin' || user.role === 'team_lead') && <th>Employee</th>}
              <th>Start Date</th>
              <th>End Date</th>
              <th>Type</th>
              <th>Days</th>
              <th>Reason</th>
              <th>Status</th>
              {(user.role === 'admin' || user.role === 'team_lead') && <th>Approved By</th>}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaves.length === 0 ? (
              <tr>
                <td colSpan={(user.role === 'admin' || user.role === 'team_lead') ? "9" : "7"}
                  style={{ textAlign: 'center', padding: '40px' }}>
                  No leave applications found
                </td>
              </tr>
            ) : (
              leaves.map(leave => (
                <tr key={leave.id}>
                  {(user.role === 'admin' || user.role === 'team_lead') && (
                    <td><strong>{leave.user_name}</strong></td>
                  )}
                  <td>{new Date(leave.start_date).toLocaleDateString()}</td>
                  <td>{new Date(leave.end_date).toLocaleDateString()}</td>
                  <td><span className="badge">{leave.type}</span></td>
                  <td><strong>{leave.days}</strong></td>
                  <td style={{ maxWidth: '200px' }}>{leave.reason}</td>
                  <td>
                    <span className={`status-badge status-${leave.status === 'approved' ? 'active' :
                      leave.status === 'rejected' ? 'inactive' : 'pending'
                      }`}>
                      {leave.status}
                    </span>
                  </td>
                  {(user.role === 'admin' || user.role === 'team_lead') && (
                    <td>{leave.approved_by_name || '-'}</td>
                  )}
                  <td>
                    {(user.role === 'admin' || user.role === 'team_lead') && leave.status === 'pending' && (
                      <>
                        <button
                          className="btn-sm btn-success"
                          onClick={() => handleApprove(leave.id)}
                          style={{ backgroundColor: 'var(--success)', color: 'white' }}
                        >
                          ✓ Approve
                        </button>
                        <button
                          className="btn-sm btn-danger"
                          onClick={() => handleReject(leave.id)}
                        >
                          ✗ Reject
                        </button>
                      </>
                    )}
                    {user.role === 'employee' && leave.status === 'pending' && (
                      <button
                        className="btn-sm btn-danger"
                        onClick={() => handleDelete(leave.id)}
                      >
                        🗑️ Withdraw
                      </button>
                    )}
                    {leave.status === 'rejected' && leave.rejection_reason && (
                      <button
                        className="btn-sm"
                        onClick={() => alert(`Rejection Reason: ${leave.rejection_reason}`)}
                      >
                        ℹ️ View Reason
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
// Projects Component with Full CRUD
const ProjectsManagement = () => {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    team_lead_id: '',
    status: 'active'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [projectsRes, usersRes] = await Promise.all([
        api.get('/projects'),
        api.get('/users')
      ]);
      setProjects(projectsRes.data);
      setUsers(usersRes.data.filter(u => u.role === 'team_lead' || u.role === 'admin'));
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Error loading projects');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProject) {
        await api.put(`/projects/${editingProject.id}`, formData);
        alert('Project updated successfully!');
      } else {
        await api.post('/projects', formData);
        alert('Project created successfully!');
      }
      setShowForm(false);
      setEditingProject(null);
      setFormData({ name: '', description: '', team_lead_id: '', status: 'active' });
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving project');
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      name: project.name,
      description: project.description,
      team_lead_id: project.team_lead_id || '',
      status: project.status
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;

    try {
      await api.delete(`/projects/${id}`);
      alert('Project deleted successfully!');
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error deleting project');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProject(null);
    setFormData({ name: '', description: '', team_lead_id: '', status: 'active' });
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="content-section">
      <div className="section-header">
        <h2>Projects</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : '+ Add Project'}
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h3>{editingProject ? 'Edit Project' : 'Create New Project'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Project Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter project name"
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter project description"
                rows="3"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Team Lead</label>
                <select
                  value={formData.team_lead_id}
                  onChange={(e) => setFormData({ ...formData, team_lead_id: e.target.value })}
                >
                  <option value="">Select Team Lead</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="on_hold">On Hold</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingProject ? 'Update Project' : 'Create Project'}
              </button>
              <button type="button" className="btn" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Project Name</th>
              <th>Description</th>
              <th>Team Lead</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>
                  No projects found. Create your first project!
                </td>
              </tr>
            ) : (
              projects.map(project => (
                <tr key={project.id}>
                  <td><strong>{project.name}</strong></td>
                  <td>{project.description || '-'}</td>
                  <td>{project.team_lead_name || 'Unassigned'}</td>
                  <td>
                    <span className={`status-badge status-${project.status === 'active' ? 'active' : 'pending'}`}>
                      {project.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn-sm"
                      onClick={() => handleEdit(project)}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className="btn-sm btn-danger"
                      onClick={() => handleDelete(project.id)}
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
// Tasks Component
const TasksManagement = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project_id: '',
    assigned_to: '',
    due_date: '',
    status: 'pending'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const requests = [api.get('/tasks')];

      if (user.role === 'admin' || user.role === 'team_lead') {
        requests.push(api.get('/projects'));
        requests.push(api.get('/users'));
      }

      const responses = await Promise.all(requests);
      setTasks(responses[0].data);

      if (responses.length > 1) {
        setProjects(responses[1].data);
        setUsers(responses[2].data.filter(u => u.role === 'employee'));
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask.id}`, formData);
        alert('Task updated successfully!');
      } else {
        await api.post('/tasks', formData);
        alert('Task created successfully!');
      }

      setShowForm(false);
      setEditingTask(null);
      setFormData({
        title: '',
        description: '',
        project_id: '',
        assigned_to: '',
        due_date: '',
        status: 'pending'
      });
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving task');
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      project_id: task.project_id || '',
      assigned_to: task.assigned_to || '',
      due_date: task.due_date || '',
      status: task.status
    });
    setShowForm(true);
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating task status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await api.delete(`/tasks/${id}`);
      alert('Task deleted successfully!');
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error deleting task');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingTask(null);
    setFormData({
      title: '',
      description: '',
      project_id: '',
      assigned_to: '',
      due_date: '',
      status: 'pending'
    });
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="content-section">
      <div className="section-header">
        <h2>Tasks</h2>
        {(user.role === 'admin' || user.role === 'team_lead') && (
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Task'}
          </button>
        )}
      </div>

      {showForm && (user.role === 'admin' || user.role === 'team_lead') && (
        <div className="form-card">
          <h3>{editingTask ? 'Edit Task' : 'Create New Task'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Task Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter task title"
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter task description"
                rows="3"
              />
            </div>

            <div className="form-row">
              <div className="form-group">Continue23:18<label>Project</label>
                <select
                  value={formData.project_id}
                  onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                >
                  <option value="">Select Project (Optional)</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Assign To</label>
                <select
                  value={formData.assigned_to}
                  onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
                >
                  <option value="">Select Employee (Optional)</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Due Date</label>
                <input
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingTask ? 'Update Task' : 'Create Task'}
              </button>
              <button type="button" className="btn" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Task</th>
              <th>Project</th>
              {user.role !== 'employee' && <th>Assigned To</th>}
              <th>Due Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={user.role !== 'employee' ? "6" : "5"} style={{ textAlign: 'center', padding: '40px' }}>
                  No tasks found
                </td>
              </tr>
            ) : (
              tasks.map(task => (
                <tr key={task.id}>
                  <td>
                    <strong>{task.title}</strong>
                    {task.description && (
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        {task.description.substring(0, 50)}{task.description.length > 50 ? '...' : ''}
                      </div>
                    )}
                  </td>
                  <td>{task.project_name || '-'}</td>
                  {user.role !== 'employee' && <td>{task.assigned_to_name || 'Unassigned'}</td>}
                  <td>{task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No deadline'}</td>
                  <td>
                    {user.role === 'employee' ? (
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          border: '1px solid var(--border-color)',
                          backgroundColor: 'var(--bg-primary)',
                          color: 'var(--text-primary)',
                          fontSize: '12px'
                        }}
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    ) : (
                      <span className={`status-badge status-${task.status === 'completed' ? 'active' :
                        task.status === 'in_progress' ? 'pending' : 'inactive'
                        }`}>
                        {task.status.replace('_', ' ')}
                      </span>
                    )}
                  </td>
                  <td>
                    {(user.role === 'admin' || user.role === 'team_lead') && (
                      <>
                        <button className="btn-sm" onClick={() => handleEdit(task)}>
                          ✏️ Edit
                        </button>
                        <button className="btn-sm btn-danger" onClick={() => handleDelete(task.id)}>
                          🗑️ Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
// Main Layout Component
const Layout = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'users': return <UsersManagement />;
      case 'projects': return <ProjectsManagement />;
      case 'attendance': return <AttendanceManagement />;
      case 'timesheets': return <TimesheetManagement />;
      case 'leaves': return <LeaveManagement />;
      case 'tasks': return <TasksManagement />;
      default: return <Dashboard />;
    }
  };
  return (
    <div className="app-container">
      <Header onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} isSidebarOpen={isSidebarOpen} />
      <div className="main-layout">
        <Sidebar isOpen={isSidebarOpen} activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="main-content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};
// Main App Component
const App = () => {
  const { user } = useAuth();
  return (
    <div className="app">
      {!user ? <Login /> : <Layout />}
    </div>
  );
};
// Root Component
export default function Root() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ThemeProvider>
  );
}
