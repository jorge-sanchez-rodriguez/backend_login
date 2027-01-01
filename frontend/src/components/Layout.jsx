import { Outlet } from "react-router-dom";
import { Menu } from "./Menu";
import fondo from "../assets/fondo-oficina.jpg";

export const Layout = () => {
  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat bg-fixed text-blue-950"
      style={{
        backgroundImage: `linear-gradient(rgb(255 255 255 / 40%), rgb(255 255 255 / 20%)), url(${fondo})`,
      }}
    >
      <header className="sticky top-0 z-50 border-b border-blue-200 bg-white/90 shadow-sm backdrop-blur">
        <Menu />
      </header>
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
};
