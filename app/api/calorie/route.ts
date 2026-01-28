import { NextResponse, NextRequest } from "next/server";
import jwt from "jsonwebtoken";
import { Database } from "@/app/database connect/dbconfig";
import User from "@/models/usermodel";
import Calorie from "@/models/calories";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    await Database();

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };

    const body = await request.json();
    const { title, foods, caloriesBurnt } = body;

    //  Validation
    const hasFoods = foods && foods.length > 0;
    const hasBurnt = caloriesBurnt && caloriesBurnt > 0;

    if (!hasFoods && !hasBurnt) {
      return NextResponse.json(
        { error: "Please provide either food items or calories burnt." },
        { status: 400 },
      );
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    //  new Calorie Log
    const newLog = await Calorie.create({
      createdBy: decoded.userId,
      title: title || "Activity Log",
      foods: foods || [],
      caloriesBurnt: caloriesBurnt || 0,
      appliedLimit: user.dailyCalorieLimit,
    });

    return NextResponse.json(
      { message: "Log saved successfully", data: newLog },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Save Calorie Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
