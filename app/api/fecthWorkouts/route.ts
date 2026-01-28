import { Database } from "@/app/database connect/dbconfig";
import CreateWorkout from "@/models/workoutsmodel";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await Database();
    // Fetch all workouts and sort by newest date
    const workouts = await CreateWorkout.find({}).sort({ date: -1 });

    return NextResponse.json(workouts, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
