// Data Structure for Faculties and Institutes
const etablissements = {
    faculte: {
        "Faculté d'Informatique": [
            "Génie Logiciel",
            "Ingénierie des Réseaux",
            "Informatique de Gestion",
            "Télécommunication et Réseaux",
            "Electronique"
        ],
        "FSGA": [
            "Audit et Contrôle de Gestion",
            "Finance et Comptabilité",
            "Economie et Commerce International",
            "Marketing et Management",
            "Economie de Ressources Naturelles",
            "Economie Agricole"
        ],
        "FSSP": [
            "Communication Organisationnelle",
            "Mass Medias",
            "Sciences Politique et Relations"
        ],
        "Faculté de Droit": [
            "Faculté de Droit"
        ],
        "Aménagement et Urbanisme": [
            "Aménagement du Territoire",
            "Urbanisme et Habitat"
        ]
    },
    institut: {
        "Génie civil": [
            "Génie Hydraulique",
            "Bâtiments et Infrastructures"
        ],
        "Génie Electromécanique": [
            "Génie Electrique",
            "Génie Mécanique"
        ],
        "Institut de Statistique": [
            "Institut Interfacultaire de Statistique"
        ]
    }
};

// Global Variables
let students = JSON.parse(localStorage.getItem('students')) || [];
let studentIdCounter = parseInt(localStorage.getItem('studentIdCounter')) || 1;

// Dark Mode Toggle
const darkModeToggle = document.getElementById('darkModeToggle');
const body = document.body;

// Check for saved dark mode preference
if (localStorage.getItem('darkMode') === 'enabled') {
    body.classList.add('dark-mode');
    updateDarkModeButton(true);
}

darkModeToggle.addEventListener('click', () => {
    body.classList.toggle('dark-mode');
    const isDarkMode = body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDarkMode ? 'enabled' : 'disabled');
    updateDarkModeButton(isDarkMode);
});

function updateDarkModeButton(isDarkMode) {
    const icon = darkModeToggle.querySelector('.icon');
    const text = darkModeToggle.querySelector('.text');
    if (isDarkMode) {
        icon.textContent = '☀️';
        text.textContent = 'Mode Clair';
    } else {
        icon.textContent = '🌙';
        text.textContent = 'Mode Sombre';
    }
}

// Type and Etablissement Selection
const typeSelect = document.getElementById('type');
const etablissementSelect = document.getElementById('etablissement');
const specialiteSelect = document.getElementById('specialite');

typeSelect.addEventListener('change', (e) => {
    const type = e.target.value;
    etablissementSelect.innerHTML = '<option value="">-- Sélectionner --</option>';
    specialiteSelect.innerHTML = '<option value="">-- Sélectionner d\'abord l\'établissement --</option>';
    specialiteSelect.disabled = true;

    if (type) {
        etablissementSelect.disabled = false;
        const etablissementsList = etablissements[type];
        for (const etablissement in etablissementsList) {
            const option = document.createElement('option');
            option.value = etablissement;
            option.textContent = etablissement;
            etablissementSelect.appendChild(option);
        }
    } else {
        etablissementSelect.disabled = true;
    }
});

etablissementSelect.addEventListener('change', (e) => {
    const type = typeSelect.value;
    const etablissement = e.target.value;
    specialiteSelect.innerHTML = '<option value="">-- Sélectionner --</option>';

    if (etablissement) {
        specialiteSelect.disabled = false;
        const specialites = etablissements[type][etablissement];
        specialites.forEach(specialite => {
            const option = document.createElement('option');
            option.value = specialite;
            option.textContent = specialite;
            specialiteSelect.appendChild(option);
        });
    } else {
        specialiteSelect.disabled = true;
    }
});

// Form Submission
const studentForm = document.getElementById('studentForm');

studentForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Get form data
    const formData = new FormData(studentForm);
    
    // Check if all required files are uploaded
    const photoPasseport = formData.get('photoPasseport');
    const cv = formData.get('cv');
    const carteIdentite = formData.get('carteIdentite');
    const bordereau = formData.get('bordereau');
    const diplome = formData.get('diplome');
    const identite = formData.get('identite');

    const allDocumentsComplete = photoPasseport.size > 0 && cv.size > 0 && carteIdentite.size > 0 && bordereau.size > 0 && identite.size > 0;
    
    // Convert photo to base64 for storage
    let photoBase64 = '';
    if (photoPasseport.size > 0) {
        const reader = new FileReader();
        reader.onload = function(e) {
            photoBase64 = e.target.result;
            completeStudentRegistration(formData, photoBase64, allDocumentsComplete);
        };
        reader.readAsDataURL(photoPasseport);
        return; // Exit here, will continue in completeStudentRegistration
    }

});

