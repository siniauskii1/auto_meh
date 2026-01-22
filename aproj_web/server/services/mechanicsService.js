/**
 * Сервис для работы с автомеханиками
 */

const { pool } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');
const { generateId, getMaxWorkload } = require('../utils/helpers');

/**
 * Получить все марки механика
 */
async function getMechanicBrands(mechanicId) {
    const [rows] = await pool.query(
        `SELECT cb.id, cb.name 
         FROM car_brands cb
         INNER JOIN mechanic_brands mb ON cb.id = mb.brand_id
         WHERE mb.mechanic_id = ?
         ORDER BY cb.name`,
        [mechanicId]
    );
    return rows;
}

/**
 * Получить текущую загрузку механика
 */
async function getMechanicWorkload(mechanicId) {
    const [rows] = await pool.query(
        `SELECT COALESCE(SUM(cl.value), 0) as current_workload
         FROM tasks t
         INNER JOIN complexity_levels cl ON t.complexity_id = cl.id
         WHERE t.mechanic_id = ?`,
        [mechanicId]
    );
    return rows[0].current_workload;
}

/**
 * Получить всех механиков с их марками и загрузкой
 */
async function getAllMechanics() {
    const [mechanics] = await pool.query(
        `SELECT id, full_name, created_at, updated_at 
         FROM mechanics 
         ORDER BY full_name`
    );
    
    const maxWorkload = getMaxWorkload();
    
    // Добавляем марки и загрузку для каждого механика
    for (const mechanic of mechanics) {
        mechanic.brands = await getMechanicBrands(mechanic.id);
        mechanic.current_workload = await getMechanicWorkload(mechanic.id);
        mechanic.max_workload = maxWorkload;
    }
    
    return mechanics;
}

/**
 * Получить механика по ID
 */
async function getMechanicById(id) {
    const [rows] = await pool.query(
        'SELECT id, full_name, created_at, updated_at FROM mechanics WHERE id = ?',
        [id]
    );
    
    if (rows.length === 0) {
        throw new AppError('MECHANIC_NOT_FOUND', 'Механик не найден', 404);
    }
    
    const mechanic = rows[0];
    mechanic.brands = await getMechanicBrands(id);
    mechanic.current_workload = await getMechanicWorkload(id);
    mechanic.max_workload = getMaxWorkload();
    
    return mechanic;
}

/**
 * Создать нового механика
 */
async function createMechanic(fullName, brandIds = []) {
    const id = generateId();
    
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        
        // Создаём механика
        await connection.query(
            'INSERT INTO mechanics (id, full_name) VALUES (?, ?)',
            [id, fullName]
        );
        
        // Добавляем связи с марками
        if (brandIds.length > 0) {
            const values = brandIds.map(brandId => [id, brandId]);
            await connection.query(
                'INSERT INTO mechanic_brands (mechanic_id, brand_id) VALUES ?',
                [values]
            );
        }
        
        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
    
    return getMechanicById(id);
}

/**
 * Обновить данные механика
 */
async function updateMechanic(id, fullName, brandIds) {
    // Проверяем существование
    await getMechanicById(id);
    
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        
        // Обновляем ФИО
        await connection.query(
            'UPDATE mechanics SET full_name = ? WHERE id = ?',
            [fullName, id]
        );
        
        // Если переданы марки, обновляем их
        if (brandIds !== undefined) {
            // Проверяем, не нарушит ли удаление марок существующие задания
            const [existingTasks] = await connection.query(
                `SELECT t.id, cb.name as brand_name
                 FROM tasks t
                 INNER JOIN car_brands cb ON t.brand_id = cb.id
                 WHERE t.mechanic_id = ? AND t.brand_id NOT IN (?)`,
                [id, brandIds.length > 0 ? brandIds : [0]]
            );
            
            if (existingTasks.length > 0) {
                throw new AppError(
                    'BRAND_REMOVAL_CONFLICT',
                    `Невозможно удалить марки: у механика есть задания для марок, которые вы пытаетесь удалить`,
                    409
                );
            }
            
            // Удаляем старые связи
            await connection.query(
                'DELETE FROM mechanic_brands WHERE mechanic_id = ?',
                [id]
            );
            
            // Добавляем новые связи
            if (brandIds.length > 0) {
                const values = brandIds.map(brandId => [id, brandId]);
                await connection.query(
                    'INSERT INTO mechanic_brands (mechanic_id, brand_id) VALUES ?',
                    [values]
                );
            }
        }
        
        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
    
    return getMechanicById(id);
}

/**
 * Удалить механика
 */
async function deleteMechanic(id) {
    // Проверяем существование
    const mechanic = await getMechanicById(id);
    
    // Удаляем механика (задания удалятся каскадно)
    await pool.query('DELETE FROM mechanics WHERE id = ?', [id]);
    
    return mechanic;
}

/**
 * Получить загрузку механика (для API)
 */
async function getWorkload(id) {
    // Проверяем существование
    await getMechanicById(id);
    
    const currentWorkload = await getMechanicWorkload(id);
    const maxWorkload = getMaxWorkload();
    
    return {
        mechanic_id: id,
        current_workload: currentWorkload,
        max_workload: maxWorkload,
        available_capacity: maxWorkload - currentWorkload
    };
}

/**
 * Проверить, может ли механик взять задание
 */
async function canAcceptTask(mechanicId, brandId, complexityValue) {
    const mechanic = await getMechanicById(mechanicId);
    
    // Проверяем марку
    const hasBrand = mechanic.brands.some(b => b.id === brandId);
    if (!hasBrand) {
        return {
            canAccept: false,
            reason: 'BRAND_MISMATCH',
            message: 'Механик не работает с данной маркой автомобиля'
        };
    }
    
    // Проверяем загрузку
    const availableCapacity = mechanic.max_workload - mechanic.current_workload;
    if (complexityValue > availableCapacity) {
        return {
            canAccept: false,
            reason: 'WORKLOAD_EXCEEDED',
            message: `Превышен лимит сложности. Доступно: ${availableCapacity}, требуется: ${complexityValue}`
        };
    }
    
    return { canAccept: true };
}

module.exports = {
    getAllMechanics,
    getMechanicById,
    createMechanic,
    updateMechanic,
    deleteMechanic,
    getWorkload,
    getMechanicWorkload,
    canAcceptTask
};
