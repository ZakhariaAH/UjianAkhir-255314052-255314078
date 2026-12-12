const CommentService = require('../services/comment.service');
const { loadTaskForUser } = require('../utils/task-access.util');

class CommentController {
  async add(req, res, next) {
    try {
      // Cek hak akses ke task dulu, baru simpan komentar
      const task = await loadTaskForUser(req.params.id, req.session.user);
      await CommentService.create(task.id, req.session.user.id, req.body.content);
      res.redirect(`/tasks/${task.id}`);
    } catch (error) { next(error); }
  }
}

module.exports = new CommentController();