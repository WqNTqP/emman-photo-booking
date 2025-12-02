import React from 'react';
import { View, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { RootStackParamList } from '../types';
import { authService } from '../services/authService';

// Import tab screens
import PhotographerOverviewScreen from './photographer/PhotographerOverviewScreen';
import PendingRequestsScreen from './photographer/PendingRequestsScreen';
import ActiveJobsScreen from './photographer/ActiveJobsScreen';
import HistoryScreen from './photographer/HistoryScreen';
import PhotographerProfileScreen from './photographer/PhotographerProfileScreen';

const Tab = createBottomTabNavigator();

type Props = NativeStackScreenProps<RootStackParamList, 'PhotographerHome'>;

export default function PhotographerHomeScreen({ navigation }: Props) {
  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        onPress: async () => {
          await authService.logout();
          // Navigation will happen automatically via App.tsx auth state listener
        },
      },
    ]);
  };

  const HeaderRight = () => (
    <View style={styles.headerRight}>
      <TouchableOpacity 
        onPress={() => navigation.navigate('RecentlyDeleted')} 
        style={styles.headerButton}
      >
        <Feather name="trash-2" size={20} color="#666" />
      </TouchableOpacity>
      <TouchableOpacity onPress={handleLogout} style={styles.headerButton}>
        <Feather name="log-out" size={20} color="#666" />
      </TouchableOpacity>
    </View>
  );

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          if (route.name === 'Overview') {
            iconName = 'home';
          } else if (route.name === 'Requests') {
            iconName = 'inbox';
          } else if (route.name === 'Active') {
            iconName = 'briefcase';
          } else if (route.name === 'History') {
            iconName = 'archive';
          } else if (route.name === 'Profile') {
            iconName = 'user';
          } else {
            iconName = 'circle';
          }

          return <Feather name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#666',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#eee',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerStyle: {
          backgroundColor: '#fff',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3.84,
          elevation: 5,
        },
        headerTitleStyle: {
          fontSize: 18,
          fontWeight: 'bold',
          color: '#333',
        },
        headerRight: () => <HeaderRight />,
      })}
    >
      <Tab.Screen 
        name="Overview" 
        options={{ 
          title: 'Dashboard Overview',
          tabBarLabel: 'Overview'
        }}
      >
        {(props) => <PhotographerOverviewScreen {...props} navigation={navigation} />}
      </Tab.Screen>
      
      <Tab.Screen 
        name="Requests" 
        options={{ 
          title: 'Pending Requests',
          tabBarLabel: 'Requests',
          tabBarBadgeStyle: {
            backgroundColor: '#FF3B30',
            color: '#fff',
            fontSize: 10,
          }
        }}
      >
        {(props) => <PendingRequestsScreen {...props} navigation={navigation} />}
      </Tab.Screen>
      
      <Tab.Screen 
        name="Active" 
        options={{ 
          title: 'Active Jobs',
          tabBarLabel: 'Active Jobs'
        }}
      >
        {(props) => <ActiveJobsScreen {...props} navigation={navigation} />}
      </Tab.Screen>
      
      <Tab.Screen 
        name="History" 
        options={{ 
          title: 'Booking History',
          tabBarLabel: 'History'
        }}
      >
        {(props) => <HistoryScreen {...props} navigation={navigation} />}
      </Tab.Screen>
      
      <Tab.Screen 
        name="Profile" 
        options={{ 
          title: 'Profile',
          tabBarLabel: 'Profile'
        }}
      >
        {(props) => <PhotographerProfileScreen {...props} navigation={navigation} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
    gap: 15,
  },
  headerButton: {
    padding: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});