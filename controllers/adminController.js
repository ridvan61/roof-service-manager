const db = require('../db');

// Login API (JSON)
exports.postLogin = (req, res) => {
    const { username, password } = req.body;

    // Simple Env-based Auth for MVP
    if (username === process.env.ADMIN_USER && password === process.env.ADMIN_PASS) {
        req.session.isLoggedIn = true;
        req.session.save(err => {
            if (err) {
                console.error(err);
                return res.status(500).json({ success: false, message: 'Session Error' });
            }
            res.json({ success: true, message: 'Login Successful' });
        });
    } else {
        res.status(401).json({ success: false, message: 'Invalid Username or Password' });
    }
};

// Dashboard Render
exports.getDashboard = async (req, res) => {
    try {
        const [projects] = await db.query('SELECT * FROM projects ORDER BY created_at DESC');
        res.render('dashboard', { projects });
    } catch (err) {
        console.error(err);
        res.status(500).send('Database Error');
    }
};

// Upload API (Token-based for Desktop App)
exports.postUpload = async (req, res) => {
    try {
        // Token check from Desktop App
        const clientToken = req.headers['x-admin-token'];

        // Block if no session AND invalid token
        if (!req.session.isLoggedIn && clientToken !== process.env.ADMIN_UPLOAD_TOKEN) {
            return res.status(401).json({ success: false, message: 'Error: Unauthorized Access' });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'File upload failed.' });
        }

        const { title } = req.body;
        const imageUrl = '/uploads/' + req.file.filename;

        // Save to database
        await db.query('INSERT INTO projects (title, image_url) VALUES (?, ?)', [title || 'New Project', imageUrl]);

        res.json({ success: true, message: 'File uploaded successfully', imageUrl });
    } catch (err) {
        console.error('Upload Error:', err);
        res.status(500).json({ success: false, message: 'Database Error' });
    }
};

// Get Projects API (JSON)
exports.getProjects = async (req, res) => {
    try {
        console.log('API: getProjects called');
        const [projects] = await db.query('SELECT * FROM projects ORDER BY created_at DESC');
        console.log(`API: Fetch success, found ${projects.length} projects`);
        res.json({ success: true, projects });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Data fetch error' });
    }
};

// Delete API (JSON)
exports.deleteProject = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM projects WHERE id = ?', [id]);
        res.json({ success: true, message: 'Project deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Deletion Failed' });
    }
};

// --- SERVICES ENDPOINTS ---

exports.getServices = async (req, res) => {
    try {
        const [services] = await db.query('SELECT * FROM services ORDER BY id DESC');
        res.json({ success: true, services });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Data fetch error' });
    }
};

exports.postService = async (req, res) => {
    try {
        const clientToken = req.headers['x-admin-token'];
        if (!req.session.isLoggedIn && clientToken !== process.env.ADMIN_UPLOAD_TOKEN) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Image file is required.' });
        }

        const { title, description } = req.body;
        const imageUrl = '/uploads/' + req.file.filename;

        await db.query('INSERT INTO services (title, description, image_url) VALUES (?, ?, ?)',
            [title || 'New Service', description || '', imageUrl]);

        res.json({ success: true, message: 'Service added', imageUrl });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Database Error' });
    }
};

exports.deleteService = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM services WHERE id = ?', [id]);
        res.json({ success: true, message: 'Service deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Deletion Failed' });
    }
};
