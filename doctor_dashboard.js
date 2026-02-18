// ==========================================
// DOCTOR DASHBOARD - FIREBASE INTEGRATED
// ==========================================

// Global variables
let patients = [];
let currentDoctor = null;
let localStream = null;
let remoteStream = null;
let peerConnection = null;
let socket = null;

// DOM Elements
let addPatientBtn, viewPatientsBtn, reAppointmentBtn, videoCallBtn, exportBtn;
let patientsTable, totalPatientsSpan, totalIncomeSpan, todayAppointmentsSpan, toast;
let addPatientModal, reAppointmentModal, videoModal;
let addPatientForm, reAppointmentForm, searchInput;

// Initialize the dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Doctor dashboard page loaded');
    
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
        connectSocket();
    } catch (error) {
        console.error('Error initializing dashboard:', error);
        showToast('Error loading dashboard: ' + error.message);
    }
});

// Initialize DOM elements
function initializeDOM() {
    // Get DOM elements
    addPatientBtn = document.getElementById("addPatientBtn");
    viewPatientsBtn = document.getElementById("viewPatientsBtn");
    reAppointmentBtn = document.getElementById("reAppointmentBtn");
    videoCallBtn = document.getElementById("videoCallBtn");
    exportBtn = document.getElementById("exportBtn");
    patientsTable = document.getElementById("patientsTable");
    totalPatientsSpan = document.getElementById("totalPatients");
    totalIncomeSpan = document.getElementById("totalIncome");
    todayAppointmentsSpan = document.getElementById("todayAppointments");
    toast = document.getElementById("toast");
    
    // Modal elements
    addPatientModal = document.getElementById("addPatientModal");
    reAppointmentModal = document.getElementById("reAppointmentModal");
    videoModal = document.getElementById("videoModal");
    
    // Forms
    addPatientForm = document.getElementById("addPatientForm");
    reAppointmentForm = document.getElementById("reAppointmentForm");
    searchInput = document.getElementById("searchInput");
}

// Initialize dashboard with Firebase auth
function initializeDashboard() {
    console.log('Initializing doctor dashboard...');
    // Check authentication state
    firebase.auth().onAuthStateChanged((user) => {
        console.log('Auth state changed in dashboard:', user ? user.uid : 'No user');
        if (user) {
            console.log('User signed in, loading doctor info...');
            loadDoctorInfo(user);
        } else {
            console.log('No user signed in, redirecting to login...');
            showToast('Please login as a doctor to access the dashboard');
            setTimeout(() => {
                window.location.href = 'index_login_docter.html';
            }, 2000);
        }
    });
}

// Load doctor information and initialize patients
async function loadDoctorInfo(user) {
    try {
        console.log('Loading doctor info for:', user.email);
        
        // Get doctor details from Firestore
        const querySnapshot = await firebase.firestore()
            .collection('users')
            .where('email', '==', user.email)
            .where('userType', '==', 'doctor')
            .get();
        
        if (!querySnapshot.empty) {
            const doctorData = querySnapshot.docs[0].data();
            currentDoctor = { id: querySnapshot.docs[0].id, ...doctorData };
            
            console.log('Doctor loaded:', currentDoctor);
            
            // Update UI with doctor info
            document.getElementById('doctorName').textContent = `Dr. ${doctorData.name}`;
            
            // Load patients for this doctor
            await loadPatients();
            
            // Initial render
            renderPatients();
            
            showToast(`Welcome, Dr. ${doctorData.name}!`);
        } else {
            console.error('Doctor data not found');
            showToast('Doctor data not found. Please contact support.');
        }
    } catch (error) {
        console.error('Error loading doctor info:', error);
        showToast('Error loading doctor information');
    }
}

