import { NextResponse } from "next/server";
import { Database } from "@/app/database connect/dbconfig";
import User from "../../../models/usermodel";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    await Database();
    const { username, password, profilePicture } = await req.json();

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return NextResponse.json(
        { error: "Username already taken" },
        { status: 400 },
      );
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      username,
      password: hashedPassword,
      profilePicture,
    });

    return NextResponse.json({ message: "User created!" }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
