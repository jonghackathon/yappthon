import { getMatchOverview, readJson, requestMatch, respond } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return respond(() => getMatchOverview());
}

export async function POST(request: Request) {
  return respond(async () => requestMatch((await readJson(request)).targetUserId));
}
