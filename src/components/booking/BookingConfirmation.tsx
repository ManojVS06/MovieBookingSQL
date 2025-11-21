'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Check, Clock, MapPin, Film, Calendar, QrCode } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Booking } from '@/types';
import { apiClient } from '@/lib/api';

interface BookingConfirmationProps {
  bookingId: string;
}

export function BookingConfirmation({ bookingId }: BookingConfirmationProps) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchBookingDetails();
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      const response = await apiClient.get(`/api/bookings/${bookingId}`);
      setBooking(response.data);
    } catch (error) {
      console.error('Error fetching booking details:', error);
      toast.error('Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    try {
      setPaymentProcessing(true);
      
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setPaymentComplete(true);
      toast.success('Payment completed successfully!');
      
      // Simulate sending confirmation email
      setTimeout(() => {
        toast.success('Confirmation email sent!');
      }, 1000);
      
    } catch (error) {
      toast.error('Payment failed. Please try again.');
    } finally {
      setPaymentProcessing(false);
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

  if (!booking) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Booking not found</h2>
        <Button onClick={() => router.push('/movies')}>Browse Movies</Button>
      </div>
    );
  }

  if (paymentComplete) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="border-green-500">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl text-green-600">Booking Confirmed!</CardTitle>
            <p className="text-gray-600">Your tickets have been booked successfully</p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">Booking ID:</span>
                <span className="font-mono text-sm">{booking.id}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">Status:</span>
                <Badge className="bg-green-100 text-green-800">
                  Confirmed
                </Badge>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Movie Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Film className="h-4 w-4 text-gray-500" />
                    <span>{booking.show?.movie?.title}</span>
                  </div>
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
              </div>

              <div>
                <h3 className="font-semibold mb-3">Seats</h3>
                <div className="space-y-1">
                  {booking.seatIds?.map((seat, index) => (
                    <div key={index} className="text-sm">
                      {seat}
                    </div>
                  ))}
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-semibold">
                  <span>Total:</span>
                  <span>${booking.totalAmount?.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* QR Code Placeholder */}
            <div className="text-center">
              <div className="bg-gray-100 p-8 rounded-lg inline-block">
                <QrCode className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">QR Code for Entry</p>
              </div>
            </div>

            <div className="flex gap-4">
              <Button 
                onClick={() => router.push('/bookings')}
                className="flex-1"
              >
                View My Bookings
              </Button>
              <Button 
                onClick={() => router.push('/movies')}
                variant="outline"
                className="flex-1"
              >
                Browse More Movies
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Complete Your Payment</CardTitle>
          <p className="text-gray-600">Review your booking details and proceed with payment</p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Booking Summary */}
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="font-semibold mb-4">Booking Summary</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-2">Show Details</h4>
                <div className="space-y-1 text-sm">
                  <div>{booking.show?.movie?.title}</div>
                  <div className="text-gray-600">
                    {format(new Date(booking.show?.showDate || ''), 'PPP')} at {booking.show?.showTime}
                  </div>
                  <div className="text-gray-600">
                    {booking.show?.venue}, {booking.show?.city}
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Seats</h4>
                <div className="space-y-1 text-sm">
                  {booking.seatIds?.map((seat, index) => (
                    <div key={index} className="flex justify-between">
                      <span>{seat}</span>
                      <span className="font-medium">
                        ${booking.show?.price?.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-semibold">
                  <span>Total Amount:</span>
                  <span>${booking.totalAmount?.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Form Simulation */}
          <div className="space-y-4">
            <h3 className="font-semibold">Payment Information</h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Card Number</label>
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  className="w-full p-3 border rounded-md"
                  defaultValue="4111 1111 1111 1111"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Cardholder Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  className="w-full p-3 border rounded-md"
                  defaultValue="Test User"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Expiry Date</label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  className="w-full p-3 border rounded-md"
                  defaultValue="12/25"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">CVV</label>
                <input
                  type="text"
                  placeholder="123"
                  className="w-full p-3 border rounded-md"
                  defaultValue="123"
                />
              </div>
            </div>
          </div>

          <Button
            onClick={handlePayment}
            disabled={paymentProcessing}
            className="w-full"
            size="lg"
          >
            {paymentProcessing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Processing Payment...
              </>
            ) : (
              `Pay $${booking.totalAmount?.toFixed(2)}`
            )}
          </Button>

          <p className="text-xs text-gray-500 text-center">
            This is a demo payment. No real charges will be made.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}