// Complete student registration after photo is loaded
function completeStudentRegistration(formData, photoBase64, allDocumentsComplete) {
    const cv = formData.get('cv');
    const carteIdentite = formData.get('carteIdentite');
    const bordereau = formData.get('bordereau');
    const diplome = formData.get('diplome');
    const identite = formData.get('identite');
    
    // Create student object
    const student = {
        id: `ETU${String(studentIdCounter).padStart(6, '0')}`,
        nom: formData.get('nom'),
        prenom: formData.get('prenom'),
        ecoleOrigine: formData.get('ecoleOrigine'),
        anneeAcademique: formData.get('anneeAcademique'),
        type: formData.get('type'),
        etablissement: formData.get('etablissement'),
        specialite: formData.get('specialite'),
        photoPasseport: photoBase64,
        documents: {
            identite: identite.name,
            cv: cv.name,
            carteIdentite: carteIdentite.name,
            bordereau: bordereau.name,
            diplome: diplome.size > 0 ? diplome.name : 'Non fourni'
        },
        documentsComplets: allDocumentsComplete,
        dateInscription: new Date().toLocaleDateString('fr-FR')
    };

    // Add student to array
    students.push(student);
    studentIdCounter++;

    // Save to localStorage
    localStorage.setItem('students', JSON.stringify(students));
    localStorage.setItem('studentIdCounter', studentIdCounter);

    // Show success message
    showSuccessMessage(`Étudiant ${student.prenom} ${student.nom} inscrit avec succès!`);

    // Reset form
    studentForm.reset();
    etablissementSelect.disabled = true;
    specialiteSelect.disabled = true;

    // Refresh students list
    displayStudents();
    populateFilter();

    // If documents are complete, show student card
    if (allDocumentsComplete) {
        setTimeout(() => {
            showStudentCard(student);
        }, 1000);
    }
}

// Display Students
function displayStudents(filter = '') {
    const studentsList = document.getElementById('studentsList');
    
    let filteredStudents = students;
    if (filter) {
        filteredStudents = students.filter(s => s.etablissement === filter);
    }

    if (filteredStudents.length === 0) {
        studentsList.innerHTML = '<p class="no-students">Aucun étudiant inscrit pour le moment.</p>';
        return;
    }

    studentsList.innerHTML = '';
    filteredStudents.forEach(student => {
        const studentItem = document.createElement('div');
        studentItem.className = 'student-item';
        
        const statusBadge = student.documentsComplets 
            ? '<span class="status-badge status-complete">✓ Documents Complets</span>'
            : '<span class="status-badge status-incomplete">⚠ Documents Incomplets</span>';

        studentItem.innerHTML = `
            <h3>${student.prenom} ${student.nom}</h3>
            <p class="student-id">ID: ${student.id}</p>
            <p><strong>Établissement:</strong> ${student.etablissement}</p>
            <p><strong>Spécialité:</strong> ${student.specialite}</p>
            <p><strong>Type:</strong> ${student.type === 'faculte' ? 'Faculté' : 'Institut'}</p>
            <p><strong>Année:</strong> ${student.anneeAcademique || 'N/A'}</p>
            <p><strong>Date d'inscription:</strong> ${student.dateInscription}</p>
            ${statusBadge}
        `;
        
        // Add fraudulent badge if marked
        if (student.fraudulent) {
            studentItem.classList.add('fraudulent');
            const fraudBadge = document.createElement('span');
            fraudBadge.className = 'status-fraudulent';
            fraudBadge.textContent = '⚠ FAUX DOCUMENTS - SUSPENDU';
            studentItem.appendChild(fraudBadge);
        }
        
        // Add button if documents are complete and not fraudulent
        if (student.documentsComplets && !student.fraudulent) {
            const viewCardBtn = document.createElement('button');
            viewCardBtn.className = 'view-card-btn';
            viewCardBtn.textContent = 'Voir la Carte Étudiant';
            viewCardBtn.addEventListener('click', () => {
                showStudentCard(student.id);
            });
            studentItem.appendChild(viewCardBtn);
        }
        
        // Add edit button
        const editBtn = document.createElement('button');
        editBtn.className = 'edit-btn';
        editBtn.textContent = '✏️ Modifier';
        editBtn.addEventListener('click', () => {
            openEditModal(student.id);
        });
        studentItem.appendChild(editBtn);
        
        studentsList.appendChild(studentItem);
    });
}

