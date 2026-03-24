/**
 * Module API - Gestion des appels HTTP vers le backend
 */
const ApiModule = (function() {
    const API_URL = 'http://localhost:8000';

    /**
     * Récupère tous les contacts depuis l'API
     * @returns {Promise<Array>} Liste des contacts
     */
    function getContacts() {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open('GET', `${API_URL}/contact`, true);
            xhr.onload = function() {
                if (xhr.status === 200) {
                    resolve(JSON.parse(xhr.responseText));
                } else {
                    reject(new Error('Failed to load contacts: ' + xhr.status));
                }
            };
            xhr.onerror = function() {
                reject(new Error('An error occurred while making the request.'));
            };
            xhr.send();
        });
    }

    /**
     * Crée un nouveau contact via l'API
     * @param {Object} contactData - Données du contact
     * @returns {Promise<Object>} Contact créé
     */
    function createContact(contactData) {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open('POST', `${API_URL}/contact`, true);
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.onload = function() {
                if (xhr.status === 200 || xhr.status === 201) {
                    resolve(JSON.parse(xhr.responseText));
                } else {
                    reject(new Error('Failed to create contact: ' + xhr.status));
                }
            };
            xhr.onerror = function() {
                reject(new Error('An error occurred while creating the contact.'));
            };
            xhr.send(JSON.stringify(contactData));
        });
    }

    /**
     * Met à jour un contact via l'API
     * @param {string|number} id - ID du contact
     * @param {Object} contactData - Nouvelles données du contact
     * @returns {Promise<Object>} Contact mis à jour
     */
    function updateContact(id, contactData) {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open('PUT', `${API_URL}/contact/${id}`, true);
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.onload = function() {
                if (xhr.status === 200) {
                    resolve(JSON.parse(xhr.responseText));
                } else {
                    reject(new Error('Failed to update contact: ' + xhr.status));
                }
            };
            xhr.onerror = function() {
                reject(new Error('An error occurred while updating the contact.'));
            };
            xhr.send(JSON.stringify(contactData));
        });
    }

    /**
     * Supprime un contact via l'API
     * @param {string|number} id - ID du contact
     * @returns {Promise<void>}
     */
    function deleteContact(id) {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open('DELETE', `${API_URL}/contact/${id}`, true);
            xhr.onload = function() {
                if (xhr.status === 200 || xhr.status === 204) {
                    resolve();
                } else {
                    reject(new Error('Failed to delete contact: ' + xhr.status));
                }
            };
            xhr.onerror = function() {
                reject(new Error('An error occurred while deleting the contact.'));
            };
            xhr.send();
        });
    }

    // API publique du module
    return {
        getContacts,
        createContact,
        updateContact,
        deleteContact
    };
})();

// Export pour utilisation dans d'autres fichiers
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ApiModule;
}
