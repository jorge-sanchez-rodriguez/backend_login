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

Para crear un proyecto se necesitan Node.js y pnpm instalados. Se pueden comprobar sus versiones con:

```powershell
node --version
pnpm --version
```

Usar una version de Node.js compatible con la version de Vite instalada.

## 2. Inicializacion con React

Vite prepara el proyecto y proporciona un servidor de desarrollo. React permite crear la interfaz mediante componentes.

Para crear el proyecto dentro de una carpeta `frontend` que ya existe, entrar en ella y ejecutar:

```powershell
cd frontend
pnpm create vite .
```

El punto `.` indica que Vite debe usar la carpeta actual en lugar de crear otra. En las preguntas interactivas, seleccionar **React** y despues una variante de **JavaScript**. La variante con React Compiler es opcional; el frontend actual la utiliza.

Como alternativa, desde la carpeta que contendra el proyecto se puede crear una carpeta nueva llamada `frontend` con la plantilla React y JavaScript:

```powershell
pnpm create vite frontend --template react
cd frontend
```

Si la carpeta no esta vacia, Vite puede preguntar como proceder. Revisar la opcion elegida para no sobrescribir archivos existentes. El frontend de este repositorio ya esta creado: no es necesario volver a ejecutar el comando de creacion.

Instalar las dependencias y arrancar el servidor de desarrollo desde `frontend`:

```powershell
pnpm install
pnpm dev
```

Abrir en el navegador la direccion que muestra la terminal. Para detener el servidor, pulsar `Ctrl+C`.

## 3. Configuracion de Tailwind CSS

Estos pasos corresponden a Tailwind CSS 4 con el plugin de Vite.

1. Instalar Tailwind y su plugin desde `frontend`:

```powershell
pnpm add -D tailwindcss @tailwindcss/vite
```

2. En `frontend/vite.config.js`, importar el plugin:

```js
import tailwindcss from '@tailwindcss/vite'
```

Añadir `tailwindcss()` al array `plugins`, manteniendo los plugins que ya existan. En el frontend actual queda asi:

```js
plugins: [
  react(),
  babel({ presets: [reactCompilerPreset()] }),
  tailwindcss(),
],
```

3. En `frontend/src/index.css`, añadir la importacion de Tailwind:

```css
@import "tailwindcss";
```

El archivo `frontend/src/main.jsx` ya importa `index.css`, por lo que sus estilos se cargan al iniciar la aplicacion.

4. Reiniciar `pnpm dev` si estaba ejecutandose y probar las clases en un componente React, por ejemplo:

```jsx
<h1 className="text-3xl font-bold text-blue-600">Hola</h1>
```

En JSX se utiliza `className` para aplicar las clases. En este ejemplo, Tailwind aumenta el tamaño del texto, lo pone en negrita y le da un color azul.

## 4. Estructura

La estructura relevante del frontend actual es:

```text
frontend/
├── index.html
├── package.json
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Home.jsx
│   │   ├── Layout.jsx
│   │   ├── Login.jsx
│   │   ├── Menu.jsx
│   │   ├── Register.jsx
│   │   └── UserProfile.jsx
│   ├── index.css
│   └── main.jsx
└── vite.config.js
```

Las rutas se declaran actualmente en `main.jsx`: no hay un archivo de rutas separado. Tampoco se utiliza un componente `App` como punto de entrada.

### 4.1. Arranque de la aplicacion

1. [index.html](frontend/index.html) contiene `<div id="root"></div>` y carga `src/main.jsx`.
2. [main.jsx](frontend/src/main.jsx) importa los estilos y monta React en `root` mediante `createRoot`.
3. `BrowserRouter` proporciona el contexto de navegacion a los componentes que contiene.
4. `Routes` busca la ruta que coincide con la URL y muestra su elemento.
5. `Layout` muestra los elementos comunes y `Outlet` inserta la pagina correspondiente.

El recorrido es:

```text
index.html → main.jsx → BrowserRouter → Routes → Layout → Outlet → pagina
```

### 4.2. React Router y rutas actuales

El proyecto ya tiene instalada la dependencia `react-router-dom`. Utiliza el modo declarativo de React Router: las rutas se escriben como componentes `<Route>` dentro de `<Routes>`.

En [main.jsx](frontend/src/main.jsx) se definen actualmente asi:

```jsx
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
```

| URL | Contenido dentro de `Layout` | Estado actual |
|---|---|---|
| `/` | `Home` | Muestra un titulo de bienvenida. |
| `/login` | `Login` | Envia las credenciales al backend y muestra el resultado. |
| `/register` | `Register` | Crea una cuenta con correo y contraseña. |
| `/perfil` | `UserProfile` | Permite completar el perfil tras iniciar sesion. |
| `/usuarios` | `<h1>Usuarios</h1>` | Contenido provisional; no es todavia un CRUD. |
| `/informes` | `<h1>Informes</h1>` | Contenido provisional. |
| `/configuracion` | `<h1>Configuración</h1>` | Contenido provisional. |

`path="/"` define la ruta padre y `element={<Layout />}` indica que usa el componente comun. Las rutas anidadas son sus hijas: por ejemplo, `path="login"` es relativo al padre y corresponde a `/login`. La ruta `index` no lleva `path`: se muestra cuando se visita exactamente la URL del padre, en este caso `/`.

No existe actualmente una ruta comodin `path="*"` para direcciones desconocidas ni un componente de pagina no encontrada.

### 4.3. Layout y Outlet

[Layout.jsx](frontend/src/components/Layout.jsx) es la estructura compartida por estas rutas. Incluye el fondo, la cabecera con `Menu` y el contenido principal:

```jsx
<div>
  <header>
    <Menu />
  </header>
  <main>
    <Outlet />
  </main>
</div>
```