// Load patients data from Firebase
async function loadPatients() {
    try {
        if (!currentDoctor) {
            console.log('No current doctor, loading default patients');
            loadDefaultPatients();
            return;
        }
        
        console.log('Loading patients from Firebase for doctor:', currentDoctor.id);
        
        const querySnapshot = await firebase.firestore()
            .collection('patients')
            .where('doctorId', '==', currentDoctor.id)
            .get();
        
        patients = [];
        let maxId = 0;
        
        querySnapshot.forEach((doc) => {
            const patientData = doc.data();
            const patient = {
                firebaseId: doc.id, // Store Firebase document ID
                id: patientData.id || (maxId + 1),
                name: patientData.name,
                age: patientData.age,
                gender: patientData.gender,
                contact: patientData.contact,
                lastVisit: patientData.lastVisit,
                income: patientData.income || 0
            };
            patients.push(patient);
            if (patient.id > maxId) maxId = patient.id;
        });
        
        // If no patients found, load default patients for demo
        if (patients.length === 0) {
            console.log('No patients found, loading default patients');
            loadDefaultPatients();
        } else {
            console.log(`Loaded ${patients.length} patients from Firebase`);
        }
        
    } catch (error) {
        console.error('Error loading patients from Firebase:', error);
        showToast('Error loading patients, using demo data');
        loadDefaultPatients();
    }
}

// Load default patients for demo (your original 20 patients)
function loadDefaultPatients() {
    patients = [
        {id:1,name:"Omkar Yadav",age:21,gender:"Male",contact:"9876543210",lastVisit:"2025-10-01",income:500},
        {id:2,name:"Anjali yadav",age:20,gender:"Female",contact:"9876543211",lastVisit:"2025-09-25",income:400},
        {id:3,name:"Avnish Yadav",age:18,gender:"Male",contact:"9876543212",lastVisit:"2025-10-03",income:200},
        {id:4,name:"Priya Sharma",age:22,gender:"Female",contact:"9876543213",lastVisit:"2025-09-20",income:600},
        {id:5,name:"Suraj Tiwari",age:23,gender:"Male",contact:"9876543214",lastVisit:"2025-10-02",income:450},
        {id:6,name:"Neha Singh",age:21,gender:"Female",contact:"9876543215",lastVisit:"2025-09-30",income:350},
        {id:7,name:"Rohan Gupta",age:25,gender:"Male",contact:"9876543216",lastVisit:"2025-09-28",income:500},
        {id:8,name:"Sakshi Verma",age:20,gender:"Female",contact:"9876543217",lastVisit:"2025-10-01",income:300},
        {id:9,name:"Ankit Yadav",age:24,gender:"Male",contact:"9876543218",lastVisit:"2025-09-22",income:400},
        {id:10,name:"Riya Sharma",age:22,gender:"Female",contact:"9876543219",lastVisit:"2025-09-29",income:350},
        {id:11,name:"Amit Kumar",age:26,gender:"Male",contact:"9876543220",lastVisit:"2025-10-03",income:550},
        {id:12,name:"Pooja Singh",age:21,gender:"Female",contact:"9876543221",lastVisit:"2025-10-02",income:400},
        {id:13,name:"Vivek Sharma",age:23,gender:"Male",contact:"9876543222",lastVisit:"2025-09-25",income:450},
        {id:14,name:"Shreya Gupta",age:20,gender:"Female",contact:"9876543223",lastVisit:"2025-09-30",income:300},
        {id:15,name:"Aditya Tiwari",age:24,gender:"Male",contact:"9876543224",lastVisit:"2025-10-01",income:500},
        {id:16,name:"Simran Yadav",age:22,gender:"Female",contact:"9876543225",lastVisit:"2025-09-28",income:350},
        {id:17,name:"Manish Singh",age:25,gender:"Male",contact:"9876543226",lastVisit:"2025-09-27",income:450},
        {id:18,name:"Neetu Sharma",age:21,gender:"Female",contact:"9876543227",lastVisit:"2025-10-03",income:400},
        {id:19,name:"Rajat Kumar",age:23,gender:"Male",contact:"9876543228",lastVisit:"2025-09-26",income:500},
        {id:20,name:"Anjali Verma",age:22,gender:"Female",contact:"9876543229",lastVisit:"2025-10-02",income:350}
    ];
    console.log('Loaded default demo patients:', patients.length);
}

