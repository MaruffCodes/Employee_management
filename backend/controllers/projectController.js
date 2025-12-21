const db = require('../config/db');

exports.createProject = async (req, res) => {
    try {
        const { name, description, team_lead_id } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Project name is required' });
        }

        const [result] = await db.query(
            'INSERT INTO projects (name, description, team_lead_id, status) VALUES (?, ?, ?, ?)',
            [name, description || null, team_lead_id || null, 'active']
        );

        console.log('✅ Project created:', result.insertId);

        res.status(201).json({
            message: 'Project created successfully',
            projectId: result.insertId
        });
    } catch (error) {
        console.error('Error creating project:', error);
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
        console.error('Error fetching projects:', error);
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
        console.error('Error fetching project:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateProject = async (req, res) => {
    try {
        const { name, description, team_lead_id, status } = req.body;

        // Check if project exists
        const [existing] = await db.query('SELECT id FROM projects WHERE id = ?', [req.params.id]);

        if (existing.length === 0) {
            return res.status(404).json({ message: 'Project not found' });
        }

        await db.query(
            'UPDATE projects SET name = ?, description = ?, team_lead_id = ?, status = ? WHERE id = ?',
            [name, description || null, team_lead_id || null, status, req.params.id]
        );

        console.log('✅ Project updated:', req.params.id);

        res.json({ message: 'Project updated successfully' });
    } catch (error) {
        console.error('Error updating project:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteProject = async (req, res) => {
    try {
        // Check if project exists
        const [existing] = await db.query('SELECT id FROM projects WHERE id = ?', [req.params.id]);

        if (existing.length === 0) {
            return res.status(404).json({ message: 'Project not found' });
        }

        await db.query('DELETE FROM projects WHERE id = ?', [req.params.id]);

        console.log('✅ Project deleted:', req.params.id);

        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        console.error('Error deleting project:', error);
        res.status(500).json({ message: 'Server error' });
    }
};