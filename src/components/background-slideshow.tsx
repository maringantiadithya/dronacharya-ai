
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import images from '@/lib/placeholder-images.json';

const slideshowImages = images.slideshow;

export function BackgroundSlideshow() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const next = (current + 1) % slideshowImages.length;
    const id = setTimeout(() => setCurrent(next), 5000);
    return () => clearTimeout(id);
  }, [current]);

  return (
    <div className="fixed inset-0 -z-10 h-screen w-screen">
      {slideshowImages.map((image, index) => (
        <Image
          key={image.src}
          src={image.src}
          alt="Background Image"
          fill
          priority={index === 0}
          className={cn(
            'object-cover transition-opacity duration-1000 ease-in-out',
            current === index ? 'opacity-100' : 'opacity-0'
          )}
          data-ai-hint={image.hint}
        />
      ))}
      <div className="absolute inset-0 bg-black/40" />
    </div>
  );
}
