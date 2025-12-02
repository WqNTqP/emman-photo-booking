import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, Booking } from '../types';
import { bookingService } from '../services/bookingService';
import { auth } from '../config/firebase';

type Props = NativeStackScreenProps<RootStackParamList, 'RecentlyDeleted'>;

export default function RecentlyDeletedScreen({ navigation }: Props) {
  const [deletedBookings, setDeletedBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedBookings, setSelectedBookings] = useState<string[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  useEffect(() => {
    loadDeletedBookings();
  }, []);

  const loadDeletedBookings = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const bookings = await bookingService.getRecentlyDeletedBookings(user.uid);
      setDeletedBookings(bookings);
    } catch (error) {
      Alert.alert('Error', 'Failed to load recently deleted bookings');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDeletedBookings();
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
    if (selectedBookings.length === deletedBookings.length) {
      setSelectedBookings([]);
    } else {
      setSelectedBookings(deletedBookings.map(booking => booking.id));
    }
  };

  const restoreBooking = async (bookingId: string) => {
    try {
      await bookingService.restoreBooking(bookingId);
      Alert.alert('Success', 'Booking restored successfully');
      loadDeletedBookings();
    } catch (error) {
      Alert.alert('Error', 'Failed to restore booking');
    }
  };

  const permanentlyDeleteBooking = async (bookingId: string) => {
    Alert.alert(
      'Permanent Delete',
      'This action cannot be undone. Are you sure you want to permanently delete this booking?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Permanently',
          style: 'destructive',
          onPress: async () => {
            try {
              await bookingService.permanentDeleteBooking(bookingId);
              Alert.alert('Success', 'Booking permanently deleted');
              loadDeletedBookings();
            } catch (error) {
              Alert.alert('Error', 'Failed to permanently delete booking');
            }
          }
        }
      ]
    );
  };

  const handleBulkRestore = async () => {
    if (selectedBookings.length === 0) return;

    Alert.alert(
      'Restore Bookings',
      `Restore ${selectedBookings.length} booking(s)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          onPress: async () => {
            try {
              const promises = selectedBookings.map(id => bookingService.restoreBooking(id));
              await Promise.all(promises);
              Alert.alert('Success', 'Bookings restored successfully');
              setSelectedBookings([]);
              setIsSelectionMode(false);
              loadDeletedBookings();
            } catch (error) {
              Alert.alert('Error', 'Failed to restore some bookings');
            }
          }
        }
      ]
    );
  };

  const handleBulkPermanentDelete = async () => {
    if (selectedBookings.length === 0) return;

    Alert.alert(
      'Permanent Delete',
      `Permanently delete ${selectedBookings.length} booking(s)? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Permanently',
          style: 'destructive',
          onPress: async () => {
            try {
              const promises = selectedBookings.map(id => bookingService.permanentDeleteBooking(id));
              await Promise.all(promises);
              Alert.alert('Success', 'Bookings permanently deleted');
              setSelectedBookings([]);
              setIsSelectionMode(false);
              loadDeletedBookings();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete some bookings');
            }
          }
        }
      ]
    );
  };

  const formatDate = (dateValue: any): string => {
    if (!dateValue) return 'No date';
    
    try {
      // Handle different date formats
      if (dateValue.toDate) {
        // Firestore Timestamp
        return dateValue.toDate().toLocaleDateString();
      } else if (dateValue instanceof Date) {
        // Date object
        return dateValue.toLocaleDateString();
      } else {
        // String
        return new Date(dateValue).toLocaleDateString();
      }
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid date';
    }
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const renderBookingItem = ({ item }: { item: Booking }) => {
    const isSelected = selectedBookings.includes(item.id);
    const deletedDate = item.deletedAt ? formatDate(item.deletedAt) : '';

    return (
      <TouchableOpacity
        style={[styles.bookingCard, isSelected && styles.selectedCard]}
        onPress={() => {
          if (isSelectionMode) {
            toggleBookingSelection(item.id);
          }
        }}
        onLongPress={() => {
          if (!isSelectionMode) {
            setIsSelectionMode(true);
            toggleBookingSelection(item.id);
          }
        }}
      >
        {isSelectionMode && (
          <View style={styles.checkbox}>
            <Text style={styles.checkboxText}>{isSelected ? '✓' : '○'}</Text>
          </View>
        )}
        
        <View style={styles.bookingInfo}>
          <Text style={styles.service}>{item.service}</Text>
          <Text style={styles.photographer}>with {item.photographerName}</Text>
          <Text style={styles.datetime}>
            {formatDate(item.date)} • {formatTime(item.startTime)} - {formatTime(item.endTime)}
          </Text>
          <Text style={styles.location}>{item.location}</Text>
          <Text style={styles.deletedInfo}>Deleted on {deletedDate}</Text>
        </View>

        {!isSelectionMode && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.restoreButton}
              onPress={() => restoreBooking(item.id)}
            >
              <Text style={styles.restoreButtonText}>Restore</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => permanentlyDeleteBooking(item.id)}
            >
              <Text style={styles.deleteButtonText}>Delete Forever</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Loading recently deleted bookings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Recently Deleted</Text>
        {deletedBookings.length > 0 && (
          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => {
              if (isSelectionMode) {
                setIsSelectionMode(false);
                setSelectedBookings([]);
              } else {
                setIsSelectionMode(true);
              }
            }}
          >
            <Text style={styles.selectButtonText}>
              {isSelectionMode ? 'Cancel' : 'Select'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {isSelectionMode && (
        <View style={styles.bulkActions}>
          <TouchableOpacity
            style={styles.selectAllButton}
            onPress={selectAllBookings}
          >
            <Text style={styles.selectAllButtonText}>
              {selectedBookings.length === deletedBookings.length ? 'Deselect All' : 'Select All'}
            </Text>
          </TouchableOpacity>
          
          {selectedBookings.length > 0 && (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.bulkRestoreButton}
                onPress={handleBulkRestore}
              >
                <Text style={styles.bulkRestoreButtonText}>
                  Restore ({selectedBookings.length})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.bulkDeleteButton}
                onPress={handleBulkPermanentDelete}
              >
                <Text style={styles.bulkDeleteButtonText}>
                  Delete Forever ({selectedBookings.length})
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {deletedBookings.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No recently deleted bookings</Text>
          <Text style={styles.emptySubtext}>
            Deleted bookings will appear here and can be restored within 30 days
          </Text>
        </View>
      ) : (
        <FlatList
          data={deletedBookings}
          renderItem={renderBookingItem}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  selectButton: {
    padding: 5,
  },
  selectButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  bulkActions: {
    backgroundColor: '#fff',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  selectAllButton: {
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  selectAllButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bulkRestoreButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
  },
  bulkRestoreButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  bulkDeleteButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    flex: 1,
  },
  bulkDeleteButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  listContainer: {
    padding: 20,
  },
  bookingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    flexDirection: 'row',
  },
  selectedCard: {
    borderColor: '#007AFF',
    borderWidth: 2,
  },
  checkbox: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  checkboxText: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  bookingInfo: {
    flex: 1,
  },
  service: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  photographer: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  datetime: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  location: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  deletedInfo: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  restoreButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    marginBottom: 5,
  },
  restoreButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
});