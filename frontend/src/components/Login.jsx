import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation } from "react-router-dom";

export const Login = () => {
  const location = useLocation();
  const [mensaje, setMensaje] = useState(
    location.state?.registroExitoso
      ? "Cuenta creada. Inicia sesión para completar tu perfil."
      : "",
  );
  const [sesionIniciada, setSesionIniciada] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onBlur" });

  const submitForm = async ({ email, password }) => {
    setMensaje("");
    setSesionIniciada(false);
    try {
      sessionStorage.removeItem("authId");
      const respuesta = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (respuesta.status === 401) {
        setMensaje("Credenciales incorrectas.");
      } else if (!respuesta.ok) {
        setMensaje(
          "No se pudo iniciar sesión. Comprueba los datos e inténtalo de nuevo.",
        );
      } else {
        const resultado = await respuesta.json();
        if (typeof resultado.user?.id !== "string") {
          setMensaje(
            "La respuesta del servidor no contiene el identificador de la cuenta.",
          );
          return;
        }
        sessionStorage.setItem("authId", resultado.user.id);
        setSesionIniciada(true);
        setMensaje("Sesión iniciada. Puedes completar tu perfil.");
      }
    } catch {
      setMensaje(
        "No se pudo completar el inicio de sesión. Comprueba la conexión e inténtalo de nuevo.",
      );
    }
  };

  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl border border-blue-200/20 bg-white/90 p-8 text-blue-950 shadow-lg">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-blue-950">Iniciar sesión</h1>
      </div>

      <form
        className="space-y-4"
        onSubmit={handleSubmit(submitForm)}
        noValidate
      >
        <div>
          <label htmlFor="email" className="mb-1 text-sm ">
            Usuario
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="nombre@ejemplo.com"
            className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
            {...register("email", {
              required: "El correo es obligatorio",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "El formato del correo no es válido",
              },
            })}
          />
          {errors.email && (
            <p
              id="email-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {errors.email.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="password" className="mb-1 text-sm ">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Introduce tu contraseña"
            className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
            {...register("password", {
              required: "La contraseña es obligatoria",
              pattern: {
                value:
                  /^(?=.*\p{Lu})(?=.*\p{Ll})(?=.*\p{Nd})(?=.*[\p{P}\p{S}]).{8,}$/u,
                message:
                  "Usa al menos 8 caracteres, mayúscula, minúscula, dígito y carácter especial",
              },
              validate: (value) =>
                new TextEncoder().encode(value).length <= 72 ||
                "La contraseña no puede superar los 72 bytes",
            })}
          />
          <p className="mt-1 text-xs">
            Al menos 8 caracteres, una mayúscula, una minúscula, un dígito y un
            carácter especial.
          </p>
          {errors.password && (
            <p
              id="password-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {errors.password.message}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-950/85 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-950/95 disabled:opacity-60"
        >
          {isSubmitting ? "Entrando..." : "Entrar"}
        </button>
        {mensaje && (
          <p role="status" className="text-sm">
            {mensaje}
          </p>
        )}
        {sesionIniciada && (
          <Link to="/perfil" className="block text-sm font-medium underline">
            Completar mi perfil
          </Link>
        )}
      </form>

      <p className="mt-6 text-center text-sm">
        ¿No tienes cuenta?{" "}
        <Link to="/register" className="font-medium underline">
          Regístrate
        </Link>
      </p>
    </div>
  );
};
