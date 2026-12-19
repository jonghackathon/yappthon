"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Card, Choice, ChoiceGroup, ELEMENTS, Gap, Hint, Input, Label, LinkButton, Screen, Tag, Title } from "@/components/ui";
import { WheelSheet, type WheelColumn } from "@/components/start/WheelSheet";
import type { MatchOverview, UserProfile } from "@/shared/types";

type DateDraft = { year: string; month: string; day: string };
type TimeDraft = { ampm: string; hour: string; minute: string };
type Tab = "candidates" | "incoming" | "matched" | "profile";

const pad = (n: number) => String(n).padStart(2, "0");
const YEARS = Array.from({ length: 2025 - 1950 + 1 }, (_, i) => {
  const y = String(1950 + i);
  return { value: y, label: `${y}년` };
});
const MONTHS = Array.from({ length: 12 }, (_, i) => ({ value: pad(i + 1), label: `${i + 1}월` }));
const AMPMS = [
  { value: "AM", label: "오전" },
  { value: "PM", label: "오후" },
];
const HOURS_12 = ["12", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"].map((h) => ({
  value: h,
  label: `${Number(h)}시`,
}));
const MINUTES = Array.from({ length: 60 }, (_, i) => ({ value: pad(i), label: `${pad(i)}분` }));

const daysInMonth = (y: string, m: string) => new Date(Number(y), Number(m), 0).getDate();
const toDateDraft = (date: string): DateDraft => {
  const [y, m, d] = date ? date.split("-") : ["1999", "01", "01"];
  return { year: y, month: m, day: d };
};
const toTimeDraft = (time: string): TimeDraft => {
  if (!time) return { ampm: "PM", hour: "12", minute: "00" };
  const [hh, mm] = time.split(":");
  const h = Number(hh);
  return { ampm: h < 12 ? "AM" : "PM", hour: pad(h % 12 === 0 ? 12 : h % 12), minute: mm };
};
const to24Hour = ({ ampm, hour, minute }: TimeDraft) => {
  const h12 = Number(hour) % 12;
  return `${pad(ampm === "PM" ? h12 + 12 : h12)}:${minute}`;
};