// Toast notification function
function showToast(msg) {
    if (!toast) {
        toast = document.getElementById("toast");
    }
    if (toast) {
        toast.innerText = msg;
        toast.style.display = "block";
        setTimeout(() => { toast.style.display = "none"; }, 3000);
    }
    console.log('Toast:', msg);
}

// Update summary cards
function updateSummary() {
    if (totalPatientsSpan) totalPatientsSpan.innerText = patients.length;
    if (totalIncomeSpan) totalIncomeSpan.innerText = patients.reduce((sum, p) => sum + (p.income || 0), 0);
    
    // Calculate today's appointments
    const today = new Date().toISOString().split('T')[0];
    const todayCount = patients.filter(p => p.lastVisit === today).length;
    if (todayAppointmentsSpan) todayAppointmentsSpan.innerText = todayCount;
}

// Render patients table with filtering
function renderPatients(filter = "") {
    if (!patientsTable) return;
    
    let html = "<table><tr><th>ID</th><th>Name</th><th>Age</th><th>Gender</th><th>Contact</th><th>Last Visit</th><th>Income</th></tr>";
    
    const filteredPatients = patients.filter(p => 
        p.name.toLowerCase().includes(filter.toLowerCase()) || 
        p.contact.includes(filter) || 
        p.gender.toLowerCase().includes(filter.toLowerCase())
    );
    
    filteredPatients.forEach(p => {
        html += `<tr>
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${p.age}</td>
            <td>${p.gender}</td>
            <td>${p.contact}</td>
            <td>${p.lastVisit}</td>
            <td>₹${p.income || 0}</td>
        </tr>`;
    });
    
    html += "</table>";
    patientsTable.innerHTML = html;
    updateSummary();
}

// Modal functions
function openModal(modal) { 
    if (modal) modal.style.display = "block"; 
}

function closeModal(modal) { 
    if (modal) modal.style.display = "none"; 
}

// Setup all event listeners
function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Modal close buttons
    const closeBtns = document.querySelectorAll(".close");
    closeBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            btn.parentElement.parentElement.style.display = "none";
        });
    });
    
    // Close modals when clicking outside
    window.addEventListener("click", (e) => {
        if (e.target.classList.contains("modal")) {
            e.target.style.display = "none";
        }
    });
    
    // Button events - check if elements exist before adding listeners
    if (addPatientBtn) {
        addPatientBtn.addEventListener("click", () => openModal(addPatientModal));
    }
    
    if (viewPatientsBtn) {
        viewPatientsBtn.addEventListener("click", () => renderPatients());
    }
    
    if (reAppointmentBtn) {
        reAppointmentBtn.addEventListener("click", () => openModal(reAppointmentModal));
    }
    
    if (videoCallBtn) {
        videoCallBtn.addEventListener("click", () => openModal(videoModal));
    }
    
    if (exportBtn) {
        exportBtn.addEventListener("click", exportToCSV);
    }
    
    // Form submissions
    if (addPatientForm) {
        addPatientForm.addEventListener("submit", handleAddPatient);
    }
    
    if (reAppointmentForm) {
        reAppointmentForm.addEventListener("submit", handleReAppointment);
    }
    
    // Search functionality
    if (searchInput) {
        searchInput.addEventListener("input", (e) => renderPatients(e.target.value));
    }
    
    console.log('Event listeners setup complete');
}

