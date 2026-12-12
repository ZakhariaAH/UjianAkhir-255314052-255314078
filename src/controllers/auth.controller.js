const AuthService = require('../services/auth.service');
const bcrypt = require('bcrypt');

class AuthController {
  renderLogin(req, res) { res.render('login', { error: null }); }
  renderRegister(req, res) { res.render('register', { error: null }); }

  async register(req, res, next) {
    try {
      const { username, email, password } = req.body;
      await AuthService.register(username, email, password);
      res.redirect('/login');
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).render('register', { error: 'Email sudah terdaftar.' });
      }
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const user = await AuthService.findUserByEmail(email);
      // Pesan sama untuk email salah dan password salah, supaya penyerang tidak tahu mana yang benar
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).render('login', { error: 'Email atau password salah.' });
      }
      // Simpan data ringkas. Jangan simpan password atau hash di session
      req.session.user = { id: user.id, name: user.username, email: user.email, role: user.role };
      res.redirect('/dashboard');
    } catch (error) { next(error); }
  }

  logout(req, res) {
    req.session.destroy(() => res.redirect('/login'));
  }
}

module.exports = new AuthController();