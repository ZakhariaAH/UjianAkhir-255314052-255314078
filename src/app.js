require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const AuthController = require('./controllers/auth.controller');
const DashboardController = require('./controllers/dashboard.controller');
const ProjectController = require('./controllers/project.controller');
const TaskController = require('./controllers/task.controller');
const CommentController = require('./controllers/comment.controller');

const { errorHandler } = require('./middlewares/error.middleware');
const { validate } = require('./middlewares/validate.middleware');
const { isAuthenticated, authorizeRole } = require('./middlewares/auth.middleware');
const AppError = require('./utils/app-error.util');

const { registerSchema, loginSchema } = require('./schemas/auth.schema');
const { createProjectSchema } = require('./schemas/project.schema');
const { createTaskSchema, updateTaskStatusSchema, revertTaskSchema } = require('./schemas/task.schema');
const { createCommentSchema } = require('./schemas/comment.schema');

const app = express();

// Tampilan (folder views ada di luar src/)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));

// Middleware global: harus dipasang SEBELUM rute
app.use(express.json());                          // body JSON (Postman)
app.use(express.urlencoded({ extended: true }));  // body form HTML
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 }  // login berlaku 1 jam
}));

// Autentikasi
app.get('/', (req, res) => res.redirect('/dashboard'));
app.get('/login', AuthController.renderLogin);
app.post('/login', validate(loginSchema), AuthController.login);
app.get('/register', AuthController.renderRegister);
app.post('/register', validate(registerSchema), AuthController.register);
app.post('/logout', isAuthenticated, AuthController.logout);

// Dashboard (isi berbeda sesuai role)
app.get('/dashboard', isAuthenticated, DashboardController.renderDashboard);

// Khusus PM
app.post('/projects', isAuthenticated, authorizeRole('pm'), validate(createProjectSchema), ProjectController.create);
app.get('/projects/:id', isAuthenticated, authorizeRole('pm'), ProjectController.renderBoard);
app.post('/projects/:id/delete', isAuthenticated, authorizeRole('pm'), ProjectController.remove);
app.post('/projects/:id/tasks', isAuthenticated, authorizeRole('pm'), validate(createTaskSchema), TaskController.create);
app.post('/tasks/:id/confirm', isAuthenticated, authorizeRole('pm'), TaskController.confirm);
app.post('/tasks/:id/revert', isAuthenticated, authorizeRole('pm'), validate(revertTaskSchema), TaskController.revert);
// Khusus member
app.post('/tasks/:id/status', isAuthenticated, authorizeRole('member'), validate(updateTaskStatusSchema), TaskController.updateStatus);

// PM dan member (kepemilikan dicek di controller lewat loadTaskForUser)
app.get('/tasks/:id', isAuthenticated, TaskController.renderTask);
app.post('/tasks/:id/comments', isAuthenticated, validate(createCommentSchema), CommentController.add);

// URL tidak dikenal
app.all('/{*splat}', (req, res, next) => {
  next(new AppError(`Resource URL ${req.originalUrl} tidak ditemukan`, 404));
});

// Error handler: WAJIB paling akhir
app.use(errorHandler);

module.exports = app;