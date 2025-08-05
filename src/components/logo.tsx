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
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
        <defs>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style={{stopColor: 'hsl(var(--primary))', stopOpacity:1}} />
            <stop offset="100%" style={{stopColor: 'hsl(var(--accent))', stopOpacity:1}} />
            </linearGradient>
        </defs>
        <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z" fill="url(#grad1)" stroke="none" />
        <circle cx="12" cy="12" r="4" fill="hsl(var(--sidebar-background))"/>
        <circle cx="12" cy="12" r="1" fill="currentColor"/>
    </svg>
  );
}
