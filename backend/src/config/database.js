import mongoose from "mongoose";
import "dotenv/config";

export const connectDatabase = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("Falta la variable MONGODB_URI en backend/.env");
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB conectado!!!!");
}

export const disconnectDatabase = async () => {
  await mongoose.disconnect();
}
