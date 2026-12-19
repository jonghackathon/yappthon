import { getCurrentUser, readJson, respond, updateUserProfile } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return respond(async () => ({ user: await getCurrentUser() }));
}

export async function PATCH(request: Request) {
  return respond(async () => ({ user: await updateUserProfile(await readJson(request)) }));
}
