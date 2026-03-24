/**
 * Module UI - Gestion de l'interface utilisateur et du rendu
 */
const UIModule = (function() {
    
    // Sélecteurs DOM
    const selectors = {
        contactList: '#contactList',
        profilContent: '#profilPage .ui-content',
        addForm: '#addContact',
        editForm: '#editContact',
        prenomInput: '#prenom',
        nomInput: '#nom',
        telephoneInput: '#telephone',
        editPrenomInput: '#editPrenom',
        editNomInput: '#editNom',
        editTelephoneInput: '#editTelephone',
        editIndexInput: '#editIndex'
    };

    /**
     * Affiche la liste des contacts
     * @param {Array} contacts - Liste des contacts
     */
    function renderContactList(contacts) {
        let contactItems = '';
        
        for (let i = 0; i < contacts.length; i++) {
            const contact = contacts[i];
            const contactId = contact.id || i;
            contactItems += createContactListItem(contact, contactId);
        }
        
        const contactList = document.querySelector(selectors.contactList);
        if (contactList) {
            contactList.innerHTML = contactItems;
            $(selectors.contactList).listview('refresh');
        }
    }

    /**
     * Crée un élément de liste pour un contact
     * @param {Object} contact - Contact
     * @param {string|number} contactId - ID du contact
     * @returns {string} HTML de l'élément
     */
    function createContactListItem(contact, contactId) {
        return `
            <li>
                <a href="#profilPage" onclick="App.showContactDetail('${contactId}')">
                    <img src="img/contact1.jpg" alt="">
                    <h2>${contact.name}</h2>
                    <p>${contact.phone}</p>
                </a>
            </li>
        `;
    }

    /**
     * Affiche les détails d'un contact
     * @param {Object} contact - Contact
     * @param {string|number} contactId - ID du contact
     */
    function renderContactDetail(contact, contactId) {
        const displayName = ContactModule.getDisplayName(contact);
        
        const phones = renderPhones(contact);
        const emails = renderEmails(contact);
        const addresses = renderAddresses(contact);
        
        const detailHtml = `
            <div style="text-align: center; padding: 20px;">
                <img src="img/contact1.jpg" alt="" style="width: 100px; height: 100px; border-radius: 50%;">
                <h2>${displayName}</h2>
            </div>
            <ul data-role="listview" data-inset="true">
                <li data-role="list-divider">Téléphones</li>
                ${phones}
            </ul>
            <ul data-role="listview" data-inset="true">
                <li data-role="list-divider">Emails</li>
                ${emails}
            </ul>
            <ul data-role="listview" data-inset="true">
                <li data-role="list-divider">Adresses</li>
                ${addresses}
            </ul>
            <div style="display: flex; gap: 10px; margin-top: 20px;">
                <button style="background-color: #007bff; color: white; padding: 10px; border: none; border-radius: 5px; flex: 1;" onclick="App.editContact('${contactId}')">Modifier</button>
                <button style="background-color: red; color: white; padding: 10px; border: none; border-radius: 5px; flex: 1;" onclick="App.deleteContact('${contactId}')">Supprimer</button>
            </div>
        `;
        
        $(selectors.profilContent).html(detailHtml);
        $(`${selectors.profilContent} [data-role="listview"]`).listview();
    }

    /**
     * Génère le HTML des téléphones
     * @param {Object} contact - Contact
     * @returns {string} HTML des téléphones
     */
    function renderPhones(contact) {
        let phones = '';
        if (contact.phoneNumbers) {
            for (const phone of contact.phoneNumbers) {
                phones += `<li><a href="tel:${phone.value}">${phone.type || 'Téléphone'}: ${phone.value}</a></li>`;
            }
        } else if (contact.phone) {
            phones += `<li><a href="tel:${contact.phone}">Téléphone: ${contact.phone}</a></li>`;
        }
        return phones;
    }

    /**
     * Génère le HTML des emails
     * @param {Object} contact - Contact
     * @returns {string} HTML des emails
     */
    function renderEmails(contact) {
        let emails = '';
        if (contact.emails) {
            for (const email of contact.emails) {
                emails += `<li><a href="mailto:${email.value}">${email.type || 'Email'}: ${email.value}</a></li>`;
            }
        } else if (contact.email) {
            emails += `<li><a href="mailto:${contact.email}">Email: ${contact.email}</a></li>`;
        }
        return emails;
    }

    /**
     * Génère le HTML des adresses
     * @param {Object} contact - Contact
     * @returns {string} HTML des adresses
     */
    function renderAddresses(contact) {
        let addresses = '';
        if (contact.addresses) {
            for (const addr of contact.addresses) {
                addresses += `<li>${addr.type || 'Adresse'}: ${addr.formatted || ''}</li>`;
            }
        }
        return addresses;
    }

    /**
     * Récupère les valeurs du formulaire d'ajout
     * @returns {Object} { prenom, nom, telephone }
     */
    function getAddFormValues() {
        return {
            prenom: $(selectors.prenomInput).val().trim(),
            nom: $(selectors.nomInput).val().trim(),
            telephone: $(selectors.telephoneInput).val().trim()
        };
    }

    /**
     * Réinitialise le formulaire d'ajout
     */
    function clearAddForm() {
        $(selectors.prenomInput).val('');
        $(selectors.nomInput).val('');
        $(selectors.telephoneInput).val('');
    }

    /**
     * Récupère les valeurs du formulaire d'édition
     * @returns {Object} { prenom, nom, telephone }
     */
    function getEditFormValues() {
        return {
            prenom: $(selectors.editPrenomInput).val().trim(),
            nom: $(selectors.editNomInput).val().trim(),
            telephone: $(selectors.editTelephoneInput).val().trim()
        };
    }

    /**
     * Remplit le formulaire d'édition
     * @param {string} prenom - Prénom
     * @param {string} nom - Nom
     * @param {string} telephone - Téléphone
     * @param {string|number} contactId - ID du contact
     */
    function fillEditForm(prenom, nom, telephone, contactId) {
        $(selectors.editIndexInput).val(contactId);
        $(selectors.editPrenomInput).val(prenom);
        $(selectors.editNomInput).val(nom);
        $(selectors.editTelephoneInput).val(telephone);
    }

    /**
     * Navigue vers une page
     * @param {string} pageId - ID de la page (avec #)
     */
    function navigateTo(pageId) {
        $.mobile.changePage(pageId);
    }

    /**
     * Affiche un message d'alerte
     * @param {string} message - Message à afficher
     */
    function showAlert(message) {
        alert(message);
    }

    /**
     * Affiche une confirmation
     * @param {string} message - Message de confirmation
     * @returns {boolean} true si confirmé
     */
    function showConfirm(message) {
        return confirm(message);
    }

    /**
     * Initialise les gestionnaires d'événements des formulaires
     * @param {Function} onAddSubmit - Callback pour l'ajout
     * @param {Function} onEditSubmit - Callback pour l'édition
     */
    function initFormHandlers(onAddSubmit, onEditSubmit) {
        $(document).on('pageinit', '#addPage', function() {
            $(selectors.addForm).on('submit', function(e) {
                e.preventDefault();
                onAddSubmit();
            });
        });

        $(document).on('pageinit', '#editPage', function() {
            $(selectors.editForm).on('submit', function(e) {
                e.preventDefault();
                onEditSubmit();
            });
        });
    }

    // API publique du module
    return {
        selectors,
        renderContactList,
        renderContactDetail,
        getAddFormValues,
        clearAddForm,
        getEditFormValues,
        fillEditForm,
        navigateTo,
        showAlert,
        showConfirm,
        initFormHandlers
    };
})();

// Export pour utilisation dans d'autres fichiers
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIModule;
}