// Handle add patient form submission
async function handleAddPatient(e) {
    e.preventDefault();
    console.log('Adding new patient...');
    
    try {
        const id = patients.length > 0 ? Math.max(...patients.map(p => p.id)) + 1 : 1;
        const name = document.getElementById("pName").value;
        const age = parseInt(document.getElementById("pAge").value);
        const gender = document.getElementById("pGender").value;
        const contact = document.getElementById("pContact").value;
        const lastVisit = document.getElementById("pLastVisit").value;
        const income = parseInt(document.getElementById("pIncome").value) || 0;
        
        const newPatient = { id, name, age, gender, contact, lastVisit, income };
        
        // Save to Firebase if doctor is logged in
        if (currentDoctor && firebase.firestore) {
            const patientData = {
                ...newPatient,
                doctorId: currentDoctor.id,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            };
            
            const docRef = await firebase.firestore().collection('patients').add(patientData);
            newPatient.firebaseId = docRef.id;
            console.log('Patient saved to Firebase with ID:', docRef.id);
        }
        
        // Add to local array
        patients.push(newPatient);
        renderPatients();
        addPatientForm.reset();
        closeModal(addPatientModal);
        showToast("Patient Added Successfully");
        
    } catch (error) {
        console.error('Error adding patient:', error);
        showToast('Error adding patient: ' + error.message);
    }
}

// Handle re-appointment form submission
async function handleReAppointment(e) {
    e.preventDefault();
    console.log('Processing re-appointment...');
    
    try {
        const patientId = parseInt(document.getElementById("rePatientId").value);
        const newDate = document.getElementById("reDate").value;
        
        const patient = patients.find(p => p.id === patientId);
        if (patient) {
            // Update local data
            patient.lastVisit = newDate;
            
            // Update Firebase if available
            if (patient.firebaseId && currentDoctor && firebase.firestore) {
                await firebase.firestore()
                    .collection('patients')
                    .doc(patient.firebaseId)
                    .update({ lastVisit: newDate });
                console.log('Re-appointment updated in Firebase');
            }
            
            renderPatients();
            closeModal(reAppointmentModal);
            reAppointmentForm.reset();
            showToast("Re-Appointment Updated Successfully");
        } else {
            showToast("Patient ID Not Found");
        }
    } catch (error) {
        console.error('Error updating re-appointment:', error);
        showToast('Error updating appointment: ' + error.message);
    }
}

