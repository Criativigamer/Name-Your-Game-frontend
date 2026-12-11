/** Libera o domínio do backend caso as imagens passem a usar next/image. */
const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: apiUrl.protocol.replace(":", ""),
        hostname: apiUrl.hostname,
        port: apiUrl.port,
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;
