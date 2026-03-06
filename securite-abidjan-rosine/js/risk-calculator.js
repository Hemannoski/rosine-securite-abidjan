/**
 * Module de calcul des risques
 * Gère tous les calculs liés à l'évaluation des risques
 */

const RiskCalculator = (function() {
    // Constantes de configuration
    const CONFIG = {
        BASE_RISK: 30,
        MAX_RISK: 98,
        MIN_RISK: 5,
        NIGHT_HOURS: { start: 22, end: 6 },
        EVENING_HOURS: { start: 18, end: 22 }
    };

    /**
     * Calcule le score de risque basé sur les paramètres
     * @param {Object} params - Paramètres de calcul
     * @returns {number} Score de risque entre 0 et 100
     */
    function calculateRiskScore(params) {
        let riskScore = CONFIG.BASE_RISK;

        // Facteur horaire
        riskScore += calculateTimeRisk(params.hour, params.period);

        // Facteur transport
        riskScore += calculateTransportRisk(params.transport);

        // Facteur niveau de vie
        riskScore += calculateLivingRisk(params.livingLevel);

        // NOUVEAU : Facteur sexe
        riskScore += calculateGenderRisk(params.gender, params.hour);

        // NOUVEAU : Facteur âge
        riskScore += calculateAgeRisk(params.ageGroup);

        // NOUVEAU : Facteur accompagnement
        riskScore += calculateCompanionRisk(params.companion);

        // NOUVEAU : Facteur statut
        riskScore += calculateStatusRisk(params.status);

        // NOUVEAU : Facteur objets de valeur
        riskScore += calculateValuablesRisk(params.valuables);

        // Facteurs additionnels
        riskScore += calculateFactorsRisk(params.factors);

        return normalizeRisk(riskScore);
    }

    /**
     * Calcule le risque basé sur le sexe
     */
    function calculateGenderRisk(gender, hour) {
        const isNight = (hour >= CONFIG.NIGHT_HOURS.start || hour < CONFIG.NIGHT_HOURS.end);
        
        // Les femmes peuvent être plus vulnérables la nuit
        if (gender === 'female' && isNight) {
            return 12;
        } else if (gender === 'female') {
            return 5;
        } else if (gender === 'male') {
            return 2;
        }
        return 0;
    }

    /**
     * Calcule le risque basé sur l'âge
     */
    function calculateAgeRisk(ageGroup) {
        const ageRisks = {
            'child': 15,    // Enfants plus vulnérables
            'teen': 8,      // Adolescents peuvent être imprudents
            'adult': 0,     // Adulte - référence
            'senior': 10    // Seniors plus vulnérables
        };
        return ageRisks[ageGroup] || 0;
    }

    /**
     * Calcule le risque basé sur l'accompagnement
     */
    function calculateCompanionRisk(companion) {
        const companionRisks = {
            'alone': 15,           // Seul = plus risqué
            'with-friends': -5,    // Entre amis = plus sûr
            'with-family': -8,     // En famille = plus sûr
            'with-children': 5,    // Avec enfants = responsabilité
            'group': -10           // Groupe = très sûr
        };
        return companionRisks[companion] || 0;
    }

    /**
     * Calcule le risque basé sur le statut
     */
    function calculateStatusRisk(status) {
        const statusRisks = {
            'resident': -5,     // Résident connaît le quartier
            'tourist': 15,      // Touriste = cible privilégiée
            'student': 5,       // Étudiant = parfois imprudent
            'worker': 0,        // Travailleur = connaissance du quartier
            'visitor': 8        // Visiteur = moins familier
        };
        return statusRisks[status] || 0;
    }

    /**
     * Calcule le risque basé sur les objets de valeur
     */
    function calculateValuablesRisk(valuables) {
        const valuablesRisks = {
            'none': 0,
            'phone': 8,
            'laptop': 15,
            'jewelry': 20,
            'multiple': 25
        };
        return valuablesRisks[valuables] || 0;
    }

    /**
     * Calcule le risque basé sur l'heure
     */
    function calculateTimeRisk(hour, period) {
        let timeRisk = 0;
        
        if (hour >= CONFIG.NIGHT_HOURS.start || hour < CONFIG.NIGHT_HOURS.end) {
            timeRisk = 25; // Nuit
        } else if (hour >= CONFIG.EVENING_HOURS.start && hour < CONFIG.EVENING_HOURS.end) {
            timeRisk = 15; // Soirée
        }

        // Ajustement selon la période sélectionnée
        if (period === 'night') timeRisk += 10;
        else if (period === 'evening') timeRisk += 5;

        return timeRisk;
    }

    /**
     * Calcule le risque basé sur le mode de transport
     */
    function calculateTransportRisk(transport) {
        const transportRisks = {
            'walk': 15,
            'bus': 10,
            'moto': 10,
            'car': 0,
            'taxi': -5
        };
        return transportRisks[transport] || 0;
    }

    /**
     * Calcule le risque basé sur le niveau de vie
     */
    function calculateLivingRisk(livingLevel) {
        if (livingLevel >= 8) return 20;
        if (livingLevel >= 5) return 10;
        return 5;
    }

    /**
     * Calcule le risque basé sur les facteurs supplémentaires
     */
    function calculateFactorsRisk(factors) {
        const factorRisks = {
            'isole': 15,
            'peu-eclaire': 10,
            'commerces': 8,
            'transport': 5,
            'touristique': 8
        };

        return factors.reduce((total, factor) => {
            return total + (factorRisks[factor] || 0);
        }, 0);
    }

    /**
     * Normalise le score de risque
     */
    function normalizeRisk(score) {
        return Math.min(CONFIG.MAX_RISK, Math.max(CONFIG.MIN_RISK, score));
    }

    /**
     * Détermine le niveau de risque
     */
    function getRiskLevel(score) {
        if (score >= 70) return { level: 'ÉLEVÉ', class: 'risk-high', color: '#ff4444' };
        if (score >= 40) return { level: 'MODÉRÉ', class: 'risk-medium', color: '#ffbb33' };
        return { level: 'FAIBLE', class: 'risk-low', color: '#00C851' };
    }

    /**
     * Génère les recommandations basées sur le risque et le profil
     */
    function getRecommendations(riskScore, profile) {
        const baseRecs = getBaseRecommendations(riskScore);
        const profileRecs = getProfileRecommendations(profile);
        
        return [...baseRecs, ...profileRecs];
    }

    /**
     * Recommandations de base basées sur le niveau de risque
     */
    function getBaseRecommendations(riskScore) {
        if (riskScore >= 70) {
            return [
                { icon: 'fa-times-circle', color: '#ff4444', text: 'Évitez de vous déplacer seul(e) à cette heure' },
                { icon: 'fa-times-circle', color: '#ff4444', text: 'Privilégiez les axes principaux et bien éclairés' },
                { icon: 'fa-times-circle', color: '#ff4444', text: 'Gardez vos objets de valeur hors de vue' },
                { icon: 'fa-exclamation-triangle', color: '#ff4444', text: 'Soyez extrêmement vigilant(e)' }
            ];
        } else if (riskScore >= 40) {
            return [
                { icon: 'fa-exclamation-circle', color: '#ffbb33', text: 'Soyez vigilant(e) dans les zones isolées' },
                { icon: 'fa-exclamation-circle', color: '#ffbb33', text: 'Évitez d\'exposer vos objets de valeur' },
                { icon: 'fa-exclamation-circle', color: '#ffbb33', text: 'Restez sur les axes fréquentés' }
            ];
        } else {
            return [
                { icon: 'fa-check-circle', color: '#00C851', text: 'Quartier généralement sûr' },
                { icon: 'fa-check-circle', color: '#00C851', text: 'Restez vigilant(e) comme dans tout espace public' },
                { icon: 'fa-check-circle', color: '#00C851', text: 'Profitez de votre déplacement en toute sérénité' }
            ];
        }
    }

    /**
     * Recommandations personnalisées basées sur le profil
     */
    function getProfileRecommendations(profile) {
        const recs = [];

        // Recommandations basées sur l'âge
        if (profile.ageGroup === 'child') {
            recs.push({ icon: 'fa-child', color: '#ffbb33', text: 'Ne laissez jamais un enfant sans surveillance' });
        } else if (profile.ageGroup === 'senior') {
            recs.push({ icon: 'fa-heart', color: '#ffbb33', text: 'Évitez les zones très fréquentées aux heures de pointe' });
        }

        // Recommandations basées sur le sexe la nuit
        if (profile.gender === 'female' && (profile.hour >= 22 || profile.hour < 6)) {
            recs.push({ icon: 'fa-shield-halos', color: '#00d2ff', text: 'Utilisez le service "Appli qui rassure" ou un raccompagnement' });
        }

        // Recommandations basées sur le statut
        if (profile.status === 'tourist') {
            recs.push({ icon: 'fa-map', color: '#ffbb33', text: 'Évitez de consulter ostensiblement votre téléphone ou carte' });
        }

        // Recommandations basées sur l'accompagnement
        if (profile.companion === 'alone' && riskScore >= 40) {
            recs.push({ icon: 'fa-phone', color: '#00d2ff', text: 'Partagez votre position avec un proche' });
        }

        return recs;
    }

    /**
     * Obtient une analyse détaillée des facteurs de risque
     */
    function getDetailedAnalysis(params) {
        const analysis = [];
        
        if (params.gender === 'female' && (params.hour >= 22 || params.hour < 6)) {
            analysis.push({ factor: 'Femme seule la nuit', impact: '+12%', color: '#ff4444' });
        }
        
        if (params.ageGroup === 'child') {
            analysis.push({ factor: 'Enfant non accompagné', impact: '+15%', color: '#ff4444' });
        }
        
        if (params.companion === 'alone') {
            analysis.push({ factor: 'Déplacement seul', impact: '+15%', color: '#ffbb33' });
        }
        
        if (params.valuables !== 'none') {
            analysis.push({ factor: 'Objets de valeur visibles', impact: `+${calculateValuablesRisk(params.valuables)}%`, color: '#ffbb33' });
        }
        
        return analysis;
    }

    // API publique
    return {
        calculateRiskScore,
        getRiskLevel,
        getRecommendations,
        getDetailedAnalysis
    };
})();