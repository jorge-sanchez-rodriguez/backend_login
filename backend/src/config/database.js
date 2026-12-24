import mongoose from "mongoose";
import "dotenv/config";

export async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("Falta la variable MONGODB_URI en backend/.env");
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB conectado");
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
