import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  TextInput,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { RootStackParamList, Photographer } from '../../types';
import { bookingService } from '../../services/bookingService';

type Props = NativeStackScreenProps<RootStackParamList, 'CustomerHome'>;

export default function CustomerPhotographersScreen({ navigation }: Props) {
  const [photographers, setPhotographers] = useState<Photographer[]>([]);
  const [filteredPhotographers, setFilteredPhotographers] = useState<Photographer[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedService, setSelectedService] = useState<string>('all');

  useEffect(() => {
    loadPhotographers();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadPhotographers();
    }, [])
  );

  useEffect(() => {
    filterPhotographers();
  }, [photographers, searchQuery, selectedService]);

  const loadPhotographers = async () => {
    setLoading(true);
    try {
      const data = await bookingService.getPhotographers();
      setPhotographers(data);
    } catch (error) {
      console.error('Error loading photographers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterPhotographers = () => {
    let filtered = photographers;

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(photographer =>
        photographer.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by service
    if (selectedService !== 'all') {
      filtered = filtered.filter(photographer =>
        photographer.services?.includes(selectedService)
      );
    }

    setFilteredPhotographers(filtered);
  };

  const getAvailableServices = () => {
    const services = new Set<string>();
    photographers.forEach(photographer => {
      photographer.services?.forEach(service => services.add(service));
    });
    return Array.from(services);
  };

  const ServiceFilter = ({ service, isSelected, onPress }: {
    service: string;
    isSelected: boolean;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={[styles.serviceFilter, isSelected && styles.serviceFilterActive]}
      onPress={onPress}
    >
      <Text style={[styles.serviceFilterText, isSelected && styles.serviceFilterTextActive]}>
        {service === 'all' ? 'All' : service}
      </Text>
    </TouchableOpacity>
  );

  const renderPhotographerItem = ({ item }: { item: Photographer }) => (
    <TouchableOpacity
      style={styles.photographerCard}
      onPress={() => navigation.navigate('BookingForm', { photographerId: item.id })}
    >
      <View style={styles.photographerHeader}>
        <View style={styles.photographerInfo}>
          <Text style={styles.photographerName}>{item.name}</Text>
          <Text style={styles.rateText}>{item.hourlyRate} PHP/hour</Text>
        </View>
        <View style={styles.bookButton}>
          <Feather name="calendar" size={20} color="#007AFF" />
        </View>
      </View>
      
      <View style={styles.servicesContainer}>
        <Text style={styles.servicesLabel}>Services:</Text>
        <View style={styles.servicesTags}>
          {item.services?.map((service, index) => (
            <View key={index} style={styles.serviceTag}>
              <Text style={styles.serviceTagText}>{service}</Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );

  const services = ['all', ...getAvailableServices()];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Find Photographers</Text>
        <Text style={styles.subtitle}>Discover talented photographers near you</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Feather name="search" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search photographers..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Feather name="x" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Service Filters */}
      <View style={styles.filtersContainer}>
        <Text style={styles.filtersTitle}>Services</Text>
        <FlatList
          data={services}
          renderItem={({ item }) => (
            <ServiceFilter
              service={item}
              isSelected={selectedService === item}
              onPress={() => setSelectedService(item)}
            />
          )}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersList}
        />
      </View>

      {/* Photographers List */}
      <View style={styles.listContainer}>
        <View style={styles.listHeader}>
          <Text style={styles.resultsText}>
            {filteredPhotographers.length} photographer{filteredPhotographers.length !== 1 ? 's' : ''} found
          </Text>
        </View>
        
        <FlatList
          data={filteredPhotographers}
          renderItem={renderPhotographerItem}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={loadPhotographers} />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="camera" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No photographers found</Text>
              <Text style={styles.emptySubtext}>
                {searchQuery || selectedService !== 'all' 
                  ? 'Try adjusting your search or filters'
                  : 'Check back later for new photographers'
                }
              </Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  searchContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#333',
  },
  filtersContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filtersTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  filtersList: {
    flexGrow: 0,
  },
  serviceFilter: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
  },
  serviceFilterActive: {
    backgroundColor: '#007AFF',
  },
  serviceFilterText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    textTransform: 'capitalize',
  },
  serviceFilterTextActive: {
    color: '#fff',
  },
  listContainer: {
    flex: 1,
  },
  listHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  resultsText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: 20,
  },
  photographerCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  photographerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  photographerInfo: {
    flex: 1,
  },
  photographerName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  rateText: {
    fontSize: 18,
    color: '#007AFF',
    fontWeight: '600',
  },
  bookButton: {
    backgroundColor: '#E3F2FF',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servicesContainer: {
    marginBottom: 12,
  },
  servicesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  servicesTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  serviceTag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 4,
  },
  serviceTagText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
    textAlign: 'center',
  },
});