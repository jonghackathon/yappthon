import { findSpace, liveOnce, respond, STREAM_MS, subscribe, viewerHash } from "@/lib/db";

export const dynamic = "force-dynamic";

// 트리 실시간 중계(SSE). 이벤트 두 가지가 온다.
//   tree: TreeLive  트리 전체 모습. 바뀔 때마다
//   me:   LiveMe    보고 있는 사람의 상태(대기 순서, 들어간 결과). 바뀔 때마다
// ?once=1 이면 { tree, me }를 JSON으로 한 번만 준다. SSE가 막힌 와이파이에서 폴링으로 쓴다.
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const tokenHash = code === "demo" ? null : await viewerHash(code);
  if (new URL(request.url).searchParams.has("once")) return respond(() => liveOnce(code, tokenHash));

  let room = null;
  if (code !== "demo") {
    try {
      room = await findSpace(code, "tree");
    } catch (error) {
      return respond(() => Promise.reject(error));
    }
  }

  const encoder = new TextEncoder();
  let stop = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let open = true;
      const close = () => {
        if (!open) return;
        open = false;
        unsubscribe();
        clearTimeout(timer);
        try {
          controller.close();
        } catch {}
      };
      const send = (chunk: string) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          close();
        }
      };
      // 끊겼을 때 1.5초 뒤 다시 붙는다.
      send("retry: 1500\n\n");
      const unsubscribe = subscribe(code, room, tokenHash, send);
      const timer = setTimeout(close, STREAM_MS);
      request.signal.addEventListener("abort", close);
      stop = close;
    },
    cancel() {
      stop();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
