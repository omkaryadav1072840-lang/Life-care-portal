// Visitor counter functionality
let count = localStorage.getItem('visitCount');

if (!count) {
  count = 1;
} else {
  count = parseInt(count) + 1;
}

localStorage.setItem('visitCount', count);
document.getElementById('visitCount').textContent = count;

// Function to display user information when logged in
function displayUserInfo(user) {
  console.log('Displaying user info for:', user.uid);
  
  // Get user data from Firestore
  if (typeof db !== 'undefined') {
    db.collection('users').doc(user.uid).get()
      .then((doc) => {
        let displayName = user.displayName || 'User';
        let userTitle = '';
        
        if (doc.exists) {
          const userData = doc.data();
          displayName = userData.name || userData.username || displayName;
          
          // Add title based on user type
          if (userData.userType === 'doctor') {
            userTitle = 'Dr. ';
            displayName = userTitle + displayName;
          }
        }
        
        console.log('Display name:', displayName);
        
        // Create dashboard link based on user type
        let dashboardLink = '';
        if (userData.userType === 'doctor') {
          dashboardLink = `<a href="doctor_dashboard.html" style="padding: 4px 8px; background: #329ea8; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px; text-decoration: none; margin-right: 5px;">Doctor Dashboard</a>`;
        } else if (userData.userType === 'patient') {
          dashboardLink = `<a href="patient_dashboard.html" style="padding: 4px 8px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px; text-decoration: none; margin-right: 5px;">My Dashboard</a>`;
        }
        
        // Update the login box to show user info
        const loginBox = document.querySelector('.loginbox');
        if (loginBox) {
          loginBox.innerHTML = `
            <div class="user-info" style="display: flex; align-items: center; gap: 10px;">
              <img class="loginimg" src="img/login.png" alt="User" style="width: 30px; height: 30px;">
              <div style="display: flex; flex-direction: column; align-items: flex-start;">
                <span style="font-size: 12px; color: #666; opacity: 0.8;">Welcome,</span>
                <span style="font-weight: bold; font-size: 14px; color: #000;">${displayName}</span>
              </div>
              <div style="margin-left: 10px;">
                ${dashboardLink}
                <button onclick="logoutUser()" style="padding: 4px 8px; background: #ff4444; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">Logout</button>
              </div>
            </div>
          `;
        }
      })
      .catch((error) => {
        console.error('Error getting user data:', error);
        // Fallback to basic display
        const loginBox = document.querySelector('.loginbox');
        if (loginBox) {
          loginBox.innerHTML = `
            <div class="user-info" style="display: flex; align-items: center; gap: 10px;">
              <span style="color: #000; font-weight: bold;">Welcome, ${user.displayName || user.email || 'User'}!</span>
              <button onclick="logoutUser()" style="padding: 4px 8px; background: #ff4444; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">Logout</button>
            </div>
          `;
        }
      });
  } else {
    // Fallback if Firestore is not available
    const loginBox = document.querySelector('.loginbox');
    if (loginBox) {
      loginBox.innerHTML = `
        <div class="user-info" style="display: flex; align-items: center; gap: 10px;">
          <span style="color: #000; font-weight: bold;">Welcome, ${user.displayName || user.email || 'User'}!</span>
          <button onclick="logoutUser()" style="padding: 4px 8px; background: #ff4444; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">Logout</button>
        </div>
      `;
    }
  }
}

// Function to display login button when user is not logged in
function displayLoginButton() {
  console.log('Displaying login button');
  const loginBox = document.querySelector('.loginbox');
  if (loginBox) {
    loginBox.innerHTML = `
      <a href="loginmiantab.html"><img class="loginimg" src="img/login.png"></a>
      <a href="loginmiantab.html"><h2 class="logintext">Login</h2></a>
    `;
  }
}

// Check authentication state and update UI
function checkAuthState() {
  console.log('Checking auth state...');
  
  if (typeof auth !== 'undefined') {
    auth.onAuthStateChanged((user) => {
      console.log('Auth state changed:', user ? `User logged in: ${user.uid}` : 'No user logged in');
      
      if (user) {
        displayUserInfo(user);
      } else {
        displayLoginButton();
      }
    });
  } else {
    console.error('Firebase auth not available');
    // Check localStorage as fallback
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      try {
        const userData = JSON.parse(currentUser);
        console.log('Found user in localStorage:', userData);
        
        const loginBox = document.querySelector('.loginbox');
        if (loginBox) {
          loginBox.innerHTML = `
            <div class="user-info" style="display: flex; align-items: center; gap: 10px;">
              <span style="color: #000; font-weight: bold;">Welcome, ${userData.name || userData.email || 'User'}!</span>
              <button onclick="clearUserSession()" style="padding: 4px 8px; background: #ff4444; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">Logout</button>
            </div>
          `;
        }
      } catch (error) {
        console.error('Error parsing user data from localStorage:', error);
        displayLoginButton();
      }
    } else {
      displayLoginButton();
    }
  }
}

// Function to clear user session (fallback logout)
function clearUserSession() {
  localStorage.removeItem('currentUser');
  window.location.reload();
}

// Initialize authentication state checking when page loads
document.addEventListener('DOMContentLoaded', function() {
  console.log('HomePage loaded, initializing auth check...');
  
  // Wait a bit for Firebase to load, then check auth state
  setTimeout(() => {
    checkAuthState();
  }, 1000);
  
  // Add search functionality
  const searchForm = document.querySelector('.search-box');
  if (searchForm) {
    searchForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const searchTerm = this.querySelector('input[type="text"]').value.trim();
      if (searchTerm) {
        // Redirect to find doctor page with search term
        window.location.href = `index_find_doctor.html?search=${encodeURIComponent(searchTerm)}`;
      }
    });
  }
});
