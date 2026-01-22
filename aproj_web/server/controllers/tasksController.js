/**
 * Контроллер для заданий на ТО
 */

const tasksService = require('../services/tasksService');
const { successResponse } = require('../utils/helpers');

/**
 * GET /api/tasks - Получить все задания
 */
async function getAll(req, res, next) {
    try {
        const tasks = await tasksService.getAllTasks();
        res.json(successResponse(tasks));
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/tasks/:id - Получить задание по ID
 */
async function getById(req, res, next) {
    try {
        const task = await tasksService.getTaskById(req.params.id);
        res.json(successResponse(task));
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/tasks - Создать новое задание
 */
async function create(req, res, next) {
    try {
        const task = await tasksService.createTask(
            req.body.mechanic_id,
            req.body.brand_id,
            req.body.operation_name,
            req.body.complexity_id
        );
        res.status(201).json(successResponse(task, 'Задание успешно создано'));
    } catch (error) {
        next(error);
    }
}

/**
 * PUT /api/tasks/:id - Обновить задание
 */
async function update(req, res, next) {
    try {
        const task = await tasksService.updateTask(
            req.params.id,
            req.body.operation_name,
            req.body.complexity_id
        );
        res.json(successResponse(task, 'Задание успешно обновлено'));
    } catch (error) {
        next(error);
    }
}

/**
 * DELETE /api/tasks/:id - Удалить задание
 */
async function remove(req, res, next) {
    try {
        const task = await tasksService.deleteTask(req.params.id);
        res.json(successResponse(task, 'Задание успешно удалено'));
    } catch (error) {
        next(error);
    }
}

/**
 * PATCH /api/tasks/:id/transfer - Перенести задание другому механику
 */
async function transfer(req, res, next) {
    try {
        const task = await tasksService.transferTask(
            req.params.id,
            req.body.new_mechanic_id
        );
        res.json(successResponse(task, 'Задание успешно перенесено'));
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/complexity-levels - Получить все уровни сложности
 */
async function getComplexityLevels(req, res, next) {
    try {
        const levels = await tasksService.getAllComplexityLevels();
        res.json(successResponse(levels));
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
    transfer,
    getComplexityLevels
};
