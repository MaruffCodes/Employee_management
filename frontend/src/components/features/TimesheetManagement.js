import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const TimesheetManagement = () => {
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
      const [timesheetsRes, projectsRes] = await Promise.all([
        api.get('/timesheets/my-timesheets'),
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
      setFormData({ date: new Date().toISOString().split('T')[0], project_id: '', hours: '', description: '' });
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error submitting timesheet');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="content-section">
      <div className="section-header">
        <h2>Timesheets</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add Timesheet'}
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h3>Submit Timesheet</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Project</label>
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
                <label>Hours</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={formData.hours}
                  onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Submit</button>
              <button type="button" className="btn" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Project</th>
              <th>Hours</th>
              <th>Description</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {timesheets.map(ts => (
              <tr key={ts.id}>
                <td>{new Date(ts.date).toLocaleDateString()}</td>
                <td>{ts.project_name || 'N/A'}</td>
                <td>{ts.hours}</td>
                <td>{ts.description}</td>
                <td>
                  <span className={`status-badge status-${ts.status}`}>
                    {ts.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TimesheetManagement;