import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";

const claseCampo = (error) =>
  `w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:ring-2 ${
    error
      ? "border-red-500 focus:ring-red-200"
      : "border-blue-200 focus:border-blue-600 focus:ring-blue-200"
  }`;

const MensajeError = ({ error }) =>
  error && (
    <p role="alert" className="mt-1 text-xs text-red-600">
      {error.message}
    </p>
  );

export const Register = () => {
  const [verPassword, setVerPassword] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  const onSubmit = async ({ email, password }) => {
    setMensaje("");
    try {
      const respuesta = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (respuesta.status === 409) {
        setMensaje("El correo electrónico ya está registrado.");
      } else if (respuesta.status === 400) {
        setMensaje("Comprueba los datos del registro.");
      } else if (respuesta.status !== 201) {
        setMensaje("No se pudo crear la cuenta. Inténtalo de nuevo.");
      } else {
        navigate("/login", { replace: true, state: { registroExitoso: true } });
      }
    } catch {
      setMensaje(
        "No se pudo confirmar el registro. Si ya existe la cuenta, inicia sesión.",
      );
    }
  };

  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl border border-blue-200/20 bg-white/90 p-8 text-blue-950 shadow-lg">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-blue-950">Crear cuenta</h1>
        <p className="mt-1 text-sm text-blue-950">
          Regístrate con tu correo electrónico
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium">
            Correo electrónico
          </label>
          <input
            id="email"
            type="email"
            value="jjsanchez1@ejemplo.com"
            autoComplete="email"
            placeholder="nombre@ejemplo.com"
            aria-invalid={Boolean(errors.email)}
            className={claseCampo(errors.email)}
            {...register("email", {
              required: "El correo es obligatorio",
              maxLength: { value: 254, message: "Máximo 254 caracteres" },
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "El formato del correo no es válido",
              },
            })}
          />
          <MensajeError error={errors.email} />
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium">
            Contraseña
          </label>
          <input
            id="password"
            value="Password123!"
            type={verPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Mínimo 8 caracteres"
            aria-invalid={Boolean(errors.password)}
            aria-describedby="password-requisitos"
            className={claseCampo(errors.password)}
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
              deps: ["confirmPassword"],
            })}
          />
          <p id="password-requisitos" className="mt-1 text-xs">
            Al menos 8 caracteres, una mayúscula, una minúscula, un dígito y un
            carácter especial.
          </p>
          <MensajeError error={errors.password} />
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-1 block text-sm font-medium"
          >
            Confirmar contraseña
          </label>
          <input
            id="confirmPassword"
            value="Password123!"
            type={verPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Repite la contraseña"
            aria-invalid={Boolean(errors.confirmPassword)}
            className={claseCampo(errors.confirmPassword)}
            {...register("confirmPassword", {
              required: "Confirma la contraseña",
              validate: (value) =>
                value === getValues("password") ||
                "Las contraseñas no coinciden",
            })}
          />
          <MensajeError error={errors.confirmPassword} />
        </div>

        <label className="flex items-center gap-2 text-sm text-blue-950">
          <input
            type="checkbox"
            className="accent-blue-600"
            checked={verPassword}
            onChange={() => setVerPassword(!verPassword)}
          />
          Mostrar contraseñas
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-950/85 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-950/95 disabled:opacity-60"
        >
          {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
        </button>
        {mensaje && (
          <p role="status" className="text-sm">
            {mensaje}
          </p>
        )}
      </form>

      <p className="mt-6 text-center text-sm text-blue-950">
        ¿Ya tienes cuenta?{" "}
        <Link to="/login" className="font-medium text-blue-950 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
};
