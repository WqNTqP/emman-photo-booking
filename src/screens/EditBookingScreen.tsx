import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Feather } from '@expo/vector-icons';
import { RootStackParamList, Booking, Photographer } from '../types';
import { bookingService } from '../services/bookingService';

const SERVICES = [
  // Photography Services
  'Portrait',
  'Wedding',
  'Event',
  'Product',
  'Family',
  'Corporate',
  // Videography Services  
  'Wedding Video',
  'Event Video',
  'Corporate Video',
  'Music Video',
  'Documentary',
  'Commercial',
];

type Props = NativeStackScreenProps<RootStackParamList, 'EditBooking'>;

export default function EditBookingScreen({ route, navigation }: Props) {
  const { bookingId } = route.params;
  
  const [booking, setBooking] = useState<Booking | null>(null);
  const [photographer, setPhotographer] = useState<Photographer | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    service: '',
    date: '',
    startTime: '',
    endTime: '',
    location: '',
    specialRequests: '',
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  useEffect(() => {
    loadBooking();
  }, []);

  const loadBooking = async () => {
    try {
      const bookingData = await bookingService.getBookingById(bookingId);
      if (bookingData) {
        setBooking(bookingData);
        setFormData({
          service: bookingData.service,
          date: bookingData.date,
          startTime: bookingData.startTime,
          endTime: bookingData.endTime,
          location: bookingData.location,
          specialRequests: bookingData.specialRequests || '',
        });

        // Load photographer data to get their services
        const photographers = await bookingService.getPhotographers();
        const selectedPhotographer = photographers.find(p => p.id === bookingData.photographerId);
        setPhotographer(selectedPhotographer || null);

        // Check if the current service is still available from this photographer
        if (selectedPhotographer && selectedPhotographer.services && 
            !selectedPhotographer.services.includes(bookingData.service)) {
          Alert.alert(
            'Service No Longer Available',
            `The service "${bookingData.service}" is no longer offered by ${selectedPhotographer.name}. Please select a different service.`,
            [{ text: 'OK' }]
          );
          // Clear the service selection so user must choose a new one
          setFormData(prev => ({ ...prev, service: '' }));
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load booking details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (time: string): string => {
    if (!time) return '';
    
    // If already in 12-hour format, return as is
    if (time.includes('AM') || time.includes('PM')) {
      return time;
    }
    
    // Parse 24-hour format
    const [hours, minutes] = time.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return time;
    
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const parseTimeInput = (input: string): string => {
    if (!input.trim()) return '';
    
    // Remove extra spaces and convert to uppercase
    let cleanInput = input.trim().toUpperCase();
    
    // If already properly formatted, return as is
    const properFormat = /^\d{1,2}:\d{2}\s?(AM|PM)$/;
    if (properFormat.test(cleanInput)) {
      return cleanInput;
    }
    
    // Handle various input formats
    const patterns = [
      /^(\d{1,2}):(\d{2})\s?(A|P)M?$/,
      /^(\d{1,2}):(\d{2})$/,  
      /^(\d{1,2})\s?(A|P)M?$/,
      /^(\d{3,4})$/,
    ];
    
    for (const pattern of patterns) {
      const match = cleanInput.match(pattern);
      if (match) {
        let hours: number = 0, minutes: number = 0, period = '';
        
        if (pattern === patterns[0]) { // HH:MM AM/PM
          hours = parseInt(match[1]);
          minutes = parseInt(match[2]);
          period = match[3] === 'A' ? 'AM' : 'PM';
        } else if (pattern === patterns[1]) { // HH:MM (24-hour)
          hours = parseInt(match[1]);
          minutes = parseInt(match[2]);
          period = hours >= 12 ? 'PM' : 'AM';
          if (hours > 12) hours -= 12;
          if (hours === 0) hours = 12;
        } else if (pattern === patterns[2]) { // H AM/PM
          hours = parseInt(match[1]);
          minutes = 0;
          period = match[2] === 'A' ? 'AM' : 'PM';
        } else if (pattern === patterns[3]) { // HHMM
          const timeStr = match[1];
          if (timeStr.length === 3) {
            hours = parseInt(timeStr[0]);
            minutes = parseInt(timeStr.slice(1));
          } else {
            hours = parseInt(timeStr.slice(0, 2));
            minutes = parseInt(timeStr.slice(2));
          }
          period = hours >= 12 ? 'PM' : 'AM';
          if (hours > 12) hours -= 12;
          if (hours === 0) hours = 12;
        }
        
        // Validate time
        if (hours >= 1 && hours <= 12 && minutes >= 0 && minutes <= 59) {
          return `${hours}:${minutes.toString().padStart(2, '0')} ${period}`;
        }
      }
    }
    
    return input; // Return original if no pattern matches
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const formattedDate = selectedDate.toLocaleDateString();
      setFormData({ ...formData, date: formattedDate });
    }
  };

  const onStartTimeChange = (event: any, selectedTime?: Date) => {
    setShowStartTimePicker(false);
    if (selectedTime) {
      const hours = selectedTime.getHours();
      const minutes = selectedTime.getMinutes();
      const period = hours >= 12 ? 'PM' : 'AM';
      const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
      const timeString = `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
      setFormData({ ...formData, startTime: timeString });
    }
  };

  const onEndTimeChange = (event: any, selectedTime?: Date) => {
    setShowEndTimePicker(false);
    if (selectedTime) {
      const hours = selectedTime.getHours();
      const minutes = selectedTime.getMinutes();
      const period = hours >= 12 ? 'PM' : 'AM';
      const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
      const timeString = `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
      setFormData({ ...formData, endTime: timeString });
    }
  };

  const handleSave = async () => {
    if (!formData.service || !formData.date || !formData.startTime || !formData.endTime || !formData.location) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setSaving(true);
    try {
      await bookingService.updateBooking(bookingId, {
        service: formData.service,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        location: formData.location,
        specialRequests: formData.specialRequests,
      });

      Alert.alert('Success', 'Booking updated successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to update booking');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text>Loading booking details...</Text>
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text>Booking not found</Text>
      </View>
    );
  }

  // Only allow editing if booking is still pending
  if (booking.status !== 'pending') {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>This booking can no longer be edited</Text>
        <Text style={styles.statusText}>Status: {booking.status}</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Edit Booking</Text>
        <Text style={styles.subtitle}>Photographer: {booking.photographerName}</Text>

        <Text style={styles.label}>Service *</Text>
        {photographer && (
          <Text style={styles.serviceNote}>
            Available services from {photographer.name}:
          </Text>
        )}
        <View style={styles.serviceContainer}>
          {/* Only show services that the photographer actually provides */}
          {(photographer?.services || SERVICES).filter(service => 
            photographer?.services ? photographer.services.includes(service) : true
          ).map((service) => (
            <TouchableOpacity
              key={service}
              style={[
                styles.serviceButton,
                formData.service === service && styles.serviceButtonActive,
              ]}
              onPress={() => setFormData({ ...formData, service })}
            >
              <Text
                style={[
                  styles.serviceButtonText,
                  formData.service === service && styles.serviceButtonTextActive,
                ]}
              >
                {service}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Date *</Text>
        <TouchableOpacity style={styles.dateInput} onPress={() => setShowDatePicker(true)}>
          <Text style={formData.date ? styles.dateText : styles.placeholder}>
            {formData.date || 'Select date'}
          </Text>
          <Feather name="calendar" size={20} color="#666" />
        </TouchableOpacity>
        
        {showDatePicker && (
          <DateTimePicker
            value={formData.date ? new Date(formData.date) : new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
            minimumDate={new Date()}
          />
        )}

        <Text style={styles.label}>Start Time *</Text>
        <View style={styles.timeInputContainer}>
          <TextInput
            style={styles.timeTextInput}
            value={formData.startTime}
            onChangeText={(text) => setFormData({ ...formData, startTime: text })}
            onBlur={() => setFormData({ ...formData, startTime: parseTimeInput(formData.startTime) })}
            placeholder="e.g., 2:30 PM or 1430"
            placeholderTextColor="#999"
          />
          <TouchableOpacity
            style={styles.timePickerButton}
            onPress={() => setShowStartTimePicker(true)}
          >
            <Feather name="clock" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        {showStartTimePicker && (
          <DateTimePicker
            value={new Date()}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onStartTimeChange}
          />
        )}

        <Text style={styles.label}>End Time *</Text>
        <View style={styles.timeInputContainer}>
          <TextInput
            style={styles.timeTextInput}
            value={formData.endTime}
            onChangeText={(text) => setFormData({ ...formData, endTime: text })}
            onBlur={() => setFormData({ ...formData, endTime: parseTimeInput(formData.endTime) })}
            placeholder="e.g., 5:30 PM or 1730"
            placeholderTextColor="#999"
          />
          <TouchableOpacity
            style={styles.timePickerButton}
            onPress={() => setShowEndTimePicker(true)}
          >
            <Feather name="clock" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        {showEndTimePicker && (
          <DateTimePicker
            value={new Date()}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onEndTimeChange}
          />
        )}

        <Text style={styles.label}>Location *</Text>
        <TextInput
          style={styles.textInput}
          value={formData.location}
          onChangeText={(text) => setFormData({ ...formData, location: text })}
          placeholder="Enter location"
          multiline
        />

        <Text style={styles.label}>Special Requests</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          value={formData.specialRequests}
          onChangeText={(text) => setFormData({ ...formData, specialRequests: text })}
          placeholder="Any special requests or notes..."
          multiline
          numberOfLines={4}
        />

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, styles.saveButton, saving && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.saveButtonText}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 20,
  },
  serviceNote: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  serviceContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  serviceButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  serviceButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  serviceButtonText: {
    color: '#333',
    fontSize: 14,
  },
  serviceButtonTextActive: {
    color: '#fff',
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  placeholder: {
    fontSize: 16,
    color: '#999',
  },
  timeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  timeTextInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  timePickerButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 30,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  errorText: {
    fontSize: 18,
    color: '#F44336',
    textAlign: 'center',
    marginBottom: 10,
  },
  statusText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});