import type { NextConfig } from "next";

// 실시간 데이터를 간단히 다루려고 Cache Components는 켜지 않는다.
const nextConfig: NextConfig = {
  // Tailwind CSS 연결. 지우면 스타일이 모두 사라진다.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
