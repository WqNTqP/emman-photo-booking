import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, SafeAreaView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Photographer } from '../../types';
import { bookingService } from '../../services/bookingService';

export default function CustomerExploreScreen({ navigation }: any) {
  const [photographers, setPhotographers] = useState<Photographer[]>([]);
  const [loading, setLoading] = useState(false);

  const loadPhotographers = async () => {
    setLoading(true);
    try {
      const list = await bookingService.getPhotographers();
      setPhotographers(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPhotographers();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadPhotographers();
    }, [])
  );

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push('★');
      } else if (i === fullStars && hasHalfStar) {
        stars.push('☆'); // Half star representation
      } else {
        stars.push('☆');
      }
    }
    return stars.join('');
  };

  const renderItem = ({ item }: { item: Photographer }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('BookingForm', { photographerId: item.id })}
    >
      {/* Header Section */}
      <View style={styles.cardHeader}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{item.name}</Text>
          <View style={styles.ratingContainer}>
            <Text style={styles.rating}>
              {renderStars(item.averageRating || 0)}
            </Text>
            <View style={styles.ratingInfo}>
              <Text style={styles.ratingText}>
                {item.averageRating ? `${item.averageRating.toFixed(1)}` : '0.0'}
              </Text>
              <Text style={styles.ratingCount}>
                ({item.totalRatings || 0} review{(item.totalRatings || 0) !== 1 ? 's' : ''})
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Services Section */}
      <View style={styles.servicesContainer}>
        <Text style={styles.servicesLabel}>Specializes in:</Text>
        <View style={styles.servicesTags}>
          {(item.services || ['Photography']).map((service, index) => (
            <View key={index} style={styles.serviceTag}>
              <Text style={styles.serviceTagText}>{service}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Footer Section */}
      <View style={styles.cardFooter}>
        <View style={styles.priceContainer}>
          <Text style={styles.rate}>{item.hourlyRate} PHP</Text>
          <Text style={styles.rateLabel}>/hour</Text>
        </View>
        <View style={styles.bookButton}>
          <Text style={styles.bookButtonText}>Book Now</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Explore Photographers</Text>
        <FlatList
          data={photographers}
          renderItem={renderItem}
          keyExtractor={(i) => i.id}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={loadPhotographers} />}
          contentContainerStyle={photographers.length === 0 ? { flex: 1, justifyContent: 'center' } : {}}
          ListEmptyComponent={<Text style={styles.empty}>No photographers available</Text>}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { flex: 1, padding: 16, paddingTop: 60 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 12, color: '#333', marginTop: 20 },
  card: { 
    backgroundColor: '#fff', 
    padding: 20, 
    marginBottom: 16, 
    borderRadius: 16, 
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerInfo: {
    flex: 1,
  },
  name: { 
    fontSize: 18, 
    fontWeight: '700', 
    color: '#333',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 14,
    color: '#FFD700',
    marginRight: 6,
  },
  ratingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
  },
  ratingCount: {
    fontSize: 12,
    color: '#666',
  },
  servicesContainer: {
    marginBottom: 16,
  },
  servicesLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  servicesTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  serviceTag: {
    backgroundColor: '#F0F8FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#007AFF20',
  },
  serviceTagText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  rate: { 
    fontSize: 24, 
    fontWeight: '700', 
    color: '#333',
  },
  rateLabel: {
    fontSize: 16,
    color: '#666',
    marginLeft: 2,
  },
  bookButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  empty: { textAlign: 'center', color: '#666' },
});
