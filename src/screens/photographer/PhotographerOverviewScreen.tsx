import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Booking } from '../../types';
import { bookingService } from '../../services/bookingService';
import { authService } from '../../services/authService';

interface Props {
  navigation: any;
}

export default function PhotographerOverviewScreen({ navigation }: Props) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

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
        const photographerBookings = await bookingService.getPhotographerBookings(user.id);
        setBookings(photographerBookings);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadData();
  };

  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const acceptedBookings = bookings.filter(b => b.status === 'accepted');
  const completedBookings = bookings.filter(b => b.status === 'completed');
  const rejectedBookings = bookings.filter(b => b.status === 'rejected');

  // Calculate total bookings (pending + accepted + completed)
  const totalBookingsCount = pendingBookings.length + acceptedBookings.length + completedBookings.length;

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={handleRefresh} />
      }
    >
      <View style={styles.content}>
        <Text style={styles.welcomeText}>Welcome back, {currentUser?.name}!</Text>
        
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, styles.pendingCard]}>
              <Feather name="clock" size={24} color="#FFA500" />
              <Text style={styles.statNumber}>{pendingBookings.length}</Text>
              <Text style={styles.statLabel}>Pending Requests</Text>
            </View>
            
            <View style={[styles.statCard, styles.acceptedCard]}>
              <Feather name="check-circle" size={24} color="#4CAF50" />
              <Text style={styles.statNumber}>{acceptedBookings.length}</Text>
              <Text style={styles.statLabel}>Accepted Jobs</Text>
            </View>
            
            <View style={[styles.statCard, styles.completedCard]}>
              <Feather name="star" size={24} color="#2196F3" />
              <Text style={styles.statNumber}>{completedBookings.length}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            
            <View style={[styles.statCard, styles.totalCard]}>
              <Feather name="bar-chart-2" size={24} color="#9C27B0" />
              <Text style={styles.statNumber}>{totalBookingsCount}</Text>
              <Text style={styles.statLabel}>Total Bookings</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('ManageServices')}
          >
            <Feather name="settings" size={20} color="#007AFF" />
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Manage Services</Text>
              <Text style={styles.actionSubtitle}>Update your photography & videography services</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('RecentlyDeleted')}
          >
            <Feather name="trash-2" size={20} color="#FF6B6B" />
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Recently Deleted</Text>
              <Text style={styles.actionSubtitle}>Recover deleted bookings</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          
          {bookings.slice(0, 3).map((booking) => (
            <View key={booking.id} style={styles.activityCard}>
              <View style={styles.activityIcon}>
                <Feather 
                  name={booking.status === 'pending' ? 'clock' : 
                        booking.status === 'accepted' ? 'check' : 
                        booking.status === 'completed' ? 'star' : 'x'} 
                  size={16} 
                  color={booking.status === 'pending' ? '#FFA500' : 
                         booking.status === 'accepted' ? '#4CAF50' : 
                         booking.status === 'completed' ? '#2196F3' : '#F44336'} 
                />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>{booking.service} - {booking.customerName}</Text>
                <Text style={styles.activitySubtitle}>{booking.date} • {booking.status}</Text>
              </View>
            </View>
          ))}
          
          {bookings.length === 0 && (
            <Text style={styles.emptyText}>No recent activity</Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  statsContainer: {
    marginBottom: 30,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  pendingCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#FFA500',
  },
  acceptedCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  completedCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  totalCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#9C27B0',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  actionContent: {
    flex: 1,
    marginLeft: 15,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityContent: {
    flex: 1,
    marginLeft: 15,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  activitySubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    fontStyle: 'italic',
    marginTop: 20,
  },
});