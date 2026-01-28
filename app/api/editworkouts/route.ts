import { Database } from "@/app/database connect/dbconfig";
import CreateWorkout from "../../../models/workoutsmodel";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

// verify user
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

// ---  Fetch single workout  ---
export async function GET(request: Request) {
  try {
    await Database();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id)
      return NextResponse.json({ error: "ID required" }, { status: 400 });

    const workout = await CreateWorkout.findById(id);
    if (!workout)
      return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json(workout, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ---  Update the workout ---
export async function PUT(request: Request) {
  try {
    await Database();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    const userId = getUserIdFromToken(request);
    if (!userId)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();

    const workout = await CreateWorkout.findById(id);
    if (!workout)
      return NextResponse.json({ error: "Workout not found" }, { status: 404 });

    if (workout.createdBy.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await CreateWorkout.findByIdAndUpdate(
      id,
      {
        $set: {
          workoutTitle: body.workoutTitle,
          modality: body.modality,
          summary: body.summary,
          exercises: body.exercises,
        },
      },
      { new: true },
    );

    return NextResponse.json(
      { message: "Updated", data: updated },
      { status: 200 },
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
