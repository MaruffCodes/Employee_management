const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

/* =========================
   ✅ CORS CONFIG (SAFE)
   ========================= */
const corsOptions = {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
};

app.use(cors(corsOptions));

/* ✅ Explicit OPTIONS handler (NO wildcard route) */
app.use((req, res, next) => {
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

/* =========================
   BODY PARSERS
   ========================= */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =========================
   ROUTES
   ========================= */
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/timesheets', require('./routes/timesheets'));
app.use('/api/leaves', require('./routes/leaves'));
app.use('/api/tasks', require('./routes/tasks'));

/* =========================
   HEALTH CHECK
   ========================= */
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

/* =========================
   ERROR HANDLER
   ========================= */
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({
        message: 'Something went wrong',
        error: err.message,
    });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});
