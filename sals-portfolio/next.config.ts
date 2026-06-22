import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    allowedDevOrigins: ['192.168.10.159'],
    images: {
        remotePatterns: [
        ],
    },
};

export default nextConfig;