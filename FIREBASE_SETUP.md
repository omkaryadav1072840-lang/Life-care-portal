# Firebase Setup Instructions for Life Care Portal

## 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter project name: `life-care-portal` (or your preferred name)
4. Enable Google Analytics (optional)
5. Click "Create project"

## 2. Enable Authentication

1. In your Firebase project console, click on "Authentication" in the left sidebar
2. Click on "Get started"
3. Go to the "Sign-in method" tab
4. Click on "Email/Password"
5. Enable both "Email/Password" and "Email link (passwordless sign-in)" if desired
6. Click "Save"

## 3. Enable Firestore Database

1. In your Firebase project console, click on "Firestore Database" in the left sidebar
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select a location closest to your users
5. Click "Done"

## 4. Get Firebase Configuration

1. In your Firebase project console, click on the gear icon (⚙️) next to "Project Overview"
2. Select "Project settings"
3. Scroll down to "Your apps" section
4. Click on "Web" icon (</>) to add a web app
5. Enter app nickname: `life-care-portal-web`
6. Check "Also set up Firebase Hosting" (optional)
7. Click "Register app"
8. Copy the firebaseConfig object

## 5. Update firebase-config.js

Replace the placeholder values in `firebase-config.js` with your actual Firebase configuration:

```javascript
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-actual-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "your-actual-sender-id",
  appId: "your-actual-app-id"
};
```

## 6. Test Your Setup

1. Open `homepre.html` in a web browser (preferably using a local server)
2. Click on "Login" to go to the login page
3. Try registering a new patient account
4. Check if the user data is saved in Firestore
5. Try logging in with the registered account
6. Verify that the homepage shows the user's name after login

## 7. Run Locally

### Option 1: Using Python (if you have Python installed)
```bash
cd "c:\Users\yabha\Desktop\new code (2)[1]\new code"
python -m http.server 8000
```
Then open: http://localhost:8000/homepre.html

### Option 2: Using Node.js (if you have Node.js installed)
```bash
cd "c:\Users\yabha\Desktop\new code (2)[1]\new code"
npx http-server
```

### Option 3: Using VS Code Live Server Extension
1. Install "Live Server" extension in VS Code
2. Right-click on `homepre.html`
3. Select "Open with Live Server"

## 8. Security Rules for Firestore (Optional but Recommended)

In Firebase Console > Firestore Database > Rules, update the rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow users to read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Add other rules as needed for appointments, doctors, etc.
  }
}
```

## 9. Features Implemented

✅ **User Registration**: Patients can register with email/password
✅ **User Login**: Email/password authentication
✅ **User Data Storage**: Additional user info saved to Firestore
✅ **Homepage Integration**: Shows logged-in user's name
✅ **Logout Functionality**: Users can logout
✅ **Password Reset**: Users can reset forgotten passwords
✅ **Form Validation**: Basic client-side validation
✅ **Password Strength Checker**: Visual feedback for password strength

## 10. Next Steps (Optional Enhancements)

- Email verification after registration
- Doctor registration and authentication
- User profile management
- Appointment booking with authentication
- Role-based access control (patients vs doctors)
- Enhanced UI notifications instead of alerts

## Troubleshooting

**Common Issues:**

1. **CORS Errors**: Make sure to run the website on a local server, not by opening HTML files directly in browser
2. **Firebase Not Loading**: Check browser console for JavaScript errors
3. **Authentication Fails**: Verify Firebase configuration is correct
4. **Firestore Permission Denied**: Check security rules and user authentication status

## Support

If you encounter any issues:
1. Check browser console for error messages
2. Verify Firebase configuration
3. Ensure all Firebase services are enabled
4. Test with a simple HTML file first to verify Firebase connection