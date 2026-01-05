# Firebase Setup Instructions

## Current Issue
The application is failing to connect to Firestore because of missing or incorrect Firebase configuration.

## Steps to Fix:

### 1. Check Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `nursing-examm`
3. Go to Project Settings (gear icon)
4. In the "General" tab, scroll down to "Your apps"
5. Click on the web app or create one if it doesn't exist

### 2. Get Firebase Configuration
Copy the Firebase configuration object that looks like this:
```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "nursing-examm.firebaseapp.com",
  projectId: "nursing-examm",
  storageBucket: "nursing-examm.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};
```

### 3. Create Environment File
Create a `.env` file in the root directory with:
```
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=nursing-examm.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=nursing-examm
VITE_FIREBASE_STORAGE_BUCKET=nursing-examm.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

### 4. Enable Firestore
1. In Firebase Console, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" for now
4. Select a location (closest to your users)

### 5. Enable Storage
1. In Firebase Console, go to "Storage"
2. Click "Get started"
3. Choose "Start in test mode"
4. Select the same location as Firestore

### 6. Set Security Rules (Temporary - for testing)
**Firestore Rules:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // TEMPORARY - change for production
    }
  }
}
```

**Storage Rules:**
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true; // TEMPORARY - change for production
    }
  }
}
```

## Troubleshooting

### Check Browser Console
Open browser developer tools and look for:
- Firebase initialization messages
- Any error messages with codes like `permission-denied`, `not-found`, etc.

### Common Issues:
1. **Project ID mismatch** - Make sure the projectId in config matches your Firebase project
2. **Missing Firestore** - Database not created in Firebase Console
3. **Wrong security rules** - Rules too restrictive for current user
4. **API key issues** - Invalid or missing API key

### Test Connection
The app will log these messages in console:
- ✅ Firebase initialized successfully
- 📊 Project ID: nursing-examm
- 🔥 Firestore: Connected
- 📁 Storage: Connected

If you see errors, check the configuration and Firebase Console settings.
