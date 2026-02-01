const isAuthenticated = (req, res, next) => {
    if (req.session.isLoggedIn) {
        return next();
    }
    // Flash message could go here
    res.redirect('/admin/login');
};

module.exports = { isAuthenticated };
