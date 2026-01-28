import { NextRequest, NextResponse } from "next/server";
import { Database } from "@/app/database connect/dbconfig";
import User from "@/models/usermodel";
import jwt from "jsonwebtoken";

export async function PATCH(request: NextRequest) {
  try {
    await Database();

    const token = request.cookies.get("token")?.value;
    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);
    const userId = decoded.userId;

    const body = await request.json();
    const { dailyCalorieLimit } = body;

    if (
      dailyCalorieLimit === undefined ||
      typeof dailyCalorieLimit !== "number"
    ) {
      return NextResponse.json(
        { message: "Invalid calorie limit provided" },
        { status: 400 },
      );
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { dailyCalorieLimit },
      { new: true },
    ).select("-password");

    if (!updatedUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "Limit updated successfully",
        dailyCalorieLimit: updatedUser.dailyCalorieLimit,
      },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("Update Limit Error:", error.message);
    return NextResponse.json(
      { message: "Internal Server Error", error: error.message },
      { status: 500 },
    );
  }
}
