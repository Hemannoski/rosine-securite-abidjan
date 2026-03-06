/**
 * Module de gestion de la carte
 * Gère l'initialisation et les interactions avec Leaflet
 */

const MapManager = (function() {
    // Configuration de la carte
    const MAP_CONFIG = {
        defaultCenter: [5.36, -4.01], // Abidjan
        defaultZoom: 13,
        tileLayer: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    };

    // Base de données simulée des quartiers d'Abidjan
    const QUARTIERS_DB = [
        { name: "Cocody", lat: 5.358, lng: -3.980, bounds: { latMin: 5.33, latMax: 5.38, lngMin: -4.00, lngMax: -3.95 } },
        { name: "Plateau", lat: 5.325, lng: -4.020, bounds: { latMin: 5.31, latMax: 5.34, lngMin: -4.03, lngMax: -4.01 } },
        { name: "Yopougon", lat: 5.345, lng: -4.085, bounds: { latMin: 5.32, latMax: 5.37, lngMin: -4.10, lngMax: -4.05 } },
        { name: "Adjamé", lat: 5.338, lng: -4.035, bounds: { latMin: 5.32, latMax: 5.35, lngMin: -4.04, lngMax: -4.02 } },
        { name: "Treichville", lat: 5.303, lng: -4.010, bounds: { latMin: 5.28, latMax: 5.32, lngMin: -4.03, lngMax: -3.99 } },
        { name: "Marcory", lat: 5.300, lng: -3.985, bounds: { latMin: 5.28, latMax: 5.32, lngMin: -4.00, lngMax: -3.97 } },
        { name: "Koumassi", lat: 5.285, lng: -3.950, bounds: { latMin: 5.26, latMax: 5.30, lngMin: -3.97, lngMax: -3.93 } },
        { name: "Port-Bouët", lat: 5.255, lng: -3.915, bounds: { latMin: 5.23, latMax: 5.28, lngMin: -3.94, lngMax: -3.89 } },
        { name: "Riviera", lat: 5.355, lng: -3.965, bounds: { latMin: 5.34, latMax: 5.37, lngMin: -3.98, lngMax: -3.95 } },
        { name: "Deux-Plateaux", lat: 5.360, lng: -3.995, bounds: { latMin: 5.34, latMax: 5.38, lngMin: -4.01, lngMax: -3.98 } },
        { name: "Angré", lat: 5.370, lng: -3.985, bounds: { latMin: 5.35, latMax: 5.39, lngMin: -4.00, lngMax: -3.97 } },
        { name: "Abobo", lat: 5.415, lng: -4.035, bounds: { latMin: 5.38, latMax: 5.44, lngMin: -4.06, lngMax: -4.00 } },
        { name: "Anyama", lat: 5.495, lng: -4.055, bounds: { latMin: 5.45, latMax: 5.53, lngMin: -4.10, lngMax: -4.00 } },
        { name: "Bingerville", lat: 5.355, lng: -3.895, bounds: { latMin: 5.32, latMax: 5.38, lngMin: -3.92, lngMax: -3.87 } }
    ];

    let map = null;
    let marker = null;
    let onLocationSelectedCallback = null;

    /**
     * Initialise la carte
     */
    function initMap() {
        map = L.map('map').setView(MAP_CONFIG.defaultCenter, MAP_CONFIG.defaultZoom);
        
        L.tileLayer(MAP_CONFIG.tileLayer, {
            attribution: MAP_CONFIG.attribution,
            subdomains: 'abcd',
            maxZoom: 19
        }).addTo(map);

        // Ajouter un gestionnaire de clic
        map.on('click', onMapClick);

        // Ajouter les zones de quartiers
        addQuartiersZones();
    }

    /**
     * Ajoute les zones des quartiers sur la carte
     */
    function addQuartiersZones() {
        QUARTIERS_DB.forEach(quartier => {
            // Ajouter un marqueur pour le centre du quartier
            const marker = L.marker([quartier.lat, quartier.lng], {
                icon: L.divIcon({
                    className: 'quartier-marker',
                    html: `<div style="background: #00d2ff; color: white; padding: 5px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; white-space: nowrap;">
                            ${quartier.name}
                           </div>`,
                    iconSize: [80, 30]
                })
            }).addTo(map);

            // Ajouter une zone circulaire pour visualiser l'étendue du quartier
            L.circle([quartier.lat, quartier.lng], {
                color: '#00d2ff',
                fillColor: '#00d2ff',
                fillOpacity: 0.05,
                radius: 1500
            }).addTo(map);
        });
    }

    /**
     * Trouve le nom du quartier à partir des coordonnées
     * @param {Object} latlng - Coordonnées {lat, lng}
     * @returns {string} Nom du quartier ou null
     */
    function findQuartierByCoords(latlng) {
        for (const quartier of QUARTIERS_DB) {
            if (latlng.lat >= quartier.bounds.latMin && 
                latlng.lat <= quartier.bounds.latMax &&
                latlng.lng >= quartier.bounds.lngMin && 
                latlng.lng <= quartier.bounds.lngMax) {
                return quartier.name;
            }
        }
        return null;
    }

    /**
     * Simule un appel API pour obtenir le nom du quartier
     * @param {Object} latlng - Coordonnées {lat, lng}
     * @returns {Promise<string>} Nom du quartier
     */
    async function getQuartierName(latlng) {
        // Simulation d'un délai API
        return new Promise((resolve) => {
            setTimeout(() => {
                const quartier = findQuartierByCoords(latlng);
                
                if (quartier) {
                    resolve(quartier);
                } else {
                    // Si aucun quartier trouvé, générer un nom basé sur les coordonnées
                    const approxLat = latlng.lat.toFixed(3);
                    const approxLng = latlng.lng.toFixed(3);
                    resolve(`Quartier (${approxLat}, ${approxLng})`);
                }
            }, 300); // Simule un délai réseau de 300ms
        });
    }

    /**
     * Gère le clic sur la carte
     */
    async function onMapClick(e) {
        const latlng = e.latlng;
        
        // Afficher un indicateur de chargement
        showLoadingIndicator();
        
        // Mettre à jour le marqueur
        updateMarker(latlng);
        
        // Obtenir le nom du quartier
        const quartierName = await getQuartierName(latlng);
        
        // Cacher l'indicateur de chargement
        hideLoadingIndicator();
        
        // Appeler le callback avec le nom du quartier et les coordonnées
        if (onLocationSelectedCallback) {
            onLocationSelectedCallback(quartierName, latlng);
        }
        
        // Afficher une notification
        showNotification(`Quartier sélectionné : ${quartierName}`);
    }

    /**
     * Affiche un indicateur de chargement
     */
    function showLoadingIndicator() {
        const existingIndicator = document.querySelector('.map-loading');
        if (!existingIndicator) {
            const indicator = document.createElement('div');
            indicator.className = 'map-loading';
            indicator.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Recherche du quartier...';
            indicator.style.cssText = `
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 10px 20px;
                border-radius: 30px;
                z-index: 1000;
                backdrop-filter: blur(5px);
                border: 1px solid #00d2ff;
            `;
            document.querySelector('.map-container').appendChild(indicator);
        }
    }

    /**
     * Cache l'indicateur de chargement
     */
    function hideLoadingIndicator() {
        const indicator = document.querySelector('.map-loading');
        if (indicator) {
            indicator.remove();
        }
    }

    /**
     * Affiche une notification
     */
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'map-notification';
        notification.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
        notification.style.cssText = `
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #00d2ff, #3a7bd5);
            color: white;
            padding: 10px 25px;
            border-radius: 50px;
            z-index: 1000;
            animation: slideUp 0.3s ease, fadeOut 0.3s ease 2.7s forwards;
            box-shadow: 0 5px 20px rgba(0,210,255,0.3);
        `;
        document.querySelector('.map-container').appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    /**
     * Met à jour le marqueur
     */
    function updateMarker(latlng) {
        if (marker) {
            marker.setLatLng(latlng);
        } else {
            marker = L.marker(latlng, {
                icon: L.divIcon({
                    className: 'custom-marker',
                    html: '<i class="fas fa-map-marker-alt" style="color: #00d2ff; font-size: 2rem; filter: drop-shadow(0 0 10px #00d2ff);"></i>',
                    iconSize: [30, 30]
                })
            }).addTo(map);
        }
    }

    /**
     * Définit le callback pour la sélection de lieu
     */
    function setOnLocationSelected(callback) {
        onLocationSelectedCallback = callback;
    }

    /**
     * Centre la carte sur des coordonnées
     */
    function centerMap(latlng) {
        map.setView(latlng, 16);
    }

    /**
     * Recherche un quartier par son nom
     */
    function searchQuartier(quartierName) {
        const quartier = QUARTIERS_DB.find(q => 
            q.name.toLowerCase().includes(quartierName.toLowerCase())
        );
        
        if (quartier) {
            const latlng = { lat: quartier.lat, lng: quartier.lng };
            centerMap([quartier.lat, quartier.lng]);
            updateMarker([quartier.lat, quartier.lng]);
            return quartier.name;
        }
        return null;
    }

    // API publique
    return {
        initMap,
        setOnLocationSelected,
        centerMap,
        updateMarker,
        searchQuartier,
        getQuartierName
    };
})();