/**
 * Module Cordova - Gestion des contacts natifs via Cordova
 */
const CordovaModule = (function() {
    
    /**
     * Charge les contacts depuis l'appareil via Cordova
     * @param {Function} onSuccess - Callback de succès
     * @param {Function} onError - Callback d'erreur
     */
    function loadDeviceContacts(onSuccess, onError) {
        const options = new ContactFindOptions();
        options.multiple = true;
        options.hasPhoneNumber = true;
        
        const fields = ['*'];
        navigator.contacts.find(fields, onSuccess, onError, options);
    }

    /**
     * Crée et sauvegarde un nouveau contact sur l'appareil
     * @param {string} prenom - Prénom
     * @param {string} nom - Nom
     * @param {string} telephone - Numéro de téléphone
     * @param {Function} onSuccess - Callback de succès
     * @param {Function} onError - Callback d'erreur
     */
    function saveDeviceContact(prenom, nom, telephone, onSuccess, onError) {
        const contact = navigator.contacts.create();
        
        contact.name = new ContactName();
        contact.name.givenName = prenom;
        contact.name.familyName = nom;
        contact.name.formatted = `${prenom} ${nom}`;
        
        contact.phoneNumbers = [
            new ContactField('mobile', telephone, true)
        ];
        
        contact.save(onSuccess, onError);
    }

    /**
     * Supprime un contact de l'appareil
     * @param {Object} contact - Contact Cordova
     * @param {Function} onSuccess - Callback de succès
     * @param {Function} onError - Callback d'erreur
     */
    function deleteDeviceContact(contact, onSuccess, onError) {
        if (contact && typeof contact.remove === 'function') {
            contact.remove(onSuccess, onError);
        } else {
            onError(new Error('Contact cannot be removed'));
        }
    }

    /**
     * Met à jour un contact sur l'appareil
     * @param {Object} contact - Contact Cordova
     * @param {string} prenom - Nouveau prénom
     * @param {string} nom - Nouveau nom
     * @param {string} telephone - Nouveau téléphone
     * @param {Function} onSuccess - Callback de succès
     * @param {Function} onError - Callback d'erreur
     */
    function updateDeviceContact(contact, prenom, nom, telephone, onSuccess, onError) {
        if (!contact) {
            onError(new Error('Contact not found'));
            return;
        }

        contact.name = new ContactName();
        contact.name.givenName = prenom;
        contact.name.familyName = nom;
        contact.name.formatted = `${prenom} ${nom}`;
        
        if (contact.phoneNumbers && contact.phoneNumbers.length > 0) {
            contact.phoneNumbers[0].value = telephone;
        } else {
            contact.phoneNumbers = [new ContactField('mobile', telephone, true)];
        }
        
        contact.save(onSuccess, onError);
    }

    /**
     * Vérifie si Cordova est disponible
     * @returns {boolean}
     */
    function isCordovaAvailable() {
        return typeof navigator !== 'undefined' && 
               typeof navigator.contacts !== 'undefined';
    }

    // API publique du module
    return {
        loadDeviceContacts,
        saveDeviceContact,
        deleteDeviceContact,
        updateDeviceContact,
        isCordovaAvailable
    };
})();

// Export pour utilisation dans d'autres fichiers
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CordovaModule;
}
