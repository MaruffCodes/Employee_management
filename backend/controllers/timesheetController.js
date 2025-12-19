const db = require('../config/db');

exports.submitTimesheet = async (req, res) => {
    try {
        const { date, project_id, hours, description } = req.body;
        const userId = req.user.id;

        const [existing] = await db.query(
            'SELECT id FROM timesheets WHERE user_id = ? AND date = ?',
            [userId, date]
        );

        if (existing.length > 0) {
            return res.status(400).json({ message: 'Timesheet already submitted for this date' });
        }

        await db.query(
            'INSERT INTO timesheets (user_id, date, project_id, hours, description, status) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, date, project_id, hours, description, 'pending']
        );

        res.status(201).json({ message: 'Timesheet submitted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getTimesheets = async (req, res) => {
    try {
        const userId = req.user.role === 'employee' ? req.user.id : req.params.userId;

        const [timesheets] = await db.query(`
      SELECT t.*, p.name as project_name 
      FROM timesheets t 
      LEFT JOIN projects p ON t.project_id = p.id 
      WHERE t.user_id = ? 
      ORDER BY t.date DESC
    `, [userId]);

        res.json(timesheets);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAllTimesheets = async (req, res) => {
    try {
        const [timesheets] = await db.query(`
      SELECT t.*, u.name as user_name, p.name as project_name 
      FROM timesheets t 
      JOIN users u ON t.user_id = u.id 
      LEFT JOIN projects p ON t.project_id = p.id 
      ORDER BY t.date DESC
      LIMIT 100
    `);

        res.json(timesheets);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.approveTimesheet = async (req, res) => {
    try {
        await db.query(
            'UPDATE timesheets SET status = ? WHERE id = ?',
            ['approved', req.params.id]
        );

        res.json({ message: 'Timesheet approved' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.rejectTimesheet = async (req, res) => {
    try {
        await db.query(
            'UPDATE timesheets SET status = ? WHERE id = ?',
            ['rejected', req.params.id]
        );

        res.json({ message: 'Timesheet rejected' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};