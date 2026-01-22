/**
 * Маршруты для марок автомобилей
 */

const express = require('express');
const router = express.Router();
const brandsController = require('../controllers/brandsController');
const { validateBrand } = require('../middleware/validation');

// GET /api/brands - Получить все марки
router.get('/', brandsController.getAll);

// GET /api/brands/:id - Получить марку по ID
router.get('/:id', brandsController.getById);

// POST /api/brands - Создать новую марку
router.post('/', validateBrand, brandsController.create);

// PUT /api/brands/:id - Обновить марку
router.put('/:id', validateBrand, brandsController.update);

// DELETE /api/brands/:id - Удалить марку
router.delete('/:id', brandsController.remove);

module.exports = router;
