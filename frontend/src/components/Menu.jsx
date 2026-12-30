import { NavLink } from "react-router-dom";

const opciones = [
  { to: "/", texto: "Inicio" },
  { to: "/usuarios", texto: "Usuarios" },
  { to: "/informes", texto: "Informes" },
  { to: "/configuracion", texto: "Configuración" },
];

const claseEnlace = ({ isActive }) =>
  `rounded-lg px-5 pt-1 pb-1.5 text-sm font-medium transition-colors text-center ${
    isActive
      ? "bg-slate-800 text-white"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  }`;

export const Menu = () => {
  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 px-6">
      <ul className="flex flex-wrap items-center gap-1">
        {opciones.map(({ to, texto }) => (
          <li key={to}>
            <NavLink to={to} className={claseEnlace}>
              {texto}
            </NavLink>
          </li>
        ))}
      </ul>

      <section className="ml-auto flex items-center gap-2">
        <NavLink to="/login" className={claseEnlace}>
          Login
        </NavLink>
        <NavLink to="/register" className={claseEnlace}>
          Register
        </NavLink>

        <section className="ml-3 flex flex-col items-center">
          <img
            src=""
            alt="user"
            className="flex size-9 my-1 items-center justify-center rounded-full bg-slate-700 font-semibold text-white"
          ></img>
          {/* <span className="text-xs text-slate-600">Invitado</span> */}
        </section>
      </section>
    </nav>
  );
};
