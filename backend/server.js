const express = require('express');
const db = require('./db');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());
// root route - confirm th server is running 
app.get('/', (req, res) => {
    res.json({ message: 'backend is running with MySQL' });
});

// get /students = returns all students
app.get('/students', (req, res) => {
    const sql = 'SELECT * FROM students';
    db.query(sql, (error, results) => {
        if (error) {
            console.error('Error getting students:', error);
            return res.status(500).json({ error: 'Error getting students' });    
        }
        res.json(results);
    });
});

// post /students - recieve new student data and insert into sql
app.post('/students', (req, res) => {
    const { first_name, last_name, grade_level } = req.body;

    // validation - reject if any field is missing
    if (!first_name || !last_name || !grade_level) {
        return res.status(400).json({ error: 'first_name, last_name, and grade_level are required' });
    }

    
    const sql = 'INSERT INTO students (first_name, last_name, grade_level) VALUES (?, ?, ?)';
    db.query(sql, [first_name, last_name, grade_level], (error, results) => {
        if (error) {
            console.error('Error adding student:', error);
            return res.status(500).json({ error: 'failed to add student' });
        }
        res.status(201).json({
            message: 'Student added successfully',
            studentId: results.insertId
         });
    });
});

// POST /users - creater a new user
app.post('/users', (req, res) => {
    const { first_name, last_name, email, password } = req.body;

    // validation - reject if any field is missing
    if (!first_name || !last_name || !email || !password) {
        return res.status(400).json({ 
            error: 'first_name, last_name, email, and password are required' 
        });
    }

    if (password.length < 8) {
        return res.status(400).json({ 
            error: 'Password must be at least 8 characters long' 
        });
    }

    const specialChar = /[!@#$%]/;
    if (!specialChar.test(password)) {
        return res.status(400).json({ 
            error: 'Password must contain at least one special character ! @ # $ %' 
        });
    }

    const sql = 'INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)';
    db.query(sql, [first_name, last_name, email, password], (error, results) => {
        if (error) {
            console.error('Error creating user:', error);
            return res.status(500).json({ 
                error: 'failed to create user' 
            });
        }
        res.status(201).json({
            message: 'User added successfully',
            userId: results.insertId
        });
    });
});

// GET /users returns all users(passwords excluded)
app.get('/users', (req, res) => {
    const sql = 'SELECT id, first_name, last_name, email FROM users';
    db.query(sql, (error, results) => {
        if (error) return res.status(500).json({ error: 'Failed to get users' });
        res.json(results);
    });
});

// POST /login - checks email and password against the users table
app.post('/login', (req, res) => {
    const { email, password} = req.body;

    if (!email || !password) {
        return res.status(400).json({error: 'Email and password are required'});

    }

    const sql = 'SELECT * FROM users WHERE email = ?';

    db.query(sql, [email], (error, results) => {
        if (error) {
            console.error('Login query error:', error);
            return res.status(500).json({ error: 'Something went wrong'});
        }

        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password'});
        }

        const user = results[0];

        if (user.password !== password) {
            return res.status(401).json({ error: 'Invalid email or password'});
        }

        // step 5: login successful - return name so frontend can update the navbar
        res.status(201).json({
            message: 'Login successful',
            first_name: user.first_name,
            last_name: user.last_name
        });
    });
});

// GET /classes returns all classes from SQL
app.get('/classes', (req, res) => {
    const sql = 'SELECT * FROM classes';
    db.query(sql, (error, results) => {
        if (error) {
            console.error('Error getting classes:', error);
            return res.status(500).json({ error: 'Error getting classes' });
        }
        res.json(results);
    });
});

app.get('/enrollments', (req, res) => {
    const sql = `
        SELECT
            students.first_name,
            students.last_name,
            classes.class_name,
            classes.teacher_name
        FROM enrollments
        JOIN students ON enrollments.student_id = students.id
        JOIN classes ON enrollments.class_id = classes.id
    `;
    db.query(sql, (error, results) => {
        if (error) {
            console.error('Error getting enrollments:', error);
            return res.status(500).json({ error: 'Error getting enrollments' });
        }
        res.json(results);
    });
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});