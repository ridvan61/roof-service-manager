const express = require('express');
const router = express.Router();
const appController = require('../controllers/appController');
const adminController = require('../controllers/adminController');

// Auth Middleware for Routes
const requireAuth = (req, res, next) => {
    if (req.session.isLoggedIn) {
        return next();
    }
    res.redirect('/admin/login');
};

router.get('/admin/login', (req, res) => {
    if (req.session.isLoggedIn) return res.redirect('/admin/dashboard');
    res.render('login', { title: 'Yönetici Girişi' });
});

router.get('/admin/dashboard', requireAuth, adminController.getDashboard);

router.get('/admin/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

router.get('/', appController.getHomePage);

module.exports = router;
