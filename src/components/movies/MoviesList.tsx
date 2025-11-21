'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Star, Clock, Calendar, Search } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Movie } from '@/types';
import { apiClient } from '@/lib/api';

const genres = ['All', 'Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller'];
const languages = ['All', 'English', 'Spanish', 'French', 'German', 'Hindi', 'Chinese'];

export function MoviesList() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    genre: 'All',
    language: 'All',
    rating: 0,
    search: '',
  });

  useEffect(() => {
    fetchMovies();
  }, [filters]);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const params = {
        genre: filters.genre === 'All' ? undefined : filters.genre,
        language: filters.language === 'All' ? undefined : filters.language,
        rating: filters.rating || undefined,
        search: filters.search || undefined,
      };
      
      const response = await apiClient.get('/api/movies', { params });
      setMovies(response.data.movies);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMovies = movies.filter(movie => {
    if (filters.search) {
      return movie.title.toLowerCase().includes(filters.search.toLowerCase()) ||
             movie.genre.toLowerCase().includes(filters.search.toLowerCase());
    }
    return true;
  });

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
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
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="grid md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search movies..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="pl-10"
            />
          </div>
          
          <Select value={filters.genre} onValueChange={(value) => setFilters(prev => ({ ...prev, genre: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Genre" />
            </SelectTrigger>
            <SelectContent>
              {genres.map(genre => (
                <SelectItem key={genre} value={genre}>{genre}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.language} onValueChange={(value) => setFilters(prev => ({ ...prev, language: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
              {languages.map(language => (
                <SelectItem key={language} value={language}>{language}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.rating.toString()} onValueChange={(value) => setFilters(prev => ({ ...prev, rating: parseInt(value) }))}>
            <SelectTrigger>
              <SelectValue placeholder="Min Rating" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Any Rating</SelectItem>
              <SelectItem value="7">7+ Stars</SelectItem>
              <SelectItem value="8">8+ Stars</SelectItem>
              <SelectItem value="9">9+ Stars</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Movies Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredMovies.map((movie) => (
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
              <p className="text-sm text-gray-600 line-clamp-3 mb-3">
                {movie.synopsis}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(movie.releaseDate).getFullYear()}
                </span>
                <Link href={`/movies/${movie.id}`}>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    View Details
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredMovies.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No movies found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}