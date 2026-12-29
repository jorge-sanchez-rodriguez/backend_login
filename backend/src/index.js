import express from "express";
import cors from "cors";
import "dotenv/config";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import cookieParser from 'cookie-parser';
import router from "./routes/index.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use(cookieParser());
app.use("/", router);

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
    // Finaliza el proceso de node indicando que ha habido un error (1)
    process.exit(1);
  }
}

// Inicia el servidor
startServer();

// Necesitad de la función startServer
// Arrancar la base de datos fuera del inicio de express