export function MatchScreen({ initialMode = "signup" }: { initialMode?: "login" | "signup" }) {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<MatchOverview | null>(null);
  const [tab, setTab] = useState<Tab>("candidates");
  const [toast, setToast] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // 프로필 수정 상태
  const [editContact, setEditContact] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // 인증 폼 상태
  const [authMode, setAuthMode] = useState<"login" | "signup">(initialMode);
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [contact, setContact] = useState("");
  const [date, setDate] = useState("");
  const [knowTime, setKnowTime] = useState(false);
  const [time, setTime] = useState("");
  const [picker, setPicker] = useState<"date" | "time" | null>(null);
  const [dateDraft, setDateDraft] = useState<DateDraft>(() => toDateDraft(""));
  const [timeDraft, setTimeDraft] = useState<TimeDraft>(() => toTimeDraft(""));
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");

  const prevCountsRef = useRef<{ matched: number; incoming: number } | null>(null);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? "" : cur)), 2600);
  }, []);

  const load = useCallback(
    async (syncContact = true) => {
      try {
        const res = await fetch("/api/match", { cache: "no-store" });
        if (res.status === 401) {
          setOverview(null);
          prevCountsRef.current = null;
          return;
        }
        if (!res.ok) return;
        const data = (await res.json()) as MatchOverview;
        const prev = prevCountsRef.current;
        if (prev) {
          if (data.matched.length > prev.matched) {
            flash("🎉 새로운 중매가 성사됐어요!");
          } else if (data.incoming.length > prev.incoming) {
            flash("💌 새로운 중매 신청이 도착했어요!");
          }
        }
        prevCountsRef.current = { matched: data.matched.length, incoming: data.incoming.length };
        setOverview(data);
        if (syncContact) setEditContact(data.me.contact);
      } finally {
        setLoading(false);
      }
    },
    [flash],
  );

  useEffect(() => {
    let active = true;
    fetch("/api/match", { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401 || !res.ok) {
          setOverview(null);
          prevCountsRef.current = null;
          return;
        }
        const data = (await res.json()) as MatchOverview;
        if (!active) return;
        prevCountsRef.current = { matched: data.matched.length, incoming: data.incoming.length };
        setOverview(data);
        setEditContact(data.me.contact);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // 로그인 상태일 때 4초마다 + 화면 복귀 시 새로고침 없이 중매/성사 상태 자동 갱신
  const loggedIn = overview !== null;
  useEffect(() => {
    if (!loggedIn) return;
    const poll = () => {
      if (document.visibilityState === "visible") {
        void load(false);
      }
    };
    const timer = window.setInterval(poll, 4000);
    window.addEventListener("focus", poll);
    document.addEventListener("visibilitychange", poll);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", poll);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [loggedIn, load]);

  const dateColumns = useMemo<WheelColumn[]>(() => {
    const maxDay = daysInMonth(dateDraft.year, dateDraft.month);
    return [
      { key: "year", options: YEARS },
      { key: "month", options: MONTHS },
      {
        key: "day",
        options: Array.from({ length: maxDay }, (_, i) => ({ value: pad(i + 1), label: `${i + 1}일` })),
      },
    ];
  }, [dateDraft.year, dateDraft.month]);

  const timeColumns = useMemo<WheelColumn[]>(
    () => [
      { key: "ampm", options: AMPMS },
      { key: "hour", options: HOURS_12 },
      { key: "minute", options: MINUTES },
    ],
    [],
  );

  const handleAuth = async () => {
    setAuthBusy(true);
    setAuthError("");
    try {
      const url = authMode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const payload =
        authMode === "login"
          ? { nickname, password }
          : { nickname, password, contact, birth: { date, time: knowTime ? time : null } };
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "요청을 처리하지 못했어요.");
      await load();
    } catch (e) {
      setAuthError((e instanceof Error && e.message) || "잠시 후 다시 시도해 주세요.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setOverview(null);
  };

  const saveProfile = async (patch: { contact?: string; matchingOpen?: boolean }) => {
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json().catch(() => null)) as { user?: UserProfile; error?: string } | null;
      if (!res.ok || !data?.user) throw new Error(data?.error);
      setOverview((prev) => (prev ? { ...prev, me: data.user! } : prev));
      flash("설정을 저장했어요.");
    } catch (e) {
      flash((e instanceof Error && e.message) || "저장에 실패했어요.");
    } finally {
      setSavingProfile(false);
    }
  };

  const sendRequest = async (targetUserId: string, targetNickname: string) => {
    setBusyId(targetUserId);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error);
      flash(
        data.status === "accepted"
          ? `🎉 ${targetNickname}님과 매칭이 성사됐어요!`
          : `${targetNickname}님에게 산타의 중매를 신청했어요.`,
      );
      await load();
      if (data.status === "accepted") setTab("matched");
    } catch (e) {
      flash((e instanceof Error && e.message) || "신청에 실패했어요.");
    } finally {
      setBusyId(null);
    }
  };

  const respond = async (requestId: string, action: "accept" | "reject", partnerName: string) => {
    setBusyId(requestId);
    try {
      const res = await fetch("/api/match/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, action }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error);
      flash(action === "accept" ? `🎉 ${partnerName}님과 인연이 성사됐어요!` : "정중히 넘겼어요.");
      await load();
      if (action === "accept") setTab("matched");
    } catch (e) {
      flash((e instanceof Error && e.message) || "처리에 실패했어요.");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <Screen tone="cream">
        <Gap />
        <p className="text-center text-sub">산타의 명부를 펼치는 중이에요...</p>
        <Gap />
      </Screen>
    );
  }

  // 비로그인: 초간단 닉네임·비밀번호 가입/로그인
  if (!overview) {
    const canSubmit =
      authMode === "login"
        ? Boolean(nickname.trim().length >= 2 && password.length >= 4)
        : Boolean(nickname.trim().length >= 2 && password.length >= 4 && date && (!knowTime || time));

    return (
      <Screen tone="cream">
        <div className="flex justify-end">
          <Tag>산타의 중매</Tag>
        </div>

        <Title>
          닉네임·비밀번호만으로
          <br />
          사주 매칭 시작하기
        </Title>
        <Hint>가입하면 내 트리가 자동으로 생기고, 남의 트리에 선물을 걸면 내 트리에도 같이 걸려요.</Hint>

        <div className="flex gap-2">
          <Choice on={authMode === "signup"} onClick={() => setAuthMode("signup")}>
            새로 시작
          </Choice>
          <Choice on={authMode === "login"} onClick={() => setAuthMode("login")}>
            로그인
          </Choice>
        </div>

        <Label htmlFor="auth-nick">닉네임</Label>
        <Input
          id="auth-nick"
          placeholder="2~12자 (로그인·트리에 함께 쓰여요)"
          value={nickname}
          maxLength={12}
          onChange={(e) => setNickname(e.target.value)}
        />

        <Label htmlFor="login-pw">비밀번호</Label>
        <Input
          id="login-pw"
          type="password"
          placeholder="4자 이상"
          value={password}
          maxLength={50}
          onChange={(e) => setPassword(e.target.value)}
        />

        {authMode === "signup" && (
          <>
            <Label htmlFor="signup-date">생년월일 (양력)</Label>
            <button
              id="signup-date"
              type="button"
              onClick={() => {
                setDateDraft(toDateDraft(date));
                setPicker("date");
              }}
              className={`min-h-[46px] w-full rounded-[14px] border-2 border-pink bg-white px-3 text-left shadow-[0_2px_8px_rgba(58,20,32,0.05)] outline-none focus:border-red ${
                date ? "text-ink" : "text-sub/60"
              }`}
            >
              {date
                ? `${date.split("-")[0]}년 ${Number(date.split("-")[1])}월 ${Number(date.split("-")[2])}일`
                : "생년월일을 선택해주세요"}
            </button>

            <ChoiceGroup label="태어난 시간">
              <Choice
                on={knowTime}
                onClick={() => {
                  setKnowTime(true);
                  if (!time) {
                    setTimeDraft(toTimeDraft(time));
                    setPicker("time");
                  }
                }}
              >
                시간 입력
              </Choice>
              <Choice on={!knowTime} onClick={() => setKnowTime(false)}>
                몰라요
              </Choice>
            </ChoiceGroup>

            {knowTime && (
              <button
                type="button"
                onClick={() => {
                  setTimeDraft(toTimeDraft(time));
                  setPicker("time");
                }}
                className={`min-h-[46px] w-full rounded-[14px] border-2 border-pink bg-white px-3 text-left shadow-[0_2px_8px_rgba(58,20,32,0.05)] outline-none focus:border-red ${
                  time ? "text-ink" : "text-sub/60"
                }`}
              >
                {time
                  ? `${toTimeDraft(time).ampm === "AM" ? "오전" : "오후"} ${Number(toTimeDraft(time).hour)}시 ${toTimeDraft(time).minute}분`
                  : "태어난 시간을 선택해주세요"}
              </button>
            )}

            <Label htmlFor="signup-contact">연락처 (양쪽 수락 시에만 공개)</Label>
            <Input
              id="signup-contact"
              placeholder="예: @insta_id 또는 오픈채팅 링크 (선택)"
              value={contact}
              maxLength={80}
              onChange={(e) => setContact(e.target.value)}
            />
          </>
        )}

        {authError && <Hint error>{authError}</Hint>}

        <Gap />
        <Button disabled={!canSubmit || authBusy} onClick={handleAuth}>
          {authBusy ? "처리하는 중이에요..." : authMode === "login" ? "로그인하고 매칭 보기" : "가입하고 내 트리·매칭 열기"}
        </Button>

        <WheelSheet
          open={picker === "date"}
          title="생년월일 선택"
          columns={dateColumns}
          value={dateDraft}
          onChange={(next) => {
            const maxDay = daysInMonth(next.year, next.month);
            setDateDraft({ ...next, day: Number(next.day) > maxDay ? pad(maxDay) : next.day });
          }}
          onClose={() => setPicker(null)}
          onConfirm={() => {
            setDate(`${dateDraft.year}-${dateDraft.month}-${dateDraft.day}`);
            setPicker(null);
          }}
        />
        <WheelSheet
          open={picker === "time"}
          title="태어난 시간 선택"
          columns={timeColumns}
          value={timeDraft}
          onChange={setTimeDraft}
          onClose={() => setPicker(null)}
          onConfirm={() => {
            setTime(to24Hour(timeDraft));
            setPicker(null);
          }}
        />
      </Screen>
    );
  }

  const { me, candidates, incoming, outgoing, matched } = overview;

  const navItems: { key: Tab; label: string; badge?: number; icon: React.ReactNode }[] = [
    {
      key: "candidates",
      label: "추천",
      badge: candidates.length,
      icon: (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l2.4 5.2L20 10l-4.2 3.8L17 19.5 12 16.6 7 19.5l1.2-5.7L4 10l5.6-1.8L12 3z" />
        </svg>
      ),
    },
    {
      key: "incoming",
      label: "받은 중매",
      badge: incoming.length,
      icon: (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
      ),
    },
    {
      key: "matched",
      label: "성사",
      badge: matched.length,
      icon: (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20.5s-7-4.5-9-8.7C1.5 8.5 3.6 5 7 5c2 0 3.7 1.1 5 2.8C13.3 6.1 15 5 17 5c3.4 0 5.5 3.5 4 6.8-2 4.2-9 8.7-9 8.7z" />
        </svg>
      ),
    },
    {
      key: "profile",
      label: "내 정보",
      icon: (
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6" />
        </svg>
      ),
    },
  ];

  const tabTitle: Record<Tab, string> = {
    candidates: "산타가 고른 추천 인연",
    incoming: "도착한 중매 신청",
    matched: "성사된 인연",
    profile: "내 프로필 & 트리",
  };

  return (
    <Screen tone="cream">
      <div className="flex items-center justify-between gap-2">
        <Title>{tabTitle[tab]}</Title>
        {me.treeCode && (
          <Link
            href={`/tree/${me.treeCode}`}
            className="shrink-0 rounded-full bg-red px-3.5 py-1.5 font-jua text-sm text-white shadow-[0_3px_0_#a81f35] active:translate-y-0.5"
          >
            내 트리
          </Link>
        )}
      </div>

      {toast && (
        <div role="status" className="rounded-2xl bg-pine px-3 py-2 text-center text-sm font-medium text-white shadow-xs">
          {toast}
        </div>
      )}

      <div className="pb-24">
        {/* 탭 1: 사주 궁합 높은 추천 인연 */}
        {tab === "candidates" && (
          <div className="flex flex-col gap-2.5">
            {candidates.length === 0 ? (
              <Card className="py-8 text-center text-sm text-sub">
                아직 추천할 인연이 없어요. 친구들에게 트리 링크를 공유해 보세요!
              </Card>
            ) : (
              candidates.map((c) => (
                <Card key={c.userId} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2.5">
                    <Image
                      src={`/characters/char-${c.element}.webp`}
                      alt={ELEMENTS[c.element].name}
                      width={44}
                      height={44}
                      unoptimized
                      className="size-11 rounded-full bg-pink"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <b className="truncate">{c.nickname}</b>
                        <span className="text-xs text-sub">{c.coupleName}</span>
                      </div>
                      <p className="truncate text-xs text-sub">{c.goodReason}</p>
                    </div>
                    <Tag>{c.score}점</Tag>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      disabled={busyId === c.userId}
                      onClick={() => sendRequest(c.userId, c.nickname)}
                      className="min-h-10 text-base"
                    >
                      {busyId === c.userId ? "보내는 중..." : "중매 신청하기"}
                    </Button>
                    {c.treeCode && (
                      <LinkButton
                        href={`/tree/${c.treeCode}`}
                        variant="white"
                        className="min-h-10 shrink-0 basis-28 text-sm leading-6"
                      >
                        선물 걸기
                      </LinkButton>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {/* 탭 2: 받은 중매 요청 */}
        {tab === "incoming" && (
          <div className="flex flex-col gap-2.5">
            {incoming.length === 0 ? (
              <Card className="py-8 text-center text-sm text-sub">아직 도착한 중매 신청이 없어요.</Card>
            ) : (
              incoming.map((r) => (
                <Card key={r.id} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2.5">
                    <Image
                      src={`/characters/char-${r.partner.element}.webp`}
                      alt={ELEMENTS[r.partner.element].name}
                      width={44}
                      height={44}
                      unoptimized
                      className="size-11 rounded-full bg-pink"
                    />
                    <div className="min-w-0 flex-1">
                      <b>{r.partner.nickname}님이 중매를 신청했어요</b>
                      <p className="text-xs text-sub">
                        {r.coupleName} · {r.goodReason}
                      </p>
                    </div>
                    <Tag>{r.score}점</Tag>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      disabled={busyId === r.id}
                      onClick={() => respond(r.id, "accept", r.partner.nickname)}
                      className="min-h-10 text-base"
                    >
                      수락하기
                    </Button>
                    <Button
                      variant="white"
                      disabled={busyId === r.id}
                      onClick={() => respond(r.id, "reject", r.partner.nickname)}
                      className="min-h-10 basis-24 text-base"
                    >
                      다음에
                    </Button>
                  </div>
                </Card>
              ))
            )}

            {outgoing.length > 0 && (
              <div className="mt-2 flex flex-col gap-1.5">
                <p className="text-xs text-sub">내가 보낸 중매 ({outgoing.length})</p>
                {outgoing.map((r) => (
                  <Card key={r.id} className="flex items-center justify-between py-2.5 text-sm">
                    <span>
                      <b>{r.partner.nickname}</b> · {r.coupleName} ({r.score}점)
                    </span>
                    <span className="text-xs text-sub">응답 대기 중</span>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 탭 3: 성사된 인연 (연락처 공개) */}
        {tab === "matched" && (
          <div className="flex flex-col gap-2.5">
            {matched.length === 0 ? (
              <Card className="py-8 text-center text-sm text-sub">
                아직 성사된 인연이 없어요. 추천 탭에서 먼저 중매를 신청해 보세요!
              </Card>
            ) : (
              matched.map((r) => (
                <Card key={r.id} className="flex flex-col gap-2 border-gold bg-gold/15">
                  <div className="flex items-center gap-2.5">
                    <Image
                      src={`/characters/char-${r.partner.element}.webp`}
                      alt={ELEMENTS[r.partner.element].name}
                      width={44}
                      height={44}
                      unoptimized
                      className="size-11 rounded-full bg-white"
                    />
                    <div className="min-w-0 flex-1">
                      <b>🎉 {r.partner.nickname}님과 매칭 성사!</b>
                      <p className="text-xs text-sub">
                        {r.coupleName} · {r.score}점
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-white px-3 py-2 text-sm">
                    <span className="text-xs text-sub">상대 연락처: </span>
                    <b>{r.partner.contact || "아직 연락처가 등록되지 않았어요"}</b>
                  </div>
                  <div className="flex gap-2">
                    {r.partner.contact && (
                      <Button
                        variant="gold"
                        className="min-h-10 text-base"
                        onClick={async () => {
                          await navigator.clipboard?.writeText(r.partner.contact ?? "").catch(() => {});
                          flash("연락처를 복사했어요!");
                        }}
                      >
                        연락처 복사
                      </Button>
                    )}
                    {r.partner.treeCode && (
                      <LinkButton href={`/tree/${r.partner.treeCode}`} variant="white" className="min-h-10 text-base">
                        상대 트리 보기
                      </LinkButton>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {/* 탭 4: 내 프로필 & 설정 */}
        {tab === "profile" && (
          <div className="flex flex-col gap-3">
            <Card className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Image
                  src={`/characters/char-${me.element}.webp`}
                  alt={ELEMENTS[me.element].name}
                  width={56}
                  height={56}
                  unoptimized
                  className="size-14 rounded-full bg-pink"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <b className="truncate text-lg">{me.nickname}</b>
                    <Tag>{ELEMENTS[me.element].name}</Tag>
                  </div>
                  <p className="text-xs text-sub">산타의 중매 회원</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Input
                  placeholder="연락처 (@인스타ID · 오픈채팅)"
                  value={editContact}
                  maxLength={80}
                  onChange={(e) => setEditContact(e.target.value)}
                  className="min-h-10 text-sm"
                />
                <button
                  type="button"
                  disabled={savingProfile}
                  onClick={() => saveProfile({ contact: editContact })}
                  className="shrink-0 rounded-xl bg-pink px-3 py-2 text-sm font-bold text-deep"
                >
                  저장
                </button>
              </div>

              <label className="flex cursor-pointer items-center justify-between text-xs text-sub">
                <span>사주 매칭 추천에 내 프로필 공개하기</span>
                <input
                  type="checkbox"
                  className="size-4 accent-red"
                  checked={me.matchingOpen}
                  onChange={(e) => saveProfile({ matchingOpen: e.target.checked })}
                />
              </label>
            </Card>

            {me.treeCode && (
              <LinkButton href={`/tree/${me.treeCode}`}>내 트리 보러가기</LinkButton>
            )}
            <Button variant="white" onClick={handleLogout}>
              로그아웃
            </Button>
          </div>
        )}
      </div>

      {/* 하단 고정 바텀 네비게이션 */}
      <nav
        aria-label="사주 매칭 메뉴"
        className="fixed bottom-0 left-1/2 z-30 grid w-full max-w-[430px] -translate-x-1/2 grid-cols-4 border-t border-pink/80 bg-white/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(58,20,32,0.06)] backdrop-blur-md"
      >
        {navItems.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => {
                setTab(item.key);
                void load(false);
              }}
              className={`relative flex flex-col items-center gap-0.5 rounded-xl py-1 transition-colors ${
                active ? "font-bold text-red" : "text-sub"
              }`}
            >
              <span className="relative">
                {item.icon}
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 flex min-w-4 items-center justify-center rounded-full bg-red px-1 text-[10px] leading-4 font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="text-[11px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </Screen>
  );
}
