import { Button, Card, ELEMENTS, ELEMENT_ORDER, ElementIcon, Gap, Screen } from "@/components/ui";
import type { Expression } from "@/components/ui/ElementIcon";
import { diagnose } from "@/lib/saju/diagnosis";
import { CountDots } from "./CountDots";
import type { Element, SajuResult } from "@/shared/types";

// 사물마다 놀리되 장점으로 끝내는 진단 문구
// 성격은 docs/MANSE.md의 "사물과 기운" 표를 따른다. face는 문구에 어울리는 표정
const DIAGNOSIS: Record<Element, { why: string; good: string; face: Expression }> = {
  tree: { why: "한번 정한 쪽으로만 곧게 자라서, 옆에 온 사람을 못 봤어요.", good: "한번 정하면 오래 곁에 있어요", face: "shy" },
  fire: { why: "너무 뜨거워서 다가오던 사람이 한 발 물러나요.", good: "같이 있으면 겨울이 안 추워요", face: "proud" },
  cookie: { why: "다정한데 누구에게나 다정해서 오해를 못 받아요.", good: "곁에 있으면 기분이 달달해져요", face: "base" },
  bell: { why: "좋고 싫은 게 너무 또렷해서, 애매한 사이를 못 견뎌요.", good: "좋아하면 분명하게 말해 줘요", face: "base" },
  snow: { why: "조용히 스며들지만, 좋아해도 티를 안 내요.", good: "한번 쌓이면 쉽게 녹지 않아요", face: "shy" },
};

/** 3. 솔로 사유 진단서 */
export function DiagnosisStep({ nickname, saju, onNext }: { nickname: string; saju: SajuResult; onNext: () => void }) {
  const text = DIAGNOSIS[saju.element];
  const more = diagnose(saju);
  // 다섯 사물이 같은 칸 수를 써야 서로 견줄 수 있다.
  const slots = Math.max(3, ...ELEMENT_ORDER.map((el) => saju.counts[el]));
  return (
    <Screen tone="cream">
      <Card className="relative pb-5">
        <div className="flex flex-col items-center gap-2 text-center">
          <b className="text-[13px] text-deep">솔로 사유 진단서</b>
          <ElementIcon element={saju.element} size={96} expression={text.face} />
          <h1 className="text-[23px]">
            {nickname}님은 {ELEMENTS[saju.element].name} 같은 사람
          </h1>
        </div>
        {/* 오른쪽 아래 도장이 가리지 않게 비워 둔다 */}
        <p className="my-2.5 pr-16">{text.why} {more.why}</p>
        <p className="pr-16 text-[13px] text-sub">장점: {text.good}</p>
        <div className="absolute right-3 bottom-2.5 grid size-[62px] -rotate-[14deg] place-items-center rounded-full border-[3px] border-red bg-white/90 text-center font-jua text-[15px] leading-tight text-red shadow-xs">
          산타
          <br />
          인증
        </div>
      </Card>

      <div className="flex justify-between text-center text-[13px]">
        {ELEMENT_ORDER.map((el) => (
          <div key={el} className={`grid justify-items-center gap-0.5 ${saju.counts[el] ? "" : "opacity-30"}`}>
            <ElementIcon element={el} size={36} />
            {ELEMENTS[el].name}
            <CountDots count={saju.counts[el]} slots={slots} />
          </div>
        ))}
      </div>
      <p className="text-center text-[13px] text-sub">점은 사주에 들어 있는 기운의 개수예요</p>

      <Card className="grid gap-2.5 text-[13px]">
        <div>
          <b>기운 풀이</b>
          <p>{more.shape}</p>
        </div>
        <div>
          <b>없는 기운</b>
          {more.missing.length ? (
            more.missing.map((m) => <p key={m.element}>{m.text}</p>)
          ) : (
            <p>다섯 기운이 다 있어요. 크게 모자란 데가 없어요.</p>
          )}
        </div>
        <div>
          <b>잘 맞는 사람</b>
          <p>{more.match}</p>
        </div>
      </Card>

      <Gap />
      <Button onClick={onNext}>내 트리 만들기</Button>
    </Screen>
  );
}
