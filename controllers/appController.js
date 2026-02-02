const db = require('../db');

// Render Home Page
exports.getHomePage = async (req, res) => {
    try {
        const [services] = await db.query('SELECT * FROM services');
        const [projects] = await db.query('SELECT * FROM projects ORDER BY created_at DESC');

        res.render('index', {
            services,
            projects,
            title: 'İsmet Akkuş - Roofing & Insulation Systems'
        });
    } catch (err) {
        console.error('Home Page Error:', err);
        res.status(500).send('Server Error');
    }
};
