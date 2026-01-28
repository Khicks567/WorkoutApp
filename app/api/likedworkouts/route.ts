import { NextRequest, NextResponse } from "next/server";
import { Database } from "@/app/database connect/dbconfig";
import User from "@/models/usermodel";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

export async function POST(request: NextRequest) {
  try {
    await Database();

    const token = request.cookies.get("token")?.value;
    if (!token)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);
    const userId = decoded.userId;

    const { workoutId } = await request.json();
    if (!workoutId)
      return NextResponse.json({ message: "ID missing" }, { status: 400 });

    const user = await User.findById(userId);
    if (!user)
      return NextResponse.json({ message: "User not found" }, { status: 404 });

    const isLiked = user.likedWorkouts.some(
      (id: any) => id.toString() === workoutId,
    );

    if (isLiked) {
      await User.findByIdAndUpdate(userId, {
        $pull: { likedWorkouts: new mongoose.Types.ObjectId(workoutId) },
      });
    } else {
      await User.findByIdAndUpdate(userId, {
        $addToSet: { likedWorkouts: new mongoose.Types.ObjectId(workoutId) },
      });
    }

    return NextResponse.json({
      message: isLiked ? "Removed" : "Added",
      isLiked: !isLiked,
    });
  } catch (error: any) {
    console.error("FAVORITE ERROR:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
