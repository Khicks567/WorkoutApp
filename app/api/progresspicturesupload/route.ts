import { Database } from "@/app/database connect/dbconfig";
import ProgressPicture from "@/models/progresspictures";
import { NextResponse } from "next/server";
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

export async function POST(request: Request) {
  try {
    await Database();

    const userId = getUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const notes = formData.get("notes") as string | null;
    const files = formData.getAll("images") as File[];

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No images provided" },
        { status: 400 },
      );
    }

    // ---  VALIDATE FILE TYPE ---
    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        return NextResponse.json(
          { error: `File "${file.name}" is not a valid image format.` },
          { status: 400 },
        );
      }
    }

    const imageUrls: string[] = [];

    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const uploadResponse: any = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            {
              folder: "Workoutapp/ProgressPictures",
              resource_type: "image",
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            },
          )
          .end(buffer);
      });
      imageUrls.push(uploadResponse.secure_url);
    }

    const newEntry = await ProgressPicture.create({
      createdBy: userId,
      images: imageUrls,
      notes: notes || "",
      date: new Date(),
    });

    return NextResponse.json(
      { message: "Progress saved successfully", data: newEntry },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Upload Error:", error);
    return NextResponse.json(
      { message: "Failed to upload progress", error: error.message },
      { status: 500 },
    );
  }
}
