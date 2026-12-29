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

En `backend/.env`, añadir una variable `MONGODB_URI` con la cadena obtenida:

MONGODB_URI=mongodb+srv://usuario:password@cluster-ejemplo.mongodb.net/login_register?retryWrites=true&w=majority

La cadena contiene:

- `mongodb+srv://`: indica que se localizaran los servidores del cluster mediante DNS.
- `usuario:password`: credenciales del usuario de base de datos de Atlas.
- `cluster-ejemplo.mongodb.net`: direccion del cluster proporcionada por Atlas.
- `login_register`: nombre de la base de datos predeterminada. Se crea en MongoDB al guardar datos por primera vez, no necesariamente al conectar.
- `retryWrites=true&w=majority`: opciones de reintento de ciertas escrituras y de confirmacion de escritura.

Codificar los caracteres especiales del usuario y de la contraseña para usarlos en una URL: por ejemplo, `@` como `%40`, `#` como `%23`, `:` como `%3A` y `/` como `%2F`. No codificar la cadena completa.

El archivo `backend/.env` esta ignorado por Git. No compartir la cadena completa ni subir credenciales al repositorio. Si se expone una contraseña, cambiarla en Atlas y actualizar el `.env`.

#### 3. Conectar desde el backend

El proyecto utiliza `mongoose` y `dotenv`, ya incluidos en las dependencias. En `backend/src/config/database.js`, `dotenv` carga el `.env`, `mongoose.connect()` abre la conexion y se espera a la creacion de los indices del modelo `Auth`.

En `backend/src/index.js`, se llama a `await connectDatabase()` antes de `app.listen()`, para no iniciar el servidor hasta completar la conexion. Ejecutar los comandos desde `backend/` para que `dotenv` encuentre ese `.env`.

El modelo `Auth` utiliza la coleccion `auths` para las cuentas de autenticacion. Las cuentas guardadas anteriormente en `users` no se trasladan automaticamente y ya no se utilizan para el inicio de sesion.

El indice unico de `email` impide guardar dos cuentas con el mismo correo. Si ya hay correos duplicados en `auths`, el indice no puede crearse y el backend no arranca hasta resolverlos manualmente; no se eliminan cuentas automaticamente. Registrar un email repetido devuelve HTTP 409.

#### 4. Comprobar la conexion

Ejecutar desde `backend/`:

```powershell
node --input-type=module -e "import 'dotenv/config'; import mongoose from 'mongoose'; await mongoose.connect(process.env.MONGODB_URI); await mongoose.connection.db.admin().ping(); console.log('MONGODB_CONNECTION_OK'); await mongoose.disconnect();"
```

El resultado esperado es `MONGODB_CONNECTION_OK`. Este comando prueba la conexion por separado, sin iniciar Express.

Si aparece `authentication failed`, comprobar el usuario y la contraseña de **Database Access** y la codificacion de los caracteres especiales. Si no se encuentra el servidor o se agota el tiempo de espera, comprobar la direccion del cluster, la conexion de red y la IP permitida en **Network Access**.

## 6. Registro e inicio de sesion

Las rutas de autenticacion se montan bajo `/auth` desde `backend/src/routes/index.js`. Por tanto, los endpoints actuales son `POST /auth/register` y `POST /auth/login`.

### Registro implementado

1. El controlador recibe los datos JSON de la peticion y llama al servicio de autenticacion.
2. El servicio comprueba que el cuerpo sea un objeto y que `email` y `password`, si se proporcionan, sean cadenas.
3. El servicio toma del cuerpo solamente `email` y `password`, crea el usuario Mongoose y lo valida antes de guardarlo. El correo es obligatorio, se recortan los espacios de los extremos, debe tener un formato valido y no superar 254 caracteres. La contraseña es obligatoria, debe tener al menos 8 caracteres y no superar 72 bytes UTF-8. El esquema establece `user` como rol predeterminado; otros campos enviados en el cuerpo, incluido `role`, no se copian al usuario.
4. Se comprueba si ya existe el correo y se cifra la contraseña con `bcryptjs` usando un factor de coste de 10. El indice unico de MongoDB protege tambien frente a registros duplicados concurrentes.
5. Se guarda el usuario y se responde con HTTP 201 y los campos `id`, `email` y `role`; la contraseña cifrada no se incluye en la respuesta.

Los datos invalidos producen HTTP 400 y un correo duplicado HTTP 409.

Ejemplo de cuerpo:

```json
{
  "email": "usuario@ejemplo.com",
  "password": "una-clave-segura"
}
```

### Inicio de sesion implementado

1. El controlador pasa el correo y la contraseña recibidos al servicio.
2. El servicio comprueba el cuerpo y valida el correo y la contraseña con las mismas restricciones del modelo que en el registro, incluido el limite de 72 bytes UTF-8.
3. Busca el usuario por correo y compara la contraseña recibida con el hash guardado mediante `bcrypt.compare`.
4. Si coinciden, responde con HTTP 200 y los campos `id`, `email` y `role`, sin incluir el hash. Los datos invalidos producen HTTP 400; las credenciales incorrectas devuelven HTTP 401 con un mensaje generico.

Ejemplo de cuerpo:

```json
{
  "email": "usuario@ejemplo.com",
  "password": "una-clave-segura"
}
```

### Estado pendiente

El inicio de sesion todavia no crea ni devuelve un token o una cookie, por lo que aun no mantiene una sesion autenticada. No se debe considerar implementada la proteccion de rutas hasta completar esos pasos.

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