// Export patients data to CSV
function exportToCSV() {
    console.log('Exporting to CSV...');
    
    if (patients.length === 0) {
        showToast('No patients data to export');
        return;
    }
    
    try {
        let csv = "ID,Name,Age,Gender,Contact,Last Visit,Income\n";
        patients.forEach(p => {
            csv += `${p.id},${p.name},${p.age},${p.gender},${p.contact},${p.lastVisit},${p.income || 0}\n`;
        });
        
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `patients_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showToast("Data exported successfully!");
    } catch (error) {
        console.error('Error exporting CSV:', error);
        showToast('Error exporting data');
    }
}

// ==========================================
// VIDEO CALLING FUNCTIONALITY
// ==========================================

// Connect to Socket.IO server (optional - for WebRTC signaling)
function connectSocket() {
    try {
        if (typeof io !== 'undefined') {
            socket = io();
            console.log('Socket.IO connected');
            setupSocketEvents();
        } else {
            console.log('Socket.IO not available, video calling may not work fully');
        }
    } catch (error) {
        console.error('Error connecting to socket:', error);
    }
}

// Setup socket event listeners for WebRTC
function setupSocketEvents() {
    if (!socket) return;
    
    socket.on('offer', async offer => {
        if (!peerConnection) {
            peerConnection = new RTCPeerConnection(config);
            setupPeerConnection();
        }
        await peerConnection.setRemoteDescription(offer);
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        socket.emit('answer', answer);
    });
    
    socket.on('answer', async answer => {
        if (peerConnection) {
            await peerConnection.setRemoteDescription(answer);
        }
    });
    
    socket.on('ice-candidate', async candidate => {
        if (peerConnection) {
            try {
                await peerConnection.addIceCandidate(candidate);
            } catch (err) {
                console.error('Error adding ICE candidate:', err);
            }
        }
    });
}

// WebRTC configuration
const config = { 
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }] 
};

// Setup peer connection events
function setupPeerConnection() {
    if (!peerConnection) return;
    
    peerConnection.ontrack = e => {
        const remoteVideo = document.getElementById("remoteVideo");
        if (remoteVideo) {
            remoteVideo.srcObject = e.streams[0];
        }
    };
    
    peerConnection.onicecandidate = e => {
        if (e.candidate && socket) {
            socket.emit('ice-candidate', e.candidate);
        }
    };
    
    if (localStream) {
        localStream.getTracks().forEach(track => {
            peerConnection.addTrack(track, localStream);
        });
    }
}

// Start video call
async function startVideoCall() {
    console.log('Starting video call...');
    
    try {
        // Get user media
        localStream = await navigator.mediaDevices.getUserMedia({ 
            video: true, 
            audio: true 
        });
        
        const localVideo = document.getElementById("localVideo");
        if (localVideo) {
            localVideo.srcObject = localStream;
        }
        
        // Setup peer connection
        peerConnection = new RTCPeerConnection(config);
        setupPeerConnection();
        
        // Create offer if socket is available
        if (socket) {
            const offer = await peerConnection.createOffer();
            await peerConnection.setLocalDescription(offer);
            socket.emit('offer', offer);
        }
        
        showToast('Video call started successfully');
        
        // Update button states
        const startCallBtn = document.getElementById("startCall");
        const endCallBtn = document.getElementById("endCall");
        if (startCallBtn) startCallBtn.disabled = true;
        if (endCallBtn) endCallBtn.disabled = false;
        
    } catch (error) {
        console.error("Error starting video call:", error);
        showToast("Cannot access camera/microphone: " + error.message);
    }
}

// End video call
function endVideoCall() {
    console.log('Ending video call...');
    
    try {
        // Stop local stream
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
            localStream = null;
        }
        
        // Close peer connection
        if (peerConnection) {
            peerConnection.close();
            peerConnection = null;
        }
        
        // Clear video elements
        const localVideo = document.getElementById("localVideo");
        const remoteVideo = document.getElementById("remoteVideo");
        if (localVideo) localVideo.srcObject = null;
        if (remoteVideo) remoteVideo.srcObject = null;
        
        // Update button states
        const startCallBtn = document.getElementById("startCall");
        const endCallBtn = document.getElementById("endCall");
        if (startCallBtn) startCallBtn.disabled = false;
        if (endCallBtn) endCallBtn.disabled = true;
        
        showToast('Video call ended');
        
    } catch (error) {
        console.error('Error ending video call:', error);
        showToast('Error ending call');
    }
}

// ==========================================
// AUTHENTICATION & LOGOUT
// ==========================================

// Handle logout function (called from HTML button)
async function logoutDoctor() {
    console.log('Logging out doctor...');
    
    try {
        // End any active video call
        if (localStream || peerConnection) {
            endVideoCall();
        }
        
        // Sign out from Firebase
        if (firebase.auth) {
            await firebase.auth().signOut();
        }
        
        // Clear local storage
        localStorage.removeItem('currentUser');
        
        showToast('Logged out successfully');
        
        // Redirect to login page
        setTimeout(() => {
            window.location.href = 'index_login_docter.html';
        }, 1000);
        
    } catch (error) {
        console.error('Error signing out:', error);
        showToast('Error signing out: ' + error.message);
    }
}

// ==========================================
// GLOBAL FUNCTIONS (for HTML onclick events)
// ==========================================

// Make functions available globally for HTML onclick events
window.logoutDoctor = logoutDoctor;
window.startVideoCall = startVideoCall;
window.endVideoCall = endVideoCall;

// ==========================================
// INITIALIZATION COMPLETE
// ==========================================

console.log('Doctor dashboard JavaScript loaded successfully');