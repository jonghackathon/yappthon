import { Button, Card, ELEMENTS, ElementIcon, Gap, Screen } from "@/components/ui";
import type { Expression } from "@/components/ui/ElementIcon";
import type { Element, SajuResult } from "@/shared/types";
import { OHAENG, OhaengWheel } from "./OhaengWheel";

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
  const order = Object.keys(OHAENG) as Element[];
  const total = order.reduce((sum, el) => sum + saju.counts[el], 0);
  const most = Math.max(...order.map((el) => saju.counts[el]));
  const strong = order.filter((el) => saju.counts[el] === most);
  const missing = order.filter((el) => saju.counts[el] === 0);
  const names = (els: Element[]) => els.map((el) => `${OHAENG[el].ko}(${OHAENG[el].hanja})`).join(" · ");
  const me = OHAENG[saju.element];

  return (
    <Screen tone="cream">
      <Card className="relative pb-5">
        <div className="flex flex-col items-center gap-2 text-center">
          <b className="text-[13px] text-deep">솔로 사유 진단서</b>
          <ElementIcon element={saju.element} size={96} expression={text.face} />
          <h1 className="text-[23px]">
            {nickname}님은 {ELEMENTS[saju.element].name} 같은 사람
          </h1>
          <span
            className="rounded-full px-2.5 py-0.5 text-[13px] font-bold"
            style={{ color: me.color, background: me.soft }}
          >
            타고난 기운 {me.ko}({me.hanja})
          </span>
        </div>
        {/* 오른쪽 아래 도장이 가리지 않게 비워 둔다 */}
        <p className="my-2.5 pr-16">{text.why}</p>
        <p className="pr-16 text-[13px] text-sub">장점: {text.good}</p>
        <div className="absolute right-3 bottom-2.5 grid size-[62px] -rotate-[14deg] place-items-center rounded-full border-[3px] border-red bg-white/90 text-center font-jua text-[15px] leading-tight text-red shadow-xs">
          산타
          <br />
          인증
        </div>
      </Card>

      <div>
        <p className="text-center text-[13px] font-bold">내 사주의 오행</p>
        <OhaengWheel counts={saju.counts} me={saju.element} />
        <p className="text-center text-[12px] text-sub">
          사주 {total}글자 속 기운의 개수 · 화살표는 서로 살리는 순서
        </p>
      </div>

      <div className="grid gap-1.5 text-[13px]">
        <p className="rounded-[14px] bg-white px-3 py-2">
          <b>가장 많은 기운</b> {names(strong)} {most}개
        </p>
        <p className="rounded-[14px] bg-white px-3 py-2">
          {missing.length ? (
            <>
              <b>없는 기운</b> {names(missing)}
              <br />
              <span className="text-sub">이 기운을 가진 사람이 내 빈자리를 채워줘요</span>
            </>
          ) : (
            <>
              <b>없는 기운</b> 없어요. 다섯 기운이 다 있어요
            </>
          )}
        </p>
      </div>

      <Gap />
      <Button onClick={onNext}>내 트리 만들기</Button>
    </Screen>
  );
}
