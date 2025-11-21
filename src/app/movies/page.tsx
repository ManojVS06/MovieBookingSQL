import { Navigation } from '@/components/Navigation';
import { MoviesList } from '@/components/movies/MoviesList';
import { Footer } from '@/components/Footer';

export default function MoviesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Browse Movies</h1>
          <p className="text-gray-600">Discover the latest movies and book your tickets</p>
        </div>
        <MoviesList />
      </div>
      <Footer />
    </div>
  );
}