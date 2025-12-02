import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged } from 'firebase/auth';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

import { auth } from './src/config/firebase';
import { authService } from './src/services/authService';
import { RootStackParamList, User } from './src/types';

// Import screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import CustomerHomeScreen from './src/screens/CustomerHomeScreen';
import PhotographerHomeScreen from './src/screens/PhotographerHomeScreen';
import BookingFormScreen from './src/screens/BookingFormScreen';
import BookingDetailsScreen from './src/screens/BookingDetailsScreen';
import EditBookingScreen from './src/screens/EditBookingScreen';
import RecentlyDeletedScreen from './src/screens/RecentlyDeletedScreen';
import ManageServicesScreen from './src/screens/ManageServicesScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userData = await authService.getCurrentUser();
          console.log('User data retrieved:', userData); // Debug log
          setUser(userData);
        } catch (error) {
          console.error('Error getting user data:', error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
        initialRouteName={user ? (user.userType === 'customer' ? 'CustomerHome' : 'PhotographerHome') : 'Login'}
      >
        {user ? (
          // Authenticated screens based on user type
          <>
            {user.userType === 'customer' ? (
              <Stack.Screen name="CustomerHome" component={CustomerHomeScreen} />
            ) : (
              <Stack.Screen name="PhotographerHome" component={PhotographerHomeScreen} />
            )}
            
            {/* Shared screens */}
            <Stack.Screen 
              name="BookingForm" 
              component={BookingFormScreen}
              options={{
                headerShown: true,
                title: 'New Booking',
                headerStyle: {
                  backgroundColor: '#007AFF',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            />
            <Stack.Screen 
              name="BookingDetails" 
              component={BookingDetailsScreen}
              options={{
                headerShown: true,
                title: 'Booking Details',
                headerStyle: {
                  backgroundColor: '#007AFF',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            />
            <Stack.Screen 
              name="EditBooking" 
              component={EditBookingScreen}
              options={{
                headerShown: true,
                title: 'Edit Booking',
                headerStyle: {
                  backgroundColor: '#007AFF',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            />
            <Stack.Screen 
              name="RecentlyDeleted" 
              component={RecentlyDeletedScreen}
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen 
              name="ManageServices" 
              component={ManageServicesScreen}
              options={{
                headerShown: false,
              }}
            />
          </>
        ) : (
          // Authentication screens
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
});
