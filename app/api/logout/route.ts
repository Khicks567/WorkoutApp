import { NextResponse } from "next/server";

async function logoutAction() {
  const response = NextResponse.json(
    { message: "Logged out successfully" },
    { status: 200 },
  );

  response.cookies.set("token", "", {
    httpOnly: true,
    expires: new Date(0),
    path: "/",
  });

  return response;
}

export async function GET() {
  return logoutAction();
}

export async function POST() {
  return logoutAction();
}
