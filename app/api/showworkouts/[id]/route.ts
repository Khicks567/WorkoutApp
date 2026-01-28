import { Database } from "@/app/database connect/dbconfig";
import CreateWorkout from "@/models/workoutsmodel";
import { NextResponse, NextRequest } from "next/server";
import jwt from "jsonwebtoken";

const isAuthenticated = (request: NextRequest) => {
  const token = request.cookies.get("token")?.value;

  if (!token) return false;

  try {
    jwt.verify(token, process.env.JWT_SECRET!);
    return true;
  } catch (error) {
    return false;
  }
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await Database();

    if (!isAuthenticated(request)) {
      return NextResponse.json(
        { error: "Please sign in to view this workout." },
        { status: 401 },
      );
    }

    const { id: workoutId } = await params;

    const workout = await CreateWorkout.findById(workoutId);

    if (!workout) {
      return NextResponse.json({ error: "Workout not found" }, { status: 404 });
    }

    return NextResponse.json(workout, { status: 200 });
  } catch (error: any) {
    console.error("Fetch Workout Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
