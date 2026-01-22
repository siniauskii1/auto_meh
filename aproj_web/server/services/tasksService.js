/**
 * Сервис для работы с заданиями на ТО
 */

const { pool } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');
const { generateId } = require('../utils/helpers');
const mechanicsService = require('./mechanicsService');

/**
 * Получить уровень сложности по ID
 */
async function getComplexityById(id) {
    const [rows] = await pool.query(
        'SELECT id, name, value FROM complexity_levels WHERE id = ?',
        [id]
    );
    
    if (rows.length === 0) {
        throw new AppError('COMPLEXITY_NOT_FOUND', 'Уровень сложности не найден', 404);
    }
    
    return rows[0];
}

/**
 * Получить все уровни сложности
 */
async function getAllComplexityLevels() {
    const [rows] = await pool.query(
        'SELECT id, name, value FROM complexity_levels ORDER BY value'
    );
    return rows;
}

/**
 * Получить все задания
 */
async function getAllTasks() {
    const [rows] = await pool.query(
        `SELECT 
            t.id,
            t.mechanic_id,
            m.full_name as mechanic_name,
            t.brand_id,
            cb.name as brand_name,
            t.operation_name,
            t.complexity_id,
            cl.name as complexity_name,
            cl.value as complexity_value,
            t.created_at,
            t.updated_at
         FROM tasks t
         INNER JOIN mechanics m ON t.mechanic_id = m.id
         INNER JOIN car_brands cb ON t.brand_id = cb.id
         INNER JOIN complexity_levels cl ON t.complexity_id = cl.id
         ORDER BY t.created_at DESC`
    );
    return rows;
}

/**
 * Получить задание по ID
 */
async function getTaskById(id) {
    const [rows] = await pool.query(
        `SELECT 
            t.id,
            t.mechanic_id,
            m.full_name as mechanic_name,
            t.brand_id,
            cb.name as brand_name,
            t.operation_name,
            t.complexity_id,
            cl.name as complexity_name,
            cl.value as complexity_value,
            t.created_at,
            t.updated_at
         FROM tasks t
         INNER JOIN mechanics m ON t.mechanic_id = m.id
         INNER JOIN car_brands cb ON t.brand_id = cb.id
         INNER JOIN complexity_levels cl ON t.complexity_id = cl.id
         WHERE t.id = ?`,
        [id]
    );
    
    if (rows.length === 0) {
        throw new AppError('TASK_NOT_FOUND', 'Задание не найдено', 404);
    }
    
    return rows[0];
}

/**
 * Получить задания механика
 */
async function getTasksByMechanic(mechanicId) {
    // Проверяем существование механика
    await mechanicsService.getMechanicById(mechanicId);
    
    const [rows] = await pool.query(
        `SELECT 
            t.id,
            t.mechanic_id,
            t.brand_id,
            cb.name as brand_name,
            t.operation_name,
            t.complexity_id,
            cl.name as complexity_name,
            cl.value as complexity_value,
            t.created_at,
            t.updated_at
         FROM tasks t
         INNER JOIN car_brands cb ON t.brand_id = cb.id
         INNER JOIN complexity_levels cl ON t.complexity_id = cl.id
         WHERE t.mechanic_id = ?
         ORDER BY t.created_at DESC`,
        [mechanicId]
    );
    return rows;
}

/**
 * Создать новое задание
 */
async function createTask(mechanicId, brandId, operationName, complexityId) {
    // Получаем сложность
    const complexity = await getComplexityById(complexityId);
    
    // Проверяем, может ли механик взять задание
    const check = await mechanicsService.canAcceptTask(mechanicId, brandId, complexity.value);
    
    if (!check.canAccept) {
        throw new AppError(check.reason, check.message, 422);
    }
    
    const id = generateId();
    
    await pool.query(
        `INSERT INTO tasks (id, mechanic_id, brand_id, operation_name, complexity_id)
         VALUES (?, ?, ?, ?, ?)`,
        [id, mechanicId, brandId, operationName, complexityId]
    );
    
    return getTaskById(id);
}

/**
 * Обновить задание
 */
async function updateTask(id, operationName, complexityId) {
    // Проверяем существование задания
    const task = await getTaskById(id);
    
    // Если меняется сложность, проверяем лимит
    if (complexityId && complexityId !== task.complexity_id) {
        const newComplexity = await getComplexityById(complexityId);
        const currentWorkload = await mechanicsService.getMechanicWorkload(task.mechanic_id);
        
        // Вычитаем текущую сложность задания и добавляем новую
        const newWorkload = currentWorkload - task.complexity_value + newComplexity.value;
        const maxWorkload = parseInt(process.env.MAX_WORKLOAD, 10) || 100;
        
        if (newWorkload > maxWorkload) {
            throw new AppError(
                'WORKLOAD_EXCEEDED',
                `Невозможно изменить сложность: превышен лимит. Доступно: ${maxWorkload - currentWorkload + task.complexity_value}, требуется: ${newComplexity.value}`,
                422
            );
        }
    }
    
    await pool.query(
        `UPDATE tasks 
         SET operation_name = COALESCE(?, operation_name),
             complexity_id = COALESCE(?, complexity_id)
         WHERE id = ?`,
        [operationName, complexityId, id]
    );
    
    return getTaskById(id);
}

/**
 * Удалить задание
 */
async function deleteTask(id) {
    // Проверяем существование
    const task = await getTaskById(id);
    
    await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
    
    return task;
}

/**
 * Перенести задание другому механику
 */
async function transferTask(taskId, newMechanicId) {
    // Получаем задание
    const task = await getTaskById(taskId);
    
    // Проверяем, что это не тот же механик
    if (task.mechanic_id === newMechanicId) {
        throw new AppError(
            'SAME_MECHANIC',
            'Задание уже назначено этому механику',
            400
        );
    }
    
    // Проверяем, может ли новый механик взять задание
    const check = await mechanicsService.canAcceptTask(
        newMechanicId,
        task.brand_id,
        task.complexity_value
    );
    
    if (!check.canAccept) {
        throw new AppError(check.reason, check.message, 422);
    }
    
    // Переносим задание
    await pool.query(
        'UPDATE tasks SET mechanic_id = ? WHERE id = ?',
        [newMechanicId, taskId]
    );
    
    return getTaskById(taskId);
}

module.exports = {
    getAllTasks,
    getTaskById,
    getTasksByMechanic,
    createTask,
    updateTask,
    deleteTask,
    transferTask,
    getAllComplexityLevels
};
