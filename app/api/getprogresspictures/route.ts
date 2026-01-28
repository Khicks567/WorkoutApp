import { NextRequest, NextResponse } from "next/server";
import ProgressPicture from "@/models/progresspictures";
import { Database } from "@/app/database connect/dbconfig";
import { cloudinary } from "../../components/cloudimages/index";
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

// ---  Fetch all progress pictures  ---
export async function GET(request: NextRequest) {
  try {
    await Database();
    const userId = getUserIdFromToken(request);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pictures = await ProgressPicture.find({ createdBy: userId })
      .sort({ date: -1 })
      .lean();

    return NextResponse.json(pictures, { status: 200 });
  } catch (error: any) {
    console.error("Fetch Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch progress pictures", details: error.message },
      { status: 500 },
    );
  }
}

// ---  Remove progress entry ---
export async function DELETE(request: NextRequest) {
  try {
    await Database();

    const userId = getUserIdFromToken(request);
    if (!userId)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id)
      return NextResponse.json({ error: "Entry ID required" }, { status: 400 });

    const entry = await ProgressPicture.findById(id);
    if (!entry)
      return NextResponse.json({ error: "Entry not found" }, { status: 404 });

    if (entry.createdBy.toString() !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // --- CLOUDINARY CLEANUP ---
    const deletePromises = entry.images.map((url: string) => {
      const parts = url.split("/");
      const uploadIndex = parts.indexOf("upload");

      const publicIdWithExt = parts.slice(uploadIndex + 2).join("/");
      const publicId = publicIdWithExt.split(".")[0];

      return cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    });

    await Promise.all(deletePromises);

    // Delete from Database
    await ProgressPicture.findByIdAndDelete(id);

    return NextResponse.json(
      { message: "Progress entry and Cloudinary images deleted" },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("Delete Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
