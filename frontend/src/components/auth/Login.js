import React, { useState } from 'react';
import { AlertCircle, Briefcase } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../utils/api';

const API_URL = 'http://localhost:5001/api';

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
        errorMessage = err.response.data?.message || `Server error: ${err.response.status}`;
      } else if (err.request) {
        errorMessage = 'Cannot connect to server. Is the backend running on port 5000?';
      } else {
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

export default Login;