/**
 * Главный файл сервера
 * Auto Service Manager - Личный кабинет менеджера автомастерской
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { testConnection } = require('./config/database');
const apiRoutes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Статические файлы клиентской части
app.use(express.static(path.join(__dirname, '../client')));

// API маршруты
app.use('/api', apiRoutes);

// Главная страница - отдаём index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Обработка несуществующих API маршрутов
app.use('/api/*', notFoundHandler);

// Для всех остальных маршрутов отдаём index.html (SPA)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Обработка ошибок
app.use(errorHandler);

// Запуск сервера
async function startServer() {
    // Проверяем подключение к БД
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
        console.error('\n⚠ Не удалось подключиться к базе данных.');
        console.error('  Убедитесь, что MySQL запущен и настройки в .env корректны.');
        console.error('  Для инициализации БД выполните: npm run db:init\n');
    }
    
    app.listen(PORT, () => {
        console.log('\n========================================');
        console.log('  Auto Service Manager');
        console.log('  Личный кабинет менеджера автомастерской');
        console.log('========================================');
        console.log(`\n✓ Сервер запущен на порту ${PORT}`);
        console.log(`  Откройте в браузере: http://localhost:${PORT}`);
        console.log(`  API доступен по адресу: http://localhost:${PORT}/api`);
        console.log(`\n  Максимальная загрузка механика (N): ${process.env.MAX_WORKLOAD || 100}`);
        console.log('\n========================================\n');
    });
}

startServer();
