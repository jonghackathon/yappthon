import { logoutUser, respond } from "@/lib/db";

export async function POST() {
  return respond(() => logoutUser());
}
