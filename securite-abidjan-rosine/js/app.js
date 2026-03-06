/**
 * Application principale
 * Point d'entrée et orchestration des modules
 */

(function() {
    // Initialisation
    document.addEventListener('DOMContentLoaded', init);

    function init() {
        // Initialiser les modules
        UIManager.init();
        MapManager.initMap();

        // Configurer les callbacks
        MapManager.setOnLocationSelected(onLocationSelected);

        // Configurer le formulaire
        setupForm();

        // Mettre à jour les stats initiales
        updateAllStats();
    }

    /**
     * Callback quand un lieu est sélectionné sur la carte
     */
    function onLocationSelected(address, latlng) {
        document.getElementById('address').value = address;
        UIManager.showToast('Lieu sélectionné !', 'success');
    }

    /**
     * Configure le formulaire
     */
    function setupForm() {
        const form = document.getElementById('riskForm');
        if (!form) return;

        form.addEventListener('submit', handleFormSubmit);

        // Écouter les changements pour mettre à jour les stats
        const inputs = form.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('change', updateAllStats);
            if (input.type === 'range') {
                input.addEventListener('input', updateAllStats);
            }
        });
    }

    /**
     * Gère la soumission du formulaire
     */
    function handleFormSubmit(e) {
        e.preventDefault();

        // Récupérer les paramètres
        const params = getFormParams();
        
        // Calculer le risque
        const riskScore = RiskCalculator.calculateRiskScore(params);
        
        // Générer le contenu du modal
        const modalContent = generateModalContent(params, riskScore);
        
        // Ouvrir le modal
        UIManager.openModal(modalContent);
        
        // Mettre à jour la timeline
        UIManager.updateTimeline(params.hour.toString());
    }

    /**
     * Récupère les paramètres du formulaire
     */
    function getFormParams() {
        const timeInput = document.getElementById('presenceTime').value;
        const hour = parseInt(timeInput.split(':')[0]);

        return {
            address: document.getElementById('address').value,
            hour: hour,
            time: timeInput,
            date: document.getElementById('presenceDate').value,
            transport: document.getElementById('transportMode').value,
            period: document.getElementById('period').value,
            livingLevel: parseInt(document.getElementById('livingLevel').value),
            factors: Array.from(document.querySelectorAll('#riskFactors input:checked')).map(cb => cb.value)
        };
    }

    /**
     * Met à jour toutes les statistiques
     */
    function updateAllStats() {
        const params = getFormParams();
        const riskScore = RiskCalculator.calculateRiskScore(params);
        UIManager.updateStats(riskScore);
    }

    /**
     * Génère le contenu du modal
     */
    function generateModalContent(params, riskScore) {
        const riskLevel = RiskCalculator.getRiskLevel(riskScore);
        const recommendations = RiskCalculator.getRecommendations(riskScore);
        
        return `
            <div class="result-header" style="text-align: center; margin-bottom: 30px;">
                <div class="result-icon" style="font-size: 4rem; margin-bottom: 10px;">
                    <i class="fas fa-shield-halos" style="color: ${riskLevel.color};"></i>
                </div>
                <h3 style="font-size: 2rem; margin-bottom: 10px; color: ${riskLevel.color};">Risque ${riskLevel.level}</h3>
                <p style="color: #a0b0c0;">
                    ${params.address || 'Quartier non spécifié'} - ${params.date} à ${params.time}
                </p>
            </div>

            <div class="risk-score-card" style="background: linear-gradient(135deg, rgba(0,210,255,0.1), rgba(58,123,213,0.1)); border-radius: 30px; padding: 30px; margin: 20px 0;">
                <div style="display: flex; justify-content: space-around; flex-wrap: wrap; gap: 20px;">
                    <div style="text-align: center;">
                        <div style="font-size: 2.5rem; font-weight: 700; color: #00d2ff;">${riskScore}%</div>
                        <div style="color: #a0b0c0;">Risque calculé</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 2.5rem; font-weight: 700; color: ${100-riskScore >= 50 ? '#00C851' : '#ffbb33'};">${100-riskScore}%</div>
                        <div style="color: #a0b0c0;">Niveau de sécurité</div>
                    </div>
                </div>
            </div>

            <div class="recommendations" style="background: rgba(0,0,0,0.2); border-radius: 20px; padding: 20px; margin: 20px 0;">
                <h4 style="color: #00d2ff; margin-bottom: 15px;">
                    <i class="fas fa-exclamation-triangle" style="color: #ffbb33;"></i> 
                    Recommandations
                </h4>
                <ul style="list-style: none;">
                    ${recommendations.map(rec => `
                        <li style="margin: 10px 0; display: flex; align-items: center; gap: 10px;">
                            <i class="fas ${rec.icon}" style="color: ${rec.color};"></i>
                            <span>${rec.text}</span>
                        </li>
                    `).join('')}
                </ul>
            </div>

            <div class="risk-factors" style="margin-top: 20px;">
                <h4 style="color: #00d2ff; margin-bottom: 15px;">Facteurs influençant le risque</h4>
                <div style="display: grid; gap: 10px;">
                    <div style="display: flex; justify-content: space-between;">
                        <span>Horaire (${params.time})</span>
                        <span style="color: ${params.hour >= 22 || params.hour < 6 ? '#ff4444' : '#00d2ff'};">
                            ${params.hour >= 22 || params.hour < 6 ? 'Défavorable' : 'Favorable'}
                        </span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>Mode de transport</span>
                        <span style="color: ${params.transport === 'walk' ? '#ffbb33' : '#00d2ff'};">
                            ${params.transport === 'walk' ? 'Risqué' : 'Sécurisé'}
                        </span>
                    </div>
                    ${params.factors.length > 0 ? `
                        <div style="display: flex; justify-content: space-between;">
                            <span>Facteurs additionnels</span>
                            <span style="color: #ffbb33;">${params.factors.length} actif(s)</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    // Exposer certaines fonctions pour le débogage (optionnel)
    window.app = {
        getFormParams,
        calculateRisk: () => {
            const params = getFormParams();
            return RiskCalculator.calculateRiskScore(params);
        }
    };
})();