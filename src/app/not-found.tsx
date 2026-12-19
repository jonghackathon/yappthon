import Image from "next/image";
import { Gap, LinkButton, Screen, Title } from "@/components/ui";

/** 없는 주소로 들어왔을 때 */
export default function NotFound() {
  return (
    <Screen tone="cream" snow>
      <Gap />
      <div className="flex flex-col items-center gap-3 text-center">
        <Image src="/assets/deer.svg" alt="" width={120} height={120} />
        <Title>
          산타가 이 페이지를
          <br />
          찾지 못했어요
        </Title>
        <p className="text-sub">
          주소가 잘못됐거나 없어진 페이지예요.
          <br />
          주소를 다시 확인해 주세요.
        </p>
      </div>
      <Gap />
      <LinkButton href="/">처음으로 가기</LinkButton>
    </Screen>
  );
}
