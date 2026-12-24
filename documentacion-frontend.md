# Documentacion del frontend

## Indice

1. Preparacion
2. Inicializacion con React
3. Configuracion de Tailwind CSS
4. Estructura
5. Vistas de autenticacion
6. Validacion de formularios
7. Gestion de sesiones
8. Proteccion de rutas
9. Testing
10. Accesibilidad
11. Despliegue

## 1. Preparacion

Crear el frontend desde la raiz del proyecto:

```powershell
pnpm create vite frontend --template react
cd frontend
pnpm install
```

## 2. Inicializacion con React

- Usar React como biblioteca de interfaz.
- Mantener las peticiones a la API separadas de los componentes.
- Configurar el URL base del backend mediante variables de entorno.

## 3. Configuracion de Tailwind CSS

Instalar Tailwind CSS y sus dependencias compatibles con la version de Vite seleccionada:

```powershell
pnpm add tailwindcss @tailwindcss/vite
```

Añadir el plugin de Tailwind al archivo de configuracion de Vite y importar Tailwind desde el CSS principal.

## 4. Estructura

```text
frontend/
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── hooks/
│   ├── context/
│   ├── routes/
│   ├── App.jsx
│   └── main.jsx
├── tests/
└── package.json
```

## 5. Vistas de autenticacion

- Crear pagina de registro.
- Crear pagina de inicio de sesion.
- Crear pagina de recuperacion de contraseña.
- Crear una pagina o area protegida posterior al inicio de sesion.
- Mostrar estados de carga, éxito y error.

## 6. Validacion de formularios

- Validar campos vacios.
- Validar formato de correo.
- Validar longitud y requisitos de contraseña.
- Comparar contraseña y confirmacion.
- Evitar enviar solicitudes mientras el formulario esta cargando.

## 7. Gestion de sesiones

- Comprobar la sesion al iniciar la aplicacion.
- Mantener el estado de autenticacion mediante contexto o libreria de estado.
- Eliminar el estado local al cerrar sesion.
- Configurar el cliente HTTP para enviar cookies si se usa autenticacion por cookies.

## 8. Proteccion de rutas

- Crear un componente para rutas privadas.
- Redirigir usuarios no autenticados al inicio de sesion.
- Mantener la URL solicitada para volver tras iniciar sesion.
- Gestionar correctamente sesiones caducadas.

## 9. Testing

Herramientas recomendadas:

- Vitest: ejecutor de pruebas.
- React Testing Library: pruebas de componentes.
- jsdom: entorno DOM para pruebas.
- Mock Service Worker: simulacion de respuestas API.

Instalacion:

```powershell
pnpm add -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event msw
```

Pruebas prioritarias:

- Renderizado de formularios.
- Validacion de campos vacios e invalidos.
- Registro e inicio de sesion correctos.
- Mensajes de error devueltos por la API.
- Estados de carga.
- Acceso y redireccion en rutas protegidas.
- Cierre de sesion.
- Recuperacion de contraseña.

## 10. Accesibilidad

- Asociar etiquetas a cada campo.
- Usar mensajes de error anunciables.
- Permitir navegacion mediante teclado.
- Mantener foco visible.
- Usar atributos ARIA solo cuando sean necesarios.

## 11. Despliegue

- Configurar la URL del backend segun el entorno.
- Generar el build de produccion.
- Ejecutar todos los tests antes de publicar.
- Configurar redirecciones del servidor para las rutas SPA.
