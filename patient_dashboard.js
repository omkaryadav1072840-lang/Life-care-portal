// ==========================================
// PATIENT DASHBOARD - FIREBASE INTEGRATED
// ==========================================

// Global variables
let currentPatient = null;
let doctorsList = [];
let patientAppointments = [];
let patientHistory = [];

// DOM Elements
let profileSection, historySection, doctorsSection, appointmentsSection;
let profileBtn, historyBtn, doctorsBtn, appointmentsBtn, emergencyBtn;
let toast, searchInput;

// Sample doctors data (this would come from Firebase in real implementation)
const sampleDoctors = [
    {
        id: 1,
        name: "Dr. Rajesh Kumar",
        specialization: "cardiology",
        location: "mumbai",
        experience: "15 years",
        rating: "4.8",
        available: "today",
        fees: "₹800",
        hospital: "Apollo Hospital",
        image: "img/doctor1.jpg"
    },
    {
        id: 2,
        name: "Dr. Priya Sharma",
        specialization: "dermatology",
        location: "delhi",
        experience: "12 years",
        rating: "4.9",
        available: "tomorrow",
        fees: "₹600",
        hospital: "Max Hospital",
        image: "img/doctor2.jpg"
    },
    {
        id: 3,
        name: "Dr. Amit Patel",
        specialization: "pediatrics",
        location: "bangalore",
        experience: "10 years",
        rating: "4.7",
        available: "today",
        fees: "₹500",
        hospital: "Fortis Hospital",
        image: "img/doctor3.jpg"
    },
    {
        id: 4,
        name: "Dr. Sunita Singh",
        specialization: "orthopedics",
        location: "chennai",
        experience: "18 years",
        rating: "4.9",
        available: "week",
        fees: "₹900",
        hospital: "AIIMS",
        image: "img/doctor4.jpg"
    },
    {
        id: 5,
        name: "Dr. Vikram Mehta",
        specialization: "neurology",
        location: "pune",
        experience: "20 years",
        rating: "4.8",
        available: "today",
        fees: "₹1200",
        hospital: "Ruby Hospital",
        image: "img/doctor5.jpg"
    },
    {
        id: 6,
        name: "Dr. Anjali Verma",
        specialization: "general",
        location: "mumbai",
        experience: "8 years",
        rating: "4.6",
        available: "tomorrow",
        fees: "₹400",
        hospital: "Lilavati Hospital",
        image: "img/doctor6.jpg"
    }
];

// Initialize the dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Patient dashboard page loaded');
    
    try {
        // Check if Firebase is loaded
        if (typeof firebase === 'undefined') {
            console.error('Firebase not loaded!');
            showToast('Firebase not loaded. Please check your internet connection.');
            return;
        }
        
        console.log('Firebase available, initializing...');
        initializeDashboard();
        initializeDOM();
        setupEventListeners();
        loadSampleData();
    } catch (error) {
        console.error('Error initializing dashboard:', error);
        showToast('Error loading dashboard: ' + error.message);
    }
});

// Initialize DOM elements
function initializeDOM() {
    // Get sections
    profileSection = document.getElementById('profileSection');
    historySection = document.getElementById('historySection');
    doctorsSection = document.getElementById('doctorsSection');
    appointmentsSection = document.getElementById('appointmentsSection');
    
    // Get navigation buttons
    profileBtn = document.getElementById('profileBtn');
    historyBtn = document.getElementById('historyBtn');
    doctorsBtn = document.getElementById('doctorsBtn');
    appointmentsBtn = document.getElementById('appointmentsBtn');
    emergencyBtn = document.getElementById('emergencyBtn');
    
    // Get other elements
    toast = document.getElementById('toast');
    searchInput = document.getElementById('searchInput');
    
    console.log('DOM elements initialized');
}

