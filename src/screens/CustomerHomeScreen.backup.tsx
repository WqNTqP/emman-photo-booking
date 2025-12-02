import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { RootStackParamList, Booking, Photographer } from '../types';
import { bookingService } from '../services/bookingService';
import { authService } from '../services/authService';

type Props = NativeStackScreenProps<RootStackParamList, 'CustomerHome'>;

export default function CustomerHomeScreen({ navigation }: Props) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [photographers, setPhotographers] = useState<Photographer[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedBookings, setSelectedBookings] = useState<string[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  useEffect(() => {
    loadData();
    getCurrentUserData();
  }, []);

  const getCurrentUserData = async () => {
    const user = await authService.getCurrentUser();
    setCurrentUser(user);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const user = await authService.getCurrentUser();
      if (user) {
        const [userBookings, availablePhotographers] = await Promise.all([
          bookingService.getCustomerBookings(user.id),
          bookingService.getPhotographers(),
        ]);
        setBookings(userBookings);
        setPhotographers(availablePhotographers);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#FFA500';
      case 'accepted':
        return '#4CAF50';
      case 'rejected':
        return '#F44336';
      case 'completed':
        return '#2196F3';
      default:
        return '#666';
    }
  };

  const toggleBookingSelection = (bookingId: string) => {
    setSelectedBookings(prev => {
      if (prev.includes(bookingId)) {
        return prev.filter(id => id !== bookingId);
      } else {
        return [...prev, bookingId];
      }
    });
  };

  const selectAllBookings = () => {
    if (selectedBookings.length === bookings.length) {
      setSelectedBookings([]);
    } else {
      setSelectedBookings(bookings.map(booking => booking.id));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedBookings.length === 0) return;

    Alert.alert(
      'Delete Bookings',
      `Move ${selectedBookings.length} booking(s) to recently deleted?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (!currentUser) return;
              await bookingService.bulkSoftDeleteBookings(selectedBookings, currentUser.id);
              Alert.alert('Success', 'Bookings moved to recently deleted');
              setSelectedBookings([]);
              setIsSelectionMode(false);
              loadData();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete some bookings');
            }
          }
        }
      ]
    );
  };

  const handleSingleDelete = async (bookingId: string) => {
    Alert.alert(
      'Delete Booking',
      'Move this booking to recently deleted?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (!currentUser) return;
              await bookingService.softDeleteBooking(bookingId, currentUser.id);
              Alert.alert('Success', 'Booking moved to recently deleted');
              loadData();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete booking');
            }
          }
        }
      ]
    );
  };

  const renderBookingItem = ({ item }: { item: Booking }) => (
    <View style={styles.bookingCard}>
      <TouchableOpacity
        style={styles.bookingContent}
        onPress={() => navigation.navigate('BookingDetails', { bookingId: item.id })}
      >
        <View style={styles.bookingHeader}>
          <Text style={styles.photographerName}>{item.photographerName}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.serviceText}>{item.service}</Text>
        <Text style={styles.dateText}>{item.date} from {item.startTime} to {item.endTime}</Text>
        <Text style={styles.locationText}>{item.location}</Text>
      </TouchableOpacity>
      
      <View style={styles.actionButtons}>
        {/* Only show edit button for pending bookings */}
        {item.status === 'pending' && (
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate('EditBooking', { bookingId: item.id })}
          >
            <Feather name="edit-2" size={16} color="#007AFF" />
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleSingleDelete(item.id)}
        >
          <Feather name="trash-2" size={16} color="#F44336" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPhotographerItem = ({ item }: { item: Photographer }) => (
    <TouchableOpacity
      style={styles.photographerCard}
      onPress={() => navigation.navigate('BookingForm', { photographerId: item.id })}
    >
      <Text style={styles.photographerName}>{item.name}</Text>
      <Text style={styles.rateText}>${item.hourlyRate}/hour</Text>
      <Text style={styles.servicesText}>
        Services: {item.services?.join(', ') || 'Photography'}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome, {currentUser?.name}!</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            onPress={() => navigation.navigate('RecentlyDeleted')} 
            style={styles.recentlyDeletedButton}
          >
            <Feather name="trash-2" size={20} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Available Photographers</Text>
        <FlatList
          data={photographers}
          renderItem={renderPhotographerItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.photographersList}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Bookings</Text>
        <FlatList
          data={bookings}
          renderItem={renderBookingItem}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={loadData} />
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>No bookings yet. Book a photographer!</Text>
          }
        />
      </View>
    </View>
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