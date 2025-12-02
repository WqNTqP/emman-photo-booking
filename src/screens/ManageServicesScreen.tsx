import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Switch,
  TextInput,
  Modal,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { RootStackParamList } from '../types';
import { authService } from '../services/authService';

type Props = NativeStackScreenProps<RootStackParamList, 'ManageServices'>;

const ALL_SERVICES = [
  // Photography Services
  'Portrait Photography',
  'Wedding Photography',
  'Event Photography',
  'Product Photography',
  'Family Photography',
  'Graduation Photography',
  // Videography Services
  'Wedding Videography',
  'Event Videography',
  'Corporate Videography',
  'Music Video Production',
  'Documentary Videography',
  'Commercial Videography',
  'Social Media Video Content',
];

export default function ManageServicesScreen({ navigation }: Props) {
  const [currentServices, setCurrentServices] = useState<string[]>([]);
  const [currentRate, setCurrentRate] = useState<number>(100);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [tempRate, setTempRate] = useState<string>('');

  useEffect(() => {
    loadCurrentServices();
  }, []);

  const loadCurrentServices = async () => {
    try {
      const user = await authService.getCurrentUser();
      if (user) {
        if (user.services) {
          setCurrentServices(user.services);
        }
        if (user.userType === 'photographer') {
          const photographer = user as any; // Type assertion since we know it's a photographer
          setCurrentRate(photographer.hourlyRate || 100);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load current services');
    } finally {
      setLoading(false);
    }
  };

  const toggleService = (service: string) => {
    setCurrentServices(prev => {
      if (prev.includes(service)) {
        return prev.filter(s => s !== service);
      } else {
        return [...prev, service];
      }
    });
  };

  const saveServices = async () => {
    if (currentServices.length === 0) {
      Alert.alert('Error', 'Please select at least one service');
      return;
    }

    setSaving(true);
    try {
      console.log('Updating services to:', currentServices);
      await authService.updateUserServices(currentServices);
      console.log('Services updated successfully');
      Alert.alert('Success', 'Services updated successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to update services');
    } finally {
      setSaving(false);
    }
  };

  const openRateModal = () => {
    setTempRate(currentRate.toString());
    setShowRateModal(true);
  };

  const closeRateModal = () => {
    setShowRateModal(false);
    setTempRate('');
  };

  const saveRate = async () => {
    const rate = parseFloat(tempRate);
    
    if (isNaN(rate) || rate <= 0) {
      Alert.alert('Error', 'Please enter a valid positive number for the hourly rate');
      return;
    }

    if (rate > 10000) {
      Alert.alert('Error', 'Hourly rate seems too high. Please enter a reasonable amount.');
      return;
    }

    try {
      await authService.updateUserHourlyRate(rate);
      setCurrentRate(rate);
      setShowRateModal(false);
      Alert.alert('Success', 'Hourly rate updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update hourly rate');
    }
  };

  const getCategoryServices = (category: 'Photography' | 'Videography') => {
    return ALL_SERVICES.filter(service => 
      category === 'Photography' ? service.includes('Photography') : service.includes('Videography')
    );
  };

  const renderServiceToggle = (service: string) => (
    <View key={service} style={styles.serviceItem}>
      <Text style={styles.serviceName}>{service}</Text>
      <Switch
        value={currentServices.includes(service)}
        onValueChange={() => toggleService(service)}
        trackColor={{ false: '#E0E0E0', true: '#007AFF' }}
        thumbColor={currentServices.includes(service) ? '#fff' : '#f4f3f4'}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading services...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backButton}
        >
          <Feather name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Manage Services</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.description}>
          Manage your services and hourly rate. Customers will see this information when booking.
        </Text>

        {/* Hourly Rate Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hourly Rate</Text>
          <TouchableOpacity style={styles.rateContainer} onPress={openRateModal}>
            <View style={styles.rateInfo}>
              <Text style={styles.rateLabel}>Current Rate</Text>
              <Text style={styles.rateValue}>{currentRate} PHP/hour</Text>
            </View>
            <Feather name="edit-2" size={20} color="#007AFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Photography Services</Text>
          {getCategoryServices('Photography').map(renderServiceToggle)}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Videography Services</Text>
          {getCategoryServices('Videography').map(renderServiceToggle)}
        </View>

        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>Selected Services: {currentServices.length}</Text>
          {currentServices.map(service => (
            <Text key={service} style={styles.summaryItem}>• {service}</Text>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={saveServices}
          disabled={saving}
        >
          <Text style={styles.saveButtonText}>
            {saving ? 'Saving...' : 'Save Services'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Rate Edit Modal */}
      <Modal
        visible={showRateModal}
        transparent
        animationType="slide"
        onRequestClose={closeRateModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Hourly Rate</Text>
              <TouchableOpacity onPress={closeRateModal}>
                <Feather name="x" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>Hourly Rate (PHP)</Text>
              <TextInput
                style={styles.rateInput}
                value={tempRate}
                onChangeText={setTempRate}
                placeholder="Enter hourly rate"
                keyboardType="numeric"
                selectTextOnFocus
              />
              <Text style={styles.inputHint}>
                Enter your hourly rate in Philippine Pesos (PHP)
              </Text>
            </View>
            
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelButton} onPress={closeRateModal}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmButton} onPress={saveRate}>
                <Text style={styles.confirmButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  backButton: {
    padding: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 34, // Same width as back button
  },
  content: {
    flex: 1,
    padding: 20,
  },
  description: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    lineHeight: 22,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  serviceName: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  summary: {
    backgroundColor: '#E8F4FD',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 10,
  },
  summaryItem: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  footer: {
    padding: 20,
    backgroundColor: '#fff',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Rate section styles
  rateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  rateInfo: {
    flex: 1,
  },
  rateLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  rateValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  rateInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  inputHint: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    lineHeight: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  confirmButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});