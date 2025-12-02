import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, Alert, SafeAreaView } from 'react-native';
import { Booking } from '../../types';
import { bookingService } from '../../services/bookingService';
import { authService } from '../../services/authService';
import { Feather } from '@expo/vector-icons';
import { StarRating } from '../../components/StarRating';

export default function CustomerBookingsScreen({ navigation }: any) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const user = await authService.getCurrentUser();
      if (!user) return;
      const list = await bookingService.getCustomerBookings(user.id);
      setBookings(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const confirmDelete = (bookingId: string) => {
    Alert.alert('Delete Booking', 'Move this booking to recently deleted?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        const user = await authService.getCurrentUser();
        if (!user) return;
        await bookingService.softDeleteBooking(bookingId, user.id);
        loadBookings();
      }}
    ]);
  };

  const openRatingModal = (booking: Booking) => {
    setSelectedBooking(booking);
    setRatingModalVisible(true);
  };

  const handleRatingSubmit = async (rating: number, comment?: string) => {
    if (!selectedBooking) return;
    
    try {
      await bookingService.rateBooking(selectedBooking.id, rating, comment);
      loadBookings(); // Refresh to show the rating was submitted
      Alert.alert('Thank you!', 'Your rating has been submitted successfully.');
    } catch (error) {
      console.error('Error submitting rating:', error);
      Alert.alert('Error', 'Failed to submit rating. Please try again.');
    }
  };

  const renderItem = ({ item }: { item: Booking }) => (
    <View style={styles.card}>
      <TouchableOpacity style={styles.cardContent} onPress={() => navigation.navigate('BookingDetails', { bookingId: item.id })}>
        <Text style={styles.cardTitle} numberOfLines={1} ellipsizeMode="tail">{item.photographerName}</Text>
        <Text style={styles.meta} numberOfLines={1} ellipsizeMode="tail">{item.service} • {item.date} {item.startTime}</Text>
        <Text style={styles.location} numberOfLines={2} ellipsizeMode="tail">{item.location}</Text>
        {item.status === 'completed' && item.isRated && (
          <View style={styles.ratedContainer}>
            <Feather name="star" size={14} color="#FFD700" />
            <Text style={styles.ratedText}>Rated {item.rating}/5</Text>
          </View>
        )}
      </TouchableOpacity>
      <View style={styles.actions}>
        {item.status === 'pending' && (
          <TouchableOpacity onPress={() => navigation.navigate('EditBooking', { bookingId: item.id })} style={styles.iconBtn}>
            <Feather name="edit-2" size={18} color="#007AFF" />
          </TouchableOpacity>
        )}
        {item.status === 'completed' && !item.isRated && (
          <TouchableOpacity onPress={() => openRatingModal(item)} style={[styles.iconBtn, styles.rateBtn]}>
            <Feather name="star" size={18} color="#FFD700" />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => confirmDelete(item.id)} style={styles.iconBtn}>
          <Feather name="trash-2" size={18} color="#F44336" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Bookings</Text>
      </View>
      <FlatList
        data={bookings}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadBookings} />}
        ListEmptyComponent={<Text style={styles.empty}>You have no bookings yet.</Text>}
        contentContainerStyle={styles.content}
      />
      
      {selectedBooking && (
        <StarRating
          visible={ratingModalVisible}
          onClose={() => setRatingModalVisible(false)}
          onSubmit={handleRatingSubmit}
          photographerName={selectedBooking.photographerName}
          bookingService={selectedBooking.service}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { padding: 16, paddingTop: 60, paddingBottom: 10 },
  title: { fontSize: 20, fontWeight: '700', color: '#333' },
  content: { padding: 12 },
  card: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'flex-start', elevation: 2 },
  cardContent: { flex: 1, marginRight: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#333' },
  meta: { color: '#666', marginTop: 4 },
  location: { color: '#666', marginTop: 4 },
  actions: { flexDirection: 'row', marginLeft: 8 },
  iconBtn: { padding: 8 },
  rateBtn: { backgroundColor: '#FFF8DC', borderRadius: 6 },
  ratedContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#F0F8FF',
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  ratedText: { 
    fontSize: 12, 
    color: '#007AFF', 
    marginLeft: 4,
    fontWeight: '600',
  },
  empty: { textAlign: 'center', color: '#666', marginTop: 40 }
});