// Initialize dashboard with Firebase auth
function initializeDashboard() {
    console.log('Initializing patient dashboard...');
    
    // Check authentication state
    firebase.auth().onAuthStateChanged((user) => {
        console.log('Auth state changed in patient dashboard:', user ? user.uid : 'No user');
        if (user) {
            console.log('User signed in, loading patient info...');
            loadPatientInfo(user);
        } else {
            console.log('No user signed in, redirecting to login...');
            showToast('Please login to access the patient dashboard');
            setTimeout(() => {
                window.location.href = 'index_login_page.html';
            }, 2000);
        }
    });
}

// Load patient information
async function loadPatientInfo(user) {
    try {
        console.log('Loading patient info for:', user.email);
        
        // Get patient details from Firestore
        const querySnapshot = await firebase.firestore()
            .collection('users')
            .where('email', '==', user.email)
            .where('userType', '==', 'patient')
            .get();
        
        if (!querySnapshot.empty) {
            const patientData = querySnapshot.docs[0].data();
            currentPatient = { id: querySnapshot.docs[0].id, ...patientData };
            
            console.log('Patient loaded:', currentPatient);
            
            // Update UI with patient info
            updatePatientProfile(currentPatient);
            loadPatientData();
            
            showToast(`Welcome back, ${patientData.name}!`);
        } else {
            console.error('Patient data not found');
            showToast('Patient data not found. Please contact support.');
        }
    } catch (error) {
        console.error('Error loading patient info:', error);
        showToast('Error loading patient information');
    }
}

// Update patient profile display
function updatePatientProfile(patient) {
    // Update header
    document.getElementById('patientName').textContent = patient.name;
    
    // Update profile section
    document.getElementById('profileName').textContent = patient.name;
    document.getElementById('profileEmail').textContent = patient.email;
    document.getElementById('profilePhone').textContent = patient.phone || 'Not provided';
    document.getElementById('profileDob').textContent = patient.dob || 'Not provided';
    document.getElementById('profileGender').textContent = patient.gender || 'Not provided';
    document.getElementById('profileBloodGroup').textContent = patient.bloodGroup || 'Not provided';
    
    // Format member since date
    if (patient.createdAt && patient.createdAt.toDate) {
        const memberSince = patient.createdAt.toDate().toLocaleDateString();
        document.getElementById('profileMemberSince').textContent = memberSince;
    } else {
        document.getElementById('profileMemberSince').textContent = 'Recently joined';
    }
}

// Load patient-specific data
async function loadPatientData() {
    try {
        if (!currentPatient) return;
        
        // Load appointments
        await loadPatientAppointments();
        
        // Load medical history
        await loadPatientHistory();
        
        // Update statistics
        updatePatientStats();
        
    } catch (error) {
        console.error('Error loading patient data:', error);
        showToast('Error loading patient data');
    }
}

// Load patient appointments
async function loadPatientAppointments() {
    try {
        // In real implementation, this would query Firebase
        // For now, using sample data
        patientAppointments = [
            {
                id: 1,
                doctorName: "Dr. Rajesh Kumar",
                specialization: "Cardiology",
                date: "2025-10-15",
                time: "10:00 AM",
                status: "confirmed",
                reason: "Regular checkup"
            },
            {
                id: 2,
                doctorName: "Dr. Priya Sharma",
                specialization: "Dermatology",
                date: "2025-10-10",
                time: "2:00 PM",
                status: "completed",
                reason: "Skin consultation"
            },
            {
                id: 3,
                doctorName: "Dr. Amit Patel",
                specialization: "Pediatrics",
                date: "2025-09-28",
                time: "11:00 AM",
                status: "cancelled",
                reason: "Vaccination"
            }
        ];
        
        displayAppointments('upcoming');
        console.log('Appointments loaded:', patientAppointments.length);
        
    } catch (error) {
        console.error('Error loading appointments:', error);
    }
}

