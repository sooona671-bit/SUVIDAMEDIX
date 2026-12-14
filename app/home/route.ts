import { NextResponse, type NextRequest } from "next/server";

export function GET(request: NextRequest) {
  const destination = request.nextUrl.clone();
  destination.pathname = "/";
  return NextResponse.redirect(destination, 301);
}
