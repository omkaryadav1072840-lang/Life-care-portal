// Your web app's Firebase configuration
// Using Firebase v8 syntax (compatible with script tags in HTML)
const firebaseConfig = {
  apiKey: "AIzaSyCmq8B3e39xVYlp2a3-qGOitoeNdk7Q40o",
  authDomain: "life-care-portal.firebaseapp.com",
  databaseURL: "https://life-care-portal-default-rtdb.firebaseio.com",
  projectId: "life-care-portal",
  storageBucket: "life-care-portal.firebasestorage.app",
  messagingSenderId: "1088221192485",
  appId: "1:1088221192485:web:ceb45c1db020336b127acc",
  measurementId: "G-906B3KG8JP"
};

// Initialize Firebase (v8 syntax only)
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

console.log('Firebase initialized successfully');

// Registration function for patients
function registerPatient() {
  console.log('Registration function called');
  
  // FIXED: Using correct field IDs that match your HTML
  const name = document.getElementById('fullName').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const phone = document.getElementById('phone').value;
  const username = document.getElementById('username').value;
  const dob = document.getElementById('dob').value;
  const gender = document.getElementById('gender').value; // Fixed: using select value instead of radio
  const bloodGroup = document.getElementById('bloodGroup').value;

  console.log('Form data:', { name, email, username, phone, dob, gender, bloodGroup });

  // Validate required fields
  if (!name || !email || !password || !phone || !username || !dob || !gender) {
    alert('Please fill in all required fields');
    return;
  }

  if (password.length < 6) {
    alert('Password must be at least 6 characters long');
    return;
  }



  // Show loading
  const submitButton = document.querySelector('button[type="submit"]');
  if (submitButton) {
    const originalText = submitButton.textContent;
    submitButton.textContent = 'Creating Account...';
    submitButton.disabled = true;
  }

  console.log('Attempting to create user with Firebase Auth...');

  auth.createUserWithEmailAndPassword(email, password)
    .then((userCredential) => {
      console.log('User created successfully:', userCredential.user.uid);
      const user = userCredential.user;
      
      // Save additional user data to Firestore
      console.log('Saving user data to Firestore...');
      return db.collection('users').doc(user.uid).set({
        name: name,
        username: username,
        email: email,
        phone: phone,
        dob: dob,
        gender: gender,
        bloodGroup: bloodGroup,
        userType: 'patient',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    })
    .then(() => {
      console.log('User data saved to Firestore successfully');
      alert('Registration successful! Welcome to Life Care Portal!');
      
      // Store user info in localStorage
      const currentUser = auth.currentUser;
      if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify({
          uid: currentUser.uid,
          email: currentUser.email,
          name: name,
          userType: 'patient'
        }));
        console.log('User data stored in localStorage:', { uid: currentUser.uid, email: currentUser.email, name: name });
      }
      
      // Redirect to patient dashboard
      window.location.href = 'patient_dashboard.html';
    })
    .catch((error) => {
      console.error('Registration error:', error);
      let errorMessage = 'Registration failed: ';
      
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage += 'This email is already registered. Please use a different email or try logging in.';
          break;
        case 'auth/invalid-email':
          errorMessage += 'Please enter a valid email address.';
          break;
        case 'auth/operation-not-allowed':
          errorMessage += 'Email/Password authentication is not enabled. Please enable it in Firebase Console.';
          break;
        case 'auth/weak-password':
          errorMessage += 'Password is too weak. Please choose a stronger password.';
          break;
        case 'auth/internal-error':
          errorMessage += 'Firebase configuration error. Please check your setup.';
          break;
        default:
          errorMessage += error.message;
      }
      
      alert(errorMessage);
    })
    .finally(() => {
      // Reset button
      if (submitButton) {
        submitButton.textContent = 'Register';
        submitButton.disabled = false;
      }
    });
}

