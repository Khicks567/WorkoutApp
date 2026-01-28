import { Database } from "@/app/database connect/dbconfig";
import CreateWorkout from "../../../models/workoutsmodel";
import User from "../../../models/usermodel";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cloudinary } from "@/app/components/cloudimages/index";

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

// ---  Create a new workout ---
export async function POST(request: Request) {
  try {
    await Database();
    const userId = getUserIdFromToken(request);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const newWorkout = new CreateWorkout({
      createdBy: userId,
      workoutTitle: body.workoutTitle,
      date: body.date ? new Date(body.date) : new Date(),
      exercises: body.exercises,
      modality: body.modality,
      summary: body.summary,
    });

    const savedWorkout = await newWorkout.save();

    await User.findByIdAndUpdate(userId, {
      $push: { createdWorkouts: savedWorkout._id },
    });

    return NextResponse.json(
      { message: "Workout saved successfully", data: savedWorkout },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("POST Error:", error);
    return NextResponse.json(
      { message: "Failed to save workout", error: error.message },
      { status: 500 },
    );
  }
}

// --- Update an existing workout ---
export async function PUT(request: Request) {
  try {
    await Database();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id)
      return NextResponse.json(
        { error: "Workout ID is required" },
        { status: 400 },
      );

    const userId = getUserIdFromToken(request);
    if (!userId)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const workout = await CreateWorkout.findById(id);
    if (!workout)
      return NextResponse.json({ error: "Workout not found" }, { status: 404 });

    if (workout.createdBy.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();

    const updatedWorkout = await CreateWorkout.findByIdAndUpdate(
      id,
      {
        $set: {
          workoutTitle: body.workoutTitle,
          date: body.date ? new Date(body.date) : workout.date,
          exercises: body.exercises,
          modality: body.modality,
          summary: body.summary,
        },
      },
      { new: true },
    );

    return NextResponse.json(
      { message: "Workout updated successfully", data: updatedWorkout },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("PUT Error:", error);
    return NextResponse.json(
      { message: "Update failed", error: error.message },
      { status: 500 },
    );
  }
}

// ---  Remove a workout  ---
export async function DELETE(request: Request) {
  try {
    await Database();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id)
      return NextResponse.json(
        { error: "Workout ID required" },
        { status: 400 },
      );

    const userId = getUserIdFromToken(request);
    if (!userId)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const workout = await CreateWorkout.findById(id);
    if (!workout)
      return NextResponse.json({ error: "Workout not found" }, { status: 404 });

    if (workout.createdBy.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const publicIdsToDelete = workout.exercises
      .filter((ex: any) => ex.cloudinaryPublicId)
      .map((ex: any) => ex.cloudinaryPublicId);

    if (publicIdsToDelete.length > 0) {
      await Promise.all(
        publicIdsToDelete.map((publicId: string) =>
          cloudinary.uploader.destroy(publicId, { resource_type: "video" }),
        ),
      );
    }

    // --- DATABASE CLEANUP ---

    await CreateWorkout.findByIdAndDelete(id);

    await User.findByIdAndUpdate(userId, { $pull: { createdWorkouts: id } });

    return NextResponse.json(
      { message: "Workout and associated videos deleted successfully" },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("DELETE Error:", error);
    return NextResponse.json(
      { message: "Failed to delete workout", error: error.message },
      { status: 500 },
    );
  }
}