// Load patient medical history
async function loadPatientHistory() {
    try {
        // Sample medical history data
        patientHistory = [
            {
                id: 1,
                type: "consultation",
                doctorName: "Dr. Rajesh Kumar",
                date: "2025-09-15",
                description: "Regular cardiac checkup - Normal results",
                hospital: "Apollo Hospital"
            },
            {
                id: 2,
                type: "prescription",
                doctorName: "Dr. Priya Sharma",
                date: "2025-09-10",
                description: "Skin medication prescribed - Betnovate cream",
                hospital: "Max Hospital"
            },
            {
                id: 3,
                type: "test",
                doctorName: "Dr. Vikram Mehta",
                date: "2025-09-05",
                description: "Blood test - All parameters normal",
                hospital: "Ruby Hospital"
            },
            {
                id: 4,
                type: "consultation",
                doctorName: "Dr. Sunita Singh",
                date: "2025-08-20",
                description: "Orthopedic consultation - Recommended physiotherapy",
                hospital: "AIIMS"
            }
        ];
        
        displayHistory();
        console.log('Medical history loaded:', patientHistory.length);
        
    } catch (error) {
        console.error('Error loading medical history:', error);
    }
}

// Update patient statistics
function updatePatientStats() {
    const totalAppointments = patientAppointments.length;
    const completedVisits = patientAppointments.filter(apt => apt.status === 'completed').length;
    const upcomingAppointments = patientAppointments.filter(apt => apt.status === 'confirmed').length;
    
    // Find most visited doctor (favorite)
    const doctorCounts = {};
    patientAppointments.forEach(apt => {
        doctorCounts[apt.doctorName] = (doctorCounts[apt.doctorName] || 0) + 1;
    });
    
    let favoriteDoctor = '-';
    let maxVisits = 0;
    for (const [doctor, count] of Object.entries(doctorCounts)) {
        if (count > maxVisits) {
            maxVisits = count;
            favoriteDoctor = doctor.replace('Dr. ', '');
        }
    }
    
    // Update UI
    document.getElementById('totalAppointments').textContent = totalAppointments;
    document.getElementById('completedVisits').textContent = completedVisits;
    document.getElementById('upcomingAppointments').textContent = upcomingAppointments;
    document.getElementById('favoriteDoctor').textContent = favoriteDoctor;
}

// Load sample data
function loadSampleData() {
    doctorsList = [...sampleDoctors];
    displayDoctors();
    console.log('Sample doctors loaded:', doctorsList.length);
}

// Setup event listeners
function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Navigation buttons
    if (profileBtn) profileBtn.addEventListener('click', () => showSection('profile'));
    if (historyBtn) historyBtn.addEventListener('click', () => showSection('history'));
    if (doctorsBtn) doctorsBtn.addEventListener('click', () => showSection('doctors'));
    if (appointmentsBtn) appointmentsBtn.addEventListener('click', () => showSection('appointments'));
    if (emergencyBtn) emergencyBtn.addEventListener('click', () => openModal('emergencyModal'));
    
    // Modal close buttons
    const closeBtns = document.querySelectorAll('.close');
    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('.modal').style.display = 'none';
        });
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    // Search functionality
    if (searchInput) {
        searchInput.addEventListener('input', (e) => searchDoctors(e.target.value));
    }
    
    // Form submissions
    const bookAppointmentForm = document.getElementById('bookAppointmentForm');
    if (bookAppointmentForm) {
        bookAppointmentForm.addEventListener('submit', handleBookAppointment);
    }
    
    const editProfileForm = document.getElementById('editProfileForm');
    if (editProfileForm) {
        editProfileForm.addEventListener('submit', handleEditProfile);
    }
    
    // Other buttons
    const editProfileBtn = document.getElementById('editProfileBtn');
    if (editProfileBtn) {
        editProfileBtn.addEventListener('click', () => openEditProfileModal());
    }
    
    const bookNewAppointmentBtn = document.getElementById('bookNewAppointmentBtn');
    if (bookNewAppointmentBtn) {
        bookNewAppointmentBtn.addEventListener('click', () => openModal('bookAppointmentModal'));
    }
    
    // Appointment tabs
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.getAttribute('data-tab');
            switchAppointmentTab(tab, btn);
        });
    });
    
    // Doctor filters
    const specializationFilter = document.getElementById('specializationFilter');
    const locationFilter = document.getElementById('locationFilter');
    const availabilityFilter = document.getElementById('availabilityFilter');
    
    if (specializationFilter) specializationFilter.addEventListener('change', filterDoctors);
    if (locationFilter) locationFilter.addEventListener('change', filterDoctors);
    if (availabilityFilter) availabilityFilter.addEventListener('change', filterDoctors);
    
    console.log('Event listeners setup complete');
}

