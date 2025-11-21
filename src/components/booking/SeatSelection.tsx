'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Seat, Show } from '@/types';
import { apiClient } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Check, X, Clock, MapPin, Calendar } from 'lucide-react';

interface SeatSelectionProps {
  showId: string;
}

export function SeatSelection({ showId }: SeatSelectionProps) {
  const [seats, setSeats] = useState<Seat[]>([]);
  const [show, setShow] = useState<Show | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchSeatData();
  }, [showId]);

  const fetchSeatData = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/api/seats/${showId}`);
      setSeats(response.data.seats);
      setShow(response.data.show);
    } catch (error) {
      console.error('Error fetching seat data:', error);
      toast.error('Failed to load seat information');
    } finally {
      setLoading(false);
    }
  };

  const toggleSeatSelection = (seatId: string) => {
    setSelectedSeats(prev => {
      if (prev.includes(seatId)) {
        return prev.filter(id => id !== seatId);
      } else {
        return [...prev, seatId];
      }
    });
  };

  const getSeatStyle = (seat: Seat) => {
    const baseStyle = 'w-8 h-8 rounded text-xs font-medium transition-all duration-200 cursor-pointer';
    
    if (!seat.isAvailable) {
      return `${baseStyle} bg-gray-400 text-gray-600 cursor-not-allowed`;
    }
    
    if (selectedSeats.includes(seat.id)) {
      return `${baseStyle} bg-blue-600 text-white shadow-lg scale-105`;
    }
    
    if (seat.type === 'premium') {
      return `${baseStyle} bg-yellow-500 text-black hover:bg-yellow-600`;
    }
    
    return `${baseStyle} bg-green-500 text-white hover:bg-green-600`;
  };

  const groupSeatsByRow = (seats: Seat[]) => {
    const layout: Record<string, Seat[]> = {};
    seats.forEach(seat => {
      const row = seat.seatNumber.charAt(0);
      if (!layout[row]) {
        layout[row] = [];
      }
      layout[row].push(seat);
    });
    return layout;
  };

  const calculateTotal = () => {
    const selectedSeatObjects = seats.filter(seat => selectedSeats.includes(seat.id));
    return selectedSeatObjects.reduce((total, seat) => total + parseFloat(seat.price.toString()), 0);
  };

  const handleBooking = async () => {
    if (selectedSeats.length === 0) {
      toast.error('Please select at least one seat');
      return;
    }

    try {
      setBookingLoading(true);
      const totalAmount = calculateTotal();
      
      const response = await apiClient.post('/api/bookings', {
        showId,
        seatIds: selectedSeats,
        totalAmount,
      });

      toast.success('Booking created successfully!');
      router.push(`/booking/${response.data.bookingId}`);
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('Failed to create booking. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-4 w-1/3" />
          <div className="h-64 bg-gray-300 rounded-lg mb-8" />
          <div className="h-32 bg-gray-300 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!show) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Show not found</h2>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const seatLayout = groupSeatsByRow(seats);
  const total = calculateTotal();

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Show Information */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-2xl">Select Your Seats</CardTitle>
          <div className="text-gray-600 space-y-1">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span>{show.venue}, {show.city}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(show.showDate), 'EEEE, MMMM d, yyyy')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>{show.showTime}</span>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Seat Selection */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Screen</CardTitle>
              <div className="text-center py-4 bg-gray-800 text-white rounded-lg mb-6">
                SCREEN
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(seatLayout).map(([row, rowSeats]) => (
                  <div key={row} className="flex items-center gap-2">
                    <div className="w-8 h-8 flex items-center justify-center text-sm font-medium text-gray-600">
                      {row}
                    </div>
                    <div className="flex gap-2 flex-1 justify-center">
                      {rowSeats.map(seat => (
                        <button
                          key={seat.id}
                          className={getSeatStyle(seat)}
                          onClick={() => seat.isAvailable && toggleSeatSelection(seat.id)}
                          disabled={!seat.isAvailable}
                          title={`${seat.seatNumber} - $${seat.price} (${seat.type})`}
                        >
                          {seat.seatNumber.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Legend */}
              <div className="flex justify-center gap-6 mt-6">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-green-500 rounded" />
                  <span className="text-sm">Regular</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-yellow-500 rounded" />
                  <span className="text-sm">Premium</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-600 rounded" />
                  <span className="text-sm">Selected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-gray-400 rounded" />
                  <span className="text-sm">Unavailable</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Booking Summary */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Booking Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {selectedSeats.length > 0 ? (
                  <div className="space-y-2">
                    <h4 className="font-medium">Selected Seats:</h4>
                    {seats
                      .filter(seat => selectedSeats.includes(seat.id))
                      .map(seat => (
                        <div key={seat.id} className="flex justify-between items-center">
                          <span className="text-sm">
                            {seat.seatNumber} ({seat.type})
                          </span>
                          <span className="text-sm font-medium">
                            ${parseFloat(seat.price.toString()).toFixed(2)}
                          </span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No seats selected</p>
                )}

                <Separator />

                <div className="flex justify-between items-center font-semibold">
                  <span>Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>

                <Button
                  onClick={handleBooking}
                  disabled={selectedSeats.length === 0 || bookingLoading}
                  className="w-full"
                >
                  {bookingLoading ? 'Processing...' : 'Proceed to Payment'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}