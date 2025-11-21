export interface Movie {
  id: string;
  title: string;
  genre: string;
  duration: number;
  releaseDate: string;
  rating: number;
  poster?: string;
  synopsis?: string;
  cast?: string[];
  language: string;
  createdAt: string;
  updatedAt: string;
}

export interface Show {
  id: string;
  movieId: string;
  city: string;
  venue: string;
  showDate: string;
  showTime: string;
  totalSeats: number;
  availableSeats: number;
  price: number;
  createdAt: string;
  updatedAt: string;
  movie?: Movie;
}

export interface Seat {
  id: string;
  showId: string;
  seatNumber: string;
  type: 'regular' | 'premium';
  isAvailable: boolean;
  price: number;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  showId: string;
  seatIds: string[];
  status: 'booked' | 'cancelled';
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  show?: Show;
}

export interface CreateBookingDto {
  showId: string;
  seatIds: string[];
  totalAmount: number;
}

export interface MovieQuery {
  city?: string;
  genre?: string;
  language?: string;
  rating?: number;
  page?: number;
  limit?: number;
}

export interface ShowQuery {
  movieId?: string;
  city?: string;
  date?: string;
}