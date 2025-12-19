const db = require('../config/db');

exports.applyLeave = async (req, res) => {
    try {
        const { start_date, end_date, type, reason } = req.body;
        const userId = req.user.id;

        const start = new Date(start_date);
        const end = new Date(end_date);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

        await db.query(
            'INSERT INTO leaves (user_id, start_date, end_date, type, reason, days, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [userId, start_date, end_date, type, reason, days, 'pending']
        );

        res.status(201).json({ message: 'Leave application submitted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getLeaves = async (req, res) => {
    try {
        const userId = req.user.role === 'employee' ? req.user.id : req.params.userId;

        const [leaves] = await db.query(
            'SELECT * FROM leaves WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );

        res.json(leaves);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAllLeaves = async (req, res) => {
    try {
        const [leaves] = await db.query(`
      SELECT l.*, u.name as user_name, u.email,
             approver.name as approved_by_name
      FROM leaves l 
      JOIN users u ON l.user_id = u.id 
      LEFT JOIN users approver ON l.approved_by = approver.id
      ORDER BY l.created_at DESC
    `);

        res.json(leaves);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.approveLeave = async (req, res) => {
    try {
        await db.query(
            'UPDATE leaves SET status = ?, approved_by = ? WHERE id = ?',
            ['approved', req.user.id, req.params.id]
        );

        res.json({ message: 'Leave approved' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.rejectLeave = async (req, res) => {
    try {
        const { rejection_reason } = req.body;

        await db.query(
            'UPDATE leaves SET status = ?, approved_by = ?, rejection_reason = ? WHERE id = ?',
            ['rejected', req.user.id, rejection_reason || 'Not specified', req.params.id]
        );

        res.json({ message: 'Leave rejected' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getLeaveBalance = async (req, res) => {
    try {
        const userId = req.user.id;

        const [approved] = await db.query(
            'SELECT SUM(days) as used_days FROM leaves WHERE user_id = ? AND status = ? AND YEAR(start_date) = YEAR(CURDATE())',
            [userId, 'approved']
        );

        const annualLeave = 20;
        const sickLeave = 10;
        const usedDays = approved[0].used_days || 0;

        res.json({
            annual: Math.max(0, annualLeave - usedDays),
            sick: sickLeave,
            total: Math.max(0, annualLeave + sickLeave - usedDays)
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};