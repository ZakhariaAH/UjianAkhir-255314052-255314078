const TaskService = require('../services/task.service');
const AppError = require('./app-error.util');

// Ambil task, lalu pastikan user ini boleh melihatnya
async function loadTaskForUser(taskId, user) {
  const task = await TaskService.getById(taskId);
  if (!task) throw new AppError('Tugas tidak ditemukan', 404);
  if (user.role === 'member' && task.assigned_to !== user.id) {
    throw new AppError('Akses ditolak. Tugas ini bukan milik Anda.', 403);
  }
  return task;
}

module.exports = { loadTaskForUser };