// Show Success Message
function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    
    const registrationSection = document.querySelector('.registration-section');
    registrationSection.insertBefore(successDiv, registrationSection.firstChild);
    
    setTimeout(() => {
        successDiv.remove();
    }, 5000);
}

// Show Student Card with QR Code
function showStudentCard(studentIdOrObject) {
    console.log('showStudentCard called with:', studentIdOrObject);
    let student;
    
    if (typeof studentIdOrObject === 'string') {
        student = students.find(s => s.id === studentIdOrObject);
    } else {
        student = studentIdOrObject;
    }

    console.log('Student found:', student);

    if (!student) {
        console.error('Student not found!');
        return;
    }
    
    if (!student.documentsComplets) {
        alert('Les documents de cet étudiant ne sont pas complets.');
        return;
    }

    const modal = document.getElementById('studentCardModal');
    const studentCard = document.getElementById('studentCard');

    // Create student info JSON for QR code
    const studentInfo = JSON.stringify({
        id: student.id,
        nom: student.nom,
        prenom: student.prenom,
        etablissement: student.etablissement,
        specialite: student.specialite,
        dateInscription: student.dateInscription
    });

    studentCard.innerHTML = `
        <h2>🎓 CARTE D'ÉTUDIANT</h2>
        <div class="card-content">
            <div class="card-info">
                <p><strong>ID:</strong> ${student.id}</p>
                <p><strong>Nom:</strong> ${student.nom}</p>
                <p><strong>Prénom:</strong> ${student.prenom}</p>
                <p><strong>Établissement:</strong> ${student.etablissement}</p>
                <p><strong>Spécialité:</strong> ${student.specialite}</p>
                <p><strong>École d'origine:</strong> ${student.ecoleOrigine}</p>
                <p><strong>Date d'inscription:</strong> ${student.dateInscription}</p>
            </div>
            <div class="card-photo">
                <img src="${student.photoPasseport}" alt="Photo de ${student.prenom} ${student.nom}">
            </div>
        </div>
    `;

    modal.style.display = 'block';
}

// Helper function for onclick in dynamically generated HTML
function showStudentCardById(studentId) {
    showStudentCard(studentId);
}

// Modal Close
const modal = document.getElementById('studentCardModal');
const closeBtn = document.querySelector('.close');

closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Download Card (Simple implementation - prints the card)
document.getElementById('downloadCard').addEventListener('click', () => {
    window.print();
});

// Filter Students
const filterEtablissement = document.getElementById('filterEtablissement');

// Populate filter dropdown
function populateFilter() {
    const allEtablissements = new Set();
    students.forEach(student => {
        allEtablissements.add(student.etablissement);
    });

    filterEtablissement.innerHTML = '<option value="">Tous les établissements</option>';
    allEtablissements.forEach(etablissement => {
        const option = document.createElement('option');
        option.value = etablissement;
        option.textContent = etablissement;
        filterEtablissement.appendChild(option);
    });
}

filterEtablissement.addEventListener('change', (e) => {
    displayStudents(e.target.value);
});


// Navigation between sections
const viewRegistrationBtn = document.getElementById('viewRegistrationBtn');
const viewStudentsBtn = document.getElementById('viewStudentsBtn');
const viewClassesBtn = document.getElementById('viewClassesBtn');

const registrationSection = document.querySelector('.registration-section');
const studentsSection = document.querySelector('.students-section');
const classesSection = document.querySelector('.classes-section');

viewRegistrationBtn.addEventListener('click', () => {
    registrationSection.style.display = 'block';
    studentsSection.style.display = 'none';
    classesSection.style.display = 'none';
    
    viewRegistrationBtn.classList.add('active');
    viewStudentsBtn.classList.remove('active');
    viewClassesBtn.classList.remove('active');
});

viewStudentsBtn.addEventListener('click', () => {
    registrationSection.style.display = 'none';
    studentsSection.style.display = 'block';
    classesSection.style.display = 'none';
    
    viewRegistrationBtn.classList.remove('active');
    viewStudentsBtn.classList.add('active');
    viewClassesBtn.classList.remove('active');
    
    displayStudents();
    populateFilter();
});

viewClassesBtn.addEventListener('click', () => {
    registrationSection.style.display = 'none';
    studentsSection.style.display = 'none';
    classesSection.style.display = 'block';
    
    viewRegistrationBtn.classList.remove('active');
    viewStudentsBtn.classList.remove('active');
    viewClassesBtn.classList.add('active');
    
    populateClassFacultyDropdown();
});

