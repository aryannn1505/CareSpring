/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // next/image only loads pictures from hosts listed here.
    // Keep this list in sync with ALLOWED_IMAGE_HOSTS in src/lib/constants.ts
    remotePatterns: [
      { protocol: "https", hostname: "randomuser.me", pathname: "/api/portraits/**" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
