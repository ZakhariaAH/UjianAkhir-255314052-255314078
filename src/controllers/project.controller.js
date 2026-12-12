const ProjectService = require('../services/project.service');
const TaskService = require('../services/task.service');
const UserService = require('../services/user.service');
const AppError = require('../utils/app-error.util');

class ProjectController {
  async create(req, res, next) {
    try {
      const { name, description } = req.body;
      // description opsional: kalau kosong simpan NULL (mysql2 menolak undefined)
      await ProjectService.create(name, description || null, req.session.user.id);
      res.redirect('/dashboard');
    } catch (error) { next(error); }
  }

  async renderBoard(req, res, next) {
    try {
      const project = await ProjectService.getById(req.params.id);
      if (!project) throw new AppError('Project tidak ditemukan', 404);
      const tasks = await TaskService.getByProject(project.id);
      const members = await UserService.getMembers();
      res.render('project', { user: req.session.user, project, tasks, members });
    } catch (error) { next(error); }
  }

  async remove(req, res, next) {
    try {
      const deleted = await ProjectService.remove(req.params.id);
      if (!deleted) throw new AppError('Project tidak ditemukan', 404);
      res.redirect('/dashboard');
    } catch (error) { next(error); }
  }
}

module.exports = new ProjectController();