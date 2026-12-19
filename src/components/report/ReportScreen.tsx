"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, ReactNode } from "react";
import type { Element, Member, PairReport, ReportPerson, ReportPoint } from "@/shared/types";
import "./report.css";

/**
 * 궁합 결과지. GET /api/reports/[code]/[pairId] 하나만 부른다.
 * 여섯 장면을 눌러서 넘겨 보고, "건너뛰기"를 누르면 한 화면에 다 보여준다.
 * 주소 뒤에 ?all=1 이면 처음부터 한눈에 보기, ?scene=1~6 이면 그 장면부터 연다. ?still=1 이면 움직임 없이 보여준다.
 */

const NAME: Record<Element, string> = { tree: "트리", fire: "벽난로", cookie: "쿠키", bell: "종", snow: "눈" };
const BAR: Record<Element, string> = {
  tree: "#2e9a6b",
  fire: "#d9654a",
  cookie: "#c98a4b",
  bell: "#ffc94d",
  snow: "#5aa7e0",
};
// 흰 카드 위 글자에 쓰는 사물 색. BAR의 종 색은 흰 바탕에서 안 읽혀서 따로 둔다.
const INK: Record<Element, string> = {
  tree: "#247a58",
  fire: "#d93648",
  cookie: "#b7791f",
  bell: "#a87400",
  snow: "#2f5d9e",
};
const ORDER: Element[] = ["snow", "fire", "tree", "cookie", "bell"];
const BARS: Element[] = ["tree", "fire", "cookie", "bell", "snow"];

const charImage = (e: Element | "santa") => `/characters/char-${e}.webp`;
const coupleImage = (a: Element, b: Element) => {
  const [x, y] = [a, b].sort((p, q) => ORDER.indexOf(p) - ORDER.indexOf(q));
  return `/characters/couple-${x}-${y}.webp`;
};

const RELATION: Record<PairReport["relation"], string> = {
  help: "서로 키워주는 사이예요",
  same: "거울을 보는 것처럼 닮은 사이예요",
  clash: "티격태격, 그래서 더 궁금한 사이예요",
};
const TONE: Record<ReportPoint["tone"], { label: string; className: string }> = {
  good: { label: "끌리는 점", className: "bg-pine text-white" },
  care: { label: "조심할 점", className: "bg-gold text-ink" },
  info: { label: "풀이", className: "bg-sky text-ink" },
};

const btn =
  "block w-full min-h-12 rounded-2xl px-3 py-2.5 text-center font-jua text-lg transition-transform active:scale-95 disabled:opacity-40";

function Char({ who, size, className = "", style }: { who: Element | "santa"; size: number; className?: string; style?: CSSProperties }) {
  return (
    <Image
      src={charImage(who)}
      alt={who === "santa" ? "산타" : NAME[who]}
      width={size}
      height={size}
      unoptimized
      priority
      className={className}
      style={style}
    />
  );
}

type Load =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ok"; report: PairReport };

export function ReportScreen({ code, pairId }: { code: string; pairId: string }) {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`/api/reports/${encodeURIComponent(code)}/${encodeURIComponent(pairId)}`, {
          cache: "no-store",
        });
        const data = await res.json().catch(() => null);
        if (!alive) return;
        if (res.ok && data?.pair) return setLoad({ status: "ok", report: data as PairReport });
        const fallback =
          res.status === 403
            ? "이 결과지는 두 사람과 3위 안의 짝만 볼 수 있어요."
            : res.status === 404
              ? "결과지를 찾지 못했어요."
              : "결과지를 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.";
        // 서버가 준 문구는 화면에 그대로 보여줘도 되는 문구다 (docs/API.md)
        setLoad({ status: "error", message: res.status < 500 && typeof data?.error === "string" ? data.error : fallback });
      } catch {
        if (alive) setLoad({ status: "error", message: "결과지를 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요." });
      }
    })();
    return () => {
      alive = false;
    };
  }, [code, pairId, attempt]);

  if (load.status === "ok") return <Story report={load.report} code={code} pairId={pairId} />;

  return (
    <div className="rp-root flex min-h-dvh flex-1 flex-col items-center justify-center gap-3 bg-night px-5 text-center text-white">
      <Char who="santa" size={140} className={load.status === "loading" ? "rp-sway" : ""} />
      {load.status === "loading" ? (
        <div role="status">
          <h1 className="text-[23px]">산타가 장부를 넘겨보는 중이에요</h1>
          <p className="rp-blink mt-1 text-sm">처음 열 때는 10초쯤 걸릴 수 있어요</p>
        </div>
      ) : (
        <>
          <h1 role="alert" className="text-[21px]">
            {load.message}
          </h1>
          <button
            type="button"
            className={`${btn} bg-gold text-ink`}
            onClick={() => {
              setLoad({ status: "loading" });
              setAttempt((n) => n + 1);
            }}
          >
            다시 열어 보기
          </button>
          <Link href="/" className={`${btn} bg-white text-red`}>
            처음으로 가기
          </Link>
        </>
      )}
    </div>
  );
}

