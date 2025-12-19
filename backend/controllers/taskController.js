const db = require('../config/db');

exports.createTask = async (req, res) => {
    try {
        const { title, description, project_id, assigned_to, due_date } = req.body;

        await db.query(
            'INSERT INTO tasks (title, description, project_id, assigned_to, created_by, due_date, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [title, description, project_id, assigned_to, req.user.id, due_date, 'pending']
        );

        res.status(201).json({ message: 'Task created successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getTasks = async (req, res) => {
    try {
        let query = `
      SELECT t.*, p.name as project_name, u.name as assigned_to_name, 
             creator.name as created_by_name
      FROM tasks t 
      LEFT JOIN projects p ON t.project_id = p.id 
      LEFT JOIN users u ON t.assigned_to = u.id 
      LEFT JOIN users creator ON t.created_by = creator.id
    `;

        if (req.user.role === 'employee') {
            query += ' WHERE t.assigned_to = ? ';
        }

        query += ' ORDER BY t.due_date ASC';

        const params = req.user.role === 'employee' ? [req.user.id] : [];
        const [tasks] = await db.query(query, params);

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;

        await db.query(
            'UPDATE tasks SET status = ? WHERE id = ?',
            [status, req.params.id]
        );

        res.json({ message: 'Task status updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteTask = async (req, res) => {
    try {
        await db.query('DELETE FROM tasks WHERE id = ?', [req.params.id]);
        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};