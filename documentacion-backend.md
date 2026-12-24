# Documentacion del backend

## Indice

1. Estado inicial
2. Preparacion
3. Dependencias
4. Estructura
5. Configuracion de MongoDB
6. Registro e inicio de sesion
7. Sesiones y permisos
8. Recuperacion de contraseña
9. Validacion y errores
10. Testing
11. Seguridad
12. Despliegue

## 1. Estado inicial

- Se encuentra en `backend/`.
- El proyecto fue inicializado con `pnpm init`.
- Utiliza modulos ES mediante `"type": "module"`.
- El script de desarrollo ejecuta `backend/src/index.js`.

## 2. Preparacion

Ejecutar desde `backend/`:
pnpm add express mongoose dotenv bcryptjs jsonwebtoken cookie-parser cors
pnpm add -D nodemon

## 3. Dependencias

- `express`: servidor HTTP y rutas.
- `mongoose`: conexion y modelos de MongoDB.
- `dotenv`: variables de entorno.
- `bcryptjs`: cifrado de contraseñas.
- `jsonwebtoken`: tokens de autenticacion.
- `cookie-parser`: lectura de cookies.
- `cors`: peticiones desde el frontend.
- `nodemon`: reinicio durante el desarrollo.

Scripts recomendados:
"scripts": {
"dev": "nodemon src/index.js",
"start": "node src/index.js",
"test": "vitest run",
"test:watch": "vitest"
}

## 4. Estructura

backend/
├── src/
│ ├── config/
│ │ └── database.js
│ ├── controllers/
│ ├── middleware/
│ ├── models/
│ ├── routes/
│ └── index.js
├── tests/
├── .env
└── package.json

## 5. Configuracion de MongoDB

### Conexion con MongoDB local

- Crear una base de datos local.
- Guardar la cadena de conexion en `MONGODB_URI`.
- No subir claves a Git.
- Probar la conexion antes de implementar las rutas.

### Crear una conexion con MongoDB Atlas

#### 1. Preparar Atlas y obtener los datos

1. Entrar en MongoDB Atlas, crear un proyecto si es necesario y desplegar un cluster. Esperar a que este disponible.
2. En **Database Access**, crear un usuario de base de datos con contraseña y los permisos necesarios. Este usuario es distinto del usuario de la cuenta de Atlas. Guardar la contraseña de forma segura.
3. En **Network Access**, añadir la IP publica desde la que se conectara el backend. Si cambia la IP, actualizar la lista. Evitar permitir el acceso desde cualquier IP (`0.0.0.0/0`).
4. En la pagina del cluster, seleccionar **Connect > Drivers**, elegir Node.js y copiar la cadena de conexion proporcionada por Atlas. Los nombres de los menus pueden variar.
5. Sustituir en la cadena el usuario y el marcador de contraseña por los datos del usuario de base de datos creado en Atlas. Añadir el nombre de la base de datos despues de la barra y antes de `?`.

#### 2. Guardar la cadena en el proyecto

En `backend/.env`, añadir una variable `MONGODB_URI` con la cadena obtenida. Este ejemplo contiene valores ficticios:

```env
MONGODB_URI=mongodb+srv://usuario:password@cluster-ejemplo.mongodb.net/login_register?retryWrites=true&w=majority
```

La cadena contiene:

- `mongodb+srv://`: indica que se localizaran los servidores del cluster mediante DNS.
- `usuario:password`: credenciales del usuario de base de datos de Atlas.
- `cluster-ejemplo.mongodb.net`: direccion del cluster proporcionada por Atlas.
- `login_register`: nombre de la base de datos predeterminada. Se crea en MongoDB al guardar datos por primera vez, no necesariamente al conectar.
- `retryWrites=true&w=majority`: opciones de reintento de ciertas escrituras y de confirmacion de escritura.

