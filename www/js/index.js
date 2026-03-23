window.addEventListener('load', getContacts);

let allContacts = [];

document.addEventListener('deviceready', loadContacts);

function getContacts() {
    let API_URL = 'http://localhost:8000/contact';
    let xhr = new XMLHttpRequest();
    xhr.open('GET', API_URL, true);
    xhr.onload = function() {
        if (xhr.status === 200) {
            let contacts = JSON.parse(xhr.responseText);
            showContacts(contacts);
        } else {
            console.error('Failed to load contacts: ' + xhr.status);
        }
    };
    xhr.onerror = function() {
        console.error('An error occurred while making the request.');
    };
    xhr.send();
}

function loadContacts() {
    let options = new ContactFindOptions();
    options.multiple = true;
    options.hasPhoneNumber = true;
    
    let fields = ['*'];
    navigator.contacts.find(fields, showContacts, showError, options);
}

function showContacts(contacts) {
    console.log('Contacts loaded:', contacts);
    allContacts = contacts;
    let contactItems = '';
    for (let i = 0; i < contacts.length; i++) {
        const contact = contacts[i];
        const contactId = contact.id || i;
        console.log('Processing contact:', contact);
        contactItems += `
            <li>
                <a href="#profilPage" onclick="showContactDetail('${contactId}')">
                    <img src="img/contact1.jpg" alt="">
                    <h2>${contact.name}</h2>
                    <p>${contact.phone}</p>
                </a>
            </li>
        `;
    }
    const contactList = document.getElementById('contactList');
    contactList.innerHTML = contactItems;
    $('#contactList').listview('refresh');
}


function showContactDetail(contactId) {
    const contact = allContacts.find(c => (c.id || allContacts.indexOf(c)) == contactId);
    
    if (!contact) {
        console.error('Contact not found:', contactId);
        return;
    }
    
   
    const displayName = typeof contact.name === 'string' ? contact.name : (contact.name?.formatted || '');
    
    let phones = '';
    if (contact.phoneNumbers) {
        for (const phone of contact.phoneNumbers) {
            phones += `<li><a href="tel:${phone.value}">${phone.type || 'Téléphone'}: ${phone.value}</a></li>`;
        }
    } else if (contact.phone) {
        phones += `<li><a href="tel:${contact.phone}">Téléphone: ${contact.phone}</a></li>`;
    }
    
    let emails = '';
    if (contact.emails) {
        for (const email of contact.emails) {
            emails += `<li><a href="mailto:${email.value}">${email.type || 'Email'}: ${email.value}</a></li>`;
        }
    } else if (contact.email) {
        emails += `<li><a href="mailto:${contact.email}">Email: ${contact.email}</a></li>`;
    }
    
    let addresses = '';
    if (contact.addresses) {
        for (const addr of contact.addresses) {
            addresses += `<li>${addr.type || 'Adresse'}: ${addr.formatted || ''}</li>`;
        }
    }
    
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
            <button style="background-color: #007bff; color: white; padding: 10px; border: none; border-radius: 5px; flex: 1;" onclick="editContact('${contactId}')">Modifier</button>
            <button style="background-color: red; color: white; padding: 10px; border: none; border-radius: 5px; flex: 1;" onclick="deleteContact('${contactId}')">Supprimer</button>
        </div>
    `;
    
    $('#profilPage .ui-content').html(detailHtml);
    $('#profilPage .ui-content [data-role="listview"]').listview();
}

function showError(error) {
    console.log('An unexpected error happened: ' + error);
}


$(document).on('pageinit', '#addPage', function() {
    $('#addContact').on('submit', function(e) {
        e.preventDefault();
        saveContact();
    });
});

function saveContact() {
    const prenom = $('#prenom').val().trim();
    const nom = $('#nom').val().trim();
    const telephone = $('#telephone').val().trim();
    
    if (!prenom || !nom || !telephone) {
        alert('Veuillez remplir tous les champs');
        return;
    }
    
    const contact = navigator.contacts.create();
    
    
    contact.name = new ContactName();
    contact.name.givenName = prenom;
    contact.name.familyName = nom;
    contact.name.formatted = prenom + ' ' + nom;
    
    contact.phoneNumbers = [
        new ContactField('mobile', telephone, true)
    ];
    
    contact.save(onSaveSuccess, onSaveError);
}

function onSaveSuccess(contact) {
    alert('Contact enregistré avec succès!');
    $('#prenom').val('');
    $('#nom').val('');
    $('#telephone').val('');
    loadContacts();
    $.mobile.changePage('#homePage');
}

function onSaveError(error) {
    alert('Erreur lors de l\'enregistrement: ' + error.code);
}

function deleteContact(contactId) {
    const contactIndex = allContacts.findIndex(c => (c.id || allContacts.indexOf(c)) == contactId);
    const contact = allContacts[contactIndex];
    const displayName = typeof contact.name === 'string' ? contact.name : (contact.name?.formatted || '');
    
    if (confirm(`Voulez-vous vraiment supprimer le contact ${displayName} ?`)) {
        
        allContacts.splice(contactIndex, 1);
        showContacts(allContacts);
        alert('Contact supprimé avec succès!');
        $.mobile.changePage('#homePage');
    }
}

function onDeleteSuccess() {
    alert('Contact supprimé avec succès!');
    loadContacts();
    $.mobile.changePage('#homePage');
}

function onDeleteError(error) {
    alert('Erreur lors de la suppression: ' + error.code);
}


let currentEditId = null;

function editContact(contactId) {
    const contact = allContacts.find(c => (c.id || allContacts.indexOf(c)) == contactId);
    currentEditId = contactId;
    
    $('#editIndex').val(contactId);
    
    if (typeof contact.name === 'string') {
        const nameParts = contact.name.split(' ');
        $('#editPrenom').val(nameParts[0] || '');
        $('#editNom').val(nameParts.slice(1).join(' ') || '');
    } else {
        $('#editPrenom').val(contact.name?.givenName || '');
        $('#editNom').val(contact.name?.familyName || '');
    }
    
    const telephone = contact.phoneNumbers?.[0]?.value || contact.phone || '';
    $('#editTelephone').val(telephone);
    
    $.mobile.changePage('#editPage');
}

$(document).on('pageinit', '#editPage', function() {
    $('#editContact').on('submit', function(e) {
        e.preventDefault();
        updateContact();
    });
});

function updateContact() {
    const prenom = $('#editPrenom').val().trim();
    const nom = $('#editNom').val().trim();
    const telephone = $('#editTelephone').val().trim();
    
    if (!prenom || !nom || !telephone) {
        alert('Veuillez remplir tous les champs');
        return;
    }
    
    const contactIndex = allContacts.findIndex(c => (c.id || allContacts.indexOf(c)) == currentEditId);
    const contact = allContacts[contactIndex];
    
 
    contact.name = prenom + ' ' + nom;
    contact.phone = telephone;
    contact.email = contact.email || '';
    
   
    showContacts(allContacts);
    
    alert('Contact mis à jour avec succès!');
    $.mobile.changePage('#homePage');
}

function onUpdateSuccess(contact) {
    alert('Contact mis à jour avec succès!');
    loadContacts();
    $.mobile.changePage('#homePage');
}

function onUpdateError(error) {
    alert('Erreur lors de la mise à jour: ' + error.code);
}