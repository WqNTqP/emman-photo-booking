import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { RootStackParamList } from '../types';

// New customer tab screens
import CustomerOverviewScreen from './customer/CustomerOverviewScreen';
import CustomerExploreScreen from './customer/CustomerExploreScreen';
import CustomerBookingsScreen from './customer/CustomerBookingsScreen';
import CustomerRecentlyDeletedScreen from './customer/CustomerRecentlyDeletedScreen';
import CustomerProfileScreen from './customer/CustomerProfileScreen';

const Tab = createBottomTabNavigator();

type Props = NativeStackScreenProps<RootStackParamList, 'CustomerHome'>;

export default function CustomerHomeScreen({ navigation }: Props) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;
          if (route.name === 'Overview') iconName = 'home';
          else if (route.name === 'Explore') iconName = 'search';
          else if (route.name === 'Bookings') iconName = 'calendar';
          else if (route.name === 'Deleted') iconName = 'trash-2';
          else if (route.name === 'Profile') iconName = 'user';
          else iconName = 'circle';
          return <Feather name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#666',
        tabBarStyle: { backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee', height: 60 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Overview" options={{ title: 'Overview' }}>
        {(props) => <CustomerOverviewScreen {...props} navigation={navigation} />}
      </Tab.Screen>
      <Tab.Screen name="Explore" options={{ title: 'Explore' }}>
        {(props) => <CustomerExploreScreen {...props} navigation={navigation} />}
      </Tab.Screen>
      <Tab.Screen name="Bookings" options={{ title: 'My Bookings' }}>
        {(props) => <CustomerBookingsScreen {...props} navigation={navigation} />}
      </Tab.Screen>
      <Tab.Screen name="Deleted" options={{ title: 'Recently Deleted' }}>
        {(props) => <CustomerRecentlyDeletedScreen {...props} navigation={navigation} />}
      </Tab.Screen>
      <Tab.Screen name="Profile" options={{ title: 'Profile' }}>
        {(props) => <CustomerProfileScreen {...props} navigation={navigation} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recentlyDeletedButton: {
    backgroundColor: '#f0f0f0',
    padding: 8,
    borderRadius: 20,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentlyDeletedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  logoutButton: {
    padding: 8,
  },
  logoutText: {
    color: '#007AFF',
    fontSize: 16,
  },
  section: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  photographersList: {
    maxHeight: 120,
  },
  photographerCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginRight: 15,
    width: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  photographerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  rateText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  servicesText: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  bookingCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookingContent: {
    flex: 1,
    padding: 15,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  serviceText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  locationText: {
    fontSize: 14,
    color: '#666',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 6,
    backgroundColor: '#E3F2FF',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButton: {
    padding: 6,
    backgroundColor: '#FFE5E5',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    marginTop: 50,
  },
});