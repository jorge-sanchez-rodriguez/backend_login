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
