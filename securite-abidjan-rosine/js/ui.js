/**
 * Module d'interface utilisateur
 * Gère les mises à jour de l'UI, les animations et les événements
 */

const UIManager = (function() {
    // Éléments DOM
    const elements = {
        datetime: {
            date: document.getElementById('date'),
            time: document.getElementById('time')
        },
        stats: {
            globalRisk: document.getElementById('globalRisk'),
            nightRisk: document.getElementById('nightRisk'),
            confidence: document.getElementById('confidence')
        },
        slider: {
            input: document.getElementById('livingLevel'),
            value: document.getElementById('livingValue')
        },
        modal: {
            overlay: document.getElementById('resultModal'),
            content: document.getElementById('resultContent'),
            close: document.getElementById('closeModal'),
            hourlyRisk: document.getElementById('hourlyRisk'),
            trends: document.getElementById('trends'),
            timeline: document.getElementById('timeline')
        }
    };

    /**
     * Initialise l'UI
     */
    function init() {
        setupEventListeners();
        updateDateTime();
        setInterval(updateDateTime, 1000);
    }

    /**
     * Configure les écouteurs d'événements
     */
    function setupEventListeners() {
        // Slider
        if (elements.slider.input) {
            elements.slider.input.addEventListener('input', function() {
                updateSliderValue(this.value);
            });
        }

        // Modal close
        if (elements.modal.close) {
            elements.modal.close.addEventListener('click', closeModal);
        }

        // Click outside modal
        if (elements.modal.overlay) {
            elements.modal.overlay.addEventListener('click', function(e) {
                if (e.target === this) closeModal();
            });
        }

        // Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && elements.modal.overlay.classList.contains('active')) {
                closeModal();
            }
        });
    }

    /**
     * Met à jour la date et l'heure
     */
    function updateDateTime() {
        const now = new Date();
        
        if (elements.datetime.date) {
            elements.datetime.date.textContent = now.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        }
        
        if (elements.datetime.time) {
            elements.datetime.time.textContent = now.toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
        }

        // Mettre la date du jour dans le champ date si vide
        const dateInput = document.getElementById('presenceDate');
        if (dateInput && !dateInput.value) {
            dateInput.value = now.toISOString().split('T')[0];
        }
    }

    /**
     * Met à jour la valeur du slider
     */
    function updateSliderValue(value) {
        if (elements.slider.value) {
            elements.slider.value.textContent = value + '/10';
        }
    }

    /**
     * Met à jour les statistiques
     */
    function updateStats(riskScore) {
        if (elements.stats.globalRisk) {
            elements.stats.globalRisk.textContent = riskScore + '%';
        }
        
        const nightRisk = Math.min(95, riskScore + 20);
        if (elements.stats.nightRisk) {
            elements.stats.nightRisk.textContent = nightRisk + '%';
        }
        
        const confidence = 100 - riskScore;
        if (elements.stats.confidence) {
            elements.stats.confidence.textContent = confidence + '%';
        }
    }

    /**
     * Ouvre le modal avec les résultats
     */
    function openModal(content) {
        if (elements.modal.content) {
            elements.modal.content.innerHTML = content;
        }
        elements.modal.overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    /**
     * Ferme le modal
     */
    function closeModal() {
        elements.modal.overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    /**
     * Met à jour la timeline horaire
     */
    function updateTimeline(currentHour) {
        if (!elements.modal.timeline) return;

        const hours = ['0h', '3h', '6h', '9h', '12h', '15h', '18h', '21h'];
        const timeline = hours.map(h => {
            const isActive = h.includes(currentHour) ? 'active' : '';
            return `
                <div class="timeline-hour ${isActive}">
                    <div class="timeline-dot"></div>
                    ${h}
                </div>
            `;
        }).join('');
        
        elements.modal.timeline.innerHTML = timeline;
    }

    /**
     * Affiche un toast de notification
     */
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    /**
     * Anime un élément
     */
    function animateElement(element, animation) {
        element.classList.add(animation);
        setTimeout(() => {
            element.classList.remove(animation);
        }, 1000);
    }

    // API publique
    return {
        init,
        updateDateTime,
        updateStats,
        updateSliderValue,
        openModal,
        closeModal,
        updateTimeline,
        showToast,
        animateElement
    };
})();