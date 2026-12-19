import { readJson, respond, respondMatch } from "@/lib/db";

export async function POST(request: Request) {
  return respond(async () => {
    const body = await readJson(request);
    return respondMatch(body.requestId, body.action);
  });
}
