/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "raw.communitydragon.org" },
      { protocol: "https", hostname: "cdn.communitydragon.org" },
      { protocol: "http", hostname: "ddragon.leagueoflegends.com" },
      { protocol: "https", hostname: "ddragon.leagueoflegends.com" },
    ],
  },
};
export default nextConfig;
