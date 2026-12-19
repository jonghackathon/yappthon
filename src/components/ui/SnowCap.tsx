/** 버튼·카드 양쪽 모서리를 감싸며 옆면까지 자연스럽게 흐르는 일러스트 눈 + 고드름 장식 */
export function SnowCap({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {/* 왼쪽 코너 눈 */}
      <svg
        viewBox="0 0 116 52"
        className="absolute -top-2 -left-1 h-[52px] w-[116px] drop-shadow-[0_3px_4px_rgba(58,20,32,0.16)]"
      >
        <defs>
          <linearGradient id="snow-cap-l" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#eaf8ff" />
            <stop offset="100%" stopColor="#bfe6fc" />
          </linearGradient>
          <linearGradient id="snow-cap-hl-l" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M2 24
             C1 14, 7 7, 17 6
             C25 2, 39 1, 50 5
             C62 2, 77 4, 88 8
             C99 8, 111 9, 114 11
             C115 13, 106 14, 96 15
             C89 18, 81 18, 75 15
             C71 21, 69 27, 66 26
             C64 25, 63 19, 62 16
             C53 20, 42 20, 35 16
             C31 24, 29 38, 25 40
             C22 39, 20 26, 19 19
             C14 22, 11 26, 10 34
             C9 41, 6 42, 4 37
             C2 32, 2 28, 2 24 Z"
          fill="url(#snow-cap-l)"
        />
        <path
          d="M6 20
             C6 12, 12 8, 20 8
             C29 4, 42 4, 52 7
             C64 5, 78 6, 90 10
             C98 10, 105 11, 108 12
             C96 13, 82 13, 68 12
             C54 14, 38 13, 24 12
             C14 13, 9 16, 6 20 Z"
          fill="url(#snow-cap-hl-l)"
        />
      </svg>

      {/* 오른쪽 코너 눈 */}
      <svg
        viewBox="0 0 116 52"
        className="absolute -top-2 -right-1 h-[52px] w-[116px] drop-shadow-[0_3px_4px_rgba(58,20,32,0.16)]"
      >
        <defs>
          <linearGradient id="snow-cap-r" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#eaf8ff" />
            <stop offset="100%" stopColor="#bfe6fc" />
          </linearGradient>
          <linearGradient id="snow-cap-hl-r" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M114 24
             C115 14, 109 7, 99 6
             C91 2, 77 1, 66 5
             C54 2, 39 4, 28 8
             C17 8, 5 9, 2 11
             C1 13, 10 14, 20 15
             C27 18, 35 18, 41 15
             C45 21, 47 27, 50 26
             C52 25, 53 19, 54 16
             C63 20, 74 20, 81 16
             C85 24, 87 38, 91 40
             C94 39, 96 26, 97 19
             C102 22, 105 26, 106 34
             C107 41, 110 42, 112 37
             C114 32, 114 28, 114 24 Z"
          fill="url(#snow-cap-r)"
        />
        <path
          d="M110 20
             C110 12, 104 8, 96 8
             C87 4, 74 4, 64 7
             C52 5, 38 6, 26 10
             C18 10, 11 11, 8 12
             C20 13, 34 13, 48 12
             C62 14, 78 13, 92 12
             C102 13, 107 16, 110 20 Z"
          fill="url(#snow-cap-hl-r)"
        />
      </svg>
    </div>
  );
}
