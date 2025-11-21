'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { apiClient } from '@/lib/api';
import { Plus, Edit, Trash2, Clock, MapPin } from 'lucide-react';

interface Show {
  id: string;
  movieId: string;
  city: string;
  venue: string;
  showDate: string;
  showTime: string;
  totalSeats: number;
  price: number;
  movie?: {
    title: string;
  };
}

interface Movie {
  id: string;
  title: string;
}

export function AdminShows() {
  const [shows, setShows] = useState<Show[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingShow, setEditingShow] = useState<Show | null>(null);
  const [formData, setFormData] = useState({
    movieId: '',
    city: '',
    venue: '',
    showDate: '',
    showTime: '',
    totalSeats: 0,
    price: 0,
  });

  useEffect(() => {
    fetchShows();
    fetchMovies();
  }, []);

  const fetchShows = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/shows', {
        params: { limit: 100 }
      });
      setShows(response.data.shows);
    } catch (error) {
      console.error('Error fetching shows:', error);
      toast.error('Failed to load shows');
    } finally {
      setLoading(false);
    }
  };

  const fetchMovies = async () => {
    try {
      const response = await apiClient.get('/api/movies', {
        params: { limit: 100 }
      });
      setMovies(response.data.movies);
    } catch (error) {
      console.error('Error fetching movies:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const showData = {
        ...formData,
        totalSeats: parseInt(formData.totalSeats.toString()),
        price: parseFloat(formData.price.toString()),
      };

      if (editingShow) {
        await apiClient.put(`/api/shows/${editingShow.id}`, showData);
        toast.success('Show updated successfully');
      } else {
        await apiClient.post('/api/shows', showData);
        toast.success('Show created successfully');
      }

      setIsDialogOpen(false);
      setEditingShow(null);
      resetForm();
      fetchShows();
    } catch (error) {
      console.error('Error saving show:', error);
      toast.error('Failed to save show');
    }
  };

  const handleEdit = (show: Show) => {
    setEditingShow(show);
    setFormData({
      movieId: show.movieId,
      city: show.city,
      venue: show.venue,
      showDate: new Date(show.showDate).toISOString().split('T')[0],
      showTime: show.showTime,
      totalSeats: show.totalSeats,
      price: show.price,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (showId: string) => {
    if (!confirm('Are you sure you want to delete this show?')) {
      return;
    }

    try {
      await apiClient.delete(`/api/shows/${showId}`);
      toast.success('Show deleted successfully');
      fetchShows();
    } catch (error) {
      console.error('Error deleting show:', error);
      toast.error('Failed to delete show');
    }
  };

  const resetForm = () => {
    setFormData({
      movieId: '',
      city: '',
      venue: '',
      showDate: '',
      showTime: '',
      totalSeats: 0,
      price: 0,
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Shows</h1>
          <Button disabled>
            <Plus className="mr-2 h-4 w-4" />
            Add Show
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
        <h1 className="text-3xl font-bold">Manage Shows</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingShow(null); resetForm(); }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Show
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingShow ? 'Edit Show' : 'Add New Show'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Movie</label>
                  <select
                    value={formData.movieId}
                    onChange={(e) => setFormData(prev => ({ ...prev, movieId: e.target.value }))}
                    className="w-full p-2 border rounded-md"
                    required
                  >
                    <option value="">Select Movie</option>
                    {movies.map(movie => (
                      <option key={movie.id} value={movie.id}>{movie.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">City</label>
                  <Input
                    value={formData.city}
                    onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Venue</label>
                <Input
                  value={formData.venue}
                  onChange={(e) => setFormData(prev => ({ ...prev, venue: e.target.value }))}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Show Date</label>
                  <Input
                    type="date"
                    value={formData.showDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, showDate: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Show Time</label>
                  <Input
                    type="time"
                    value={formData.showTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, showTime: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Total Seats</label>
                  <Input
                    type="number"
                    value={formData.totalSeats}
                    onChange={(e) => setFormData(prev => ({ ...prev, totalSeats: parseInt(e.target.value) }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Price ($)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
                    required
                  />
                </div>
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
                  {editingShow ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Shows ({shows.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {shows.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No shows found</p>
              <Button onClick={() => setIsDialogOpen(true)}>
                Add Your First Show
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Movie</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Venue</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Seats</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shows.map((show) => (
                  <TableRow key={show.id}>
                    <TableCell className="font-medium">
                      {show.movie?.title}
                    </TableCell>
                    <TableCell>{show.city}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-gray-500" />
                        {show.venue}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <div>
                          <div className="text-sm">{new Date(show.showDate).toLocaleDateString()}</div>
                          <div className="text-xs text-gray-500">{show.showTime}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{show.totalSeats} seats</div>
                    </TableCell>
                    <TableCell>${show.price.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(show)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(show.id)}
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