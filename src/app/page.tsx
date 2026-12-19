import { ElementIcon, Gap, LinkButton, Screen } from "@/components/ui";

/** 1. 시작 */
export default function Home() {
  return (
    <Screen tone="sky">
      <div className="mt-3.5 flex flex-col items-center gap-2 text-center">
        <h1 className="text-[33px]">산타의 중매</h1>
        <p>
          내 스토리에 온 사람 중에
          <br />
          인연이 있을지도 몰라요
        </p>
      </div>
      <Gap />
      <div className="flex justify-center">
        <ElementIcon element="tree" size={160} />
      </div>
      <Gap />
      <LinkButton href="/start">나는 왜 솔로일까?</LinkButton>
      <LinkButton href="/start?tree=new" variant="white">
        내 트리 만들기
      </LinkButton>
      <p className="text-center text-[13px]">1분이면 돼요 · 로그인 없음</p>
    </Screen>
  );
}
