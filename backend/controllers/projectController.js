const db = require('../config/db');

exports.createProject = async (req, res) => {
    try {
        const { name, description, team_lead_id } = req.body;

        const [result] = await db.query(
            'INSERT INTO projects (name, description, team_lead_id, status) VALUES (?, ?, ?, ?)',
            [name, description, team_lead_id, 'active']
        );

        res.status(201).json({ message: 'Project created successfully', projectId: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAllProjects = async (req, res) => {
    try {
        const [projects] = await db.query(`
      SELECT p.*, u.name as team_lead_name 
      FROM projects p 
      LEFT JOIN users u ON p.team_lead_id = u.id 
      ORDER BY p.created_at DESC
    `);

        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getProjectById = async (req, res) => {
    try {
        const [projects] = await db.query(
            'SELECT p.*, u.name as team_lead_name FROM projects p LEFT JOIN users u ON p.team_lead_id = u.id WHERE p.id = ?',
            [req.params.id]
        );

        if (projects.length === 0) {
            return res.status(404).json({ message: 'Project not found' });
        }

        res.json(projects[0]);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateProject = async (req, res) => {
    try {
        const { name, description, team_lead_id, status } = req.body;

        await db.query(
            'UPDATE projects SET name = ?, description = ?, team_lead_id = ?, status = ? WHERE id = ?',
            [name, description, team_lead_id, status, req.params.id]
        );

        res.json({ message: 'Project updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteProject = async (req, res) => {
    try {
        await db.query('DELETE FROM projects WHERE id = ?', [req.params.id]);
        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