const SCENE_BG = [
  "bg-night text-white",
  "bg-pink text-ink",
  "bg-sky text-ink",
  "bg-red text-white",
  "bg-pink text-ink",
  "bg-night text-white",
];
const LAST = SCENE_BG.length - 1;
const POINTS_SCENE = 4;

function Story({ report, code, pairId }: { report: PairReport; code: string; pairId: string }) {
  const router = useRouter();
  // 이 컴포넌트는 결과지를 받은 뒤 브라우저에서만 처음 그려지므로 여기서 주소와 설정을 읽어도 된다.
  const [start] = useState(() => {
    const query = new URLSearchParams(window.location.search);
    const n = Number(query.get("scene"));
    const picked = Number.isInteger(n) && n >= 1 && n <= LAST + 1;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return {
      all: query.get("all") === "1" || (reduce && !picked),
      scene: picked ? n - 1 : 0,
      picked,
      // 움직임 줄이기를 켰거나 ?still=1 이면 움직임을 끈다
      still: reduce || query.get("still") === "1",
    };
  });
  const [all, setAll] = useState(start.all);
  const [scene, setScene] = useState(start.scene);
  const total = report.points.length;
  const [shown, setShown] = useState(start.picked ? total : 1);
  const [copied, setCopied] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const next = useCallback(() => {
    if (scene === POINTS_SCENE && shown < total) setShown(shown + 1);
    else if (scene < LAST) setScene(scene + 1);
  }, [scene, shown, total]);
  const prev = useCallback(() => setScene((s) => Math.max(0, s - 1)), []);

  useEffect(() => {
    if (all) return;
    const onKey = (e: KeyboardEvent) => {
      const onControl = (e.target as HTMLElement | null)?.closest?.("button, a");
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Escape") setAll(true);
      else if ((e.key === " " || e.key === "Enter") && !onControl) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [all, next, prev]);

  const share = async () => {
    const url = `${window.location.origin}/report/${encodeURIComponent(code)}/${encodeURIComponent(pairId)}`;
    const text = `${report.pair.a.nickname} × ${report.pair.b.nickname}, ${report.pair.coupleName} ${report.pair.score}점! 재미로 보는 궁합이에요.`;
    const message = `${text}\n\n${url}`;
    if (navigator.share) {
      await navigator.share({ text: message }).catch(() => {});
      return;
    }
    await navigator.clipboard?.writeText(message).catch(() => {});
    setCopied(true);
  };
  const back = () => (window.history.length > 1 ? router.back() : router.push("/"));

  const actions = (
    <div className="flex flex-col gap-2">
      <button type="button" className={`${btn} bg-gold text-ink`} onClick={share}>
        {copied ? "주소를 복사했어요" : "결과지 자랑하기"}
      </button>
      <div className="flex gap-2">
        <button
          type="button"
          className={`${btn} bg-white text-red`}
          onClick={() => {
            setScene(0);
            setShown(1);
            setAll(!all);
          }}
        >
          {all ? "이야기로 다시 보기" : "한눈에 보기"}
        </button>
        <button type="button" className={`${btn} bg-white text-red`} onClick={back}>
          돌아가기
        </button>
      </div>
    </div>
  );

  if (all) {
    return (
      <div className="rp-root flex min-h-dvh flex-1 flex-col gap-3 bg-pink px-5 pt-8 pb-6 text-ink">
        <p className="text-center text-[13px] text-sub">산타의 궁합 결과지 · 재미로 보는 궁합</p>
        <CoupleBlock report={report} animate={false} />
        <ScoreBlock report={report} animate={false} count={false} />
        <div className="grid grid-cols-2 gap-2">
          {report.people.map((p) => (
            <PersonCard key={p.member.id} person={p} animate={false} delay={0} />
          ))}
        </div>
        {report.points.slice(0, 2).map((p, i) => (
          <PointCard key={i} point={p} people={[report.pair.a, report.pair.b]} animate={false} />
        ))}
        {report.points.length > 2 && (
          <PremiumPoints
            points={report.points.slice(2)}
            people={[report.pair.a, report.pair.b]}
            unlocked={unlocked}
            onUnlock={() => setUnlocked(true)}
            animate={false}
          />
        )}
        <TipBlock report={report} dark={false} />
        {actions}
      </div>
    );
  }

  const onStage = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    next();
  };
  const fill = (i: number) =>
    i < scene ? 100 : i > scene ? 0 : scene === POINTS_SCENE ? Math.round((shown / total) * 100) : 100;
  const moreHere = scene === POINTS_SCENE && shown < total;

  return (
    <div
      className={`rp-root ${start.still ? "rp-still" : ""} flex h-dvh flex-1 cursor-pointer flex-col overflow-hidden transition-colors duration-500 select-none ${SCENE_BG[scene]}`}
      onClick={onStage}
    >
      <header className="flex items-center gap-2 px-4 pt-3">
        <div
          className="flex flex-1 gap-1"
          role="progressbar"
          aria-label="결과지 진행"
          aria-valuemin={1}
          aria-valuemax={LAST + 1}
          aria-valuenow={scene + 1}
        >
          {SCENE_BG.map((_, i) => (
            <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-black/15">
              <span
                className="block h-full rounded-full bg-current transition-[width] duration-300"
                style={{ width: `${fill(i)}%` }}
              />
            </span>
          ))}
        </div>
        <button type="button" className="min-h-9 px-1 text-[13px] underline underline-offset-4" onClick={() => setAll(true)}>
          건너뛰기
        </button>
      </header>

      <section key={scene} aria-live="polite" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 py-3">
        {scene === 0 && <Intro report={report} />}
        {scene === 1 && <People report={report} />}
        {scene === 2 && (
          <Center>
            <p className="rp-rise text-center font-jua text-[21px]">두 사람이 만나면…</p>
            <CoupleBlock report={report} animate />
          </Center>
        )}
        {scene === 3 && (
          <Center>
            <ScoreBlock report={report} animate count={!start.still} />
          </Center>
        )}
        {scene === POINTS_SCENE && (
          <Points report={report} shown={shown} unlocked={unlocked} onUnlock={() => setUnlocked(true)} />
        )}
        {scene === LAST && (
          <Center>
            <Char who="santa" size={120} className="rp-hop self-center" />
            <TipBlock report={report} dark />
          </Center>
        )}
      </section>

      <footer className="flex flex-col gap-2 px-5 pt-1 pb-5">
        {scene === LAST ? (
          actions
        ) : (
          <div className="flex gap-2">
            {scene > 0 && (
              <button type="button" className={`${btn} w-auto! shrink-0 bg-white/70 px-5 text-ink`} onClick={prev}>
                이전
              </button>
            )}
            <button type="button" className={`${btn} bg-gold text-ink`} onClick={next}>
              {moreHere ? `다음 메모 (${shown}/${total})` : "다음"}
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}

function Center({ children }: { children: ReactNode }) {
  return <div className="my-auto flex flex-col gap-3">{children}</div>;
}

/** 1. 산타가 장부를 펼친다 */
function Intro({ report }: { report: PairReport }) {
  const { a, b } = report.pair;
  return (
    <Center>
      <Char who="santa" size={170} className="rp-sway self-center" />
      <h1 className="rp-rise text-center text-[25px]" style={{ animationDelay: "0.2s" }}>
        산타가 두 사람의 사주를
        <br />
        펼쳐봤어요
      </h1>
      <p className="rp-pop self-center rounded-full bg-gold px-4 py-1 font-jua text-lg text-ink" style={{ animationDelay: "0.7s" }}>
        {a.nickname}님 × {b.nickname}님
      </p>
      <p className="rp-rise text-center text-sm" style={{ animationDelay: "1.1s" }}>
        재미로 보는 궁합이에요.
        <br />
        <span className="rp-blink inline-block">화면을 눌러 넘겨 보세요</span>
      </p>
    </Center>
  );
}

/** 2. 두 사람 소개 */
function People({ report }: { report: PairReport }) {
  return (
    <Center>
      <h2 className="rp-rise text-center text-[21px]">먼저 두 사람부터 볼게요</h2>
      <div className="grid grid-cols-2 gap-2">
        {report.people.map((p, i) => (
          <PersonCard key={p.member.id} person={p} animate delay={i * 0.5} />
        ))}
      </div>
    </Center>
  );
}

function PersonCard({ person, animate, delay }: { person: ReportPerson; animate: boolean; delay: number }) {
  const { member, counts, missing } = person;
  const max = Math.max(4, ...BARS.map((e) => counts[e]));
  const at = (s: number) => ({ animationDelay: `${delay + s}s` });
  return (
    <div className="flex flex-col items-center gap-1 rounded-[20px] bg-white p-3 text-center text-ink">
      <Char who={member.element} size={84} className={animate ? "rp-drop" : ""} style={at(0)} />
      <b className="font-jua text-lg leading-tight">{member.nickname}님</b>
      <span className="rounded-full bg-gold px-2 text-[12px] font-bold">
        {NAME[member.element]} · {person.dayMaster.split(", ")[1] ?? person.dayMaster}
      </span>
      <p className={`min-h-10 text-[13px] leading-snug ${animate ? "rp-rise" : ""}`} style={at(0.7)}>
        {person.summary}
      </p>
      <ul className="flex w-full flex-col gap-1" aria-label={`${member.nickname}님의 기운 개수`}>
        {BARS.map((e, i) => (
          <li key={e} className="flex items-center gap-1 text-[12px]">
            <span className="w-9 text-left text-sub">{NAME[e]}</span>
            <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-pink">
              <span
                className={`block h-full rounded-full ${animate ? "rp-grow" : ""}`}
                style={{ width: `${(counts[e] / max) * 100}%`, background: BAR[e], ...at(0.9 + i * 0.12) }}
              />
            </span>
            <b className="w-3 text-right">{counts[e]}</b>
          </li>
        ))}
      </ul>
      <p className={`mt-0.5 text-[12px] text-deep ${animate ? "rp-pop" : ""}`} style={at(1.7)}>
        {missing.length ? `${missing.map((e) => NAME[e]).join(", ")} 기운이 텅 비었어요` : "다섯 기운을 다 가졌어요"}
      </p>
    </div>
  );
}

/** 3. 둘이 부딪혀서 커플이 된다 */
function CoupleBlock({ report, animate }: { report: PairReport; animate: boolean }) {
  const { a, b, coupleName } = report.pair;
  const wait = (s: number) => (animate ? { animationDelay: `${s}s` } : undefined);
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div className="relative h-[210px] w-full">
        {animate && (
          <>
            <Char who={a.element} size={110} className="rp-from-left absolute top-[50px] left-[calc(50%-120px)]" />
            <Char who={b.element} size={110} className="rp-from-right absolute top-[50px] left-[calc(50%+10px)]" />
            <span aria-hidden className="rp-bang absolute top-[70px] left-[calc(50%-40px)] w-20 font-jua text-[40px] text-red">
              쾅!
            </span>
          </>
        )}
        <Image
          src={coupleImage(a.element, b.element)}
          alt={`${NAME[a.element]}와 ${NAME[b.element]} 커플`}
          width={210}
          height={210}
          unoptimized
          priority
          className={`mx-auto ${animate ? "rp-pop" : ""}`}
          style={wait(1.45)}
        />
      </div>
      <p className={`text-sm ${animate ? "rp-rise" : ""}`} style={wait(1.9)}>
        {NAME[a.element]} + {NAME[b.element]} =
      </p>
      <h2 className={`rounded-full bg-gold px-5 py-1 text-[25px] text-ink ${animate ? "rp-pop" : ""}`} style={wait(2.1)}>
        {coupleName}
      </h2>
      <p className={`text-sm ${animate ? "rp-rise" : ""}`} style={wait(2.5)}>
        {a.nickname}님과 {b.nickname}님은
        <br />
        {RELATION[report.relation]}
      </p>
    </div>
  );
}

function CountUp({ to, run }: { to: number; run: boolean }) {
  const [n, setN] = useState(run ? 0 : to);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const from = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - from) / 1400);
      setN(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, run]);
  return (
    <>
      <span aria-hidden>{n}</span>
      <span className="sr-only">{to}</span>
    </>
  );
}