// Show specific section
function showSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Remove active class from all nav buttons
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => btn.classList.remove('active'));
    
    // Show selected section
    const targetSection = document.getElementById(sectionName + 'Section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Add active class to corresponding nav button
    const targetBtn = document.getElementById(sectionName + 'Btn');
    if (targetBtn) {
        targetBtn.classList.add('active');
    }
}

// Display medical history
function displayHistory(filter = 'all') {
    const historyList = document.getElementById('historyList');
    if (!historyList) return;
    
    let filteredHistory = patientHistory;
    if (filter !== 'all') {
        filteredHistory = patientHistory.filter(item => item.type === filter);
    }
    
    if (filteredHistory.length === 0) {
        historyList.innerHTML = '<div style="text-align: center; padding: 40px; color: #666;">No medical history found.</div>';
        return;
    }
    
    const historyHTML = filteredHistory.map(item => `
        <div class="history-item">
            <div class="history-info">
                <h4>${item.doctorName} - ${item.hospital}</h4>
                <p>${item.description}</p>
                <small>Type: ${item.type.charAt(0).toUpperCase() + item.type.slice(1)}</small>
            </div>
            <div class="history-date">${formatDate(item.date)}</div>
        </div>
    `).join('');
    
    historyList.innerHTML = historyHTML;
}

// Display doctors
function displayDoctors(doctors = doctorsList) {
    const doctorsListEl = document.getElementById('doctorsList');
    if (!doctorsListEl) return;
    
    if (doctors.length === 0) {
        doctorsListEl.innerHTML = '<div style="text-align: center; padding: 40px; color: #666;">No doctors found matching your criteria.</div>';
        return;
    }
    
    const doctorsHTML = doctors.map(doctor => `
        <div class="doctor-card">
            <div class="doctor-header">
                <img src="${doctor.image}" alt="${doctor.name}" class="doctor-avatar" onerror="this.src='img/logo.png'">
                <div class="doctor-info">
                    <h3>${doctor.name}</h3>
                    <div class="doctor-specialization">${doctor.specialization.charAt(0).toUpperCase() + doctor.specialization.slice(1)}</div>
                </div>
            </div>
            <div class="doctor-details">
                <div class="doctor-detail">
                    <span>Experience:</span>
                    <span>${doctor.experience}</span>
                </div>
                <div class="doctor-detail">
                    <span>Rating:</span>
                    <span>⭐ ${doctor.rating}</span>
                </div>
                <div class="doctor-detail">
                    <span>Location:</span>
                    <span>${doctor.location.charAt(0).toUpperCase() + doctor.location.slice(1)}</span>
                </div>
                <div class="doctor-detail">
                    <span>Fees:</span>
                    <span>${doctor.fees}</span>
                </div>
                <div class="doctor-detail">
                    <span>Hospital:</span>
                    <span>${doctor.hospital}</span>
                </div>
            </div>
            <button class="book-doctor-btn" onclick="bookAppointmentWithDoctor(${doctor.id})">
                Book Appointment
            </button>
        </div>
    `).join('');
    
    doctorsListEl.innerHTML = doctorsHTML;
}

