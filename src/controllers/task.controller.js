const TaskService = require('../services/task.service');
const CommentService = require('../services/comment.service');
const AppError = require('../utils/app-error.util');
const { loadTaskForUser } = require('../utils/task-access.util');

class TaskController {
  async create(req, res, next) {
    try {
      const { title, description, deadline, assigned_to } = req.body;
      // Input HTML kosong terkirim sebagai '', MySQL butuh NULL
      await TaskService.create(req.params.id, title, description || null, deadline || null, assigned_to || null);
      res.redirect(`/projects/${req.params.id}`);
    } catch (error) {
      // Foreign key gagal: project atau penanggung jawab tidak ada
      if (error.code === 'ER_NO_REFERENCED_ROW_2') {
        return next(new AppError('Project atau penanggung jawab tidak ditemukan.', 400));
      }
      next(error);
    }
  }

  async renderTask(req, res, next) {
    try {
      const task = await loadTaskForUser(req.params.id, req.session.user);
      const comments = await CommentService.getByTask(task.id);
      res.render('task', { user: req.session.user, task, comments });
    } catch (error) { next(error); }
  }

  async updateStatus(req, res, next) {
    try {
      const { status } = req.body;
      const updated = await TaskService.updateStatusByAssignee(req.params.id, status, req.session.user.id);
      if (!updated) throw new AppError('Tugas tidak ditemukan atau bukan milik Anda.', 403);
      res.redirect('/dashboard');
    } catch (error) { next(error); }
  }
}

module.exports = new TaskController();