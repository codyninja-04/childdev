import type { MetadataRoute } from 'next';

// Minimal PWA manifest so ChildDev can be added to a phone home screen and
// opened straight to the children list, which is where parents live day to day.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ChildDev',
    short_name: 'ChildDev',
    description: 'Gentle milestone tracking for your little one.',
    start_url: '/children',
    display: 'standalone',
    background_color: '#FFF7F0',
    theme_color: '#EA580C',
    icons: [],
  };
}
