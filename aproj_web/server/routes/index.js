/**
 * Главный роутер API
 */

const express = require('express');
const router = express.Router();

const brandsRoutes = require('./brands');
const mechanicsRoutes = require('./mechanics');
const tasksRoutes = require('./tasks');
const tasksController = require('../controllers/tasksController');

// Маршруты для марок автомобилей
router.use('/brands', brandsRoutes);

// Маршруты для механиков
router.use('/mechanics', mechanicsRoutes);

// Маршруты для заданий
router.use('/tasks', tasksRoutes);

// Маршрут для уровней сложности
router.get('/complexity-levels', tasksController.getComplexityLevels);

// Информация об API
router.get('/', (req, res) => {
    res.json({
        success: true,
        data: {
            name: 'Auto Service Manager API',
            version: '1.0.0',
            endpoints: {
                brands: '/api/brands',
                mechanics: '/api/mechanics',
                tasks: '/api/tasks',
                complexityLevels: '/api/complexity-levels'
            }
        }
    });
});

module.exports = router;
