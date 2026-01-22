/**
 * Главный модуль приложения
 */

const app = {
    // Данные приложения
    mechanics: [],
    brands: [],
    complexityLevels: [],

    /**
     * Инициализация приложения
     */
    async init() {
        try {
            // Загружаем начальные данные
            await Promise.all([
                this.loadBrands(),
                this.loadComplexityLevels()
            ]);
            
            await this.loadMechanics();
            
            // Закрытие модальных окон по клику вне контента
            document.querySelectorAll('.modal').forEach(modal => {
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        this.closeModal(modal.id);
                    }
                });
            });
            
            // Закрытие по Escape
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    document.querySelectorAll('.modal.active').forEach(modal => {
                        this.closeModal(modal.id);
                    });
                }
            });
            
        } catch (error) {
            console.error('Ошибка инициализации:', error);
            utils.showNotification('Ошибка загрузки данных. Проверьте подключение к серверу.', 'error');
        }
    },

    /**
     * Загрузить марки автомобилей
     */
    async loadBrands() {
        const response = await api.getBrands();
        this.brands = response.data;
    },

    /**
     * Загрузить уровни сложности
     */
    async loadComplexityLevels() {
        const response = await api.getComplexityLevels();
        this.complexityLevels = response.data;
    },

    /**
     * Загрузить механиков
     */
    async loadMechanics() {
        try {
            const response = await api.getMechanics();
            this.mechanics = response.data;
            this.renderMechanics();
        } catch (error) {
            console.error('Ошибка загрузки механиков:', error);
            document.getElementById('mechanics-container').innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">⚠️</div>
                    <h3>Ошибка загрузки</h3>
                    <p>${error.message || 'Не удалось загрузить данные'}</p>
                    <button class="btn btn-primary" onclick="app.loadMechanics()">Повторить</button>
                </div>
            `;
        }
    },

    /**
     * Отрисовать список механиков
     */
    renderMechanics() {
        const container = document.getElementById('mechanics-container');
        
        if (this.mechanics.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">👨‍🔧</div>
                    <h3>Нет механиков</h3>
                    <p>Добавьте первого механика для начала работы</p>
                    <button class="btn btn-primary" onclick="app.showAddMechanicModal()">
                        ➕ Добавить механика
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = this.mechanics.map(mechanic => this.renderMechanicCard(mechanic)).join('');
        
        // Загружаем задания для каждого механика
        this.mechanics.forEach(mechanic => {
            this.loadMechanicTasks(mechanic.id);
        });
    },

    /**
     * Отрисовать карточку механика
     */
    renderMechanicCard(mechanic) {
        const workloadPercent = (mechanic.current_workload / mechanic.max_workload) * 100;
        const workloadClass = utils.getWorkloadClass(mechanic.current_workload, mechanic.max_workload);
        
        const brandsHtml = mechanic.brands.length > 0
            ? mechanic.brands.map(b => `<span class="brand-tag">${utils.escapeHtml(b.name)}</span>`).join('')
            : '<span class="text-muted">Марки не указаны</span>';

        return `
            <div class="mechanic-card" id="mechanic-${mechanic.id}">
                <div class="mechanic-header">
                    <div class="mechanic-name">${utils.escapeHtml(mechanic.full_name)}</div>
                    <div class="mechanic-id">ID: ${mechanic.id}</div>
                </div>
                
                <div class="mechanic-info">
                    <div class="mechanic-brands">${brandsHtml}</div>
                    <div class="workload-bar">
                        <div class="workload-label">
                            <span>Загрузка</span>
                            <span>${mechanic.current_workload} / ${mechanic.max_workload}</span>
                        </div>
                        <div class="workload-progress">
                            <div class="workload-fill ${workloadClass}" style="width: ${Math.min(workloadPercent, 100)}%"></div>
                        </div>
                    </div>
                </div>
                
                <div class="mechanic-actions">
                    <button class="btn btn-sm btn-secondary" onclick="app.showEditMechanicModal('${mechanic.id}')">
                        ✏️ Редактировать
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="app.confirmDeleteMechanic('${mechanic.id}')">
                        🗑️ Удалить
                    </button>
                </div>
                
                <div class="tasks-section">
                    <div class="tasks-header">
                        <span class="tasks-title">Задания на ТО</span>
                        <button class="btn btn-sm btn-success" onclick="app.showAddTaskModal('${mechanic.id}')">
                            ➕ Добавить
                        </button>
                    </div>
                    <div class="tasks-list" id="tasks-${mechanic.id}">
                        <div class="loading">Загрузка заданий...</div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Загрузить задания механика
     */
    async loadMechanicTasks(mechanicId) {
        try {
            const response = await api.getMechanicTasks(mechanicId);
            this.renderTasks(mechanicId, response.data);
        } catch (error) {
            console.error('Ошибка загрузки заданий:', error);
            document.getElementById(`tasks-${mechanicId}`).innerHTML = 
                '<div class="no-tasks">Ошибка загрузки заданий</div>';
        }
    },

    /**
     * Отрисовать задания механика
     */
    renderTasks(mechanicId, tasks) {
        const container = document.getElementById(`tasks-${mechanicId}`);
        
        if (tasks.length === 0) {
            container.innerHTML = '<div class="no-tasks">Нет назначенных заданий</div>';
            return;
        }

        container.innerHTML = tasks.map(task => `
            <div class="task-item" id="task-${task.id}">
                <div class="task-info">
                    <div class="task-operation">${utils.escapeHtml(task.operation_name)}</div>
                    <div class="task-details">
                        <span class="task-brand">🚗 ${utils.escapeHtml(task.brand_name)}</span>
                        <span class="task-complexity">
                            <span class="complexity-badge ${utils.getComplexityClass(task.complexity_value)}">
                                ${utils.escapeHtml(task.complexity_name)} (${task.complexity_value})
                            </span>
                        </span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn btn-sm btn-icon btn-info" onclick="app.showTransferModal('${task.id}')" title="Перенести">
                        ↔️
                    </button>
                    <button class="btn btn-sm btn-icon btn-danger" onclick="app.confirmDeleteTask('${task.id}')" title="Удалить">
                        🗑️
                    </button>
                </div>
            </div>
        `).join('');
    },

    // ===== Модальные окна =====

    /**
     * Открыть модальное окно
     */
    openModal(modalId) {
        utils.openModal(modalId);
    },

    /**
     * Закрыть модальное окно
     */
    closeModal(modalId) {
        utils.closeModal(modalId);
    },

    /**
     * Показать модальное окно добавления механика
     */
    showAddMechanicModal() {
        document.getElementById('mechanic-modal-title').textContent = 'Добавить механика';
        document.getElementById('mechanic-id').value = '';
        document.getElementById('mechanic-name').value = '';
        
        this.renderBrandsCheckboxes([]);
        this.openModal('mechanic-modal');
    },

    /**
     * Показать модальное окно редактирования механика
     */
    async showEditMechanicModal(mechanicId) {
        const mechanic = this.mechanics.find(m => m.id === mechanicId);
        if (!mechanic) return;

        document.getElementById('mechanic-modal-title').textContent = 'Редактировать механика';
        document.getElementById('mechanic-id').value = mechanic.id;
        document.getElementById('mechanic-name').value = mechanic.full_name;
        
        const selectedBrandIds = mechanic.brands.map(b => b.id);
        this.renderBrandsCheckboxes(selectedBrandIds);
        
        this.openModal('mechanic-modal');
    },

    /**
     * Отрисовать чекбоксы марок
     */
    renderBrandsCheckboxes(selectedIds) {
        const container = document.getElementById('mechanic-brands');
        
        if (this.brands.length === 0) {
            container.innerHTML = '<p class="text-muted">Нет доступных марок. Добавьте марки автомобилей.</p>';
            return;
        }

        container.innerHTML = this.brands.map(brand => {
            const checked = selectedIds.includes(brand.id);
            return `
                <div class="checkbox-item ${checked ? 'checked' : ''}" onclick="app.toggleBrandCheckbox(this, ${brand.id})">
                    <input type="checkbox" id="brand-${brand.id}" value="${brand.id}" ${checked ? 'checked' : ''}>
                    <label for="brand-${brand.id}">${utils.escapeHtml(brand.name)}</label>
                </div>
            `;
        }).join('');
    },

    /**
     * Переключить чекбокс марки
     */
    toggleBrandCheckbox(element, brandId) {
        const checkbox = element.querySelector('input[type="checkbox"]');
        checkbox.checked = !checkbox.checked;
        element.classList.toggle('checked', checkbox.checked);
    },

    /**
     * Сохранить механика
     */
    async saveMechanic(event) {
        event.preventDefault();
        
        const id = document.getElementById('mechanic-id').value;
        const fullName = document.getElementById('mechanic-name').value.trim();
        
        const brandCheckboxes = document.querySelectorAll('#mechanic-brands input[type="checkbox"]:checked');
        const brandIds = Array.from(brandCheckboxes).map(cb => parseInt(cb.value, 10));

        try {
            if (id) {
                await api.updateMechanic(id, fullName, brandIds);
                utils.showNotification('Данные механика обновлены', 'success');
            } else {
                await api.createMechanic(fullName, brandIds);
                utils.showNotification('Механик добавлен', 'success');
            }
            
            this.closeModal('mechanic-modal');
            await this.loadMechanics();
        } catch (error) {
            utils.showNotification(error.message || 'Ошибка сохранения', 'error');
        }
    },

    /**
     * Подтвердить удаление механика
     */
    confirmDeleteMechanic(mechanicId) {
        const mechanic = this.mechanics.find(m => m.id === mechanicId);
        if (!mechanic) return;

        utils.showConfirm(
            'Удалить механика?',
            `Вы уверены, что хотите удалить механика "${mechanic.full_name}"? Все его задания также будут удалены.`,
            () => this.deleteMechanic(mechanicId)
        );
    },

    /**
     * Удалить механика
     */
    async deleteMechanic(mechanicId) {
        try {
            await api.deleteMechanic(mechanicId);
            utils.showNotification('Механик удалён', 'success');
            await this.loadMechanics();
        } catch (error) {
            utils.showNotification(error.message || 'Ошибка удаления', 'error');
        }
    },

    // ===== Марки =====

    /**
     * Показать модальное окно добавления марки
     */
    showAddBrandModal() {
        document.getElementById('brand-name').value = '';
        this.openModal('brand-modal');
    },

    /**
     * Сохранить марку
     */
    async saveBrand(event) {
        event.preventDefault();
        
        const name = document.getElementById('brand-name').value.trim();

        try {
            await api.createBrand(name);
            utils.showNotification('Марка добавлена', 'success');
            this.closeModal('brand-modal');
            await this.loadBrands();
        } catch (error) {
            utils.showNotification(error.message || 'Ошибка добавления марки', 'error');
        }
    },

    /**
     * Показать список марок
     */
    showBrandsListModal() {
        const container = document.getElementById('brands-list');
        
        if (this.brands.length === 0) {
            container.innerHTML = '<p class="text-muted" style="text-align: center;">Нет марок автомобилей</p>';
        } else {
            container.innerHTML = this.brands.map(brand => `
                <div class="brand-item">
                    <span class="brand-name">${utils.escapeHtml(brand.name)}</span>
                    <button class="btn btn-sm btn-danger" onclick="app.confirmDeleteBrand(${brand.id}, '${utils.escapeHtml(brand.name)}')">
                        🗑️ Удалить
                    </button>
                </div>
            `).join('');
        }
        
        this.openModal('brands-list-modal');
    },

    /**
     * Подтвердить удаление марки
     */
    confirmDeleteBrand(brandId, brandName) {
        utils.showConfirm(
            'Удалить марку?',
            `Вы уверены, что хотите удалить марку "${brandName}"?`,
            () => this.deleteBrand(brandId)
        );
    },

    /**
     * Удалить марку
     */
    async deleteBrand(brandId) {
        try {
            await api.deleteBrand(brandId);
            utils.showNotification('Марка удалена', 'success');
            await this.loadBrands();
            this.showBrandsListModal(); // Обновляем список
        } catch (error) {
            utils.showNotification(error.message || 'Ошибка удаления марки', 'error');
        }
    },

    // ===== Задания =====

    /**
     * Показать модальное окно добавления задания
     */
    showAddTaskModal(mechanicId) {
        const mechanic = this.mechanics.find(m => m.id === mechanicId);
        if (!mechanic) return;

        document.getElementById('task-mechanic-id').value = mechanicId;
        document.getElementById('task-operation').value = '';
        
        // Заполняем список марок (только те, с которыми работает механик)
        const brandSelect = document.getElementById('task-brand');
        brandSelect.innerHTML = '<option value="">Выберите марку</option>';
        
        if (mechanic.brands.length === 0) {
            brandSelect.innerHTML = '<option value="">У механика нет марок</option>';
        } else {
            mechanic.brands.forEach(brand => {
                brandSelect.innerHTML += `<option value="${brand.id}">${utils.escapeHtml(brand.name)}</option>`;
            });
        }
        
        // Заполняем список сложности
        const complexitySelect = document.getElementById('task-complexity');
        complexitySelect.innerHTML = '<option value="">Выберите сложность</option>';
        this.complexityLevels.forEach(level => {
            complexitySelect.innerHTML += `<option value="${level.id}">${utils.escapeHtml(level.name)} (${level.value})</option>`;
        });
        
        this.openModal('task-modal');
    },

    /**
     * Сохранить задание
     */
    async saveTask(event) {
        event.preventDefault();
        
        const mechanicId = document.getElementById('task-mechanic-id').value;
        const brandId = parseInt(document.getElementById('task-brand').value, 10);
        const operationName = document.getElementById('task-operation').value.trim();
        const complexityId = parseInt(document.getElementById('task-complexity').value, 10);

        try {
            await api.createTask(mechanicId, brandId, operationName, complexityId);
            utils.showNotification('Задание добавлено', 'success');
            this.closeModal('task-modal');
            await this.loadMechanics();
        } catch (error) {
            utils.showNotification(error.message || 'Ошибка добавления задания', 'error');
        }
    },

    /**
     * Подтвердить удаление задания
     */
    confirmDeleteTask(taskId) {
        utils.showConfirm(
            'Удалить задание?',
            'Вы уверены, что хотите удалить это задание?',
            () => this.deleteTask(taskId)
        );
    },

    /**
     * Удалить задание
     */
    async deleteTask(taskId) {
        try {
            await api.deleteTask(taskId);
            utils.showNotification('Задание удалено', 'success');
            await this.loadMechanics();
        } catch (error) {
            utils.showNotification(error.message || 'Ошибка удаления', 'error');
        }
    },

    /**
     * Показать модальное окно переноса задания
     */
    async showTransferModal(taskId) {
        // Находим задание
        let task = null;
        let currentMechanicId = null;
        
        for (const mechanic of this.mechanics) {
            const response = await api.getMechanicTasks(mechanic.id);
            const found = response.data.find(t => t.id === taskId);
            if (found) {
                task = found;
                currentMechanicId = mechanic.id;
                break;
            }
        }
        
        if (!task) {
            utils.showNotification('Задание не найдено', 'error');
            return;
        }

        document.getElementById('transfer-task-id').value = taskId;
        
        // Информация о задании
        document.getElementById('transfer-task-info').innerHTML = `
            <div class="task-info-modal">
                <p><strong>Операция:</strong> ${utils.escapeHtml(task.operation_name)}</p>
                <p><strong>Марка:</strong> ${utils.escapeHtml(task.brand_name)}</p>
                <p><strong>Сложность:</strong> ${utils.escapeHtml(task.complexity_name)} (${task.complexity_value})</p>
            </div>
        `;
        
        // Список механиков для переноса
        const mechanicSelect = document.getElementById('transfer-mechanic');
        mechanicSelect.innerHTML = '<option value="">Выберите механика</option>';
        
        // Фильтруем механиков: исключаем текущего и тех, кто не работает с этой маркой
        const availableMechanics = this.mechanics.filter(m => {
            if (m.id === currentMechanicId) return false;
            return m.brands.some(b => b.id === task.brand_id);
        });
        
        if (availableMechanics.length === 0) {
            mechanicSelect.innerHTML = '<option value="">Нет подходящих механиков</option>';
        } else {
            availableMechanics.forEach(mechanic => {
                const available = mechanic.max_workload - mechanic.current_workload;
                mechanicSelect.innerHTML += `
                    <option value="${mechanic.id}">
                        ${utils.escapeHtml(mechanic.full_name)} (свободно: ${available})
                    </option>
                `;
            });
        }
        
        this.openModal('transfer-modal');
    },

    /**
     * Перенести задание
     */
    async transferTask(event) {
        event.preventDefault();
        
        const taskId = document.getElementById('transfer-task-id').value;
        const newMechanicId = document.getElementById('transfer-mechanic').value;

        if (!newMechanicId) {
            utils.showNotification('Выберите механика', 'warning');
            return;
        }

        try {
            await api.transferTask(taskId, newMechanicId);
            utils.showNotification('Задание перенесено', 'success');
            this.closeModal('transfer-modal');
            await this.loadMechanics();
        } catch (error) {
            utils.showNotification(error.message || 'Ошибка переноса задания', 'error');
        }
    }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