// Display appointments
function displayAppointments(tab = 'upcoming') {
    const appointmentsList = document.getElementById('appointmentsList');
    if (!appointmentsList) return;
    
    let filteredAppointments = [];
    const today = new Date();
    
    switch (tab) {
        case 'upcoming':
            filteredAppointments = patientAppointments.filter(apt => 
                apt.status === 'confirmed' && new Date(apt.date) >= today
            );
            break;
        case 'past':
            filteredAppointments = patientAppointments.filter(apt => 
                apt.status === 'completed' || (apt.status === 'confirmed' && new Date(apt.date) < today)
            );
            break;
        case 'cancelled':
            filteredAppointments = patientAppointments.filter(apt => apt.status === 'cancelled');
            break;
    }
    
    if (filteredAppointments.length === 0) {
        appointmentsList.innerHTML = `<div style="text-align: center; padding: 40px; color: #666;">No ${tab} appointments found.</div>`;
        return;
    }
    
    const appointmentsHTML = filteredAppointments.map(apt => `
        <div class="appointment-item">
            <div class="appointment-info">
                <h4>${apt.doctorName} - ${apt.specialization}</h4>
                <p><strong>Date:</strong> ${formatDate(apt.date)} at ${apt.time}</p>
                <p><strong>Reason:</strong> ${apt.reason}</p>
            </div>
            <div class="appointment-status status-${apt.status}">${apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}</div>
        </div>
    `).join('');
    
    appointmentsList.innerHTML = appointmentsHTML;
}

// Switch appointment tab
function switchAppointmentTab(tab, button) {
    // Remove active class from all tab buttons
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => btn.classList.remove('active'));
    
    // Add active class to clicked button
    button.classList.add('active');
    
    // Display appointments for selected tab
    displayAppointments(tab);
}

// Search doctors
function searchDoctors(query) {
    if (!query.trim()) {
        displayDoctors();
        return;
    }
    
    const filteredDoctors = doctorsList.filter(doctor => 
        doctor.name.toLowerCase().includes(query.toLowerCase()) ||
        doctor.specialization.toLowerCase().includes(query.toLowerCase()) ||
        doctor.hospital.toLowerCase().includes(query.toLowerCase()) ||
        doctor.location.toLowerCase().includes(query.toLowerCase())
    );
    
    displayDoctors(filteredDoctors);
}

// Filter doctors
function filterDoctors() {
    const specialization = document.getElementById('specializationFilter').value;
    const location = document.getElementById('locationFilter').value;
    const availability = document.getElementById('availabilityFilter').value;
    
    let filteredDoctors = [...doctorsList];
    
    if (specialization) {
        filteredDoctors = filteredDoctors.filter(doctor => doctor.specialization === specialization);
    }
    
    if (location) {
        filteredDoctors = filteredDoctors.filter(doctor => doctor.location === location);
    }
    
    if (availability) {
        filteredDoctors = filteredDoctors.filter(doctor => doctor.available === availability);
    }
    
    displayDoctors(filteredDoctors);
}

// Open modal
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
    }
}

// Open edit profile modal with current data
function openEditProfileModal() {
    if (!currentPatient) return;
    
    document.getElementById('editName').value = currentPatient.name || '';
    document.getElementById('editPhone').value = currentPatient.phone || '';
    document.getElementById('editDob').value = currentPatient.dob || '';
    document.getElementById('editGender').value = currentPatient.gender || '';
    document.getElementById('editBloodGroup').value = currentPatient.bloodGroup || '';
    
    openModal('editProfileModal');
}

// Book appointment with specific doctor
function bookAppointmentWithDoctor(doctorId) {
    const doctor = doctorsList.find(d => d.id === doctorId);
    if (!doctor) return;
    
    // Populate doctor dropdown
    const selectDoctor = document.getElementById('selectDoctor');
    selectDoctor.innerHTML = `<option value="${doctor.id}" selected>${doctor.name} - ${doctor.specialization}</option>`;
    
    // Set minimum date to today
    const appointmentDate = document.getElementById('appointmentDate');
    const today = new Date().toISOString().split('T')[0];
    appointmentDate.min = today;
    
    openModal('bookAppointmentModal');
}

