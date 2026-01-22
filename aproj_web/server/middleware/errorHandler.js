/**
 * Middleware для обработки ошибок
 */

const { errorResponse } = require('../utils/helpers');

/**
 * Класс для бизнес-ошибок приложения
 */
class AppError extends Error {
    constructor(code, message, statusCode = 400) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.isOperational = true;
    }
}

/**
 * Middleware обработки ошибок
 */
function errorHandler(err, req, res, next) {
    console.error('Error:', err);

    // Операционные ошибки (бизнес-логика)
    if (err.isOperational) {
        return res.status(err.statusCode).json(
            errorResponse(err.code, err.message)
        );
    }

    // Ошибки MySQL
    if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json(
            errorResponse('DUPLICATE_ENTRY', 'Запись с такими данными уже существует')
        );
    }

    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json(
            errorResponse('INVALID_REFERENCE', 'Указанная связанная запись не существует')
        );
    }

    // Неизвестные ошибки
    return res.status(500).json(
        errorResponse('INTERNAL_ERROR', 'Внутренняя ошибка сервера')
    );
}

/**
 * Middleware для обработки несуществующих маршрутов
 */
function notFoundHandler(req, res) {
    res.status(404).json(
        errorResponse('NOT_FOUND', `Маршрут ${req.method} ${req.path} не найден`)
    );
}

module.exports = {
    AppError,
    errorHandler,
    notFoundHandler
};
