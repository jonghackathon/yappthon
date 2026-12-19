"use client";

import { useState } from "react";
import { Button, Card, ELEMENTS, ElementIcon, Gap, Screen, Tag } from "@/components/ui";
import type { Expression } from "@/components/ui/ElementIcon";
import { BRANCH_HANJA, CHAR_ELEMENT, MEANING, STEM_HANJA, branchElement, diagnose, ohaeng } from "@/lib/saju/diagnosis";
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
  const [unlocked, setUnlocked] = useState(false);
  const text = DIAGNOSIS[saju.element];
  const more = diagnose(saju);
  const order = Object.keys(OHAENG) as Element[];
  const total = order.reduce((sum, el) => sum + saju.counts[el], 0);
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
        <p className="my-2.5 pr-16">{text.why} {more.why}</p>
        <p className="pr-16 text-[13px] text-sub">장점: {text.good}</p>
        <div className="absolute right-3 bottom-2.5 grid size-[62px] -rotate-[14deg] place-items-center rounded-full border-[3px] border-red bg-white/90 text-center font-jua text-[15px] leading-tight text-red shadow-xs">
          산타
          <br />
          인증
        </div>
      </Card>

      {/* 진짜 사주팔자 4기둥(8글자) 만세력 표 */}
      {saju.pillars && (
        <Card className="grid gap-2">
          <div className="flex items-center justify-between">
            <b className="text-[13px] text-ink">내 사주팔자 (만세력 4기둥)</b>
            <span className="text-[11px] text-sub">시주 · 일주 · 월주 · 연주</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-center">
            {(
              [
                { label: "시주", val: saju.pillars.hour },
                { label: "일주 (나)", val: saju.pillars.day },
                { label: "월주", val: saju.pillars.month },
                { label: "연주", val: saju.pillars.year },
              ] as const
            ).map(({ label, val }) => {
              const stem = val?.[0];
              const branch = val?.[1];
              const stemEl = stem ? CHAR_ELEMENT[stem] ?? "cookie" : null;
              const branchEl = branch ? branchElement(branch) : null;
              return (
                <div key={label} className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-sub">{label}</span>
                  {stem && stemEl ? (
                    <div
                      className="rounded-xl py-1.5"
                      style={{ background: OHAENG[stemEl].soft, color: OHAENG[stemEl].color }}
                    >
                      <div className="font-jua text-xl leading-none">{STEM_HANJA[stem] ?? stem}</div>
                      <div className="mt-0.5 text-[11px] font-bold">
                        {stem} · {ohaeng(stemEl).slice(0, 1)}
                      </div>
                    </div>
                  ) : (
                    <div className="grid h-[50px] place-items-center rounded-xl bg-pink/30 text-[11px] text-sub">미상</div>
                  )}
                  {branch && branchEl ? (
                    <div
                      className="rounded-xl py-1.5"
                      style={{ background: OHAENG[branchEl].soft, color: OHAENG[branchEl].color }}
                    >
                      <div className="font-jua text-xl leading-none">{BRANCH_HANJA[branch] ?? branch}</div>
                      <div className="mt-0.5 text-[11px] font-bold">
                        {branch} · {ohaeng(branchEl).slice(0, 1)}
                      </div>
                    </div>
                  ) : (
                    <div className="grid h-[50px] place-items-center rounded-xl bg-pink/30 text-[11px] text-sub">미상</div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* 기운 개수는 오행 상생 원으로 보여준다 (종태) */}
      <div>
        <p className="text-center text-[13px] font-bold">내 사주의 오행</p>
        <OhaengWheel counts={saju.counts} me={saju.element} />
        <p className="text-center text-[12px] text-sub">
          사주 {total}글자 속 기운의 개수 · 화살표는 서로 살리는 순서
        </p>
        {/* 오행 뜻과 캐릭터를 이어 준다. 캐릭터는 타고난 기운을 크리스마스 물건으로 바꾼 것 */}
        <ul className="mt-3 grid gap-1 rounded-2xl bg-white/70 px-3 py-2.5 text-[12px]">
          {order.map((el) => {
            const o = OHAENG[el];
            const mine = el === saju.element;
            return (
              <li key={el} className={`flex items-center gap-2 ${mine ? "font-bold" : ""}`}>
                <span className="w-12 shrink-0 font-bold" style={{ color: o.color }}>
                  {o.ko}({o.hanja})
                </span>
                <span className="flex-1">{MEANING[el]}</span>
                <span className="shrink-0 text-sub">
                  {ELEMENTS[el].name}
                  {mine && " · 나"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 기운 개수에 따라 달라지는 풀이 (재원) */}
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

      {/* 부분 유료화: 심화 사주 풀이 (버튼 클릭 시 즉시 해제) */}
      <Card className="relative overflow-hidden border-gold/80 text-[13px]">
        <div className="mb-2 flex items-center justify-between">
          <b className="text-sm text-deep">✨ 산타의 심화 사주 풀이</b>
          <Tag>{unlocked ? "열림" : "프리미엄"}</Tag>
        </div>
        <div className={`grid gap-3 leading-relaxed transition duration-300 ${unlocked ? "" : "pointer-events-none select-none blur-[5px]"}`}>
          <div>
            <b>① 타고난 일간 성격 · {more.premium.stemTitle}</b>
            <p className="mt-0.5">{more.premium.stemDesc}</p>
          </div>
          <div>
            <b>② 배우자궁(일지)이 말하는 이상형</b>
            <p className="mt-0.5">{more.premium.spouseDesc}</p>
          </div>
          <div>
            <b>③ 사주 강약 · {more.premium.strengthTitle}</b>
            <p className="mt-0.5">{more.premium.strengthDesc}</p>
          </div>
          <div>
            <b>④ 연애 매력 기운 · {more.premium.charmTitle}</b>
            <p className="mt-0.5">{more.premium.charmDesc}</p>
          </div>
          <div>
            <b>⑤ 썸 탈 때 나의 패턴</b>
            <p className="mt-0.5">{more.premium.flirtStyle}</p>
          </div>
          <div>
            <b>⑥ 다툴 때 & 화해 치트키</b>
            <p className="mt-0.5">{more.premium.conflictStyle}</p>
          </div>
          <div>
            <b>⑦ 올겨울 연애 치트키</b>
            <p className="mt-0.5">{more.premium.loveTip}</p>
          </div>
        </div>
        {!unlocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/55 px-4 text-center backdrop-blur-[1px]">
            <p className="font-jua text-base text-ink">일간 성격 · 배우자궁 · 신강/신약 · 도화 매력 · 썸/화해 7종 풀이</p>
            <Button variant="gold" onClick={() => setUnlocked(true)} className="min-h-10 max-w-[240px] text-base">
              🔒 990원으로 바로 열어보기
            </Button>
          </div>
        )}
      </Card>

      <Gap />
      <Button onClick={onNext}>내 트리 만들기</Button>
    </Screen>
  );
}
