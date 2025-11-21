'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, Clock, Calendar, Play } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Movie, Show } from '@/types';
import { apiClient } from '@/lib/api';
import { format } from 'date-fns';

interface MovieDetailsProps {
  movieId: string;
}

export function MovieDetails({ movieId }: MovieDetailsProps) {
  const [movie, setMovie] = useState<Movie | null>(null);
  const [shows, setShows] = useState<Show[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    fetchMovieDetails();
  }, [movieId]);

  useEffect(() => {
    if (movie) {
      fetchShows();
    }
  }, [movie, selectedCity, selectedDate]);

  const fetchMovieDetails = async () => {
    try {
      const response = await apiClient.get(`/api/movies/${movieId}`);
      setMovie(response.data);
    } catch (error) {
      console.error('Error fetching movie details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchShows = async () => {
    try {
      const params = {
        movieId,
        city: selectedCity === 'All' ? undefined : selectedCity,
        date: selectedDate,
      };
      const response = await apiClient.get('/api/shows', { params });
      setShows(response.data.shows);
    } catch (error) {
      console.error('Error fetching shows:', error);
    }
  };

  if (loading || !movie) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-96 bg-gray-300 rounded-lg mb-8" />
          <div className="h-8 bg-gray-300 rounded mb-4 w-1/3" />
          <div className="h-4 bg-gray-300 rounded mb-2" />
          <div className="h-4 bg-gray-300 rounded w-2/3" />
        </div>
      </div>
    );
  }

  const cities = ['All', ...Array.from(new Set(shows.map(show => show.city)))];
  const showsByVenue = shows.reduce((acc, show) => {
    if (!acc[show.venue]) {
      acc[show.venue] = [];
    }
    acc[show.venue].push(show);
    return acc;
  }, {} as Record<string, Show[]>);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Movie Header */}
      <div className="grid lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-1">
          <div className="aspect-video relative rounded-lg overflow-hidden shadow-lg">
            <Image
              src={movie.poster || 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Movie%20poster%20placeholder%20with%20film%20reel%20and%20popcorn%2C%20professional%20design&image_size=portrait_4_3'}
              alt={movie.title}
              fill
              className="object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">{movie.title}</h1>
            <div className="flex items-center gap-4 mb-4">
              <Badge className="bg-yellow-500 text-black">
                <Star className="h-4 w-4 mr-1" />
                {movie.rating}/10
              </Badge>
              <Badge variant="secondary">{movie.genre}</Badge>
              <Badge variant="secondary">{movie.language}</Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <span>{movie.duration} minutes</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span>{new Date(movie.releaseDate).getFullYear()}</span>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-2">Synopsis</h3>
            <p className="text-gray-600 leading-relaxed">{movie.synopsis}</p>
          </div>

          {movie.cast && movie.cast.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Cast</h3>
              <div className="flex flex-wrap gap-2">
                {movie.cast.map((actor, index) => (
                  <Badge key={index} variant="outline">
                    {actor}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Show Times */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <h2 className="text-2xl font-bold mb-6">Show Times</h2>

          {/* Filters */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-2">City</label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full p-2 border rounded-md"
              >
                {cities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full p-2 border rounded-md"
                min={format(new Date(), 'yyyy-MM-dd')}
              />
            </div>
          </div>

          {/* Shows by Venue */}
          {Object.keys(showsByVenue).length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No shows available for the selected criteria.
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(showsByVenue).map(([venue, venueShows]) => (
                <div key={venue} className="border-b pb-6 last:border-b-0">
                  <h3 className="text-lg font-semibold mb-4">{venue}</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {venueShows.map(show => (
                      <Link key={show.id} href={`/shows/${show.id}`}>
                        <Button variant="outline" className="w-full">
                          <div className="text-center">
                            <div className="font-medium">{show.showTime}</div>
                            <div className="text-xs text-gray-500">
                              {show.availableSeats} seats left
                            </div>
                          </div>
                        </Button>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}