// Login function
function loginUser() {
  console.log('Login function called');
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  if (!email || !password) {
    alert('Please enter both email and password');
    return;
  }

  // Show loading
  const submitButton = document.querySelector('button[type="submit"]');
  if (submitButton) {
    const originalText = submitButton.textContent;
    submitButton.textContent = 'Signing In...';
    submitButton.disabled = true;
  }

  console.log('Attempting to sign in with Firebase Auth...');

  auth.signInWithEmailAndPassword(email, password)
    .then((userCredential) => {
      console.log('User signed in successfully:', userCredential.user.uid);
      const user = userCredential.user;
      
      // Get user data from Firestore
      return db.collection('users').doc(user.uid).get();
    })
    .then((doc) => {
      if (doc.exists) {
        const userData = doc.data();
        console.log('User data retrieved:', userData);
        console.log('User type detected:', userData.userType);
        console.log('Is doctor?', userData.userType === 'doctor');
        
        // Store user info in localStorage
        localStorage.setItem('currentUser', JSON.stringify({
          uid: auth.currentUser.uid,
          email: auth.currentUser.email,
          name: userData.name,
          userType: userData.userType
        }));
        
        // Redirect based on user type
        if (userData.userType === 'doctor') {
          console.log('Redirecting doctor to dashboard...');
          alert(`Welcome back, Dr. ${userData.name}!`);
          window.location.href = 'doctor_dashboard.html';
        } else {
          console.log('Redirecting patient to dashboard...');
          alert(`Welcome back, ${userData.name}!`);
          window.location.href = 'patient_dashboard.html';
        }
      } else {
        console.error('No user data found in Firestore');
        alert('Login successful, but user data not found. Please contact support.');
        window.location.href = 'homepre.html';
      }
    })
    .catch((error) => {
      console.error('Login error:', error);
      let errorMessage = 'Login failed: ';
      
      switch (error.code) {
        case 'auth/user-not-found':
          errorMessage += 'No account found with this email. Please register first.';
        break;
        case 'auth/wrong-password':
          errorMessage += 'Incorrect password. Please try again.';
          break;
        case 'auth/invalid-email':
          errorMessage += 'Please enter a valid email address.';
          break;
        case 'auth/too-many-requests':
          errorMessage += 'Too many failed attempts. Please try again later.';
          break;
        case 'auth/internal-error':
          errorMessage += 'Firebase configuration error. Please check your setup.';
          break;
        default:
          errorMessage += error.message;
      }
      
      alert(errorMessage);
    })
    .finally(() => {
      // Reset button
      if (submitButton) {
        submitButton.textContent = 'Login';
        submitButton.disabled = false;
      }
    });
}

// Password reset function
function resetPassword() {
  const email = document.getElementById('email').value;
  
  if (!email) {
    alert('Please enter your email address first');
    return;
  }

  auth.sendPasswordResetEmail(email)
    .then(() => {
      alert('Password reset email sent! Please check your inbox.');
    })
    .catch((error) => {
      console.error('Password reset error:', error);
      alert('Error sending password reset email: ' + error.message);
    });
}

// Logout function (available globally)
function logout() {
  auth.signOut().then(() => {
    localStorage.removeItem('currentUser');
    console.log('User signed out successfully');
    window.location.reload();
  }).catch((error) => {
    console.error('Logout error:', error);
  });
}

// Alternative logout function name for homepage
function logoutUser() {
  logout();
}

