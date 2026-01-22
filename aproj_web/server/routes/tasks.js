/**
 * Маршруты для заданий на ТО
 */

const express = require('express');
const router = express.Router();
const tasksController = require('../controllers/tasksController');
const { validateTask, validateTaskTransfer } = require('../middleware/validation');

// GET /api/tasks - Получить все задания
router.get('/', tasksController.getAll);

// GET /api/tasks/:id - Получить задание по ID
router.get('/:id', tasksController.getById);

// POST /api/tasks - Создать новое задание
router.post('/', validateTask, tasksController.create);

// PUT /api/tasks/:id - Обновить задание
router.put('/:id', tasksController.update);

// DELETE /api/tasks/:id - Удалить задание
router.delete('/:id', tasksController.remove);

// PATCH /api/tasks/:id/transfer - Перенести задание другому механику
router.patch('/:id/transfer', validateTaskTransfer, tasksController.transfer);

module.exports = router;
