# Emman's Photo Booking App

A React Native photography booking mobile application built with Expo CLI SDK 54 and Firebase integration. This app allows customers to book photography services and photographers to manage their bookings.

## 📱 Features

### For Customers
- **User Registration & Authentication** - Create account and login securely
- **Browse Photographers** - View available photographers with their rates and services
- **Book Services** - Select photography services, date, time, and location
- **Track Bookings** - Monitor booking status (pending, accepted, rejected, completed)
- **Booking History** - View all past and current bookings

### For Photographers
- **Professional Dashboard** - Overview of pending requests and booking statistics
- **Manage Requests** - Accept or reject booking requests
- **Booking Management** - View all bookings with detailed information
- **Service Listing** - Showcase photography services and hourly rates

## 🚀 Tech Stack

- **Frontend**: React Native with TypeScript
- **Framework**: Expo SDK 54 (Expo Go compatible)
- **Backend**: Firebase
  - Authentication (Email/Password)
  - Firestore Database
- **Navigation**: React Navigation 6
- **Development**: Expo CLI

## 📋 Prerequisites

Before running this application, make sure you have:

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- Expo Go app on your mobile device
- Firebase project set up

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd emman-photo-booking
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Firebase**
   - Follow the detailed guide in `FIREBASE_SETUP.md`
   - Update `src/config/firebase.ts` with your Firebase configuration

4. **Start the development server**
   ```bash
   npx expo start
   ```

5. **Run on your device**
   - Install Expo Go app on your phone
   - Scan the QR code from the terminal
   - The app will load on your device

## 🔧 Configuration

### Firebase Setup

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication with Email/Password
3. Create a Firestore database
4. Add a web app to your Firebase project
5. Copy the configuration to `src/config/firebase.ts`

See `FIREBASE_SETUP.md` for detailed instructions.

### Expo Configuration

The app is configured for SDK 54 to ensure compatibility with Expo Go. Key configuration in `app.json`:

```json
{
  "expo": {
    "name": "Emman's Photo Booking",
    "slug": "emman-photo-booking",
    "version": "1.0.0",
    "sdkVersion": "54.0.0",
    "orientation": "portrait"
  }
}
```

## 📁 Project Structure

```
emman-photo-booking/
├── src/
│   ├── config/
│   │   └── firebase.ts          # Firebase configuration
│   ├── screens/
│   │   ├── LoginScreen.tsx      # User login
│   │   ├── RegisterScreen.tsx   # User registration
│   │   ├── CustomerHomeScreen.tsx    # Customer dashboard
│   │   ├── PhotographerHomeScreen.tsx # Photographer dashboard
│   │   └── BookingFormScreen.tsx     # Booking creation form
│   ├── services/
│   │   ├── authService.ts       # Authentication logic
│   │   └── bookingService.ts    # Booking operations
│   ├── types/
│   │   └── index.ts            # TypeScript definitions
│   └── components/             # Reusable components (future)
├── App.tsx                     # Main app component with navigation
├── app.json                    # Expo configuration
├── package.json               # Dependencies
├── FIREBASE_SETUP.md          # Firebase setup guide
└── README.md                  # This file
```

## 🔐 Authentication Flow

1. **Registration**: Users choose between Customer or Photographer account
2. **Login**: Email/password authentication via Firebase Auth
3. **Navigation**: Users are routed to appropriate dashboard based on account type
4. **Session Management**: Authentication state is persisted across app sessions

## 📊 Data Models

### User
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  userType: 'customer' | 'photographer';
  createdAt: Date;
}
```

### Booking
```typescript
interface Booking {
  id: string;
  customerId: string;
  photographerId: string;
  customerName: string;
  photographerName: string;
  service: string;
  date: string;
  timeSlot: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  location: string;
  specialRequests?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

## 🎯 Usage

### For Customers:
1. Register as a customer
2. Browse available photographers
3. Select a photographer and tap to book
4. Fill out booking form with service, date, time, and location
5. Submit booking request
6. Wait for photographer to accept/reject
7. Track booking status in your dashboard

### For Photographers:
1. Register as a photographer
2. View pending booking requests in dashboard
3. Accept or reject requests based on availability
4. Track all bookings and their statuses
5. Manage your photography business

## 🧪 Testing

To test the app:

1. **Compile Check**: `npx tsc --noEmit`
2. **Start Development Server**: `npx expo start`
3. **Test on Device**: Use Expo Go app to scan QR code
4. **Create Test Accounts**: Register both customer and photographer accounts
5. **Test Booking Flow**: Create and manage bookings

## 📱 Expo Go Compatibility

This app is built with Expo SDK 54, ensuring full compatibility with the Expo Go app. You can test the app on your physical device without needing to build native binaries.

**Supported Platforms:**
- iOS (via Expo Go)
- Android (via Expo Go)
- Web (experimental)

## 🚀 Deployment

### Expo Application Services (EAS)
```bash
# Install EAS CLI
npm install -g eas-cli

# Build for production
eas build --platform all

# Submit to app stores
eas submit --platform all
```

### Expo Updates
```bash
# Push over-the-air updates
expo publish
```

## 🔧 Development Scripts

```bash
# Start development server
npm start

# Start with tunnel (for external access)
npx expo start --tunnel

# Type checking
npx tsc --noEmit

# Clear cache
npx expo start --clear
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues:

1. **"Unable to find expo" error**
   - Run `npm install` to ensure all dependencies are installed
   - Try `npx expo install --fix` to fix version mismatches

2. **Firebase authentication not working**
   - Check Firebase configuration in `src/config/firebase.ts`
   - Verify Firebase Auth is enabled in console
   - Ensure correct API keys and project ID

3. **Metro bundler issues**
   - Clear cache: `npx expo start --clear`
   - Delete node_modules and reinstall: `rm -rf node_modules && npm install`

4. **Expo Go connection issues**
   - Ensure device and computer are on same network
   - Try tunnel mode: `npx expo start --tunnel`

## 📞 Support

For support and questions:
- Check the troubleshooting section above
- Review Firebase setup guide in `FIREBASE_SETUP.md`
- Create an issue in the repository

---

**Built with ❤️ using React Native and Expo**