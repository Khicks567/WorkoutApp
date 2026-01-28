import { NextRequest, NextResponse } from "next/server";
import { Database } from "@/app/database connect/dbconfig";
import User from "@/models/usermodel";
import jwt from "jsonwebtoken";

export async function DELETE(request: NextRequest) {
  try {
    await Database();

    // Get the ID
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("id");

    if (!sessionId) {
      return NextResponse.json(
        { message: "Workout ID is required" },
        { status: 400 },
      );
    }

    // Get user token
    const token = request.cookies.get("token")?.value;
    if (!token)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);

    // Remove from database
    await User.findByIdAndUpdate(decoded.userId, {
      $pull: { savedWorkouts: { _id: sessionId } },
    });

    return NextResponse.json({ message: "Workout deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
