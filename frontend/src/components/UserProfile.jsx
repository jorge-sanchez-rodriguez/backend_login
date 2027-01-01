import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

const claseCampo = (error) =>
  `w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:ring-2 ${
    error
      ? "border-red-500 focus:ring-red-200"
      : "border-blue-200 focus:border-blue-600 focus:ring-blue-200"
  }`;

const campos = [
  {
    name: "name", label: "Nombre", autoComplete: "given-name",
    rules: { required: "El nombre es obligatorio", maxLength: { value: 100, message: "Máximo 100 caracteres" }, validate: (v) => Boolean(v.trim()) || "El nombre es obligatorio" },
  },
  {
    name: "surname", label: "Apellidos", autoComplete: "family-name",
    rules: { required: "Los apellidos son obligatorios", maxLength: { value: 150, message: "Máximo 150 caracteres" }, validate: (v) => Boolean(v.trim()) || "Los apellidos son obligatorios" },
  },
  {
    name: "phone", label: "Teléfono (opcional)", type: "tel", autoComplete: "tel", placeholder: "+34612345678",
    rules: { validate: (v) => !v.trim() || /^\+[1-9]\d{1,14}$/.test(v.trim()) || "Usa el formato internacional, por ejemplo +34612345678" },
  },
  {
    name: "birthDate", label: "Fecha de nacimiento", type: "date", autoComplete: "bday",
    rules: { required: "La fecha de nacimiento es obligatoria", validate: (v) => !v || new Date(v).getTime() <= Date.now() || "La fecha no puede ser futura" },
  },
  {
    name: "salary", label: "Sueldo", type: "number", min: 0, step: "any",
    rules: { required: "El sueldo es obligatorio", valueAsNumber: true, validate: (v) => (Number.isFinite(v) && v >= 0) || "Introduce un sueldo no negativo" },
  },
  {
    name: "avatar", label: "Avatar (opcional)", type: "file", accept: "image/jpeg,image/png,image/webp",
    rules: {
      validate: (files) => {
        const file = files?.[0];
        if (!file) return true;
        if (file.size > 1024 * 1024) return "El avatar no puede superar 1 MB";
        return !file.type || ["image/jpeg", "image/png", "image/webp"].includes(file.type) || "Usa una imagen JPEG, PNG o WebP";
      },
    },
  },
];

const direccion = [
  { name: "street", label: "Calle", maxLength: 200, autoComplete: "street-address" },
  { name: "city", label: "Ciudad", maxLength: 100, autoComplete: "address-level2" },
  { name: "postalCode", label: "Código postal", maxLength: 20, autoComplete: "postal-code" },
  { name: "country", label: "País", maxLength: 100, autoComplete: "country-name" },
];

export const UserProfile = () => {
  const [mensaje, setMensaje] = useState("");
  const [guardado, setGuardado] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "", surname: "", phone: "", birthDate: "", salary: "",
      address: { street: "", city: "", postalCode: "", country: "" },
    },
  });

  const onSubmit = async (datos) => {
    setMensaje("");
    const auth = sessionStorage.getItem("authId");
    if (!auth) {
      setMensaje("Inicia sesión en esta pestaña antes de guardar tu perfil.");
      return;
    }

    const address = Object.fromEntries(
      Object.entries(datos.address)
        .map(([key, value]) => [key, value.trim()])
        .filter(([, value]) => value),
    );
    const profile = {
      auth,
      name: datos.name.trim(),
      surname: datos.surname.trim(),
      birthDate: datos.birthDate,
      salary: datos.salary,
      ...(datos.phone.trim() && { phone: datos.phone.trim() }),
      ...(Object.keys(address).length > 0 && { address }),
    };

    try {
      const avatar = datos.avatar?.[0];
      const body = avatar ? new FormData() : JSON.stringify(profile);
      if (avatar) {
        body.append("profile", JSON.stringify(profile));
        body.append("avatar", avatar);
      }
      const respuesta = await fetch("/api/users", {
        method: "POST",
        ...(!avatar && { headers: { "Content-Type": "application/json" } }),
        body,
      });
      if (respuesta.status === 401) {
        setMensaje("La sesión ha caducado o no está disponible. Inicia sesión de nuevo.");
      } else if (respuesta.status === 409) {
        setMensaje("Esta cuenta ya tiene un perfil.");
      } else if (respuesta.status === 400) {
        setMensaje("El servidor ha rechazado los datos. Revisa los campos.");
      } else if (respuesta.status === 413) {
        setMensaje("El avatar no puede superar 1 MB.");
      } else if (respuesta.status !== 201) {
        setMensaje("No se pudo guardar el perfil. Inténtalo de nuevo.");
      } else {
        setGuardado(true);
        setMensaje("Perfil guardado correctamente.");
      }
    } catch {
      setMensaje("No se pudo confirmar si se guardó el perfil. Comprueba la conexión antes de volver a intentarlo.");
    }
  };

  return (
    <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-blue-200/20 bg-white/90 p-8 text-blue-950 shadow-lg">
      <h1 className="mb-6 text-center text-2xl font-bold">Completar perfil</h1>
      <p className="mb-4 text-sm">Inicia sesión antes de guardar tu perfil.</p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {campos.map(({ name, label, rules, ...props }) => (
          <div key={name}>
            <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
            <input
              id={name}
              {...props}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? `${name}-error` : undefined}
              className={claseCampo(errors[name])}
              {...register(name, rules)}
            />
            {name === "avatar" && <p className="mt-1 text-xs">JPEG, PNG o WebP; máximo 1 MB.</p>}
            {errors[name] && (
              <p id={`${name}-error`} role="alert" className="mt-1 text-xs text-red-600">
                {errors[name].message}
              </p>
            )}
          </div>
        ))}
        <fieldset className="min-w-0 sm:col-span-2">
          <legend className="mb-2 text-sm font-semibold">Dirección (opcional)</legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {direccion.map(({ name, label, maxLength, autoComplete }) => (
              <div key={name}>
                <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
                <input
                  id={name}
                  autoComplete={autoComplete}
                  aria-invalid={Boolean(errors.address?.[name])}
                  aria-describedby={errors.address?.[name] ? `${name}-error` : undefined}
                  className={claseCampo(errors.address?.[name])}
                  {...register(`address.${name}`, { maxLength: { value: maxLength, message: `Máximo ${maxLength} caracteres` } })}
                />
                {errors.address?.[name] && (
                  <p id={`${name}-error`} role="alert" className="mt-1 text-xs text-red-600">
                    {errors.address[name].message}
                  </p>
                )}
              </div>
            ))}
          </div>
        </fieldset>
        <button
          type="submit"
          disabled={isSubmitting || guardado}
          className="w-full rounded-lg bg-blue-950/85 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-950/95 disabled:opacity-60 sm:col-span-2"
        >
          {isSubmitting ? "Guardando..." : "Guardar perfil"}
        </button>
        {mensaje && <p role="status" className="text-sm sm:col-span-2">{mensaje}</p>}
      </form>
      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="font-medium underline">Ir a iniciar sesión</Link>
      </p>
    </div>
  );
};
