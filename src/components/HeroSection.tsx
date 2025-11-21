'use client';

import { Button } from '@/components/ui/button';
import { Play, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export function HeroSection() {
  return (
    <section className="relative bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white">
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative container mx-auto px-4 py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
              Book Your
              <span className="text-blue-400"> Favorite Movies</span>
              <br />
              in Seconds
            </h1>
            <p className="text-xl text-gray-300 leading-relaxed">
              Experience the magic of cinema with our seamless booking platform. 
              Choose from the latest blockbusters and book your seats instantly.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/movies">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                  <Play className="mr-2 h-5 w-5" />
                  Browse Movies
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-slate-900">
                <Star className="mr-2 h-5 w-5" />
                Top Rated
              </Button>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-video bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg overflow-hidden shadow-2xl">
              <Image
                src="https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Modern%20movie%20theater%20interior%20with%20comfortable%20red%20seats%2C%20large%20screen%2C%20dramatic%20lighting%2C%20professional%20photography%20style&image_size=landscape_16_9"
                alt="Movie Theater"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}