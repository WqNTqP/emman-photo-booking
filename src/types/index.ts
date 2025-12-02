export interface User {
  id: string;
  email: string;
  name: string;
  userType: 'customer' | 'photographer';
  createdAt: Date;
  services?: string[]; // Optional for customers, required for photographers
}

export interface Photographer extends User {
  userType: 'photographer';
  services: string[];
  hourlyRate: number;
  availability: {
    [date: string]: {
      available: boolean;
      timeSlots: string[];
    };
  };
  // Rating statistics
  averageRating?: number; // Calculated from all completed bookings
  totalRatings?: number; // Number of ratings received
  ratingsBreakdown?: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export interface Customer extends User {
  userType: 'customer';
  phone?: string;
}

export interface Booking {
  id: string;
  customerId: string;
  photographerId: string;
  customerName: string;
  photographerName: string;
  service: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  location: string;
  specialRequests?: string;
  createdAt: Date;
  updatedAt: Date;
  // Rating system fields
  rating?: number; // 1-5 stars, only available after completion
  ratingComment?: string; // Optional comment with the rating
  isRated?: boolean; // Track if customer has rated this booking
  ratedAt?: Date; // When the rating was given
  // Soft deletion fields
  isDeleted?: boolean;
  deletedAt?: Date;
  deletedBy?: string; // userId who deleted it
  isPermanentlyDeleted?: boolean;
  permanentlyDeletedAt?: Date;
}

export interface PhotoService {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  duration: number; // in hours
}

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  CustomerHome: undefined;
  PhotographerHome: undefined;
  BookingForm: { photographerId: string };
  BookingDetails: { bookingId: string };
  EditBooking: { bookingId: string };
  RecentlyDeleted: undefined;
  Profile: undefined;
  ManageServices: undefined;
};