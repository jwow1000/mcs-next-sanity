import type { NextRequest } from "next/server";
import { searchArticles } from "@/padma/articles";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.slice(0, 200) ?? "";
  return Response.json(await searchArticles(query));
}
