import { NextRequest, NextResponse } from "next/server";
import { Database } from "@/app/database connect/dbconfig";
import Calorie from "@/models/calories";
import jwt from "jsonwebtoken";

export async function GET(request: NextRequest) {
  try {
    await Database();
    const token = request.cookies.get("token")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);

    const logs = await Calorie.find({ createdBy: decoded.userId }).sort({
      date: -1,
    });

    return NextResponse.json(logs);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch history" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await Database();

    const token = request.cookies.get("token")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);

    const { searchParams } = new URL(request.url);
    const logId = searchParams.get("id");

    if (!logId) {
      return NextResponse.json(
        { error: "Log ID is required" },
        { status: 400 },
      );
    }

    const deletedLog = await Calorie.findOneAndDelete({
      _id: logId,
      createdBy: decoded.userId,
    });

    if (!deletedLog) {
      return NextResponse.json(
        { error: "Log not found or unauthorized" },
        { status: 404 },
      );
    }

    return NextResponse.json({ message: "Log deleted successfully" });
  } catch (error) {
    console.error("Delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete log" },
      { status: 500 },
    );
  }
}
