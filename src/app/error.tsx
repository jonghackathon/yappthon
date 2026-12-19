"use client";

import Image from "next/image";
import { Button, Gap, LinkButton, Screen, Title } from "@/components/ui";

/** 화면을 그리다 오류가 났을 때. 오류 내용은 보여주지 않는다. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Screen tone="cream" snow>
      <Gap />
      <div className="flex flex-col items-center gap-3 text-center">
        <Image src="/assets/deer.svg" alt="" width={120} height={120} />
        <Title>잠시 문제가 생겼어요</Title>
        <p className="text-sub">
          산타 썰매가 잠깐 멈췄어요.
          <br />
          잠시 후 다시 시도해 주세요.
        </p>
      </div>
      <Gap />
      <Button onClick={() => retry()}>다시 시도하기</Button>
      <LinkButton href="/" variant="white">
        처음으로 가기
      </LinkButton>
    </Screen>
  );
}
