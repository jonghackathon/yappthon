import { readJson, respond, signupUser } from "@/lib/db";

export async function POST(request: Request) {
  return respond(async () => signupUser(await readJson(request)));
}
