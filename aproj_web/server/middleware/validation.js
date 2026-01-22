/**
 * Middleware для валидации входных данных
 */

const { AppError } = require('./errorHandler');

/**
 * Валидация данных марки автомобиля
 */
function validateBrand(req, res, next) {
    const { name } = req.body;

    if (!name || typeof name !== 'string') {
        return next(new AppError('VALIDATION_ERROR', 'Название марки обязательно', 400));
    }

    if (name.trim().length === 0) {
        return next(new AppError('VALIDATION_ERROR', 'Название марки не может быть пустым', 400));
    }

    if (name.length > 100) {
        return next(new AppError('VALIDATION_ERROR', 'Название марки не должно превышать 100 символов', 400));
    }

    req.body.name = name.trim();
    next();
}

/**
 * Валидация данных механика
 */
function validateMechanic(req, res, next) {
    const { full_name, brand_ids } = req.body;

    if (!full_name || typeof full_name !== 'string') {
        return next(new AppError('VALIDATION_ERROR', 'ФИО механика обязательно', 400));
    }

    if (full_name.trim().length === 0) {
        return next(new AppError('VALIDATION_ERROR', 'ФИО механика не может быть пустым', 400));
    }

    if (full_name.length > 255) {
        return next(new AppError('VALIDATION_ERROR', 'ФИО механика не должно превышать 255 символов', 400));
    }

    if (brand_ids !== undefined) {
        if (!Array.isArray(brand_ids)) {
            return next(new AppError('VALIDATION_ERROR', 'brand_ids должен быть массивом', 400));
        }

        for (const id of brand_ids) {
            if (!Number.isInteger(id) || id <= 0) {
                return next(new AppError('VALIDATION_ERROR', 'Каждый brand_id должен быть положительным целым числом', 400));
            }
        }
    }

    req.body.full_name = full_name.trim();
    next();
}

/**
 * Валидация данных задания
 */
function validateTask(req, res, next) {
    const { mechanic_id, brand_id, operation_name, complexity_id } = req.body;

    if (!mechanic_id || typeof mechanic_id !== 'string') {
        return next(new AppError('VALIDATION_ERROR', 'ID механика обязателен', 400));
    }

    if (!brand_id || !Number.isInteger(brand_id) || brand_id <= 0) {
        return next(new AppError('VALIDATION_ERROR', 'ID марки автомобиля обязателен и должен быть положительным числом', 400));
    }

    if (!operation_name || typeof operation_name !== 'string') {
        return next(new AppError('VALIDATION_ERROR', 'Наименование операции обязательно', 400));
    }

    if (operation_name.trim().length === 0) {
        return next(new AppError('VALIDATION_ERROR', 'Наименование операции не может быть пустым', 400));
    }

    if (operation_name.length > 255) {
        return next(new AppError('VALIDATION_ERROR', 'Наименование операции не должно превышать 255 символов', 400));
    }

    if (!complexity_id || !Number.isInteger(complexity_id) || complexity_id <= 0) {
        return next(new AppError('VALIDATION_ERROR', 'ID уровня сложности обязателен и должен быть положительным числом', 400));
    }

    req.body.operation_name = operation_name.trim();
    next();
}

/**
 * Валидация данных для переноса задания
 */
function validateTaskTransfer(req, res, next) {
    const { new_mechanic_id } = req.body;

    if (!new_mechanic_id || typeof new_mechanic_id !== 'string') {
        return next(new AppError('VALIDATION_ERROR', 'ID нового механика обязателен', 400));
    }

    next();
}

module.exports = {
    validateBrand,
    validateMechanic,
    validateTask,
    validateTaskTransfer
};
