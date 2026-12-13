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
      if (!updated) throw new AppError('Tugas tidak ditemukan atau bukan milik Anda atau sudah dikonfirmasi oleh PM.', 403);
      res.redirect('/dashboard');
    } catch (error) { next(error); }
  }

  async confirm(req, res, next) {
    try {
      const task = await TaskService.getById(req.params.id);
      if (!task) throw new AppError('Tugas tidak ditemukan.', 404);
      const ok = await TaskService.confirm(task.id);
      if(!ok) throw new AppError('Tugas tidak dapat dikonfirmasi. Pastikan status tugas adalah "done" dan belum dikonfirmasi.', 400);
      res.redirect(`/projects/${task.project_id}`);
    } catch (error) { next(error); }
  }

  async revert(req, res, next) {
    try {
      const task = await TaskService.getById(req.params.id);
      if (!task) throw new AppError('Tugas tidak ditemukan.', 404);
      const ok = await TaskService.revert(task.id, req.body.status);
      if(!ok) throw new AppError('Tugas tidak dapat dikembalikan. Pastikan status tugas adalah "done".', 400);
      res.redirect(`/projects/${task.project_id}`);
    } catch (error) { next(error); }
  }
}

module.exports = new TaskController();