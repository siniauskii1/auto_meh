/**
 * Сервис для работы с марками автомобилей
 */

const { pool } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

/**
 * Получить все марки автомобилей
 */
async function getAllBrands() {
    const [rows] = await pool.query(
        'SELECT id, name, created_at FROM car_brands ORDER BY name'
    );
    return rows;
}

/**
 * Получить марку по ID
 */
async function getBrandById(id) {
    const [rows] = await pool.query(
        'SELECT id, name, created_at FROM car_brands WHERE id = ?',
        [id]
    );
    
    if (rows.length === 0) {
        throw new AppError('BRAND_NOT_FOUND', 'Марка автомобиля не найдена', 404);
    }
    
    return rows[0];
}

/**
 * Создать новую марку
 */
async function createBrand(name) {
    const [result] = await pool.query(
        'INSERT INTO car_brands (name) VALUES (?)',
        [name]
    );
    
    return getBrandById(result.insertId);
}

/**
 * Обновить марку
 */
async function updateBrand(id, name) {
    // Проверяем существование
    await getBrandById(id);
    
    await pool.query(
        'UPDATE car_brands SET name = ? WHERE id = ?',
        [name, id]
    );
    
    return getBrandById(id);
}

/**
 * Удалить марку
 */
async function deleteBrand(id) {
    // Проверяем существование
    const brand = await getBrandById(id);
    
    // Проверяем, не используется ли марка в заданиях
    const [tasks] = await pool.query(
        'SELECT COUNT(*) as count FROM tasks WHERE brand_id = ?',
        [id]
    );
    
    if (tasks[0].count > 0) {
        throw new AppError(
            'BRAND_IN_USE',
            'Невозможно удалить марку: она используется в заданиях',
            409
        );
    }
    
    await pool.query('DELETE FROM car_brands WHERE id = ?', [id]);
    
    return brand;
}

module.exports = {
    getAllBrands,
    getBrandById,
    createBrand,
    updateBrand,
    deleteBrand
};
