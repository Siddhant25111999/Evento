// server/middleware/authejs.js
// Middleware to protect admin panel pages

module.exports = {
  /**
   * Ensure user is logged in (session based)
   */
  authentication: (req, res, next) => {
    // If you’re using express-session and store user data in req.session.user
    if (req.session && req.session.user) {
      // Attach user to req so routes can use it
      req.user = req.session.user;
      return next();
    }

    // Not logged in → redirect to login page (or send 401 if API)
    return res.redirect('/admin/login');
  },

  /**
   * Ensure user is admin
   */
  isAdmin: (req, res, next) => {
    // Check if logged in and role === 'admin'
    if (req.session && req.session.user && req.session.user.role === 'admin') {
      req.user = req.session.user; // ensure req.user is set
      return next();
    }

    // Not an admin → redirect to dashboard (or send 403 if API)
    return res.redirect('/dashboard');
  }
};