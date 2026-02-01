const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAuthenticated } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Custom API Middleware to check auth and return JSON 401 instead of redirect
const requireApiAuth = (req, res, next) => {
    // 1. Session Check
    if (req.session.isLoggedIn) {
        return next();
    }
    // 2. Secret Token Check (API/Desktop App)
    const token = req.headers['x-admin-token'];
    if (token === process.env.ADMIN_UPLOAD_TOKEN) {
        req.session.isLoggedIn = true; // Auto-login for this session
        return next();
    }

    res.status(401).json({ success: false, message: 'Unauthorized' });
};

// API Routes
router.post('/login', adminController.postLogin);
router.get('/projects', adminController.getProjects); // New API for Desktop App
router.post('/upload', requireApiAuth, upload.single('image'), adminController.postUpload);
router.delete('/projects/:id', requireApiAuth, adminController.deleteProject);

// Services
router.get('/services', adminController.getServices);
router.post('/services', requireApiAuth, adminController.postService); // No upload middleware needed
router.delete('/services/:id', requireApiAuth, adminController.deleteService);

module.exports = router;
