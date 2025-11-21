import { Navigation } from '@/components/Navigation';
import { BookingConfirmation } from '@/components/booking/BookingConfirmation';
import { Footer } from '@/components/Footer';

interface BookingConfirmationPageProps {
  params: {
    id: string;
  };
}

export default function BookingConfirmationPage({ params }: BookingConfirmationPageProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <BookingConfirmation bookingId={params.id} />
      <Footer />
    </div>
  );
}