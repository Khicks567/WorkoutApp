import { Database } from "@/app/database connect/dbconfig";
import User from "../../../models/usermodel";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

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

export async function POST(request: Request) {
  try {
    await Database();

    const userId = getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { workoutId, loggedExercises } = body;

    if (!workoutId || !loggedExercises) {
      return NextResponse.json(
        { error: "Missing workoutId or loggedExercises" },
        { status: 400 },
      );
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $push: {
          savedWorkouts: {
            workoutId,
            loggedExercises,
            dateSaved: new Date(),
          },
        },
      },
      { new: true, runValidators: true },
    );

    if (!updatedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "Workout progress saved successfully!",
        data: updatedUser.savedWorkouts[updatedUser.savedWorkouts.length - 1],
      },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("Save Weights Error:", error);
    return NextResponse.json(
      { message: "Failed to save weights", error: error.message },
      { status: 500 },
    );
  }
}
