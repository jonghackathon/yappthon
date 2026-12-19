"use client";

import Snowfall from "react-snowfall";

// 배경이 흰색이라 흰 눈은 안 보여요. 배경색이 바뀌면 color만 맞춰요.
export function Snow() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-y-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2">
      <Snowfall
        color="#9ca3af"
        snowflakeCount={80}
        style={{ position: "absolute", width: "100%", height: "100%" }}
      />
    </div>
  );
}
