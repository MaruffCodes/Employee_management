const db = require('../config/db');

exports.markIn = async (req, res) => {
    try {
        const userId = req.user.id;
        const today = new Date().toISOString().split('T')[0];

        const [existing] = await db.query(
            'SELECT id FROM attendance WHERE user_id = ? AND date = ?',
            [userId, today]
        );

        if (existing.length > 0) {
            return res.status(400).json({ message: 'Already marked in for today' });
        }

        const markInTime = new Date().toTimeString().split(' ')[0];

        await db.query(
            'INSERT INTO attendance (user_id, date, mark_in, status) VALUES (?, ?, ?, ?)',
            [userId, today, markInTime, 'present']
        );

        res.json({ message: 'Marked in successfully', time: markInTime });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.markOut = async (req, res) => {
    try {
        const userId = req.user.id;
        const today = new Date().toISOString().split('T')[0];

        // Check if timesheet submitted (for employees only)
        if (req.user.role === 'employee' || req.user.role === 'team_lead') {
            const [timesheet] = await db.query(
                'SELECT id FROM timesheets WHERE user_id = ? AND date = ?',
                [userId, today]
            );

            if (timesheet.length === 0) {
                return res.status(400).json({ message: 'Please submit timesheet before marking out' });
            }
        }

        const markOutTime = new Date().toTimeString().split(' ')[0];

        await db.query(
            'UPDATE attendance SET mark_out = ? WHERE user_id = ? AND date = ?',
            [markOutTime, userId, today]
        );

        res.json({ message: 'Marked out successfully', time: markOutTime });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAttendance = async (req, res) => {
    try {
        const userId = req.user.role === 'employee' ? req.user.id : req.params.userId;

        const [attendance] = await db.query(
            'SELECT * FROM attendance WHERE user_id = ? ORDER BY date DESC LIMIT 30',
            [userId]
        );

        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAllAttendance = async (req, res) => {
    try {
        const [attendance] = await db.query(`
      SELECT a.*, u.name as user_name, u.email 
      FROM attendance a 
      JOIN users u ON a.user_id = u.id 
      ORDER BY a.date DESC, a.mark_in DESC
      LIMIT 100
    `);

        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getTodayStatus = async (req, res) => {
    try {
        const userId = req.user.id;
        const today = new Date().toISOString().split('T')[0];

        const [attendance] = await db.query(
            'SELECT * FROM attendance WHERE user_id = ? AND date = ?',
            [userId, today]
        );

        const [timesheet] = await db.query(
            'SELECT id FROM timesheets WHERE user_id = ? AND date = ?',
            [userId, today]
        );

        res.json({
            markedIn: attendance.length > 0,
            markedOut: attendance.length > 0 && attendance[0].mark_out !== null,
            timesheetSubmitted: timesheet.length > 0,
            attendance: attendance[0] || null
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};