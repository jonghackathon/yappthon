/** 기운 개수를 점으로 보여준다. 채운 점이 count개, 전체 칸이 slots개 */
export function CountDots({ count, slots }: { count: number; slots: number }) {
  return (
    <span role="img" aria-label={`${count}개`} className="mt-1 flex gap-1">
      {Array.from({ length: slots }, (_, i) => (
        <span key={i} className={`size-2 rounded-full ${i < count ? "bg-red" : "bg-pink"}`} />
      ))}
    </span>
  );
}
