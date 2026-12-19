import { loginUser, readJson, respond } from "@/lib/db";

export async function POST(request: Request) {
  return respond(async () => loginUser(await readJson(request)));
}
