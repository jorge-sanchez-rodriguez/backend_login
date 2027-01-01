import { useState } from "react";
import { NavLink } from "react-router-dom";

const opciones = [
  { to: "/", texto: "Inicio" },
  { to: "/usuarios", texto: "Usuarios" },
  { to: "/perfil", texto: "Mi perfil" },
  { to: "/informes", texto: "Informes" },
  { to: "/configuracion", texto: "Configuración" },
];

const claseEnlace = ({ isActive }) =>
  `rounded-lg px-5 pt-1 pb-1.5 text-sm font-medium transition-colors text-center ${
    isActive
      ? "bg-blue-950/85 text-white"
      : "text-blue-950 hover:bg-blue-100/70"
  }`;

export const Menu = () => {
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);

  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 px-6">
      <button
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-expanded={abierto}
        aria-label="Abrir o cerrar menú"
        className="rounded-lg p-2 text-xl text-blue-950 hover:bg-blue-100/70 md:hidden"
      >
        {abierto ? "✕" : "☰"}
      </button>

      <ul
        className={`flex flex-wrap items-center gap-1 max-md:order-last max-md:w-full max-md:flex-col max-md:pb-3 ${
          abierto ? "" : "max-md:hidden"
        }`}
      >
        {opciones.map(({ to, texto }) => (
          <li key={to}>
            <NavLink to={to} onClick={cerrar} className={claseEnlace}>
              {texto}
            </NavLink>
          </li>
        ))}
      </ul>

      <section className="ml-auto flex items-center gap-2">
        <NavLink to="/login" onClick={cerrar} className={claseEnlace}>
          Login
        </NavLink>
        <NavLink to="/register" onClick={cerrar} className={claseEnlace}>
          Register
        </NavLink>

        <section className="ml-3 flex flex-col items-center">
          <img
            src=""
            alt="user"
            className="flex size-9 my-1 items-center justify-center rounded-full bg-blue-950/85 font-semibold text-white"
          ></img>
          {/* <span className="text-xs text-slate-600">Invitado</span> */}
        </section>
      </section>
    </nav>
  );
};
