/**
 * Модуль для работы с API
 */

const API_BASE = '/api';

const api = {
    /**
     * Выполнить HTTP запрос
     */
    async request(endpoint, options = {}) {
        const url = `${API_BASE}${endpoint}`;
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
            },
            ...options
        };

        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw {
                    status: response.status,
                    ...data.error
                };
            }

            return data;
        } catch (error) {
            if (error.code) {
                throw error;
            }
            throw {
                code: 'NETWORK_ERROR',
                message: 'Ошибка сети. Проверьте подключение к серверу.'
            };
        }
    },

    // ===== Марки автомобилей =====

    /**
     * Получить все марки
     */
    async getBrands() {
        return this.request('/brands');
    },

    /**
     * Создать марку
     */
    async createBrand(name) {
        return this.request('/brands', {
            method: 'POST',
            body: { name }
        });
    },

    /**
     * Удалить марку
     */
    async deleteBrand(id) {
        return this.request(`/brands/${id}`, {
            method: 'DELETE'
        });
    },

    // ===== Механики =====

    /**
     * Получить всех механиков
     */
    async getMechanics() {
        return this.request('/mechanics');
    },

    /**
     * Получить механика по ID
     */
    async getMechanic(id) {
        return this.request(`/mechanics/${id}`);
    },

    /**
     * Создать механика
     */
    async createMechanic(fullName, brandIds) {
        return this.request('/mechanics', {
            method: 'POST',
            body: { full_name: fullName, brand_ids: brandIds }
        });
    },

    /**
     * Обновить механика
     */
    async updateMechanic(id, fullName, brandIds) {
        return this.request(`/mechanics/${id}`, {
            method: 'PUT',
            body: { full_name: fullName, brand_ids: brandIds }
        });
    },

    /**
     * Удалить механика
     */
    async deleteMechanic(id) {
        return this.request(`/mechanics/${id}`, {
            method: 'DELETE'
        });
    },

    /**
     * Получить задания механика
     */
    async getMechanicTasks(id) {
        return this.request(`/mechanics/${id}/tasks`);
    },

    // ===== Задания =====

    /**
     * Создать задание
     */
    async createTask(mechanicId, brandId, operationName, complexityId) {
        return this.request('/tasks', {
            method: 'POST',
            body: {
                mechanic_id: mechanicId,
                brand_id: brandId,
                operation_name: operationName,
                complexity_id: complexityId
            }
        });
    },

    /**
     * Удалить задание
     */
    async deleteTask(id) {
        return this.request(`/tasks/${id}`, {
            method: 'DELETE'
        });
    },

    /**
     * Перенести задание
     */
    async transferTask(taskId, newMechanicId) {
        return this.request(`/tasks/${taskId}/transfer`, {
            method: 'PATCH',
            body: { new_mechanic_id: newMechanicId }
        });
    },

    // ===== Уровни сложности =====

    /**
     * Получить уровни сложности
     */
    async getComplexityLevels() {
        return this.request('/complexity-levels');
    }
};
