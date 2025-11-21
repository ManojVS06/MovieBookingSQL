import { Navigation } from '@/components/Navigation';
import { MovieDetails } from '@/components/movies/MovieDetails';
import { Footer } from '@/components/Footer';

interface MovieDetailsPageProps {
  params: {
    id: string;
  };
}

export default function MovieDetailsPage({ params }: MovieDetailsPageProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <MovieDetails movieId={params.id} />
      <Footer />
    </div>
  );
}