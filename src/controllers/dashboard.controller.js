const ProjectService = require('../services/project.service');
const TaskService = require('../services/task.service');

class DashboardController {
  async renderDashboard(req, res, next) {
    try {
      const user = req.session.user;
      if (user.role === 'pm') {
        const projects = await ProjectService.getAll();
        return res.render('dashboard', { user, projects, tasks: [] });
      }
      const tasks = await TaskService.getByAssignee(user.id);
      res.render('dashboard', { user, projects: [], tasks });
    } catch (error) { next(error); }
  }
}

module.exports = new DashboardController();