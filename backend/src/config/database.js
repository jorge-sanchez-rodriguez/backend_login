import mongoose from "mongoose";
import "dotenv/config";
import { Auth } from "../models/Auth.js";
import { UserProfile } from "../models/UserProfile.js";

export const connectDatabase = async () => {
  const mongoUri = process.env.MONGODB_URI;

  /*   if (!mongoUri) {
     throw new Error("Falta la variable MONGODB_URI en backend/.env");
   } */

  await mongoose.connect(mongoUri);
  try {
    await Auth.createIndexes();
  } catch (error) {
    if (error.code === 11000) {
      throw new Error("No se puede crear el indice unico de email: hay usuarios con el mismo email.", { cause: error });
    }
    throw error;
  }
  try {
    await UserProfile.createIndexes();
  } catch (error) {
    if (error.code === 11000) {
      throw new Error("No se puede crear el indice unico de perfiles: hay perfiles con la misma cuenta.", { cause: error });
    }
    throw error;
  }
  console.log("MongoDB conectado!!!!");
}

export const disconnectDatabase = async () => {
  await mongoose.disconnect();
}
