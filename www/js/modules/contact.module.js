/**
 * Module Contact - Gestion des données et logique métier des contacts
 */
const ContactModule = (function() {
    let contacts = [];
    let currentEditId = null;

    /**
     * Définit la liste des contacts
     * @param {Array} contactList - Liste des contacts
     */
    function setContacts(contactList) {
        contacts = contactList || [];
    }

    /**
     * Récupère tous les contacts
     * @returns {Array} Liste des contacts
     */
    function getContacts() {
        return contacts;
    }

    /**
     * Trouve un contact par son ID
     * @param {string|number} contactId - ID du contact
     * @returns {Object|undefined} Contact trouvé ou undefined
     */
    function findById(contactId) {
        return contacts.find(c => (c.id || contacts.indexOf(c)) == contactId);
    }

    /**
     * Trouve l'index d'un contact par son ID
     * @param {string|number} contactId - ID du contact
     * @returns {number} Index du contact ou -1
     */
    function findIndexById(contactId) {
        return contacts.findIndex(c => (c.id || contacts.indexOf(c)) == contactId);
    }

    /**
     * Supprime un contact de la liste locale
     * @param {string|number} contactId - ID du contact
     * @returns {boolean} true si supprimé, false sinon
     */
    function removeContact(contactId) {
        const index = findIndexById(contactId);
        if (index !== -1) {
            contacts.splice(index, 1);
            return true;
        }
        return false;
    }

    /**
     * Met à jour un contact dans la liste locale
     * @param {string|number} contactId - ID du contact
     * @param {Object} data - Nouvelles données
     * @returns {Object|null} Contact mis à jour ou null
     */
    function updateContact(contactId, data) {
        const index = findIndexById(contactId);
        if (index !== -1) {
            contacts[index] = {
                ...contacts[index],
                name: data.name,
                phone: data.phone,
                email: contacts[index].email || ''
            };
            return contacts[index];
        }
        return null;
    }

    /**
     * Extrait le nom d'affichage d'un contact
     * @param {Object} contact - Contact
     * @returns {string} Nom formaté
     */
    function getDisplayName(contact) {
        if (!contact) return '';
        return typeof contact.name === 'string' 
            ? contact.name 
            : (contact.name?.formatted || '');
    }

    /**
     * Extrait le prénom et le nom d'un contact
     * @param {Object} contact - Contact
     * @returns {Object} { prenom, nom }
     */
    function getNameParts(contact) {
        if (!contact) return { prenom: '', nom: '' };
        
        if (typeof contact.name === 'string') {
            const parts = contact.name.split(' ');
            return {
                prenom: parts[0] || '',
                nom: parts.slice(1).join(' ') || ''
            };
        }
        return {
            prenom: contact.name?.givenName || '',
            nom: contact.name?.familyName || ''
        };
    }

    /**
     * Extrait le numéro de téléphone d'un contact
     * @param {Object} contact - Contact
     * @returns {string} Numéro de téléphone
     */
    function getPhone(contact) {
        if (!contact) return '';
        return contact.phoneNumbers?.[0]?.value || contact.phone || '';
    }

    /**
     * Définit l'ID du contact en cours d'édition
     * @param {string|number} id - ID du contact
     */
    function setCurrentEditId(id) {
        currentEditId = id;
    }

    /**
     * Récupère l'ID du contact en cours d'édition
     * @returns {string|number|null} ID du contact
     */
    function getCurrentEditId() {
        return currentEditId;
    }

    /**
     * Crée un objet contact formaté
     * @param {string} prenom - Prénom
     * @param {string} nom - Nom
     * @param {string} telephone - Téléphone
     * @returns {Object} Objet contact
     */
    function createContactData(prenom, nom, telephone) {
        return {
            name: `${prenom} ${nom}`,
            phone: telephone
        };
    }

    // API publique du module
    return {
        setContacts,
        getContacts,
        findById,
        findIndexById,
        removeContact,
        updateContact,
        getDisplayName,
        getNameParts,
        getPhone,
        setCurrentEditId,
        getCurrentEditId,
        createContactData
    };
})();

// Export pour utilisation dans d'autres fichiers
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ContactModule;
}