// Populate Class Faculty Dropdown
function populateClassFacultyDropdown() {
    const classFaculty = document.getElementById('classFaculty');
    const allFaculties = new Set();
    
    // Add all faculties and institutes
    for (const type in etablissements) {
        for (const etablissement in etablissements[type]) {
            allFaculties.add(etablissement);
        }
    }
    
    classFaculty.innerHTML = '<option value="">-- Sélectionner --</option>';
    allFaculties.forEach(faculty => {
        const option = document.createElement('option');
        option.value = faculty;
        option.textContent = faculty;
        classFaculty.appendChild(option);
    });
}

// Search Class
const searchClassBtn = document.getElementById('searchClassBtn');
searchClassBtn.addEventListener('click', () => {
    const year = document.getElementById('classYear').value.trim();
    const faculty = document.getElementById('classFaculty').value;
    
    if (!year || !faculty) {
        alert('Veuillez sélectionner une année et une faculté');
        return;
    }
    
    displayClassStudents(year, faculty);
});

// Display Class Students
function displayClassStudents(year, faculty) {
    const classResults = document.getElementById('classResults');
    
    // Filter students by year and faculty
    const filteredStudents = students.filter(s => 
        s.anneeAcademique === year && s.etablissement === faculty
    );
    
    if (filteredStudents.length === 0) {
        classResults.innerHTML = `
            <p class="no-students">Aucun étudiant trouvé pour ${faculty} - Année ${year}</p>
        `;
        return;
    }
    
    // Group students by speciality
    const studentsBySpeciality = {};
    filteredStudents.forEach(student => {
        if (!studentsBySpeciality[student.specialite]) {
            studentsBySpeciality[student.specialite] = [];
        }
        studentsBySpeciality[student.specialite].push(student);
    });
    
    // Build HTML
    let html = `
        <div class="class-header">
            <h3>${faculty} - ${year}</h3>
            <div class="class-stats">
                <div>Total Étudiants: <span>${filteredStudents.length}</span></div>
                <div>Spécialités: <span>${Object.keys(studentsBySpeciality).length}</span></div>
            </div>
        </div>
    `;
    
    for (const specialite in studentsBySpeciality) {
        const studentsInSpeciality = studentsBySpeciality[specialite];
        html += `
            <div class="speciality-group">
                <h4>${specialite} (${studentsInSpeciality.length} étudiant${studentsInSpeciality.length > 1 ? 's' : ''})</h4>
                <div class="students-grid">
        `;
        
        studentsInSpeciality.forEach(student => {
            const statusBadge = student.documentsComplets 
                ? '<span class="status-badge status-complete">✓ Complet</span>'
                : '<span class="status-badge status-incomplete">⚠ Incomplet</span>';
            
            const viewCardButton = student.documentsComplets 
                ? `<button class="view-card-btn" onclick="showStudentCardById('${student.id}')">Voir la Carte</button>`
                : '';
                
            html += `
                <div class="student-item">
                    <h3>${student.prenom} ${student.nom}</h3>
                    <p class="student-id">ID: ${student.id}</p>
                    <p><strong>École d'origine:</strong> ${student.ecoleOrigine}</p>
                    <p><strong>Date d'inscription:</strong> ${student.dateInscription}</p>
                    ${statusBadge}
                    ${viewCardButton}
                </div>
            `;
        });
        
        html += `
                </div>
            </div>
        `;
    }
    
    classResults.innerHTML = html;
}

// Initialize
displayStudents();
populateFilter();

// Edit Student Modal Functions
const editStudentModal = document.getElementById('editStudentModal');
const closeEditModal = document.getElementById('closeEditModal');
const editStudentForm = document.getElementById('editStudentForm');
const editTypeSelect = document.getElementById('editType');
const editEtablissementSelect = document.getElementById('editEtablissement');
const editSpecialiteSelect = document.getElementById('editSpecialite');

// Close edit modal
closeEditModal.addEventListener('click', () => {
    editStudentModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === editStudentModal) {
        editStudentModal.style.display = 'none';
    }
});

// Edit form dropdowns logic
editTypeSelect.addEventListener('change', (e) => {
    const type = e.target.value;
    editEtablissementSelect.innerHTML = '<option value="">-- Sélectionner --</option>';
    editSpecialiteSelect.innerHTML = '<option value="">-- Sélectionner d\'abord l\'établissement --</option>';
    editSpecialiteSelect.disabled = true;

    if (type) {
        editEtablissementSelect.disabled = false;
        const etablissementsList = etablissements[type];
        for (const etablissement in etablissementsList) {
            const option = document.createElement('option');
            option.value = etablissement;
            option.textContent = etablissement;
            editEtablissementSelect.appendChild(option);
        }
    } else {
        editEtablissementSelect.disabled = true;
    }
});

