# Firebase Setup Guide for Emman's Photo Booking App

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name: "emman-photo-booking"
4. Enable Google Analytics (optional)
5. Click "Create project"

## Step 2: Enable Authentication

1. In Firebase Console, go to "Authentication" > "Sign-in method"
2. Enable "Email/Password" provider
3. Click "Save"

## Step 3: Create Firestore Database

1. Go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select your preferred location
5. Click "Done"

## Step 4: Add Web App to Firebase Project

1. In Project Overview, click the web icon (</>)
2. Enter app nickname: "emman-photo-booking-app"
3. Check "Also set up Firebase Hosting" (optional)
4. Click "Register app"
5. Copy the Firebase configuration object

## Step 5: Update Firebase Config

1. Open `src/config/firebase.ts`
2. Replace the placeholder config with your actual Firebase config:

```typescript
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-actual-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "your-actual-sender-id",
  appId: "your-actual-app-id"
};
```

## Step 6: Set Up Firestore Security Rules (Optional for Development)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Bookings can be read/written by customer or photographer involved
    match /bookings/{bookingId} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == resource.data.customerId || 
         request.auth.uid == resource.data.photographerId);
      allow create: if request.auth != null;
    }
  }
}
```

## Step 7: Test the Setup

1. Run the app with `npx expo start`
2. Register a new account
3. Try logging in and out
4. Check Firebase Console to see if users are being created

## Firestore Collections Structure

### users
```
users/{userId}
- id: string
- email: string
- name: string
- userType: 'customer' | 'photographer'
- createdAt: timestamp
- services?: string[] (for photographers)
- hourlyRate?: number (for photographers)
```

### bookings
```
bookings/{bookingId}
- id: string
- customerId: string
- photographerId: string
- customerName: string
- photographerName: string
- service: string
- date: string
- timeSlot: string
- status: 'pending' | 'accepted' | 'rejected' | 'completed'
- location: string
- specialRequests?: string
- createdAt: timestamp
- updatedAt: timestamp
```