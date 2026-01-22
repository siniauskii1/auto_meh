/**
 * Вспомогательные функции
 */

const { v4: uuidv4 } = require('uuid');

/**
 * Генерация UUID
 * @returns {string} UUID v4
 */
function generateId() {
    return uuidv4();
}

/**
 * Форматирование успешного ответа API
 * @param {any} data - Данные для ответа
 * @param {string} message - Сообщение (опционально)
 * @returns {object} Форматированный ответ
 */
function successResponse(data, message = null) {
    const response = {
        success: true,
        data
    };
    if (message) {
        response.message = message;
    }
    return response;
}

/**
 * Форматирование ответа с ошибкой
 * @param {string} code - Код ошибки
 * @param {string} message - Сообщение об ошибке
 * @returns {object} Форматированный ответ с ошибкой
 */
function errorResponse(code, message) {
    return {
        success: false,
        error: {
            code,
            message
        }
    };
}

/**
 * Получение максимальной загрузки из переменных окружения
 * @returns {number} Максимальная загрузка (N)
 */
function getMaxWorkload() {
    return parseInt(process.env.MAX_WORKLOAD, 10) || 100;
}

module.exports = {
    generateId,
    successResponse,
    errorResponse,
    getMaxWorkload
};
