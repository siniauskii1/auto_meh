/**
 * Конфигурация подключения к базе данных MySQL
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

// Создание пула соединений
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'auto_service',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Проверка подключения
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✓ Подключение к базе данных установлено');
        connection.release();
        return true;
    } catch (error) {
        console.error('✗ Ошибка подключения к базе данных:', error.message);
        return false;
    }
}

module.exports = {
    pool,
    testConnection
};
