const jwt = require('jsonwebtoken');
const db = require('../config/db');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log('📧 Login attempt for email:', email);

        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            console.log('❌ User not found');
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];
        console.log('👤 User found:', user.name, '| Role:', user.role);

        // 🔴 PLAIN TEXT PASSWORD CHECK
        if (password !== user.password) {
            console.log('❌ Password incorrect');
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        console.log('✅ Authentication successful');

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log('🎫 Token generated');

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('💥 Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        console.log('📝 Registration attempt for:', email);

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields required' });
        }

        const [existing] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existing.length > 0) {
            console.log('❌ User already exists');
            return res.status(400).json({ message: 'User already exists' });
        }

        // 🔴 STORE PASSWORD AS PLAIN TEXT (NOT SAFE)
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)',
            [name, email, password, role || 'employee', 'active']
        );

        console.log('✅ User created with ID:', result.insertId);

        res.status(201).json({
            message: 'User created successfully',
            userId: result.insertId
        });

    } catch (error) {
        console.error('💥 Registration error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
