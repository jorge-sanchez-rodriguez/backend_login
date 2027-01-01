import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";

import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Login } from "./components/Login";
import { Register } from "./components/Register";
import { Home } from "./components/Home";
import { UserProfile } from "./components/UserProfile";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="perfil" element={<UserProfile />} />
          <Route path="usuarios" element={<h1>Usuarios</h1>} />
          <Route path="informes" element={<h1>Informes</h1>} />
          <Route path="configuracion" element={<h1>Configuración</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
