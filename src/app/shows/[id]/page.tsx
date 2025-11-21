import { Navigation } from '@/components/Navigation';
import { SeatSelection } from '@/components/booking/SeatSelection';
import { Footer } from '@/components/Footer';

interface SeatSelectionPageProps {
  params: {
    id: string;
  };
}

export default function SeatSelectionPage({ params }: SeatSelectionPageProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <SeatSelection showId={params.id} />
      <Footer />
    </div>
  );
}