El ejemplo omite las clases CSS para destacar la estructura. En el archivo real, la cabecera utiliza `sticky top-0` para permanecer en la parte superior al desplazarse y el contenedor muestra una imagen de fondo.

`Outlet` es el lugar donde React Router dibuja la ruta hija que coincide. Por ejemplo, al entrar en `/register`, se mantiene `Layout` y se muestra `Register` dentro de `main`. Sin `Outlet`, el contenido de las rutas hijas no apareceria.

### 4.4. Menu y navegacion

[Menu.jsx](frontend/src/components/Menu.jsx) utiliza `NavLink` de `react-router-dom`. Los enlaces de la izquierda se generan recorriendo `opciones`; Login y Register se declaran aparte. La propiedad `to` indica la URL de destino:

```jsx
<NavLink to="/login" className={claseEnlace}>
  Login
</NavLink>
```

`NavLink` permite navegar entre rutas internas sin una recarga completa de la pagina. Tambien proporciona `isActive` a la funcion `claseEnlace`, que cambia las clases cuando el enlace corresponde a la ruta activa. Para enlaces internos sin necesidad de estilo activo tambien puede utilizarse `Link`, como en `Register`. Para URLs externas se puede usar un enlace HTML `<a>`.

En pantallas inferiores al punto de ruptura `md`, el boton muestra u oculta las opciones principales usando el estado `abierto`; `aria-expanded` comunica ese estado. Al seleccionar un enlace se llama a `cerrar`. Desde `md` se muestran las opciones en horizontal y se oculta el boton. El avatar es actualmente una imagen con `src` vacio, pendiente de configurar.

### 4.5. Añadir una ruta

Por ejemplo, para añadir una pagina de productos dentro del mismo `Layout`:

1. Crear y exportar el componente, por ejemplo `Productos`, en `frontend/src/components/Productos.jsx`.
2. Importarlo en `main.jsx` y añadir la ruta dentro de la ruta padre:

```jsx
import { Productos } from "./components/Productos";

// Dentro de <Route path="/" element={<Layout />}>:
<Route path="productos" element={<Productos />} />
```

3. Si debe aparecer en el menu principal, añadir `{ to: "/productos", texto: "Productos" }` al array `opciones` de `Menu.jsx`.

Añadir un enlace al menu no crea la ruta automaticamente: deben existir tanto la ruta como el componente. Las rutas declaradas en el frontend tampoco crean endpoints en el backend.

### 4.6. Recargas y despliegue

`BrowserRouter` usa la URL y el historial del navegador. La navegacion interna no recarga la pagina, pero al abrir directamente o recargar una URL como `/register`, el servidor recibe esa peticion. En produccion debe configurarse para servir `index.html` para las rutas de la SPA, sin interceptar las peticiones a la API ni los archivos estaticos; de lo contrario puede responder con un 404. La configuracion concreta depende del servidor de despliegue.

## 5. Vistas de autenticacion

El registro se realiza en dos pasos:

1. `Register` envia correo y contraseña a `POST /api/auth/register` para crear la cuenta. La contraseña debe tener al menos 8 caracteres, mayuscula, minuscula, digito y caracter especial, y no superar 72 bytes UTF-8. Si se crea correctamente, redirige al login y muestra un mensaje para iniciar sesion.
2. `Login` comprueba el mismo patron de contraseña antes de enviar las credenciales a `POST /api/auth/login`; por ello, el formulario no acepta contraseñas antiguas que no cumplan la nueva regla. El backend devuelve una cookie de sesion HTTP-only y el identificador de la cuenta. El frontend guarda solo el identificador en `sessionStorage` de esa pestaña y ofrece un enlace a `/perfil`; no guarda la contraseña.
3. `UserProfile` permite introducir nombre, apellidos, fecha de nacimiento y sueldo, ademas de telefono, avatar y direccion opcionales. El avatar se selecciona desde un archivo JPEG, PNG o WebP de hasta 1 MB. Envia los datos y el identificador a `POST /api/users`: con avatar usa `FormData`; sin avatar, JSON. El backend exige la cookie valida y comprueba que la cuenta corresponda a la sesion. Si la sesion caduca o se abre otra pestaña sin identificador, hay que iniciar sesion de nuevo.

El backend guarda el avatar como datos binarios en MongoDB, no como una URL. Se puede recuperar con `GET /api/users/:id/avatar`, usando el identificador del perfil y la cookie de sesion del propietario. La imagen ocupa espacio en MongoDB y aun no se muestra automaticamente en el menu.

La cuenta se crea antes del perfil: si falla el guardado del perfil, se puede volver a iniciar sesion y reintentar desde `Mi perfil`, sin volver a registrar la cuenta. Cada cuenta admite un solo perfil; la edicion de un perfil existente todavia no esta implementada. El frontend no protege rutas por roles.

Durante el desarrollo, el proxy de Vite en `frontend/vite.config.js` elimina el prefijo `/api` y redirige la peticion a `http://localhost:3000/auth/login`. El backend y su base de datos deben estar en marcha. Si cambia el puerto del backend, actualiza el destino del proxy y reinicia Vite.

El proxy de Vite solo se aplica al servidor de desarrollo. En produccion es necesario configurar el servidor para redirigir `/api` al backend, quitando el prefijo, y utilizar HTTPS para la cookie segura del backend. Para desarrollo HTTP, el backend configura la cookie sin el atributo `Secure` cuando `NODE_ENV=development`.

Pendiente:

- Crear pagina de recuperacion de contraseña.
- Crear una pagina o area protegida posterior al inicio de sesion.
- Mostrar estados de carga, éxito y error al comunicarse con el backend.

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
