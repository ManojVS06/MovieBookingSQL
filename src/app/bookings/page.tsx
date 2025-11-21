import { Navigation } from '@/components/Navigation';
import { BookingHistory } from '@/components/booking/BookingHistory';
import { Footer } from '@/components/Footer';

export default function BookingsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">My Bookings</h1>
          <p className="text-gray-600">View and manage your movie bookings</p>
        </div>
        <BookingHistory />
      </div>
      <Footer />
    </div>
  );
}