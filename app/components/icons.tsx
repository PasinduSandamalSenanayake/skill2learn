const PATHS = {
  arrow: 'M4.5 12h15m0 0-6-6m6 6-6 6',
  book: 'M12 6.5C10.3 5.2 8.2 4.5 6 4.5c-1 0-2 .2-3 .5v14c1-.3 2-.5 3-.5 2.2 0 4.3.7 6 2m0-14c1.7-1.3 3.8-2 6-2 1 0 2 .2 3 .5v14c-1-.3-2-.5-3-.5-2.2 0-4.3.7-6 2m0-14v14',
  chat: 'M4 5h16v11h-8l-4.5 4V16H4V5Zm4 4h8m-8 3h5',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  chevron: 'm6 9 6 6 6-6',
  clock: 'M12 7v5l3.5 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  globe:
    'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3.5 9h17m-17 6h17M12 3c2.2 2.4 3.3 5.4 3.3 9s-1.1 6.6-3.3 9c-2.2-2.4-3.3-5.4-3.3-9S9.800 5.400 12 3Z',
  level: 'M5 20v-5m7 5V10m7 10V4',
  menu: 'M4 6.500h16M4 12h16M4 17.500h16',
  path: 'M6 21V4m0 1h11.500l-2.500 4 2.500 4H6',
  play: 'M10 9v6l5-3-5-3ZM4 5h16v14H4V5Z',
  test: 'M9 3.5h6v3H9v-3ZM9 5H5.500v15.500h13V5H15m-6.500 8.500 2.500 2.500 4.500-5',
  search: 'm20 20-4.500-4.500M17.500 10.500a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
} as const

/** A simple line icon. Purely decorative, so screen readers skip it. */
export default function Icon({
  name,
  className = 'h-5 w-5',
}: {
  name: keyof typeof PATHS
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}

export function Star({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 text-amber-400 ${className}`}
    >
      <path d="m12 2.500 2.900 6.100 6.600.9-4.800 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.9L12 2.500Z" />
    </svg>
  )
}
