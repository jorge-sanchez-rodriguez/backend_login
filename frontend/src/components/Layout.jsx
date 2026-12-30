import { Outlet } from "react-router-dom";
import { Menu } from "./Menu";

export const Layout = () => {
  return (
    <div className="min-h-screen bg-linear-to-br from-neutral-100 via-neutral-200 to-stone-300 bg-fixed text-slate-800">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 shadow-sm backdrop-blur">
        <Menu />
      </header>
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
};
