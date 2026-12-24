import express from "express";
import cors from "cors";
import "dotenv/config";
import { connectDatabase, disconnectDatabase } from "./config/database.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_request, response) => {
  response.json({ message: "Backend activo" });
});

const startServer = async () => {
  try {
    await connectDatabase();
    const port = Number(process.env.PORT) || 3000;

    app.listen(port, () => {
      console.log(`Servidor iniciado en http://localhost:${port}`);
    });
  } catch (error) {
    console.error("No se pudo iniciar el backend:", error.message);
    await disconnectDatabase();
    process.exit(1);
  }
}

startServer();