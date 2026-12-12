const AppError = require('../utils/app-error.util');

module.exports = {
  // Satpam 1: sudah login?
  isAuthenticated: (req, res, next) => {
    if (req.session && req.session.user) return next();
    if (req.accepts('html')) return res.redirect('/login');
    return next(new AppError('Anda harus login terlebih dahulu', 401));
  },

  // Satpam 2: role boleh masuk? Contoh pemakaian: authorizeRole('pm')
  authorizeRole: (...allowedRoles) => (req, res, next) => {
    if (!req.session.user || !allowedRoles.includes(req.session.user.role)) {
      return next(new AppError('Akses ditolak. Anda tidak memiliki hak akses.', 403));
    }
    next();
  }
};