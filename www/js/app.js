/**
 * Application principale - Point d'entrée et orchestration des modules
 */
const App = (function() {
    
    /**
     * Initialise l'application
     */
    function init() {
        // Charger les contacts depuis l'API au chargement de la page
        window.addEventListener('load', loadContactsFromApi);
        
        // Charger les contacts depuis Cordova si disponible
        document.addEventListener('deviceready', loadContactsFromDevice);
        
        // Initialiser les gestionnaires de formulaires
        UIModule.initFormHandlers(saveContact, updateContact);
        
        console.log('App initialized');
    }

    /**
     * Charge les contacts depuis l'API REST
     */
    function loadContactsFromApi() {
        ApiModule.getContacts()
            .then(function(contacts) {
                ContactModule.setContacts(contacts);
                UIModule.renderContactList(contacts);
                console.log('Contacts loaded from API:', contacts);
            })
            .catch(function(error) {
                console.error('Error loading contacts from API:', error);
            });
    }

    /**
     * Charge les contacts depuis l'appareil (Cordova)
     */
    function loadContactsFromDevice() {
        if (CordovaModule.isCordovaAvailable()) {
            CordovaModule.loadDeviceContacts(
                function(contacts) {
                    ContactModule.setContacts(contacts);
                    UIModule.renderContactList(contacts);
                    console.log('Contacts loaded from device:', contacts);
                },
                function(error) {
                    console.error('Error loading contacts from device:', error);
                }
            );
        }
    }

    /**
     * Affiche les détails d'un contact
     * @param {string|number} contactId - ID du contact
     */
    function showContactDetail(contactId) {
        const contact = ContactModule.findById(contactId);
        
        if (!contact) {
            console.error('Contact not found:', contactId);
            return;
        }
        
        UIModule.renderContactDetail(contact, contactId);
    }

    /**
     * Sauvegarde un nouveau contact
     */
    function saveContact() {
        const formValues = UIModule.getAddFormValues();
        
        if (!formValues.prenom || !formValues.nom || !formValues.telephone) {
            UIModule.showAlert('Veuillez remplir tous les champs');
            return;
        }
        
        const contactData = ContactModule.createContactData(
            formValues.prenom, 
            formValues.nom, 
            formValues.telephone
        );
        
        // Sauvegarder via API
        ApiModule.createContact(contactData)
            .then(function() {
                UIModule.showAlert('Contact enregistré avec succès!');
                UIModule.clearAddForm();
                loadContactsFromApi();
                UIModule.navigateTo('#homePage');
            })
            .catch(function(error) {
                console.error('Error saving contact:', error);
                // En cas d'erreur API, essayer de sauvegarder localement
                saveContactLocally(contactData);
            });
    }

    /**
     * Sauvegarde un contact localement (fallback)
     * @param {Object} contactData - Données du contact
     */
    function saveContactLocally(contactData) {
        const contacts = ContactModule.getContacts();
        contactData.id = Date.now();
        contacts.push(contactData);
        ContactModule.setContacts(contacts);
        UIModule.renderContactList(contacts);
        UIModule.showAlert('Contact enregistré localement!');
        UIModule.clearAddForm();
        UIModule.navigateTo('#homePage');
    }

    /**
     * Prépare l'édition d'un contact
     * @param {string|number} contactId - ID du contact
     */
    function editContact(contactId) {
        const contact = ContactModule.findById(contactId);
        ContactModule.setCurrentEditId(contactId);
        
        const nameParts = ContactModule.getNameParts(contact);
        const telephone = ContactModule.getPhone(contact);
        
        UIModule.fillEditForm(nameParts.prenom, nameParts.nom, telephone, contactId);
        UIModule.navigateTo('#editPage');
    }

    /**
     * Met à jour un contact
     */
    function updateContact() {
        const formValues = UIModule.getEditFormValues();
        const currentEditId = ContactModule.getCurrentEditId();
        
        if (!formValues.prenom || !formValues.nom || !formValues.telephone) {
            UIModule.showAlert('Veuillez remplir tous les champs');
            return;
        }
        
        const contactData = ContactModule.createContactData(
            formValues.prenom, 
            formValues.nom, 
            formValues.telephone
        );
        
        // Mettre à jour via API
        ApiModule.updateContact(currentEditId, contactData)
            .then(function() {
                UIModule.showAlert('Contact mis à jour avec succès!');
                loadContactsFromApi();
                UIModule.navigateTo('#homePage');
            })
            .catch(function(error) {
                console.error('Error updating contact via API:', error);
                // En cas d'erreur API, mettre à jour localement
                updateContactLocally(currentEditId, contactData);
            });
    }

    /**
     * Met à jour un contact localement (fallback)
     * @param {string|number} contactId - ID du contact
     * @param {Object} contactData - Nouvelles données
     */
    function updateContactLocally(contactId, contactData) {
        ContactModule.updateContact(contactId, contactData);
        UIModule.renderContactList(ContactModule.getContacts());
        UIModule.showAlert('Contact mis à jour localement!');
        UIModule.navigateTo('#homePage');
    }

    /**
     * Supprime un contact
     * @param {string|number} contactId - ID du contact
     */
    function deleteContact(contactId) {
        const contact = ContactModule.findById(contactId);
        const displayName = ContactModule.getDisplayName(contact);
        
        if (UIModule.showConfirm(`Voulez-vous vraiment supprimer le contact ${displayName} ?`)) {
            // Supprimer via API
            ApiModule.deleteContact(contactId)
                .then(function() {
                    ContactModule.removeContact(contactId);
                    UIModule.renderContactList(ContactModule.getContacts());
                    UIModule.showAlert('Contact supprimé avec succès!');
                    UIModule.navigateTo('#homePage');
                })
                .catch(function(error) {
                    console.error('Error deleting contact via API:', error);
                    // En cas d'erreur API, supprimer localement
                    deleteContactLocally(contactId);
                });
        }
    }

    /**
     * Supprime un contact localement (fallback)
     * @param {string|number} contactId - ID du contact
     */
    function deleteContactLocally(contactId) {
        ContactModule.removeContact(contactId);
        UIModule.renderContactList(ContactModule.getContacts());
        UIModule.showAlert('Contact supprimé localement!');
        UIModule.navigateTo('#homePage');
    }

    /**
     * Recharge les contacts
     */
    function refreshContacts() {
        loadContactsFromApi();
    }

    // API publique de l'application
    return {
        init,
        showContactDetail,
        editContact,
        deleteContact,
        refreshContacts,
        // Exposer pour compatibilité avec les anciens appels
        saveContact,
        updateContact
    };
})();

// Initialiser l'application
App.init();
