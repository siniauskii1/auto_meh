/**
 * Маршруты для автомехаников
 */

const express = require('express');
const router = express.Router();
const mechanicsController = require('../controllers/mechanicsController');
const { validateMechanic } = require('../middleware/validation');

// GET /api/mechanics - Получить всех механиков
router.get('/', mechanicsController.getAll);

// GET /api/mechanics/:id - Получить механика по ID
router.get('/:id', mechanicsController.getById);

// GET /api/mechanics/:id/workload - Получить загрузку механика
router.get('/:id/workload', mechanicsController.getWorkload);

// GET /api/mechanics/:id/tasks - Получить задания механика
router.get('/:id/tasks', mechanicsController.getTasks);

// POST /api/mechanics - Создать нового механика
router.post('/', validateMechanic, mechanicsController.create);

// PUT /api/mechanics/:id - Обновить данные механика
router.put('/:id', validateMechanic, mechanicsController.update);

// DELETE /api/mechanics/:id - Удалить механика
router.delete('/:id', mechanicsController.remove);

module.exports = router;
