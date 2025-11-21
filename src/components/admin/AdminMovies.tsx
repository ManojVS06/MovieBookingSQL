'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { toast } from 'sonner';
import { Movie } from '@/types';
import { apiClient } from '@/lib/api';
import { Plus, Edit, Trash2, Star, Clock } from 'lucide-react';
import Image from 'next/image';

export function AdminMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    genre: '',
    duration: 0,
    releaseDate: '',
    rating: 0,
    poster: '',
    synopsis: '',
    cast: '',
    language: '',
  });

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/movies', {
        params: { limit: 100 }
      });
      setMovies(response.data.movies);
    } catch (error) {
      console.error('Error fetching movies:', error);
      toast.error('Failed to load movies');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const movieData = {
        ...formData,
        cast: formData.cast.split(',').map(actor => actor.trim()),
        releaseDate: new Date(formData.releaseDate).toISOString(),
      };

      if (editingMovie) {
        await apiClient.put(`/api/movies/${editingMovie.id}`, movieData);
        toast.success('Movie updated successfully');
      } else {
        await apiClient.post('/api/movies', movieData);
        toast.success('Movie created successfully');
      }

      setIsDialogOpen(false);
      setEditingMovie(null);
      resetForm();
      fetchMovies();
    } catch (error) {
      console.error('Error saving movie:', error);
      toast.error('Failed to save movie');
    }
  };

  const handleEdit = (movie: Movie) => {
    setEditingMovie(movie);
    setFormData({
      title: movie.title,
      genre: movie.genre,
      duration: movie.duration,
      releaseDate: new Date(movie.releaseDate).toISOString().split('T')[0],
      rating: movie.rating,
      poster: movie.poster || '',
      synopsis: movie.synopsis || '',
      cast: movie.cast?.join(', ') || '',
      language: movie.language,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (movieId: string) => {
    if (!confirm('Are you sure you want to delete this movie?')) {
      return;
    }

    try {
      await apiClient.delete(`/api/movies/${movieId}`);
      toast.success('Movie deleted successfully');
      fetchMovies();
    } catch (error) {
      console.error('Error deleting movie:', error);
      toast.error('Failed to delete movie');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      genre: '',
      duration: 0,
      releaseDate: '',
      rating: 0,
      poster: '',
      synopsis: '',
      cast: '',
      language: '',
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Movies</h1>
          <Button disabled>
            <Plus className="mr-2 h-4 w-4" />
            Add Movie
          </Button>
        </div>
        <Card>
          <CardContent className="p-8">
            <div className="animate-pulse space-y-4">
              <div className="h-10 bg-gray-300 rounded" />
              <div className="h-10 bg-gray-300 rounded" />
              <div className="h-10 bg-gray-300 rounded" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Manage Movies</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingMovie(null); resetForm(); }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Movie
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingMovie ? 'Edit Movie' : 'Add New Movie'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Title</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Genre</label>
                  <Input
                    value={formData.genre}
                    onChange={(e) => setFormData(prev => ({ ...prev, genre: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Duration (minutes)</label>
                  <Input
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Rating (0-10)</label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={formData.rating}
                    onChange={(e) => setFormData(prev => ({ ...prev, rating: parseFloat(e.target.value) }))}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Release Date</label>
                  <Input
                    type="date"
                    value={formData.releaseDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, releaseDate: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Language</label>
                  <Input
                    value={formData.language}
                    onChange={(e) => setFormData(prev => ({ ...prev, language: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Poster URL</label>
                <Input
                  value={formData.poster}
                  onChange={(e) => setFormData(prev => ({ ...prev, poster: e.target.value }))}
                  placeholder="https://example.com/poster.jpg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Synopsis</label>
                <Textarea
                  value={formData.synopsis}
                  onChange={(e) => setFormData(prev => ({ ...prev, synopsis: e.target.value }))}
                  rows={3}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Cast (comma-separated)</label>
                <Input
                  value={formData.cast}
                  onChange={(e) => setFormData(prev => ({ ...prev, cast: e.target.value }))}
                  placeholder="Actor 1, Actor 2, Actor 3"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingMovie ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Movies ({movies.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {movies.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No movies found</p>
              <Button onClick={() => setIsDialogOpen(true)}>
                Add Your First Movie
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Poster</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Genre</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Language</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movies.map((movie) => (
                  <TableRow key={movie.id}>
                    <TableCell>
                      <div className="w-16 h-20 relative rounded overflow-hidden">
                        <Image
                          src={movie.poster || 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Movie%20poster%20placeholder%20with%20film%20reel%20and%20popcorn%2C%20professional%20design&image_size=portrait_4_3'}
                          alt={movie.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {movie.title}
                      <div className="text-sm text-gray-500">
                        {new Date(movie.releaseDate).getFullYear()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{movie.genre}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 text-yellow-500" />
                        {movie.rating}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3 text-gray-500" />
                        {movie.duration} min
                      </div>
                    </TableCell>
                    <TableCell>{movie.language}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(movie)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(movie.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}