editEtablissementSelect.addEventListener('change', (e) => {
    const type = editTypeSelect.value;
    const etablissement = e.target.value;
    editSpecialiteSelect.innerHTML = '<option value="">-- Sélectionner --</option>';

    if (etablissement) {
        editSpecialiteSelect.disabled = false;
        const specialites = etablissements[type][etablissement];
        specialites.forEach(specialite => {
            const option = document.createElement('option');
            option.value = specialite;
            option.textContent = specialite;
            editSpecialiteSelect.appendChild(option);
        });
    } else {
        editSpecialiteSelect.disabled = true;
    }
});

// Open Edit Modal
function openEditModal(studentId) {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    // Fill form with current data
    document.getElementById('editStudentId').value = student.id;
    document.getElementById('editNom').value = student.nom;
    document.getElementById('editPrenom').value = student.prenom;
    document.getElementById('editEcoleOrigine').value = student.ecoleOrigine;
    document.getElementById('editAnneeAcademique').value = student.anneeAcademique;
    document.getElementById('editType').value = student.type;
    
    // Trigger type change to populate etablissement
    editTypeSelect.dispatchEvent(new Event('change'));
    
    setTimeout(() => {
        document.getElementById('editEtablissement').value = student.etablissement;
        editEtablissementSelect.dispatchEvent(new Event('change'));
        
        setTimeout(() => {
            document.getElementById('editSpecialite').value = student.specialite;
        }, 100);
    }, 100);
    
    document.getElementById('markFraudulent').checked = student.fraudulent || false;
    
    editStudentModal.style.display = 'block';
}

// Edit Student Form Submission
editStudentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const studentId = document.getElementById('editStudentId').value;
    const studentIndex = students.findIndex(s => s.id === studentId);
    
    if (studentIndex === -1) return;
    
    const photoFile = document.getElementById('editPhotoPasseport').files[0];
    
    // If new photo is uploaded
    if (photoFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            updateStudentData(studentIndex, e.target.result);
        };
        reader.readAsDataURL(photoFile);
    } else {
        updateStudentData(studentIndex, null);
    }
});

function updateStudentData(studentIndex, newPhoto) {
    const student = students[studentIndex];
    
    // Update student data
    student.nom = document.getElementById('editNom').value;
    student.prenom = document.getElementById('editPrenom').value;
    student.ecoleOrigine = document.getElementById('editEcoleOrigine').value;
    student.anneeAcademique = document.getElementById('editAnneeAcademique').value;
    student.type = document.getElementById('editType').value;
    student.etablissement = document.getElementById('editEtablissement').value;
    student.specialite = document.getElementById('editSpecialite').value;
    student.fraudulent = document.getElementById('markFraudulent').checked;
    
    if (newPhoto) {
        student.photoPasseport = newPhoto;
    }
    
    // Save to localStorage
    localStorage.setItem('students', JSON.stringify(students));
    
    // Show success message
    showSuccessMessage(`Les informations de ${student.prenom} ${student.nom} ont été mises à jour!`);
    
    // Close modal and refresh
    editStudentModal.style.display = 'none';
    displayStudents();
    populateFilter();
}

// Delete Student
document.getElementById('deleteStudentBtn').addEventListener('click', () => {
    const studentId = document.getElementById('editStudentId').value;
    const student = students.find(s => s.id === studentId);
    
    if (!student) return;
    
    const confirmDelete = confirm(`Êtes-vous sûr de vouloir supprimer l'étudiant ${student.prenom} ${student.nom}? Cette action est irréversible.`);
    
    if (confirmDelete) {
        students = students.filter(s => s.id !== studentId);
        localStorage.setItem('students', JSON.stringify(students));
        
        showSuccessMessage(`L'étudiant ${student.prenom} ${student.nom} a été supprimé.`);
        
        editStudentModal.style.display = 'none';
        displayStudents();
        populateFilter();
    }
});

// Print styles for student card
const style = document.createElement('style');
style.textContent = `
    @media print {
        body * {
            visibility: hidden;
        }
        .modal-content, .modal-content * {
            visibility: visible;
        }
        .modal-content {
            position: absolute;
            left: 0;
            top: 0;
        }
        .download-btn, .close {
            display: none;
        }
    }
`;
document.head.appendChild(style);
