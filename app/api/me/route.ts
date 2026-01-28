import { Database } from "@/app/database connect/dbconfig";
import User from "../../../models/usermodel";
import "../../../models/workoutsmodel"; // Critical: Register Workout model to avoid Schema errors
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

// Helper to keep logic consistent across routes
const getUserIdFromToken = (request: Request) => {
  const token = request.headers
    .get("cookie")
    ?.split("; ")
    .find((row) => row.startsWith("token="))
    ?.split("=")[1];

  if (!token) return null;

  try {
    const decodedToken: any = jwt.verify(token, process.env.JWT_SECRET!);
    return decodedToken.userId;
  } catch (error) {
    return null;
  }
};

export async function GET(request: Request) {
  try {
    // 1. Establish DB Connection
    await Database();

    // 2. Extract User ID using your helper
    const userId = getUserIdFromToken(request);

    if (!userId) {
      return NextResponse.json({ userId: null, likedWorkouts: [] });
    }

    // 3. Fetch User Data
    // We select likedWorkouts so the frontend knows which hearts to turn red
    const user = await User.findById(userId).select("likedWorkouts");

    if (!user) {
      return NextResponse.json(
        { userId: null, likedWorkouts: [] },
        { status: 404 },
      );
    }

    // 4. Return matching format
    return NextResponse.json({
      userId: user._id,
      likedWorkouts: user.likedWorkouts || [],
    });
  } catch (error: any) {
    console.error("Auth GET Error:", error);
    return NextResponse.json(
      { message: "Failed to fetch session", error: error.message },
      { status: 500 },
    );
  }
}
