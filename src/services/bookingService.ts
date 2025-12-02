import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  query, 
  where, 
  orderBy,
  getDoc 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Booking, Photographer } from '../types';

export const bookingService = {
  // Create new booking
  async createBooking(bookingData: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const booking = {
        ...bookingData,
        status: 'pending' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const docRef = await addDoc(collection(db, 'bookings'), booking);
      return docRef.id;
    } catch (error) {
      throw error;
    }
  },

  // Get bookings for a customer (active only)
  async getCustomerBookings(customerId: string): Promise<Booking[]> {
    try {
      const q = query(
        collection(db, 'bookings'),
        where('customerId', '==', customerId)
        // orderBy('createdAt', 'desc') // Temporarily removed to avoid index requirement
      );
      
      const querySnapshot = await getDocs(q);
      const bookings: Booking[] = [];
      
      querySnapshot.forEach((doc) => {
        const booking = { id: doc.id, ...doc.data() } as Booking;
        // Only include non-deleted bookings
        if (!booking.isDeleted && !booking.isPermanentlyDeleted) {
          bookings.push(booking);
        }
      });
      
      return bookings;
    } catch (error) {
      throw error;
    }
  },

  // Get bookings for a photographer (active only)
  async getPhotographerBookings(photographerId: string): Promise<Booking[]> {
    try {
      const q = query(
        collection(db, 'bookings'),
        where('photographerId', '==', photographerId)
        // orderBy('createdAt', 'desc') // Temporarily removed to avoid index requirement
      );
      
      const querySnapshot = await getDocs(q);
      const bookings: Booking[] = [];
      
      querySnapshot.forEach((doc) => {
        const booking = { id: doc.id, ...doc.data() } as Booking;
        // Only include non-deleted bookings
        if (!booking.isDeleted && !booking.isPermanentlyDeleted) {
          bookings.push(booking);
        }
      });
      
      return bookings;
    } catch (error) {
      throw error;
    }
  },

  // Update booking status
  async updateBookingStatus(bookingId: string, status: Booking['status']): Promise<void> {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status,
        updatedAt: new Date()
      });
    } catch (error) {
      throw error;
    }
  },

  // Get all photographers
  async getPhotographers(): Promise<Photographer[]> {
    try {
      const q = query(
        collection(db, 'users'),
        where('userType', '==', 'photographer')
      );
      
      const querySnapshot = await getDocs(q);
      const photographers: Photographer[] = [];
      
      querySnapshot.forEach((doc) => {
        const photographer = { id: doc.id, ...doc.data() } as Photographer;
        // For photographers without services configured, default to basic photography services
        if (!photographer.services || photographer.services.length === 0) {
          photographer.services = ['Portrait', 'Wedding', 'Event'];
        }
        console.log('Photographer loaded:', photographer.name, 'Services:', photographer.services);
        photographers.push(photographer);
      });
      
      return photographers;
    } catch (error) {
      throw error;
    }
  },

  // Get booking by ID
  async getBookingById(bookingId: string): Promise<Booking | null> {
    try {
      const docRef = doc(db, 'bookings', bookingId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Booking;
      }
      
      return null;
    } catch (error) {
      throw error;
    }
  },

  // Soft delete booking (move to recently deleted)
  async softDeleteBooking(bookingId: string, userId: string): Promise<void> {
    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      await updateDoc(bookingRef, {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy: userId,
        updatedAt: new Date()
      });
    } catch (error) {
      throw error;
    }
  },

  // Bulk soft delete bookings
  async bulkSoftDeleteBookings(bookingIds: string[], userId: string): Promise<void> {
    try {
      const promises = bookingIds.map(id => this.softDeleteBooking(id, userId));
      await Promise.all(promises);
    } catch (error) {
      throw error;
    }
  },

  // Restore booking from recently deleted
  async restoreBooking(bookingId: string): Promise<void> {
    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      await updateDoc(bookingRef, {
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        updatedAt: new Date()
      });
    } catch (error) {
      throw error;
    }
  },

  // Permanently delete booking
  async permanentDeleteBooking(bookingId: string): Promise<void> {
    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      // For permanent deletion, we'll use a flag instead of actually deleting
      // to maintain data integrity (in case of relations)
      await updateDoc(bookingRef, {
        isPermanentlyDeleted: true,
        permanentlyDeletedAt: new Date(),
        updatedAt: new Date()
      });
    } catch (error) {
      throw error;
    }
  },

  // Get recently deleted bookings
  async getRecentlyDeletedBookings(userId: string): Promise<Booking[]> {
    try {
      const q = query(
        collection(db, 'bookings'),
        where('isDeleted', '==', true)
      );
      
      const querySnapshot = await getDocs(q);
      const bookings: Booking[] = [];
      
      querySnapshot.forEach((doc) => {
        const booking = { id: doc.id, ...doc.data() } as Booking;
        // Only show deleted bookings for the user (customer or photographer) that are not permanently deleted
        if ((booking.customerId === userId || booking.photographerId === userId) && 
            !booking.isPermanentlyDeleted) {
          bookings.push(booking);
        }
      });
      
      // Sort by deletedAt on the client side to avoid index requirement
      bookings.sort((a, b) => {
        const getTimestamp = (dateValue: any): number => {
          if (!dateValue) return 0;
          if (dateValue instanceof Date) return dateValue.getTime();
          if (dateValue.toDate) return dateValue.toDate().getTime();
          if (dateValue.seconds) return dateValue.seconds * 1000;
          if (typeof dateValue === 'string' || typeof dateValue === 'number') {
            const date = new Date(dateValue);
            return isNaN(date.getTime()) ? 0 : date.getTime();
          }
          return 0;
        };
        
        const aTime = getTimestamp(a.deletedAt);
        const bTime = getTimestamp(b.deletedAt);
        return bTime - aTime; // Most recent first
      });
      
      return bookings;
    } catch (error) {
      console.error('Error fetching recently deleted bookings:', error);
      throw error;
    }
  },

  // Update booking
  async updateBooking(bookingId: string, updates: Partial<Booking>): Promise<void> {
    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      await updateDoc(bookingRef, {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating booking:', error);
      throw error;
    }
  },

  // Complete booking (mark as completed)
  async completeBooking(bookingId: string): Promise<void> {
    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      await updateDoc(bookingRef, {
        status: 'completed',
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error completing booking:', error);
      throw error;
    }
  },

  // Get active bookings (non-deleted)
  async getActiveBookingsForCustomer(customerId: string): Promise<Booking[]> {
    try {
      const q = query(
        collection(db, 'bookings'),
        where('customerId', '==', customerId)
      );
      
      const querySnapshot = await getDocs(q);
      const bookings: Booking[] = [];
      
      querySnapshot.forEach((doc) => {
        const booking = { id: doc.id, ...doc.data() } as Booking;
        // Filter out deleted bookings on client side
        if (!booking.isDeleted && !booking.isPermanentlyDeleted) {
          bookings.push(booking);
        }
      });
      
      // Sort by createdAt on client side
      return bookings.sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime; // Most recent first
      });
    } catch (error) {
      throw error;
    }
  },

  // Get active bookings for photographer
  async getActiveBookingsForPhotographer(photographerId: string): Promise<Booking[]> {
    try {
      const q = query(
        collection(db, 'bookings'),
        where('photographerId', '==', photographerId)
      );
      
      const querySnapshot = await getDocs(q);
      const bookings: Booking[] = [];
      
      querySnapshot.forEach((doc) => {
        const booking = { id: doc.id, ...doc.data() } as Booking;
        // Filter out deleted bookings on client side
        if (!booking.isDeleted && !booking.isPermanentlyDeleted) {
          bookings.push(booking);
        }
      });
      
      // Sort by createdAt on client side
      return bookings.sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime; // Most recent first
      });
    } catch (error) {
      throw error;
    }
  },

  // Rate a completed booking
  async rateBooking(bookingId: string, rating: number, comment?: string): Promise<void> {
    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      const bookingDoc = await getDoc(bookingRef);
      
      if (!bookingDoc.exists()) {
        throw new Error('Booking not found');
      }
      
      const booking = bookingDoc.data() as Booking;
      
      // Only allow rating if booking is completed and not already rated
      if (booking.status !== 'completed') {
        throw new Error('Can only rate completed bookings');
      }
      
      if (booking.isRated) {
        throw new Error('This booking has already been rated');
      }
      
      // Update the booking with rating
      await updateDoc(bookingRef, {
        rating,
        ratingComment: comment,
        isRated: true,
        ratedAt: new Date(),
        updatedAt: new Date()
      });
      
      // Update photographer's rating statistics
      await this.updatePhotographerRating(booking.photographerId, rating);
      
    } catch (error) {
      throw error;
    }
  },

  // Update photographer's average rating
  async updatePhotographerRating(photographerId: string, newRating: number): Promise<void> {
    try {
      const photographerRef = doc(db, 'users', photographerId);
      const photographerDoc = await getDoc(photographerRef);
      
      if (!photographerDoc.exists()) {
        throw new Error('Photographer not found');
      }
      
      const photographer = photographerDoc.data() as Photographer;
      const currentAverage = photographer.averageRating || 0;
      const currentTotal = photographer.totalRatings || 0;
      const currentBreakdown = photographer.ratingsBreakdown || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      
      // Calculate new average
      const newTotal = currentTotal + 1;
      const newAverage = ((currentAverage * currentTotal) + newRating) / newTotal;
      
      // Update breakdown
      const newBreakdown = { ...currentBreakdown };
      newBreakdown[newRating as keyof typeof newBreakdown]++;
      
      // Update photographer document
      await updateDoc(photographerRef, {
        averageRating: Math.round(newAverage * 10) / 10, // Round to 1 decimal place
        totalRatings: newTotal,
        ratingsBreakdown: newBreakdown
      });
      
    } catch (error) {
      throw error;
    }
  },

  // Get deleted bookings for a customer
  async getDeletedBookings(customerId: string): Promise<Booking[]> {
    try {
      const q = query(
        collection(db, 'bookings'),
        where('customerId', '==', customerId),
        where('isDeleted', '==', true)
      );
      
      const querySnapshot = await getDocs(q);
      const bookings: Booking[] = [];
      
      querySnapshot.forEach((doc) => {
        const booking = { id: doc.id, ...doc.data() } as Booking;
        // Filter out permanently deleted on client side
        if (!booking.isPermanentlyDeleted) {
          bookings.push(booking);
        }
      });
      
      return bookings.sort((a, b) => {
        const getTimestamp = (dateValue: any): number => {
          if (!dateValue) return 0;
          if (dateValue instanceof Date) return dateValue.getTime();
          if (dateValue.toDate) return dateValue.toDate().getTime();
          if (typeof dateValue === 'string' || typeof dateValue === 'number') {
            const date = new Date(dateValue);
            return isNaN(date.getTime()) ? 0 : date.getTime();
          }
          return 0;
        };
        
        const aDate = getTimestamp(a.deletedAt);
        const bDate = getTimestamp(b.deletedAt);
        return bDate - aDate; // Most recently deleted first
      });
    } catch (error) {
      throw error;
    }
  }
};