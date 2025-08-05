import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: 'hsl(var(--primary))', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: 'hsl(var(--accent))', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      
      {/* Background Circle */}
      <circle cx="12" cy="12" r="10" fill="url(#grad1)" stroke="none" />
      <circle cx="12" cy="12" r="10" fill="transparent" stroke="hsl(var(--sidebar-border))" strokeWidth="1"/>

      {/* Yogi Figure */}
      <g stroke="hsl(var(--sidebar-primary-foreground))" strokeWidth="1.5">
        {/* Head */}
        <circle cx="12" cy="8" r="2" fill="hsl(var(--sidebar-primary-foreground))" />
        
        {/* Body */}
        <path d="M12 10v4" />
        
        {/* Legs */}
        <path d="M9 18c-2-2-2-4 0-6" />
        <path d="M15 18c2-2 2-4 0-6" />

        {/* Arms */}
        <path d="M9 14h6" />
        <path d="M8 12c0 2 1.5 4 4 4" />
        <path d="M16 12c0 2-1.5 4-4 4" />
      </g>
    </svg>
  );
}
