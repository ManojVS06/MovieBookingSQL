'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Booking } from '@/types';
import { apiClient } from '@/lib/api';
import { format } from 'date-fns';
import { Clock, MapPin, Film, Calendar, X, Check } from 'lucide-react';
import { useUser } from '@clerk/nextjs';

export function BookingHistory() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'booked' | 'cancelled'>('all');
  const { user } = useUser();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/bookings');
      setBookings(response.data.bookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await apiClient.put(`/api/bookings/${bookingId}/cancel`);
      toast.success('Booking cancelled successfully');
      fetchBookings(); // Refresh the list
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error('Failed to cancel booking');
    }
  };

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    return booking.status === filter;
  });

  const isPastShow = (showDate: string, showTime: string) => {
    const showDateTime = new Date(`${showDate}T${showTime}`);
    return showDateTime < new Date();
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-gray-300 rounded w-1/3" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="h-4 bg-gray-300 rounded" />
                <div className="h-4 bg-gray-300 rounded w-2/3" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <Film className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No bookings found</h3>
          <p className="text-gray-600 mb-4">
            You haven't made any bookings yet. Start exploring movies and book your tickets!
          </p>
          <Button onClick={() => window.location.href = '/movies'}>
            Browse Movies
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Buttons */}
      <div className="flex gap-2">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          All ({bookings.length})
        </Button>
        <Button
          variant={filter === 'booked' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('booked')}
        >
          Active ({bookings.filter(b => b.status === 'booked').length})
        </Button>
        <Button
          variant={filter === 'cancelled' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('cancelled')}
        >
          Cancelled ({bookings.filter(b => b.status === 'cancelled').length})
        </Button>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filteredBookings.map((booking) => {
          const isPast = isPastShow(booking.show?.showDate || '', booking.show?.showTime || '');
          const canCancel = booking.status === 'booked' && !isPast;

          return (
            <Card key={booking.id} className={booking.status === 'cancelled' ? 'opacity-75' : ''}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{booking.show?.movie?.title}</CardTitle>
                    <p className="text-sm text-gray-600">
                      Booking ID: {booking.id}
                    </p>
                  </div>
                  <Badge 
                    variant={booking.status === 'booked' ? 'default' : 'destructive'}
                    className={booking.status === 'booked' ? 'bg-green-100 text-green-800' : ''}
                  >
                    {booking.status === 'booked' ? (
                      <><Check className="w-3 h-3 mr-1" />Confirmed</>
                    ) : (
                      <><X className="w-3 h-3 mr-1" />Cancelled</>
                    )}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span>{format(new Date(booking.show?.showDate || ''), 'PPP')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span>{booking.show?.showTime}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span>{booking.show?.venue}, {booking.show?.city}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-600">Seats:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {booking.seatIds?.map((seat, index) => (
                          <Badge key={index} variant="outline">
                            {seat}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Total Amount:</span>
                      <span className="font-bold text-lg">${booking.totalAmount?.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    Booked on {format(new Date(booking.createdAt), 'PPP')}
                  </div>
                  
                  {canCancel && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleCancelBooking(booking.id)}
                    >
                      Cancel Booking
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}