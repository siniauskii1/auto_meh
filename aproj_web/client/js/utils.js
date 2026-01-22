/**
 * Вспомогательные функции
 */

const utils = {
    /**
     * Показать уведомление
     */
    showNotification(message, type = 'info') {
        const container = document.getElementById('notifications');
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        container.appendChild(notification);
        
        // Автоматическое скрытие через 4 секунды
        setTimeout(() => {
            notification.classList.add('hiding');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 4000);
    },

    /**
     * Получить класс для уровня сложности
     */
    getComplexityClass(value) {
        if (value <= 10) return 'complexity-easy';
        if (value <= 25) return 'complexity-medium';
        if (value <= 50) return 'complexity-hard';
        return 'complexity-very-hard';
    },

    /**
     * Получить класс для прогресс-бара загрузки
     */
    getWorkloadClass(current, max) {
        const percent = (current / max) * 100;
        if (percent >= 90) return 'danger';
        if (percent >= 70) return 'warning';
        return '';
    },

    /**
     * Форматировать ID (сокращённый вид)
     */
    formatId(id) {
        if (!id) return '';
        return id.substring(0, 8) + '...';
    },

    /**
     * Экранировать HTML
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Открыть модальное окно
     */
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    },

    /**
     * Закрыть модальное окно
     */
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    },

    /**
     * Показать диалог подтверждения
     */
    showConfirm(title, message, onConfirm) {
        document.getElementById('confirm-title').textContent = title;
        document.getElementById('confirm-message').textContent = message;
        
        const confirmBtn = document.getElementById('confirm-btn');
        confirmBtn.onclick = () => {
            this.closeModal('confirm-modal');
            onConfirm();
        };
        
        this.openModal('confirm-modal');
    }
};
