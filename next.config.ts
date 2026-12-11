import type { NextConfig } from "next";
import path from "path";

const chatEnabled = process.env.NEXT_PUBLIC_CHAT_ENABLED === "true";
const disabledWidget = path.join(process.cwd(), "app/components/ChatDisabled.tsx");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "github.com",
        pathname: "/user-attachments/assets/**",
      },
    ],
  },
  // The widget source stays in the repo. Unless the public flag is exactly
  // "true", the import resolves to an empty component so the Pages bundle
  // does not ship the chat client. Production builds use Turbopack.
  webpack: (config) => {
    if (!chatEnabled) {
      config.resolve.alias = {
        ...config.resolve.alias,
        "@/app/components/ChatWidget": disabledWidget,
      };
    }
    return config;
  },
  turbopack: chatEnabled
    ? undefined
    : {
        resolveAlias: {
          "@/app/components/ChatWidget": "./app/components/ChatDisabled.tsx",
        },
      },
};

export default nextConfig;
