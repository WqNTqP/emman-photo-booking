import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  Platform,
  Modal,
  Dimensions,
  KeyboardAvoidingView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { RootStackParamList, Photographer } from '../types';
import { bookingService } from '../services/bookingService';
import { authService } from '../services/authService';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingForm'>;

const { width, height } = Dimensions.get('window');

const SERVICES = [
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

// Time picker now uses custom component instead of predefined slots

export default function BookingFormScreen({ navigation, route }: Props) {
  const { photographerId } = route.params;
  const scrollViewRef = useRef<ScrollView>(null);
  const startTimeInputRef = useRef<View>(null);
  const endTimeInputRef = useRef<View>(null);
  const specialRequestsInputRef = useRef<View>(null);
  const [photographer, setPhotographer] = useState<Photographer | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedStartTime, setSelectedStartTime] = useState({ hour: 9, minute: 0, period: 'AM' });
  const [selectedEndTime, setSelectedEndTime] = useState({ hour: 10, minute: 0, period: 'AM' });
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [startTimeInput, setStartTimeInput] = useState('');
  const [endTimeInput, setEndTimeInput] = useState('');


  const [formData, setFormData] = useState({
    service: '',
    date: '',
    startTime: '',
    endTime: '',
    location: '',
    specialRequests: '',
  });

  useEffect(() => {
    loadPhotographer();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadPhotographer();
    }, [photographerId])
  );

  const loadPhotographer = async () => {
    try {
      const photographers = await bookingService.getPhotographers();
      const selectedPhotographer = photographers.find(p => p.id === photographerId);
      setPhotographer(selectedPhotographer || null);
    } catch (error) {
      console.error('Error loading photographer:', error);
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || new Date();
    setShowDatePicker(Platform.OS === 'ios');
    setSelectedDate(currentDate);
    
    // Format date as YYYY-MM-DD
    const formattedDate = currentDate.toISOString().split('T')[0];
    setFormData({ ...formData, date: formattedDate });
  };

  const showDatePickerModal = () => {
    setShowDatePicker(true);
  };

  const showStartTimePickerModal = () => {
    setShowStartTimePicker(true);
  };

  const showEndTimePickerModal = () => {
    setShowEndTimePicker(true);
  };

  const onStartTimeChange = (hour: number, minute: number, period: 'AM' | 'PM') => {
    setSelectedStartTime({ hour, minute, period });
    
    // Convert to 24-hour format for storage
    let hour24 = hour;
    if (period === 'PM' && hour !== 12) {
      hour24 += 12;
    } else if (period === 'AM' && hour === 12) {
      hour24 = 0;
    }
    
    const formattedTime = `${hour24.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    setFormData({ ...formData, startTime: formattedTime });
    
    // Clear manual input when time picker is used
    setStartTimeInput('');
    
    // Auto-set end time to 3 hours later if not set
    if (!formData.endTime) {
      let endHour24 = hour24 + 3;
      if (endHour24 >= 24) endHour24 -= 24;
      
      let endHour12 = endHour24;
      let endPeriod: 'AM' | 'PM' = 'AM';
      
      if (endHour24 === 0) {
        endHour12 = 12;
      } else if (endHour24 > 12) {
        endHour12 = endHour24 - 12;
        endPeriod = 'PM';
      } else if (endHour24 === 12) {
        endPeriod = 'PM';
      }
      
      const endTime = `${endHour24.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      setSelectedEndTime({ hour: endHour12, minute, period: endPeriod });
      setFormData({ ...formData, startTime: formattedTime, endTime });
      setEndTimeInput(''); // Clear end time input as well
    }
    
    setShowStartTimePicker(false);
  };

  const onEndTimeChange = (hour: number, minute: number, period: 'AM' | 'PM') => {
    setSelectedEndTime({ hour, minute, period });
    
    // Convert to 24-hour format for storage
    let hour24 = hour;
    if (period === 'PM' && hour !== 12) {
      hour24 += 12;
    } else if (period === 'AM' && hour === 12) {
      hour24 = 0;
    }
    
    const formattedTime = `${hour24.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    setFormData({ ...formData, endTime: formattedTime });
    
    // Clear manual input when time picker is used
    setEndTimeInput('');
    
    setShowEndTimePicker(false);
  };

  const formatStartTimeDisplay = () => {
    if (formData.startTime) {
      // Convert 24-hour format to 12-hour format for display
      const [hour24, minute] = formData.startTime.split(':').map(Number);
      let hour12 = hour24;
      let period = 'AM';
      
      if (hour24 === 0) {
        hour12 = 12;
      } else if (hour24 > 12) {
        hour12 = hour24 - 12;
        period = 'PM';
      } else if (hour24 === 12) {
        period = 'PM';
      }
      
      return `${hour12}:${minute.toString().padStart(2, '0')} ${period}`;
    }
    return 'Select Start Time';
  };

  const formatEndTimeDisplay = () => {
    if (formData.endTime) {
      // Convert 24-hour format to 12-hour format for display
      const [hour24, minute] = formData.endTime.split(':').map(Number);
      let hour12 = hour24;
      let period = 'AM';
      
      if (hour24 === 0) {
        hour12 = 12;
      } else if (hour24 > 12) {
        hour12 = hour24 - 12;
        period = 'PM';
      } else if (hour24 === 12) {
        period = 'PM';
      }
      
      return `${hour12}:${minute.toString().padStart(2, '0')} ${period}`;
    }
    return 'Select End Time';
  };

  const [locationAddress, setLocationAddress] = useState('');

  const handleLocationChange = (text: string) => {
    setLocationAddress(text);
    setFormData({ ...formData, location: text });
  };







  const handleSubmit = async () => {
    if (!formData.service || !formData.date || !formData.startTime || !formData.endTime || !formData.location) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    // Check if selected date is not in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      Alert.alert('Error', 'Please select a future date');
      return;
    }

    setLoading(true);
    try {
      const currentUser = await authService.getCurrentUser();
      if (!currentUser || !photographer) {
        Alert.alert('Error', 'Unable to process booking');
        return;
      }

      await bookingService.createBooking({
        customerId: currentUser.id,
        photographerId: photographer.id,
        customerName: currentUser.name,
        photographerName: photographer.name,
        service: formData.service,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        location: formData.location,
        specialRequests: formData.specialRequests,
        status: 'pending',
      });

      Alert.alert('Success', 'Booking request sent successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const scrollToInput = (inputRef: React.RefObject<View | null>) => {
    if (inputRef.current && scrollViewRef.current) {
      inputRef.current.measureLayout(
        scrollViewRef.current as any,
        (x, y, width, height) => {
          scrollViewRef.current?.scrollTo({
            y: y - 150, // Offset to show input above keyboard
            animated: true,
          });
        },
        () => {} // Error callback
      );
    }
  };

  const formatTimeInput = (input: string, allowText: boolean = false) => {
    if (allowText) {
      // Allow letters for AM/PM input
      const cleanInput = input.replace(/[^\d:APMapm\s]/g, '').toUpperCase();
      return cleanInput;
    } else {
      // Numeric only mode - remove all non-numeric characters except existing formatting
      const numbersOnly = input.replace(/[^\d]/g, '');
      
      if (numbersOnly.length === 0) return '';
      if (numbersOnly.length <= 2) {
        // Just hours - validate range
        const hours = parseInt(numbersOnly);
        if (hours > 23) return numbersOnly.slice(0, 1); // Cap invalid hours
        return numbersOnly;
      } else if (numbersOnly.length <= 4) {
        // Hours and minutes
        const hours = parseInt(numbersOnly.slice(0, 2));
        const minutes = parseInt(numbersOnly.slice(2));
        
        // Validate hours (00-23)
        if (hours > 23) return numbersOnly.slice(0, 1);
        
        // Validate minutes (00-59)
        if (numbersOnly.length >= 3) {
          const minuteStr = numbersOnly.slice(2);
          if (parseInt(minuteStr) > 59) {
            return `${numbersOnly.slice(0, 2)}:5`; // Cap minutes at 5X
          }
        }
        
        return `${numbersOnly.slice(0, 2)}:${numbersOnly.slice(2)}`;
      } else {
        // Cap at 4 digits with validation
        const hours = parseInt(numbersOnly.slice(0, 2));
        const minutes = parseInt(numbersOnly.slice(2, 4));
        
        if (hours > 23 || minutes > 59) {
          return formatTimeInput(numbersOnly.slice(0, 3), false);
        }
        
        return `${numbersOnly.slice(0, 2)}:${numbersOnly.slice(2, 4)}`;
      }
    }
  };

  const parseTimeInput = (input: string) => {
    // Handle different input formats: "9:30 AM", "0930", "930am", etc.
    const upperInput = input.toUpperCase().trim();
    
    // Check for AM/PM in input
    const hasAM = upperInput.includes('AM') || upperInput.includes('A');
    const hasPM = upperInput.includes('PM') || upperInput.includes('P');
    
    // Extract numbers and time parts
    const timeRegex = /(\d{1,2}):?(\d{0,2})\s*(AM|PM|A|P)?/i;
    const match = upperInput.match(timeRegex);
    
    if (match) {
      let hours = parseInt(match[1]);
      let minutes = parseInt(match[2] || '0');
      let period = match[3] || '';
      
      // Validate basic ranges
      if (minutes > 59) minutes = 59;
      
      // Handle different hour formats
      if (hours === 0 && !period) {
        // 0XXX format - treat as 24-hour
        hours = 0;
        period = 'AM';
      } else if (hours > 12 && !period) {
        // 13-23 format - convert to 12-hour PM
        hours = hours > 23 ? 23 : hours;
        if (hours > 12) {
          period = 'PM';
        } else if (hours === 12) {
          period = 'PM';
        } else {
          period = 'AM';
        }
      } else if (hours <= 12 && !period) {
        // 1-12 format without AM/PM - default based on context
        period = hasAM ? 'AM' : hasPM ? 'PM' : (hours === 12 ? 'PM' : 'AM');
      }
      
      // Convert to 12-hour format for display
      let displayHour = hours;
      if (hours === 0) {
        displayHour = 12;
        period = period || 'AM';
      } else if (hours > 12) {
        displayHour = hours - 12;
        period = 'PM';
      } else if (hours === 12) {
        period = period || 'PM';
      } else {
        period = period || 'AM';
      }
      
      // Validate final values
      if (displayHour < 1 || displayHour > 12) return null;
      if (minutes < 0 || minutes > 59) return null;
      
      return {
        hour: displayHour,
        minute: minutes,
        period: (period.includes('P') ? 'PM' : 'AM') as 'AM' | 'PM'
      };
    }
    
    return null;
  };



  if (!photographer) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView 
        ref={scrollViewRef}
        style={styles.flex} 
        contentContainerStyle={{ paddingBottom: 40 }} 
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Book with {photographer.name}</Text>
          <Text style={styles.rate}>{photographer.hourlyRate} PHP/hour</Text>
        </View>

      <View style={styles.form}>
        <Text style={styles.label}>Service *</Text>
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
        <TouchableOpacity style={styles.datePickerButton} onPress={showDatePickerModal}>
          <Text style={styles.datePickerText}>
            {formData.date ? formData.date : 'Select Date'}
          </Text>
          <Text style={styles.datePickerIcon}>📅</Text>
        </TouchableOpacity>
        
        {showDatePicker && (
          <DateTimePicker
            testID="dateTimePicker"
            value={selectedDate}
            mode="date"
            is24Hour={true}
            display="default"
            onChange={onDateChange}
            minimumDate={new Date()}
          />
        )}



        {/* Time Inputs with Integrated Clock Icons */}
        <Text style={styles.label}>Start Time *</Text>
        <View ref={startTimeInputRef} style={styles.timeInputWithIcon}>
          <TextInput
            style={styles.timeInputField}
            placeholder="9:30 AM or 0930 or 930am"
            value={startTimeInput || (formatStartTimeDisplay() !== 'Select Start Time' ? formatStartTimeDisplay() : '')}
            onFocus={() => {
              scrollToInput(startTimeInputRef);
              // If showing formatted time, clear it to allow input
              if (formatStartTimeDisplay() !== 'Select Start Time' && !startTimeInput) {
                setStartTimeInput('');
              }
            }}
            keyboardType="default"
            maxLength={8}
            onChangeText={(text) => {
              setStartTimeInput(text);
              const parsed = parseTimeInput(text);
              if (parsed) {
                setSelectedStartTime(parsed);
                
                // Convert to 24-hour format for storage
                let hour24 = parsed.hour;
                if (parsed.period === 'PM' && parsed.hour !== 12) {
                  hour24 += 12;
                } else if (parsed.period === 'AM' && parsed.hour === 12) {
                  hour24 = 0;
                }
                
                const formattedTime = `${hour24.toString().padStart(2, '0')}:${parsed.minute.toString().padStart(2, '0')}`;
                setFormData({ ...formData, startTime: formattedTime });
              }
            }}
            onBlur={() => {
              // Clear input state on blur to show formatted time
              setStartTimeInput('');
            }}
          />
          <TouchableOpacity style={styles.clockIconButton} onPress={showStartTimePickerModal}>
            <Text style={styles.clockIcon}>🕐</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>End Time *</Text>
        <View ref={endTimeInputRef} style={styles.timeInputWithIcon}>
          <TextInput
            style={styles.timeInputField}
            placeholder="12:30 PM or 1230 or 1230pm"
            value={endTimeInput || (formatEndTimeDisplay() !== 'Select End Time' ? formatEndTimeDisplay() : '')}
            onFocus={() => {
              scrollToInput(endTimeInputRef);
              // If showing formatted time, clear it to allow input
              if (formatEndTimeDisplay() !== 'Select End Time' && !endTimeInput) {
                setEndTimeInput('');
              }
            }}
            keyboardType="default"
            maxLength={8}
            onChangeText={(text) => {
              setEndTimeInput(text);
              const parsed = parseTimeInput(text);
              if (parsed) {
                setSelectedEndTime(parsed);
                
                // Convert to 24-hour format for storage
                let hour24 = parsed.hour;
                if (parsed.period === 'PM' && parsed.hour !== 12) {
                  hour24 += 12;
                } else if (parsed.period === 'AM' && parsed.hour === 12) {
                  hour24 = 0;
                }
                
                const formattedTime = `${hour24.toString().padStart(2, '0')}:${parsed.minute.toString().padStart(2, '0')}`;
                setFormData({ ...formData, endTime: formattedTime });
              }
            }}
            onBlur={() => {
              // Clear input state on blur to show formatted time
              setEndTimeInput('');
            }}
          />
          <TouchableOpacity style={styles.clockIconButton} onPress={showEndTimePickerModal}>
            <Text style={styles.clockIcon}>🕐</Text>
          </TouchableOpacity>
        </View>

        {showStartTimePicker && (
          <View style={styles.customTimePicker}>
            <Text style={styles.timePickerTitle}>Select Start Time</Text>
            <View style={styles.timePickerContainer}>
              <View style={styles.timeColumn}>
                <Text style={styles.timeColumnLabel}>Hour</Text>
                <ScrollView style={styles.timeScroll} nestedScrollEnabled={true} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 8 }}>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((hour) => (
                    <TouchableOpacity
                      key={hour}
                      style={[
                        styles.timeOption,
                        selectedStartTime.hour === hour && styles.timeOptionActive,
                      ]}
                      onPress={() => setSelectedStartTime({ ...selectedStartTime, hour })}
                    >
                      <Text
                        style={[
                          styles.timeOptionText,
                          selectedStartTime.hour === hour && styles.timeOptionTextActive,
                        ]}
                      >
                        {hour}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              
              <Text style={styles.timeSeparator}>:</Text>
              
              <View style={styles.timeColumn}>
                <Text style={styles.timeColumnLabel}>Minute</Text>
                <ScrollView style={styles.timeScroll} nestedScrollEnabled={true} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 8 }}>
                  {Array.from({ length: 60 }, (_, i) => i).map((minute) => (
                    <TouchableOpacity
                      key={minute}
                      style={[
                        styles.timeOption,
                        selectedStartTime.minute === minute && styles.timeOptionActive,
                      ]}
                      onPress={() => setSelectedStartTime({ ...selectedStartTime, minute })}
                    >
                      <Text
                        style={[
                          styles.timeOptionText,
                          selectedStartTime.minute === minute && styles.timeOptionTextActive,
                        ]}
                      >
                        {minute.toString().padStart(2, '0')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              
              <View style={styles.timeColumn}>
                <Text style={styles.timeColumnLabel}>AM/PM</Text>
                <ScrollView style={styles.timeScroll} nestedScrollEnabled={true} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 8 }}>
                  {['AM', 'PM'].map((period) => (
                    <TouchableOpacity
                      key={period}
                      style={[
                        styles.timeOption,
                        selectedStartTime.period === period && styles.timeOptionActive,
                      ]}
                      onPress={() => setSelectedStartTime({ ...selectedStartTime, period })}
                    >
                      <Text
                        style={[
                          styles.timeOptionText,
                          selectedStartTime.period === period && styles.timeOptionTextActive,
                        ]}
                      >
                        {period}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
            
            <View style={styles.timePickerActions}>
              <TouchableOpacity
                style={styles.timePickerCancelButton}
                onPress={() => setShowStartTimePicker(false)}
              >
                <Text style={styles.timePickerCancelText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.timePickerConfirmButton}
                onPress={() => onStartTimeChange(selectedStartTime.hour, selectedStartTime.minute, selectedStartTime.period as 'AM' | 'PM')}
              >
                <Text style={styles.timePickerConfirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {showEndTimePicker && (
          <View style={styles.customTimePicker}>
            <Text style={styles.timePickerTitle}>Select End Time</Text>
            <View style={styles.timePickerContainer}>
              <View style={styles.timeColumn}>
                <Text style={styles.timeColumnLabel}>Hour</Text>
                <ScrollView style={styles.timeScroll} nestedScrollEnabled={true} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 8 }}>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((hour) => (
                    <TouchableOpacity
                      key={hour}
                      style={[
                        styles.timeOption,
                        selectedEndTime.hour === hour && styles.timeOptionActive,
                      ]}
                      onPress={() => setSelectedEndTime({ ...selectedEndTime, hour })}
                    >
                      <Text
                        style={[
                          styles.timeOptionText,
                          selectedEndTime.hour === hour && styles.timeOptionTextActive,
                        ]}
                      >
                        {hour}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              
              <Text style={styles.timeSeparator}>:</Text>
              
              <View style={styles.timeColumn}>
                <Text style={styles.timeColumnLabel}>Minute</Text>
                <ScrollView style={styles.timeScroll} nestedScrollEnabled={true} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 8 }}>
                  {Array.from({ length: 60 }, (_, i) => i).map((minute) => (
                    <TouchableOpacity
                      key={minute}
                      style={[
                        styles.timeOption,
                        selectedEndTime.minute === minute && styles.timeOptionActive,
                      ]}
                      onPress={() => setSelectedEndTime({ ...selectedEndTime, minute })}
                    >
                      <Text
                        style={[
                          styles.timeOptionText,
                          selectedEndTime.minute === minute && styles.timeOptionTextActive,
                        ]}
                      >
                        {minute.toString().padStart(2, '0')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              
              <View style={styles.timeColumn}>
                <Text style={styles.timeColumnLabel}>AM/PM</Text>
                <ScrollView style={styles.timeScroll} nestedScrollEnabled={true} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 8 }}>
                  {['AM', 'PM'].map((period) => (
                    <TouchableOpacity
                      key={period}
                      style={[
                        styles.timeOption,
                        selectedEndTime.period === period && styles.timeOptionActive,
                      ]}
                      onPress={() => setSelectedEndTime({ ...selectedEndTime, period })}
                    >
                      <Text
                        style={[
                          styles.timeOptionText,
                          selectedEndTime.period === period && styles.timeOptionTextActive,
                        ]}
                      >
                        {period}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
            
            <View style={styles.timePickerActions}>
              <TouchableOpacity
                style={styles.timePickerCancelButton}
                onPress={() => setShowEndTimePicker(false)}
              >
                <Text style={styles.timePickerCancelText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.timePickerConfirmButton}
                onPress={() => onEndTimeChange(selectedEndTime.hour, selectedEndTime.minute, selectedEndTime.period as 'AM' | 'PM')}
              >
                <Text style={styles.timePickerConfirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <Text style={styles.label}>Event Location *</Text>
        <TextInput
          style={[
            styles.input,
            !locationAddress && styles.inputError
          ]}
          value={locationAddress}
          onChangeText={handleLocationChange}
          placeholder="Enter event address (e.g., 123 Main St, Manila, Philippines)"
          multiline={true}
          numberOfLines={2}
          textAlignVertical="top"
        />
        {!locationAddress && (
          <Text style={styles.errorText}>Please enter event location</Text>
        )}

        <Text style={styles.label}>Special Requests</Text>
        <View ref={specialRequestsInputRef}>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Any special requirements or notes..."
            value={formData.specialRequests}
            onFocus={() => scrollToInput(specialRequestsInputRef)}
            onChangeText={(specialRequests) => setFormData({ ...formData, specialRequests })}
          multiline
          numberOfLines={4}
        />
        </View>

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Send Booking Request</Text>
          )}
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
  flex: {
    flex: 1,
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
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  rate: {
    fontSize: 18,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 15,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  serviceContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  serviceButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    margin: 5,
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
    fontWeight: 'bold',
  },
  timeSlotContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  timeSlotButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    margin: 5,
    minWidth: 80,
    alignItems: 'center',
  },
  timeSlotButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  timeSlotButtonText: {
    color: '#333',
    fontSize: 14,
  },
  timeSlotButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 30,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  datePickerButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  datePickerText: {
    fontSize: 16,
    color: '#333',
  },
  datePickerIcon: {
    fontSize: 20,
  },
  timePickerButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  timePickerText: {
    fontSize: 16,
    color: '#333',
  },
  timePickerIcon: {
    fontSize: 20,
  },
  customTimePicker: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  timePickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
    color: '#333',
  },
  timePickerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  timeColumn: {
    alignItems: 'center',
    flex: 1,
  },
  timeColumnLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  timeScroll: {
    maxHeight: 180,
    width: '100%',
  },
  timeOption: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginVertical: 2,
    borderRadius: 8,
    alignItems: 'center',
  },
  timeOptionActive: {
    backgroundColor: '#007AFF',
  },
  timeOptionText: {
    fontSize: 16,
    color: '#333',
  },
  timeOptionTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  timeSeparator: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 20,
  },
  timePickerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timePickerCancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    marginRight: 10,
  },
  timePickerCancelText: {
    color: '#666',
    fontSize: 16,
  },
  timePickerConfirmButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    marginLeft: 10,
  },
  timePickerConfirmText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Location Picker Styles
  locationPickerButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  locationPickerText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  locationPickerIcon: {
    fontSize: 20,
  },

  inputError: {
    borderColor: '#FF6B6B',
    borderWidth: 1,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 14,
    marginTop: 5,
  },

  timeInputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
    marginBottom: 15,
  },
  timeInputField: {
    flex: 1,
    padding: 15,
    fontSize: 16,
    color: '#333',
  },
  timeInputFieldError: {
    borderColor: '#ff4444',
    backgroundColor: '#fff5f5',
  },
  clockIconButton: {
    padding: 15,
    paddingLeft: 10,
  },
  clockIcon: {
    fontSize: 20,
    color: '#007AFF',
  },
});