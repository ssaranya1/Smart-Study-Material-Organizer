import mongoose from "mongoose";
import User from "../models/User.js";

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("MONGODB_URI is not configured. MongoDB-backed persistence is disabled.");
    return false;
  }

  await mongoose.connect(uri);
  if (!(await User.exists({ email: "student@studyvault.com" }))) {
    await User.create({
      name: "Alex Morgan",
      email: "student@studyvault.com",
      password: "studyvault",
      department: "Computer Science",
      semester: "Semester 4",
    });
  }
  console.log("Connected to MongoDB");
  return true;
}