Codificar los caracteres especiales del usuario y de la contraseña para usarlos en una URL: por ejemplo, `@` como `%40`, `#` como `%23`, `:` como `%3A` y `/` como `%2F`. No codificar la cadena completa.

El archivo `backend/.env` esta ignorado por Git. No compartir la cadena completa ni subir credenciales al repositorio. Si se expone una contraseña, cambiarla en Atlas y actualizar el `.env`.

#### 3. Conectar desde el backend

El proyecto utiliza `mongoose` y `dotenv`, ya incluidos en las dependencias. En `backend/src/config/database.js`, `dotenv` carga el `.env` y `mongoose.connect()` abre la conexion:

```js
import mongoose from "mongoose";
import "dotenv/config";

export async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("Falta la variable MONGODB_URI en backend/.env");
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB conectado");
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
```

En `backend/src/index.js`, se llama a `await connectDatabase()` antes de `app.listen()`, para no iniciar el servidor hasta completar la conexion. Ejecutar los comandos desde `backend/` para que `dotenv` encuentre ese `.env`.

#### 4. Comprobar la conexion

Ejecutar desde `backend/`:

```powershell
node --input-type=module -e "import 'dotenv/config'; import mongoose from 'mongoose'; await mongoose.connect(process.env.MONGODB_URI); await mongoose.connection.db.admin().ping(); console.log('MONGODB_CONNECTION_OK'); await mongoose.disconnect();"
```

El resultado esperado es `MONGODB_CONNECTION_OK`. Este comando prueba la conexion por separado, sin iniciar Express.

Si aparece `authentication failed`, comprobar el usuario y la contraseña de **Database Access** y la codificacion de los caracteres especiales. Si no se encuentra el servidor o se agota el tiempo de espera, comprobar la direccion del cluster, la conexion de red y la IP permitida en **Network Access**.

## 6. Registro e inicio de sesion

- Validar correo y contraseña.
- Comprobar que el usuario no exista.
- Cifrar la contraseña antes de guardarla.
- Crear la cookie o el token tras iniciar sesion.
- Nunca devolver contraseñas o hashes al cliente.

## 7. Sesiones y permisos

- Usar cookies HTTP-only y HTTPS en produccion.
- Validar el token en rutas protegidas.
- Gestionar expiracion y cierre de sesion.
- Definir claramente las rutas publicas y privadas.

## 8. Recuperacion de contraseña

- Crear un token temporal aleatorio.
- Almacenar solamente un hash del token temporal.
- Definir una fecha de expiracion corta.
- Usar un proveedor de correo o enlace configurable.

## 9. Validacion y errores

- Validar entrada en middleware o esquemas.
- Usar mensajes de error consistentes.
- Evitar revelar si un correo existe durante el restablecimiento.
- Registrar errores internos sin exponer secretos.

## 10. Testing

Herramientas recomendadas:

- Vitest: unit tests e integracion.
- Supertest: pruebas de peticiones HTTP.
- MongoDB Memory Server: base de datos aislada para pruebas.

Instalacion:

```powershell
pnpm add -D vitest supertest mongodb-memory-server
```

Pruebas prioritarias:

- Conexion y desconexion de la base de datos.
- Registro valido e intento duplicado.
- Inicio de sesion valido e invalido.
- Acceso permitido y denegado a rutas protegidas.
- Validacion de datos incompletos o incorrectos.
- Cierre de sesion.
- Expiracion de tokens o enlaces.

## 11. Seguridad

- Configurar CORS solamente para origenes permitidos.
- Limitar peticiones para prevenir ataques de fuerza bruta.
- Validar y sanitizar datos de entrada.
- Usar cookies seguras y HTTP-only.
- Mantener secretos fuera del repositorio.
- Establecer cabeceras de seguridad adecuadas.

## 12. Despliegue

- Configurar variables de entorno del servidor.
- Usar una base de datos separada para produccion.
- Activar HTTPS.
- Configurar logs y monitoreo.
- Ejecutar todos los tests antes del despliegue.
