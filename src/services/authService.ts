import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile,
  updateEmail,
  User as FirebaseUser 
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { User } from '../types';

export const authService = {
  // Register new user
  async register(email: string, password: string, name: string, userType: 'customer' | 'photographer', services?: string[]): Promise<User> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      let userData: User | any = {
        id: firebaseUser.uid,
        email: firebaseUser.email!,
        name,
        userType,
        createdAt: new Date()
      };

      // Add photographer-specific fields
      if (userType === 'photographer') {
        userData = {
          ...userData,
          services: services || ['Photography'],
          hourlyRate: 100, // Default rate
          availability: {}
        };
      }
      
      // Save user data to Firestore
      await setDoc(doc(db, 'users', firebaseUser.uid), userData);
      
      return userData;
    } catch (error) {
      throw error;
    }
  },

  // Login user
  async login(email: string, password: string): Promise<User> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      // Get user data from Firestore
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      
      if (!userDoc.exists()) {
        throw new Error('User data not found');
      }
      
      return userDoc.data() as User;
    } catch (error) {
      throw error;
    }
  },

  // Logout user
  async logout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      throw error;
    }
  },

  // Get current user data
  async getCurrentUser(): Promise<User | null> {
    try {
      const firebaseUser = auth.currentUser;
      if (!firebaseUser) return null;
      
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      
      if (!userDoc.exists()) {
        return null;
      }
      
      return userDoc.data() as User;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  },

  async updateUserServices(services: string[]): Promise<void> {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('No authenticated user');
      }

      console.log('Updating user services in Firebase:', user.uid, 'Services:', services);
      await updateDoc(doc(db, 'users', user.uid), {
        services: services
      });
      console.log('User services updated successfully in Firebase');
    } catch (error) {
      console.error('Error updating user services:', error);
      throw error;
    }
  },

  async updateUserHourlyRate(hourlyRate: number): Promise<void> {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('No authenticated user');
      }

      if (hourlyRate < 0) {
        throw new Error('Hourly rate must be a positive number');
      }

      console.log('Updating user hourly rate in Firebase:', user.uid, 'Rate:', hourlyRate);
      await updateDoc(doc(db, 'users', user.uid), {
        hourlyRate: hourlyRate
      });
      console.log('User hourly rate updated successfully in Firebase');
    } catch (error) {
      console.error('Error updating user hourly rate:', error);
      throw error;
    }
  },

  // Change password
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      const user = auth.currentUser;
      if (!user || !user.email) {
        throw new Error('No authenticated user');
      }

      // Re-authenticate user with current password
      const { EmailAuthProvider, reauthenticateWithCredential, updatePassword } = await import('firebase/auth');
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      
      await reauthenticateWithCredential(user, credential);
      
      // Update password
      await updatePassword(user, newPassword);
      
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('wrong-password') || error.message.includes('invalid-credential')) {
          throw new Error('Current password is incorrect');
        }
        if (error.message.includes('weak-password')) {
          throw new Error('New password is too weak');
        }
      }
      throw error;
    }
  },

  // Update profile
  async updateProfile(name: string, email: string): Promise<void> {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('No authenticated user');
      }

      // Update display name in Firebase Auth
      await updateProfile(user, {
        displayName: name
      });

      // Update email if it changed
      if (email !== user.email) {
        await updateEmail(user, email);
      }

      // Update user document in Firestore
      await updateDoc(doc(db, 'users', user.uid), {
        name: name,
        email: email
      });
      
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('email-already-in-use')) {
          throw new Error('This email address is already in use');
        }
        if (error.message.includes('invalid-email')) {
          throw new Error('Invalid email address');
        }
        if (error.message.includes('requires-recent-login')) {
          throw new Error('Please log out and log back in before changing your email');
        }
      }
      throw error;
    }
  }
};