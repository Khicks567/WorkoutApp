import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { Database } from "@/app/database connect/dbconfig";
import User from "@/models/usermodel";
import { cookies } from "next/headers";

export async function GET() {
  try {
    await Database();

    // Get the token
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
