import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../utils/api';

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

export default AttendanceManagement;