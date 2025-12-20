import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import AddTaskForm from './AddTaskForm'; // Assuming you will create this component

const TasksManagement = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const response = await api.get('/tasks');
      setTasks(response.data);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskAdded = () => {
    setShowAddTaskModal(false);
    loadTasks(); // Reload tasks after adding a new one
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="content-section">
      <div className="section-header">
        <h2>Tasks</h2>
        <button onClick={() => setShowAddTaskModal(true)} className="add-button">Add Task</button>
      </div>
      {showAddTaskModal && <AddTaskForm onClose={() => setShowAddTaskModal(false)} onTaskAdded={handleTaskAdded} />}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Task</th>
              <th>Project</th>
              <th>Assigned To</th>
              <th>Due Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(task => (
              <tr key={task.id}>
                <td>{task.title}</td>
                <td>{task.project_name || 'N/A'}</td>
                <td>{task.assigned_to_name || 'Unassigned'}</td>
                <td>{task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No deadline'}</td>
                <td>
                  <span className={`status-badge status-${task.status === 'completed' ? 'active' :
                    task.status === 'in_progress' ? 'pending' : 'inactive'
                    }`}>
                    {task.status.replace('_', ' ')}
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

export default TasksManagement;