/** 4. 점수. 쿠폰 티켓 모양이다. 위 조각에 점수, 점선 아래 조각에 이유를 적는다. 파인 자리는 report.css */
function ScoreBlock({ report, animate, count }: { report: PairReport; animate: boolean; count: boolean }) {
  const { a, b, score, goodReason, badReason } = report.pair;
  const people = [a, b];
  const wait = (s: number) => (animate ? { animationDelay: `${s}s` } : undefined);
  const rise = animate ? "rp-rise" : "";
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <p className="font-jua text-lg">산타가 매긴 궁합 점수는</p>
      <div className={`w-full text-ink drop-shadow-[0_6px_0_rgba(58,20,32,0.18)] ${rise}`}>
        <div className="rp-ticket-top relative rounded-t-[20px] bg-white px-4 pt-4 pb-5">
          {/* 양옆을 비워서 긴 닉네임이 도장과 겹치지 않게 한다 */}
          <p className="px-14 text-[13px] font-bold text-sub">
            {a.nickname}님 × {b.nickname}님
          </p>
          <p className="font-jua leading-none text-red">
            <span className={animate ? "text-[104px]" : "text-[80px]"}>
              <CountUp to={score} run={count} />
            </span>
            <span className="text-[28px]">점</span>
          </p>
          <h2 className={`text-[21px] ${animate ? "rp-pop" : ""}`} style={wait(1.5)}>
            {report.headline}
          </h2>
          <span
            aria-hidden
            className="absolute top-3 right-3 grid size-[50px] rotate-[14deg] place-items-center rounded-full border-[3px] border-red font-jua text-[13px] leading-tight text-red"
          >
            산타
            <br />
            인증
          </span>
        </div>
        <div className="rp-ticket-bottom -mt-px flex flex-col gap-2 rounded-b-[20px] bg-white px-4 pb-4 text-left">
          <div className="border-t-2 border-dashed border-ink/20" />
          <div className={rise} style={wait(1.9)}>
            <b className="text-[13px] text-pine">끌리는 이유</b>
            <p>
              <Hi text={goodReason} people={people} />
            </p>
          </div>
          <div className={rise} style={wait(2.2)}>
            <b className="text-[13px] text-deep">부딪히는 이유</b>
            <p>
              <Hi text={badReason} people={people} />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const ELEMENT_BY_NAME = Object.fromEntries(BARS.map((e) => [NAME[e], e])) as Record<string, Element>;
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * 문장에서 두 사람 이름과 사물 이름에만 사물 색을 입힌다. 나머지 글자는 그대로 둔다. 흰 카드 안에서만 쓴다.
 * 이름은 "님"이 붙은 것만 칠한다. 한 글자 닉네임이 문장 곳곳에 칠해지지 않게 하려는 것이다.
 * ponytail: 사물 이름은 앞뒤 글자를 보고 고른다("한눈에", "눈치"는 빼고 "눈은", "눈 기운"은 칠한다). 잘못 칠하면 뒤 글자 목록을 손본다.
 */
function Hi({ text, people }: { text: string; people: Member[] }) {
  const names = people.map((p) => `${escapeRe(p.nickname)}(?=님)`);
  const things = "(?:트리|벽난로|쿠키|종|눈)(?=[은는이가을를와과의도]?(?:[\\s,.!)(]|$)| 기운|예요|이에요)";
  const parts = text.split(new RegExp(`(${[...names, things].join("|")})`));
  return parts.map((part, i) => {
    if (i % 2 === 0) return part;
    const person = people.find((p) => p.nickname === part);
    // 사물 이름 앞에 한글이 붙어 있으면 다른 낱말이다. 뒤돌아보기 정규식은 옛 사파리에서 깨져서 여기서 본다.
    if (!person && /[가-힣]$/.test(parts[i - 1])) return part;
    const element = person?.element ?? ELEMENT_BY_NAME[part];
    return (
      <b key={i} style={{ color: INK[element] }}>
        {part}
      </b>
    );
  });
}

function PointCard({ point, people, animate }: { point: ReportPoint; people: Member[]; animate: boolean }) {
  const tone = TONE[point.tone] ?? TONE.info;
  return (
    <div className={`rounded-[20px] bg-white p-3.5 text-ink ${animate ? "rp-rise" : ""}`}>
      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[12px] font-bold ${tone.className}`}>{tone.label}</span>
      <h3 className="mt-1 text-lg">{point.title}</h3>
      <p className="text-sm leading-snug">
        <Hi text={point.body} people={people} />
      </p>
    </div>
  );
}

function PremiumPoints({
  points,
  people,
  unlocked,
  onUnlock,
  animate,
}: {
  points: ReportPoint[];
  people: Member[];
  unlocked: boolean;
  onUnlock: () => void;
  animate: boolean;
}) {
  if (!points.length) return null;
  if (unlocked) {
    return (
      <>
        {points.map((p, i) => (
          <PointCard key={i} point={p} people={people} animate={animate} />
        ))}
      </>
    );
  }
  return (
    <div className="relative overflow-hidden rounded-[20px]">
      <div className="pointer-events-none flex flex-col gap-3 select-none blur-[6px]">
        {points.map((p, i) => (
          <PointCard key={i} point={p} people={people} animate={false} />
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-[20px] bg-white/65 px-5 text-center backdrop-blur-[1px]">
        <span className="rounded-full bg-gold px-2.5 py-0.5 text-[12px] font-bold text-ink">프리미엄 심화 풀이</span>
        <p className="font-jua text-lg text-ink">
          숨겨진 궁합 메모 {points.length}개 더 보기
        </p>
        <p className="text-xs text-sub">싸울 때 패턴 · 화해 치트키 · 숨은 만세력 풀이</p>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUnlock();
          }}
          className={`${btn} mt-1 max-w-[240px] bg-gold text-ink shadow-[0_4px_0_#d99b1e]`}
        >
          🔒 990원으로 바로 열기
        </button>
      </div>
    </div>
  );
}

/** 5. 메모를 한 장씩 */
function Points({
  report,
  shown,
  unlocked,
  onUnlock,
}: {
  report: PairReport;
  shown: number;
  unlocked: boolean;
  onUnlock: () => void;
}) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [shown, unlocked]);
  const visible = report.points.slice(0, shown);
  const freePoints = visible.slice(0, 2);
  const paidPoints = visible.slice(2);
  return (
    <>
      <h2 className="text-center text-[21px]">산타가 장부에 적어 둔 메모</h2>
      {freePoints.map((p, i) => (
        <PointCard key={i} point={p} people={[report.pair.a, report.pair.b]} animate />
      ))}
      <PremiumPoints
        points={paidPoints}
        people={[report.pair.a, report.pair.b]}
        unlocked={unlocked}
        onUnlock={onUnlock}
        animate
      />
      {shown < report.points.length && (
        <p className="rp-blink text-center text-[13px] text-sub">눌러서 다음 메모를 펼쳐 보세요</p>
      )}
      <div ref={end} />
    </>
  );
}

/** 6. 마지막 한마디 */
function TipBlock({ report, dark }: { report: PairReport; dark: boolean }) {
  return (
    <div className="flex flex-col gap-2 text-center">
      <p className="font-jua text-lg">산타의 한마디</p>
      <h2 className={`rounded-[20px] bg-white p-4 text-[21px] text-ink ${dark ? "rp-pop" : ""}`}>{report.tip}</h2>
      <p className={`text-[13px] leading-snug ${dark ? "text-white/80" : "text-sub"}`}>{report.howScored}</p>
    </div>
  );
}
