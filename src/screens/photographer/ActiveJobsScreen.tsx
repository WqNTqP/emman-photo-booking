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

export default function ActiveJobsScreen({ navigation }: Props) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const user = await authService.getCurrentUser();
      if (user) {
        const photographerBookings = await bookingService.getPhotographerBookings(user.id);
        const accepted = photographerBookings.filter(b => b.status === 'accepted');
        setBookings(accepted);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteBooking = async (bookingId: string) => {
    Alert.alert(
      'Complete Booking',
      'Mark this booking as completed? This indicates that the photo/video session has been finished.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            try {
              await bookingService.completeBooking(bookingId);
              Alert.alert('Success', 'Booking marked as completed!');
              loadData(); // Reload data
            } catch (error) {
              Alert.alert('Error', 'Failed to complete booking');
            }
          },
        },
      ]
    );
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

  const isUpcoming = (dateStr: string, startTime: string) => {
    const bookingDate = new Date(dateStr);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const bookingDay = new Date(bookingDate.getFullYear(), bookingDate.getMonth(), bookingDate.getDate());
    
    if (bookingDay > today) return true;
    if (bookingDay.getTime() === today.getTime()) {
      // Same day, check time
      const [time, period] = startTime.split(' ');
      const [hours, minutes] = time.split(':').map(Number);
      let hour24 = hours;
      if (period === 'PM' && hours !== 12) hour24 += 12;
      if (period === 'AM' && hours === 12) hour24 = 0;
      
      const bookingTime = new Date();
      bookingTime.setHours(hour24, minutes, 0, 0);
      
      return bookingTime > now;
    }
    return false;
  };

  const renderBookingItem = ({ item }: { item: Booking }) => {
    const upcoming = isUpcoming(item.date, item.startTime);
    
    return (
      <View style={[styles.bookingCard, upcoming && styles.upcomingCard]}>
        {upcoming && (
          <View style={styles.upcomingBadge}>
            <Feather name="clock" size={12} color="#fff" />
            <Text style={styles.upcomingText}>UPCOMING</Text>
          </View>
        )}
        
        <TouchableOpacity
          onPress={() => handleSingleDelete(item.id)}
          style={styles.deleteButton}
        >
          <Feather name="trash-2" size={16} color="#FF3B30" />
        </TouchableOpacity>
        
        <View style={styles.bookingHeader}>
          <View style={styles.customerInfo}>
            <Text style={styles.customerName}>{item.customerName}</Text>
            <Text style={styles.bookingId}>#{item.id.slice(-6)}</Text>
          </View>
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
        </View>
        
        {item.specialRequests && (
          <View style={styles.specialRequests}>
            <Text style={styles.requestsTitle}>Special Requests:</Text>
            <Text style={styles.requestsText}>{item.specialRequests}</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.completeButton}
          onPress={() => handleCompleteBooking(item.id)}
        >
          <Feather name="check-circle" size={16} color="#fff" />
          <Text style={styles.completeButtonText}>Mark as Completed</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const handleRefresh = () => {
    loadData();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Active Jobs</Text>
        <Text style={styles.subtitle}>{bookings.length} accepted jobs ready to complete</Text>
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
            <Feather name="briefcase" size={48} color="#ccc" />
            <Text style={styles.emptyTitle}>No active jobs</Text>
            <Text style={styles.emptyText}>Accepted bookings will appear here</Text>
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
    borderLeftColor: '#4CAF50',
    position: 'relative',
  },
  upcomingCard: {
    borderLeftColor: '#FF9800',
  },
  upcomingBadge: {
    position: 'absolute',
    top: 12,
    right: 58,
    backgroundColor: '#FF9800',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    zIndex: 1,
  },
  upcomingText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
    paddingRight: 50,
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
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 2,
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
  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    gap: 6,
  },
  completeButtonText: {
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