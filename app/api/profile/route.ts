import { NextRequest, NextResponse } from "next/server";
import { Database } from "@/app/database connect/dbconfig";
import User from "@/models/usermodel";
import jwt from "jsonwebtoken"; // or 'jose' if using Edge runtime

export async function GET(request: NextRequest) {
  try {
    await Database();

    const token = request.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);

    const userId = decoded.userId;

    if (!userId) {
      return NextResponse.json(
        { message: "Invalid token payload" },
        { status: 400 },
      );
    }

    const user = await User.findById(userId)
      .select("-password")
      .populate("likedWorkouts")
      .populate("createdWorkouts")
      .populate({
        path: "savedWorkouts.workoutId",
        model: "Workout",
      });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user, { status: 200 });
  } catch (error: any) {
    console.error("JWT Error:", error.message);
    return NextResponse.json(
      { message: "Unauthorized", error: error.message },
      { status: 401 },
    );
  }
}