// Function to register a new doctor
function registerDoctor() {
  console.log('Doctor registration function called');
  
  // Using correct field IDs that match the doctor HTML
  const name = document.getElementById('fullName').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const phone = document.getElementById('phone').value.trim();
  const username = document.getElementById('username').value.trim();
  const gender = document.getElementById('gender').value;
  const licenseNumber = document.getElementById('licenseNumber').value.trim();
  const specialization = document.getElementById('specialization').value.trim();

  console.log('Doctor form data:', { name, email, username, phone, gender, licenseNumber, specialization });

  // Validate required fields
  if (!name || !email || !password || !phone || !username || !gender || !licenseNumber || !specialization) {
    alert('Please fill in all required fields');
    return;
  }

  if (password.length < 6) {
    alert('Password must be at least 6 characters long');
    return;
  }

  // Show loading
  const submitButton = document.querySelector('button[type="submit"]');
  if (submitButton) {
    const originalText = submitButton.textContent;
    submitButton.textContent = 'Creating Account...';
    submitButton.disabled = true;
  }

  console.log('Attempting to create doctor account with Firebase Auth...');

  auth.createUserWithEmailAndPassword(email, password)
    .then((userCredential) => {
      console.log('Doctor account created successfully:', userCredential.user.uid);
      const user = userCredential.user;
      
      // Save additional doctor data to Firestore
      console.log('Saving doctor data to Firestore...');
      return db.collection('users').doc(user.uid).set({
        name: name,
        username: username,
        email: email,
        phone: phone,
        gender: gender,
        licenseNumber: licenseNumber,
        specialization: specialization,
        userType: 'doctor',
        isVerified: false, // Doctors need admin verification
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    })
    .then(() => {
      console.log('Doctor data saved to Firestore successfully');
      alert('Registration successful! Welcome to Life Care Portal, Dr. ' + name + '!');
      
      // Store user info in localStorage
      const currentUser = auth.currentUser;
      if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify({
          uid: currentUser.uid,
          email: currentUser.email,
          name: name,
          userType: 'doctor'
        }));
        console.log('Doctor data stored in localStorage');
      }
      
      // Redirect to doctor dashboard
      window.location.href = 'doctor_dashboard.html';
    })
    .catch((error) => {
      console.error('Doctor registration error:', error);
      let errorMessage = 'Registration failed: ';
      
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage += 'This email is already registered. Please use a different email or try logging in.';
          break;
        case 'auth/invalid-email':
          errorMessage += 'Please enter a valid email address.';
          break;
        case 'auth/operation-not-allowed':
          errorMessage += 'Email/Password authentication is not enabled. Please enable it in Firebase Console.';
          break;
        case 'auth/weak-password':
          errorMessage += 'Password is too weak. Please choose a stronger password.';
          break;
        case 'auth/internal-error':
          errorMessage += 'Firebase configuration error. Please check your setup.';
          break;
        default:
          errorMessage += error.message;
      }
      
      alert(errorMessage);
    })
    .finally(() => {
      // Reset button
      if (submitButton) {
        submitButton.textContent = 'Register';
        submitButton.disabled = false;
      }
    });
}

// Check authentication state
auth.onAuthStateChanged((user) => {
  if (user) {
    console.log('User is signed in:', user.uid);
  } else {
    console.log('User is signed out');
  }
});

// Password strength checker function
function checkPasswordStrength() {
  const password = document.getElementById('password').value;
  const strengthBar = document.getElementById('password-bar');
  const strengthFeedback = document.getElementById('password-feedback');
  
  if (!password) {
    strengthBar.style.width = '0%';
    strengthFeedback.textContent = '';
    return;
  }
  
  let strength = 0;
  let feedback = '';
  
  // Check password criteria
  if (password.length >= 8) strength += 25;
  if (password.match(/[a-z]/)) strength += 25;
  if (password.match(/[A-Z]/)) strength += 25;
  if (password.match(/[0-9]/)) strength += 25;
  
  // Update strength bar
  strengthBar.style.width = strength + '%';
  
  // Set color and feedback based on strength
  if (strength < 50) {
    strengthBar.style.backgroundColor = '#ff4444';
    feedback = 'Weak';
  } else if (strength < 75) {
    strengthBar.style.backgroundColor = '#ffaa00';
    feedback = 'Medium';
  } else {
    strengthBar.style.backgroundColor = '#00aa00';
    feedback = 'Strong';
  }
  
  strengthFeedback.textContent = feedback;
}

