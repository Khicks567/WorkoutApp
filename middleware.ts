import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  //  public paths

  const isPublicPath = path === "/login" || path === "/siginup" || path === "/";

  //  Get the token
  const token = request.cookies.get("token")?.value || "";

  if (isPublicPath && token) {
    if (path !== "/") {
      return NextResponse.redirect(new URL("/", request.nextUrl));
    }
  }

  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL("/login", request.nextUrl));
  }

  return NextResponse.next();
}

// Protected Paths
export const config = {
  matcher: [
    "/",
    "/login",
    "/signup",
    "/createWorkouts",
    "/displayWorkouts",
    "/showworkouts",
    "/profile",
    "/progresspictures",
    "/calorie",
  ],
};
