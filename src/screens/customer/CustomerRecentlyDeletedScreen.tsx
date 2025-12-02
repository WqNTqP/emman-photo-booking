import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, FlatList, RefreshControl, Alert } from 'react-native';
import { Booking } from '../../types';
import { bookingService } from '../../services/bookingService';
import { authService } from '../../services/authService';
import { Feather } from '@expo/vector-icons';

export default function CustomerRecentlyDeletedScreen({ navigation }: any) {
  const [deletedBookings, setDeletedBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);

  const loadDeletedBookings = async () => {
    setLoading(true);
    try {
      const user = await authService.getCurrentUser();
      if (!user) return;
      const bookings = await bookingService.getDeletedBookings(user.id);
      setDeletedBookings(bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeletedBookings();
  }, []);

  const formatDate = (dateValue: any): string => {
    if (!dateValue) return 'Unknown';
    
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
      return 'Invalid Date';
    }
  };

  const restoreBooking = async (bookingId: string) => {
    try {
      await bookingService.restoreBooking(bookingId);
      loadDeletedBookings();
      Alert.alert('Success', 'Booking restored successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to restore booking');
    }
  };

  const permanentlyDelete = async (bookingId: string) => {
    Alert.alert(
      'Permanently Delete',
      'This action cannot be undone. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Forever',
          style: 'destructive',
          onPress: async () => {
            try {
              await bookingService.permanentDeleteBooking(bookingId);
              loadDeletedBookings();
              Alert.alert('Deleted', 'Booking permanently deleted');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete booking');
            }
          }
        }
      ]
    );
  };

  const renderItem = ({ item }: { item: Booking }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.photographerName}</Text>
        <Text style={styles.meta}>{item.service} • {item.date} {item.startTime}</Text>
        <Text style={styles.location}>{item.location}</Text>
        <Text style={styles.deletedDate}>
          Deleted: {formatDate(item.deletedAt)}
        </Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => restoreBooking(item.id)} style={[styles.iconBtn, styles.restoreBtn]}>
          <Feather name="rotate-ccw" size={18} color="#28A745" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => permanentlyDelete(item.id)} style={styles.iconBtn}>
          <Feather name="x" size={18} color="#F44336" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Recently Deleted</Text>
        <Text style={styles.subtitle}>Restore or permanently delete bookings</Text>
      </View>
      
      <FlatList
        data={deletedBookings}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadDeletedBookings} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="trash-2" size={48} color="#CCC" />
            <Text style={styles.emptyText}>No deleted bookings</Text>
            <Text style={styles.emptySubtext}>Deleted bookings will appear here</Text>
          </View>
        }
        contentContainerStyle={deletedBookings.length === 0 ? { flex: 1, justifyContent: 'center' } : { padding: 16 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { padding: 16, paddingTop: 60, paddingBottom: 10 },
  title: { fontSize: 20, fontWeight: '700', color: '#333' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  card: { 
    backgroundColor: '#fff', 
    padding: 12, 
    borderRadius: 10, 
    marginBottom: 10, 
    flexDirection: 'row', 
    alignItems: 'flex-start', 
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B'
  },
  cardContent: { flex: 1, marginRight: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#333' },
  meta: { color: '#666', marginTop: 4 },
  location: { color: '#666', marginTop: 4 },
  deletedDate: { 
    color: '#FF6B6B', 
    fontSize: 12, 
    marginTop: 6, 
    fontStyle: 'italic' 
  },
  actions: { flexDirection: 'row', marginLeft: 8 },
  iconBtn: { padding: 8 },
  restoreBtn: { backgroundColor: '#E8F5E8', borderRadius: 6 },
  emptyContainer: { 
    alignItems: 'center', 
    justifyContent: 'center',
    paddingVertical: 60 
  },
  emptyText: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#999', 
    marginTop: 16 
  },
  emptySubtext: { 
    fontSize: 14, 
    color: '#CCC', 
    marginTop: 8, 
    textAlign: 'center' 
  },
});
