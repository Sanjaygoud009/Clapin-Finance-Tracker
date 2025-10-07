const jwt = require('jsonwebtoken');

// Middleware to check for a valid JWT and set res.locals.isAdmin
const checkAuth = (req, res, next) => {
    // Check for a token in the cookie or header
    const token = req.cookies.token || req.headers['x-auth-token'];

    if (!token) {
        res.locals.isAdmin = false;
        return next();
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded.user;
        res.locals.isAdmin = true;
        next();
    } catch (err) {
        // Token is invalid, so the user is not an admin
        res.locals.isAdmin = false;
        next();
    }
};

module.exports = { checkAuth };