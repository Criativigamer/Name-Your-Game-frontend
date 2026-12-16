/** Libera o domínio do backend (uploads e assets padrão) caso as imagens passem a usar next/image. */
const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333");
const origemBackend = {
  protocol: apiUrl.protocol.replace(":", ""),
  hostname: apiUrl.hostname,
  port: apiUrl.port,
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { ...origemBackend, pathname: "/uploads/**" },
      { ...origemBackend, pathname: "/assets/**" },
    ],
  },
};

export default nextConfig;
