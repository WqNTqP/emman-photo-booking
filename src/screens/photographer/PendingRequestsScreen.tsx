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
import { Feather } from '@expo/vector-icons';
import { Booking } from '../../types';
import { bookingService } from '../../services/bookingService';
import { authService } from '../../services/authService';

interface Props {
  navigation: any;
}

export default function PendingRequestsScreen({ navigation }: Props) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [photographerRate, setPhotographerRate] = useState<number>(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const user = await authService.getCurrentUser();
      if (user) {
        const photographerBookings = await bookingService.getPhotographerBookings(user.id);
        const pending = photographerBookings.filter(b => b.status === 'pending');
        setBookings(pending);
        
        // Get photographer's hourly rate
        if (user.userType === 'photographer') {
          const photographer = user as any; // Type assertion since we know it's a photographer
          setPhotographerRate(photographer.hourlyRate || 0);
        }
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingAction = async (bookingId: string, action: 'accepted' | 'rejected') => {
    try {
      await bookingService.updateBookingStatus(bookingId, action);
      Alert.alert('Success', `Booking ${action} successfully!`);
      loadData(); // Reload data
    } catch (error) {
      Alert.alert('Error', 'Failed to update booking status');
    }
  };

  const handleSingleDelete = async (bookingId: string) => {
    Alert.alert(
      'Delete Booking',
      'This booking will be moved to Recently Deleted. You can restore it from there if needed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const user = await authService.getCurrentUser();
              if (user) {
                await bookingService.softDeleteBooking(bookingId, user.id);
                loadData();
                Alert.alert('Success', 'Booking moved to Recently Deleted');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete booking');
            }
          },
        },
      ]
    );
  };

  const calculateEstimatedProfit = (startTime: string, endTime: string): number => {
    try {
      // Parse time strings (assuming format "HH:MM")
      const [startHour, startMinute] = startTime.split(':').map(Number);
      const [endHour, endMinute] = endTime.split(':').map(Number);
      
      // Convert to minutes
      const startTotalMinutes = startHour * 60 + startMinute;
      const endTotalMinutes = endHour * 60 + endMinute;
      
      // Calculate duration in hours
      let durationMinutes = endTotalMinutes - startTotalMinutes;
      
      // Handle case where end time is next day (past midnight)
      if (durationMinutes < 0) {
        durationMinutes += 24 * 60; // Add 24 hours in minutes
      }
      
      const durationHours = durationMinutes / 60;
      
      // Calculate estimated profit
      return Math.round(durationHours * photographerRate);
    } catch (error) {
      console.error('Error calculating duration:', error);
      return 0;
    }
  };

  const renderBookingItem = ({ item }: { item: Booking }) => (
    <View style={styles.bookingCard}>
      <View style={styles.bookingHeader}>
        <View style={styles.customerInfo}>
          <Text style={styles.customerName}>{item.customerName}</Text>
          <Text style={styles.bookingId}>#{item.id.slice(-6)}</Text>
        </View>
        <TouchableOpacity
          onPress={() => handleSingleDelete(item.id)}
          style={styles.deleteButton}
        >
          <Feather name="trash-2" size={16} color="#FF3B30" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.bookingDetails}>
        <View style={styles.detailRow}>
          <Feather name="camera" size={16} color="#666" />
          <Text style={styles.serviceText}>{item.service}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Feather name="calendar" size={16} color="#666" />
          <Text style={styles.dateText}>{item.date}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Feather name="clock" size={16} color="#666" />
          <Text style={styles.timeText}>{item.startTime} - {item.endTime}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Feather name="map-pin" size={16} color="#666" />
          <Text style={styles.locationText} numberOfLines={2} ellipsizeMode="tail">{item.location}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Feather name="trending-up" size={16} color="#4CAF50" />
          <Text style={styles.profitText}>Estimated Profit: {calculateEstimatedProfit(item.startTime, item.endTime)} PHP</Text>
        </View>
      </View>
      
      {item.specialRequests && (
        <View style={styles.specialRequests}>
          <Text style={styles.requestsTitle}>Special Requests:</Text>
          <Text style={styles.requestsText}>{item.specialRequests}</Text>
        </View>
      )}

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, styles.rejectButton]}
          onPress={() => handleBookingAction(item.id, 'rejected')}
        >
          <Feather name="x" size={16} color="#fff" />
          <Text style={styles.actionButtonText}>Reject</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.acceptButton]}
          onPress={() => handleBookingAction(item.id, 'accepted')}
        >
          <Feather name="check" size={16} color="#fff" />
          <Text style={styles.actionButtonText}>Accept</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const handleRefresh = () => {
    loadData();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pending Requests</Text>
        <Text style={styles.subtitle}>{bookings.length} requests waiting for your response</Text>
      </View>
      
      <FlatList
        data={bookings}
        renderItem={renderBookingItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="inbox" size={48} color="#ccc" />
            <Text style={styles.emptyTitle}>No pending requests</Text>
            <Text style={styles.emptyText}>New booking requests will appear here</Text>
          </View>
        }
      />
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
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  listContainer: {
    padding: 20,
  },
  bookingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderLeftWidth: 4,
    borderLeftColor: '#FFA500',
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  bookingId: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  deleteButton: {
    padding: 8,
    backgroundColor: '#FFE5E5',
    borderRadius: 8,
  },
  bookingDetails: {
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  serviceText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 10,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
  },
  timeText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
  },
  locationText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
    flex: 1,
  },
  profitText: {
    fontSize: 14,
    color: '#4CAF50',
    marginLeft: 10,
    fontWeight: '600',
  },
  specialRequests: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  requestsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  requestsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 6,
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
  },
  rejectButton: {
    backgroundColor: '#F44336',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
});