// Handle book appointment form
async function handleBookAppointment(e) {
    e.preventDefault();
    console.log('Booking appointment...');
    
    try {
        const doctorId = document.getElementById('selectDoctor').value;
        const date = document.getElementById('appointmentDate').value;
        const time = document.getElementById('appointmentTime').value;
        const reason = document.getElementById('appointmentReason').value;
        
        const doctor = doctorsList.find(d => d.id == doctorId);
        if (!doctor) {
            showToast('Please select a doctor');
            return;
        }
        
        // Create new appointment
        const newAppointment = {
            id: patientAppointments.length + 1,
            doctorName: doctor.name,
            specialization: doctor.specialization,
            date: date,
            time: time,
            status: 'confirmed',
            reason: reason || 'General consultation',
            patientId: currentPatient.id
        };
        
        // In real implementation, save to Firebase
        if (currentPatient && firebase.firestore) {
            const appointmentData = {
                ...newAppointment,
                patientId: currentPatient.id,
                doctorId: doctorId,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            };
            
            await firebase.firestore().collection('appointments').add(appointmentData);
            console.log('Appointment saved to Firebase');
        }
        
        // Add to local array
        patientAppointments.push(newAppointment);
        
        // Update displays
        displayAppointments('upcoming');
        updatePatientStats();
        
        // Reset form and close modal
        e.target.reset();
        document.getElementById('bookAppointmentModal').style.display = 'none';
        
        showToast('Appointment booked successfully!');
        
    } catch (error) {
        console.error('Error booking appointment:', error);
        showToast('Error booking appointment: ' + error.message);
    }
}

// Handle edit profile form
async function handleEditProfile(e) {
    e.preventDefault();
    console.log('Updating profile...');
    
    try {
        const updatedData = {
            name: document.getElementById('editName').value,
            phone: document.getElementById('editPhone').value,
            dob: document.getElementById('editDob').value,
            gender: document.getElementById('editGender').value,
            bloodGroup: document.getElementById('editBloodGroup').value
        };
        
        // Update Firebase
        if (currentPatient && firebase.firestore) {
            await firebase.firestore()
                .collection('users')
                .doc(currentPatient.id)
                .update(updatedData);
            console.log('Profile updated in Firebase');
        }
        
        // Update local data
        Object.assign(currentPatient, updatedData);
        
        // Update UI
        updatePatientProfile(currentPatient);
        
        // Close modal
        document.getElementById('editProfileModal').style.display = 'none';
        
        showToast('Profile updated successfully!');
        
    } catch (error) {
        console.error('Error updating profile:', error);
        showToast('Error updating profile: ' + error.message);
    }
}

// Logout function
async function logoutPatient() {
    console.log('Logging out patient...');
    
    try {
        // Sign out from Firebase
        if (firebase.auth) {
            await firebase.auth().signOut();
        }
        
        // Clear local storage
        localStorage.removeItem('currentUser');
        
        showToast('Logged out successfully');
        
        // Redirect to login page
        setTimeout(() => {
            window.location.href = 'index_login_page.html';
        }, 1000);
        
    } catch (error) {
        console.error('Error signing out:', error);
        showToast('Error signing out: ' + error.message);
    }
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function showToast(message) {
    if (!toast) {
        toast = document.getElementById('toast');
    }
    if (toast) {
        toast.textContent = message;
        toast.style.display = 'block';
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }
    console.log('Toast:', message);
}

// Make functions globally available
window.logoutPatient = logoutPatient;
window.bookAppointmentWithDoctor = bookAppointmentWithDoctor;

console.log('Patient dashboard JavaScript loaded successfully');