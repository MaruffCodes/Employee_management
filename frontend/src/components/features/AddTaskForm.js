import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const AddTaskForm = ({ onClose, onTaskAdded }) => {
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    project_id: '',
    assigned_to: '',
    due_date: '',
  });
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch users and projects for dropdowns
    const fetchData = async () => {
      try {
        const usersResponse = await api.get('/users');
        const projectsResponse = await api.get('/projects');
        setUsers(usersResponse.data);
        setProjects(projectsResponse.data);
      } catch (err) {
        setError('Failed to load users or projects.');
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTaskData({ ...taskData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tasks', taskData);
      onTaskAdded();
    } catch (err) {
      setError('Failed to add task. Please check the details.');
      console.error(err);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Add New Task</h2>
          <button onClick={onClose} className="close-button">&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              id="title"
              name="title"
              value={taskData.title}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={taskData.description}
              onChange={handleChange}
            ></textarea>
          </div>
          <div className="form-group">
            <label htmlFor="project_id">Project</label>
            <select
              id="project_id"
              name="project_id"
              value={taskData.project_id}
              onChange={handleChange}
              required
            >
              <option value="">Select Project</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="assigned_to">Assign To</label>
            <select
              id="assigned_to"
              name="assigned_to"
              value={taskData.assigned_to}
              onChange={handleChange}
              required
            >
              <option value="">Select User</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="due_date">Due Date</label>
            <input
              type="date"
              id="due_date"
              name="due_date"
              value={taskData.due_date}
              onChange={handleChange}
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="button">Add Task</button>
            <button type="button" onClick={onClose} className="button button-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTaskForm;
