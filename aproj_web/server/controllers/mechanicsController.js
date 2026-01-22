/**
 * Контроллер для автомехаников
 */

const mechanicsService = require('../services/mechanicsService');
const tasksService = require('../services/tasksService');
const { successResponse } = require('../utils/helpers');

/**
 * GET /api/mechanics - Получить всех механиков
 */
async function getAll(req, res, next) {
    try {
        const mechanics = await mechanicsService.getAllMechanics();
        res.json(successResponse(mechanics));
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/mechanics/:id - Получить механика по ID
 */
async function getById(req, res, next) {
    try {
        const mechanic = await mechanicsService.getMechanicById(req.params.id);
        res.json(successResponse(mechanic));
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/mechanics - Создать нового механика
 */
async function create(req, res, next) {
    try {
        const mechanic = await mechanicsService.createMechanic(
            req.body.full_name,
            req.body.brand_ids || []
        );
        res.status(201).json(successResponse(mechanic, 'Механик успешно создан'));
    } catch (error) {
        next(error);
    }
}

/**
 * PUT /api/mechanics/:id - Обновить данные механика
 */
async function update(req, res, next) {
    try {
        const mechanic = await mechanicsService.updateMechanic(
            req.params.id,
            req.body.full_name,
            req.body.brand_ids
        );
        res.json(successResponse(mechanic, 'Данные механика успешно обновлены'));
    } catch (error) {
        next(error);
    }
}

/**
 * DELETE /api/mechanics/:id - Удалить механика
 */
async function remove(req, res, next) {
    try {
        const mechanic = await mechanicsService.deleteMechanic(req.params.id);
        res.json(successResponse(mechanic, 'Механик успешно удалён'));
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/mechanics/:id/workload - Получить загрузку механика
 */
async function getWorkload(req, res, next) {
    try {
        const workload = await mechanicsService.getWorkload(req.params.id);
        res.json(successResponse(workload));
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/mechanics/:id/tasks - Получить задания механика
 */
async function getTasks(req, res, next) {
    try {
        const tasks = await tasksService.getTasksByMechanic(req.params.id);
        res.json(successResponse(tasks));
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove,
    getWorkload,
    getTasks
};
