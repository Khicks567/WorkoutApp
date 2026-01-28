import { Database } from "@/app/database connect/dbconfig";
import Comment from "../../../models/comments";
import CreateWorkout from "../../../models/workoutsmodel";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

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

// ---  Submit a new comment and update Workout rating ---
export async function POST(request: Request) {
  try {
    await Database();
    const userId = getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { workoutId, rating, content } = body;

    const newComment = new Comment({
      workoutId,
      userId,
      rating: Number(rating),
      content,
    });

    const savedComment = await newComment.save();

    const populatedComment = await Comment.findById(savedComment._id).populate(
      "userId",
      "username profilePicture",
    );

    const stats = await Comment.aggregate([
      { $match: { workoutId: new mongoose.Types.ObjectId(workoutId) } },
      {
        $group: {
          _id: "$workoutId",
          numReviews: { $sum: 1 },
          avgRating: { $avg: "$rating" },
        },
      },
    ]);

    if (stats.length > 0) {
      await CreateWorkout.findByIdAndUpdate(workoutId, {
        averageRating: stats[0].avgRating,
        numReviews: stats[0].numReviews,
      });
    }

    return NextResponse.json(
      { message: "Comment added successfully", data: populatedComment },
      { status: 201 },
    );
  } catch (error: any) {
    if (error.code === 11000) {
      return NextResponse.json(
        { message: "You have already reviewed this workout." },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { message: "Failed to add comment", error: error.message },
      { status: 500 },
    );
  }
}

// ---  Fetch all comments  ---
export async function GET(request: Request) {
  try {
    await Database();
    const { searchParams } = new URL(request.url);
    const workoutId = searchParams.get("workoutId");

    if (!workoutId) {
      return NextResponse.json(
        { error: "Workout ID required" },
        { status: 400 },
      );
    }

    const comments = await Comment.find({ workoutId })
      .populate("userId", "username profilePicture")
      .sort({ createdAt: -1 });

    return NextResponse.json(comments, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// --- Remove a comment and update Workout rating ---
export async function DELETE(request: Request) {
  try {
    await Database();
    const userId = getUserIdFromToken(request);
    const { searchParams } = new URL(request.url);
    const commentId = searchParams.get("id");

    if (!userId)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const comment = await Comment.findById(commentId);
    if (!comment)
      return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (comment.userId.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const workoutId = comment.workoutId;
    await Comment.findByIdAndDelete(commentId);

    const stats = await Comment.aggregate([
      { $match: { workoutId: new mongoose.Types.ObjectId(workoutId) } },
      {
        $group: {
          _id: "$workoutId",
          numReviews: { $sum: 1 },
          avgRating: { $avg: "$rating" },
        },
      },
    ]);

    await CreateWorkout.findByIdAndUpdate(workoutId, {
      averageRating: stats.length > 0 ? stats[0].avgRating : 0,
      numReviews: stats.length > 0 ? stats[0].numReviews : 0,
    });

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
