/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Permite imágenes de Supabase Storage y placeholders de demo.
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'placehold.co' },
    ],
  },
};
export default nextConfig;
