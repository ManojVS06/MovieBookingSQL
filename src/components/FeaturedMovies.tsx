'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Clock, Calendar } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Movie } from '@/types';
import { apiClient } from '@/lib/api';

export function FeaturedMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      const response = await apiClient.get('/api/movies', {
        params: { limit: 6 }
      });
      setMovies(response.data.movies);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Featured Movies</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-video bg-gray-300 rounded-t-lg" />
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-300 rounded mb-2" />
                  <div className="h-3 bg-gray-300 rounded mb-2" />
                  <div className="h-3 bg-gray-300 rounded w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Featured Movies</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover the latest blockbusters and timeless classics. Book your tickets now for an unforgettable cinematic experience.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {movies.map((movie) => (
            <Card key={movie.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video relative">
                <Image
                  src={movie.poster || 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Movie%20poster%20placeholder%20with%20film%20reel%20and%20popcorn%2C%20professional%20design&image_size=portrait_4_3'}
                  alt={movie.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-2 right-2">
                  <Badge className="bg-yellow-500 text-black">
                    <Star className="h-3 w-3 mr-1" />
                    {movie.rating}
                  </Badge>
                </div>
              </div>
              
              <CardHeader className="pb-3">
                <h3 className="text-lg font-semibold line-clamp-1">{movie.title}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Badge variant="secondary">{movie.genre}</Badge>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {movie.duration} min
                  </span>
                </div>
              </CardHeader>

              <CardContent className="pb-4">
                <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                  {movie.synopsis}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(movie.releaseDate).getFullYear()}
                  </span>
                  <Link href={`/movies/${movie.id}`}>
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                      Book Now
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link href="/movies">
            <Button size="lg" variant="outline">
              View All Movies
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}