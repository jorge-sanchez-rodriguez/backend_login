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

Dependencias del backend:

Para instalarlas desde `backend/`:
pnpm add express mongoose dotenv bcryptjs jsonwebtoken cookie-parser cors multer file-type
pnpm add -D nodemon

`file-type` requiere Node.js 22 o superior.

## 3. Dependencias

- `express`: servidor HTTP y rutas.
- `mongoose`: conexion y modelos de MongoDB.
- `dotenv`: variables de entorno.
- `bcryptjs`: cifrado de contraseñas.
- `jsonwebtoken`: creacion de tokens de autenticacion.
- `cookie-parser`: lectura de cookies en Express.
- `cors`: peticiones desde el frontend.
- `multer`: recepcion de archivos `multipart/form-data`.
- `file-type`: comprobacion del formato de la imagen a partir de sus bytes.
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

El proyecto utiliza `mongoose` y `dotenv`, ya incluidos en las dependencias. En `backend/src/config/database.js`, `dotenv` carga el `.env`, `mongoose.connect()` abre la conexion y se espera a la creacion de los indices de `Auth` y `UserProfile`.

En `backend/src/index.js`, se llama a `await connectDatabase()` antes de `app.listen()`, para no iniciar el servidor hasta completar la conexion. Ejecutar los comandos desde `backend/` para que `dotenv` encuentre ese `.env`.

El modelo `Auth` utiliza la coleccion `auths` para las cuentas de autenticacion. Las cuentas guardadas anteriormente en `users` no se trasladan automaticamente y ya no se utilizan para el inicio de sesion.

El indice unico de `email` impide guardar dos cuentas con el mismo correo. Si ya hay correos duplicados en `auths`, el indice no puede crearse y el backend no arranca hasta resolverlos manualmente; no se eliminan cuentas automaticamente. Registrar un email repetido devuelve HTTP 409.

El modelo `UserProfile` utiliza la coleccion `userprofiles`. Su campo obligatorio `auth` contiene un `ObjectId` con referencia a `Auth`; un indice unico impide asociar mas de un perfil a la misma cuenta. Si ya hay perfiles duplicados, el indice no puede crearse y el backend no arranca hasta resolverlos manualmente.

El campo opcional `avatarImage` guarda los bytes de la imagen y su tipo en el mismo documento. Estos datos se excluyen de las respuestas normales; el campo `avatar` de URL sigue siendo compatible con clientes existentes.

MongoDB no comprueba automaticamente que la cuenta referenciada exista ni elimina el perfil si se borra la cuenta. El servicio comprueba que la cuenta exista al crear un perfil, pero no elimina el perfil automaticamente al borrar la cuenta. El registro actual no crea perfiles automaticamente.

El perfil requiere `name`, `surname`, `birthDate` y `salary`, ademas de la cuenta. El nombre y los apellidos se recortan y admiten hasta 100 y 150 caracteres; la fecha de nacimiento debe ser valida y no futura. La direccion y cada uno de sus campos son opcionales; calle, ciudad, codigo postal y pais tienen longitudes maximas de 200, 100, 20 y 100 caracteres respectivamente. El sueldo es un numero finito no negativo que representa el sueldo final; no se almacenan la moneda ni el periodo.

El telefono es opcional; si se proporciona, debe llevar el prefijo internacional, por ejemplo `+34612345678`, sin espacios ni separadores. El avatar es opcional y debe ser una URL HTTP o HTTPS valida de hasta 2048 caracteres. Las fechas `createdAt` y `updatedAt` se gestionan con `timestamps`.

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
3. El servicio toma del cuerpo solamente `email` y `password`, crea el usuario Mongoose y lo valida antes de guardarlo. El correo es obligatorio, se recortan los espacios de los extremos, debe tener un formato valido y no superar 254 caracteres. La contraseña es obligatoria, debe tener al menos 8 caracteres y no superar 72 bytes UTF-8; en el registro tambien debe incluir mayuscula, minuscula, digito y caracter especial (puntuacion o simbolo Unicode). El esquema establece `user` como rol predeterminado; otros campos enviados en el cuerpo, incluido `role`, no se copian al usuario.
4. Se comprueba si ya existe el correo y se cifra la contraseña con `bcryptjs` usando un factor de coste de 10. El indice unico de MongoDB protege tambien frente a registros duplicados concurrentes.
5. Se guarda el usuario y se responde con HTTP 201 y los campos `id`, `email` y `role`; la contraseña cifrada no se incluye en la respuesta.

Los datos invalidos producen HTTP 400 y un correo duplicado HTTP 409.

Ejemplo de cuerpo:

```json
{
  "email": "usuario@ejemplo.com",
  "password": "Ejemplo1!"
}
```

### Inicio de sesion implementado

1. El controlador pasa el cuerpo de la peticion al servicio.
2. El servicio comprueba que sea un objeto y que `email` y `password`, si se proporcionan, sean cadenas. Crea un documento `Auth` en memoria y llama a `user.validate()` para aplicar las restricciones del modelo, incluido el limite de 72 bytes UTF-8. No exige la nueva complejidad en el login, para permitir el acceso a cuentas existentes.
3. Busca la cuenta en `auths` por el correo validado y compara la contraseña recibida con el hash guardado mediante `bcrypt.compare`.
4. Si coinciden, incrementa de forma atomica el campo `loginCount` de la cuenta y devuelve al controlador los campos `id`, `email` y `role`, sin incluir el hash. El contador comienza en 0 y no aumenta en intentos fallidos.
5. El controlador firma un JWT de 15 minutos con `JWT_SECRET` y lo envia en una cookie `HttpOnly`, con `SameSite=Lax` y `Secure` fuera de desarrollo. Responde con HTTP 200 y los datos del usuario; el token no se incluye en el JSON.
6. Si los datos no son validos, el servicio lanza `InvalidLoginError` y el controlador responde con HTTP 400.
7. Si no se encuentra la cuenta o la contraseña no coincide, el servicio lanza `InvalidCredentialsError`. El controlador registra el error internamente y responde con HTTP 401 y el mismo mensaje generico, `Credenciales incorrectas`, en ambos casos.
8. Los errores inesperados se registran en el servidor y producen una respuesta HTTP 500 generica.

El servicio contiene una alternativa comentada llamada `validateAuthData` y ejemplos comentados de su uso. No se ejecutan: actualmente registro y login mantienen sus propias validaciones.

Ejemplo de cuerpo:

```json
{
  "email": "usuario@ejemplo.com",
  "password": "Ejemplo1!"
}
```

### Estado pendiente

El middleware de autenticacion lee la cookie y verifica la firma y expiracion del JWT para las rutas de perfiles. Quedan pendientes el cierre de sesion y las medidas de seguridad de la seccion 11, incluida la proteccion CSRF.

### CRUD de UserProfile

Las rutas estan disponibles en todos los entornos y requieren la cookie `token` con un JWT valido. Si falta, es invalido o ha caducado, responden HTTP 401. No se comprueba en cada peticion si la cuenta sigue existiendo.

Cada cuenta solo puede crear y gestionar su propio perfil; el listado solo devuelve su perfil, tambien para cuentas `admin`. Si un usuario solicita el perfil de otra cuenta, se responde HTTP 404; si intenta crear uno para otra cuenta, HTTP 403. Al crear un perfil se comprueba que la cuenta indicada exista.

Si se elimina una cuenta, su JWT seguira siendo valido hasta que caduque y podria permitir el acceso a su perfil si este no se elimina. No hay revocacion de tokens ni eliminacion automatica de perfiles.

**La aplicacion aun no esta lista para produccion:** quedan pendientes la proteccion CSRF, la configuracion de CORS para el frontend y las demas medidas de seguridad. No exponer el CRUD a Internet ni usar datos reales hasta completarlas.

| Metodo | Ruta | Accion |
| --- | --- | --- |
| POST | `/users` | Crear un perfil para una cuenta existente. |
| GET | `/users` | Listar los perfiles permitidos, sin paginacion. |
| GET | `/users/:id` | Consultar un perfil por su identificador. |
| GET | `/users/:id/avatar` | Obtener la imagen binaria del perfil propio. |
| PATCH | `/users/:id` | Actualizar los campos enviados. |
| DELETE | `/users/:id` | Eliminar el perfil, sin eliminar la cuenta `Auth`. |

Ejemplo de creacion; `auth` debe contener el identificador de la cuenta autenticada, sustituyendo el valor de ejemplo:

```json
{
  "auth": "507f1f77bcf86cd799439011",
  "name": "Ana",
  "surname": "Perez",
  "birthDate": "1990-01-01",
  "salary": 2500
}
```

La creacion requiere `auth`, `name`, `surname`, `birthDate` y `salary`. Los campos `phone`, `address` y `avatar` son opcionales; sus restricciones se describen en la seccion 5. Solo se aceptan los campos definidos para el perfil.

Para crear un perfil con imagen, `POST /users` tambien acepta `multipart/form-data` con un campo `profile` que contiene el JSON del perfil y un archivo `avatar`. El servidor acepta JPEG, PNG y WebP identificados por sus bytes, con un maximo de 1 MB; un archivo demasiado grande produce HTTP 413. La imagen se guarda con el perfil y se recupera mediante la ruta autenticada de avatar. La subida y modificacion de imagenes en perfiles ya creados aun no estan implementadas. Sin archivo sigue aceptandose JSON como antes.

Para actualizar un perfil se envia al menos un campo modificable. Por ejemplo, `PATCH /users/:id` con:

```json
{
  "salary": 2800,
  "address": {
    "city": "Madrid"
  }
}
```

La cuenta asociada no se puede cambiar mediante `PATCH`. Una direccion enviada parcialmente actualiza solo los campos incluidos; enviar `address: null` la elimina.

La creacion devuelve HTTP 201; las consultas y actualizaciones, HTTP 200; y el borrado, HTTP 204 sin cuerpo. Las respuestas de creacion, consulta individual y actualizacion contienen un objeto `profile`; el listado contiene un array `profiles`.

Los datos o identificadores invalidos producen HTTP 400; un acceso no permitido al crear un perfil, HTTP 403; una cuenta o perfil inexistente o no accesible, HTTP 404; y una cuenta que ya tiene perfil, HTTP 409. Los errores internos producen HTTP 500 generico. El `:id` de las rutas es el identificador del perfil, no el de la cuenta.

La comprobacion de existencia de la cuenta y la creacion del perfil no forman una transaccion, y MongoDB no mantiene integridad referencial automatica.

## 7. Sesiones y permisos

### 7.1. Que son el JWT y la cookie

Un JWT es un token firmado que permite al servidor identificar la cuenta que ha iniciado sesion. La firma permite comprobar que el token no ha sido modificado. El contenido del JWT se puede leer: no debe incluir contraseñas, sueldos ni otros datos sensibles.

La cookie es el mecanismo que transporta el JWT entre el servidor y el cliente. El backend lo envia al completar el login y el cliente puede devolverlo en peticiones posteriores. La cookie `token` es `HttpOnly`, por lo que JavaScript del navegador no puede leerla; esto no impide que el navegador la envie automaticamente cuando corresponda.

### 7.2. Configuracion del secreto

El backend utiliza `JWT_SECRET` para firmar y verificar los tokens. Debe ser una clave larga y aleatoria, distinta para cada entorno y almacenada de forma segura. En desarrollo se puede configurar en `backend/.env`; en produccion se debe establecer en el entorno del servidor. No compartirla ni subirla a Git.

Por ejemplo, se puede generar un valor aleatorio en la terminal:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Guardar el resultado sin compartirlo:

```env
JWT_SECRET=valor_generado
```

El codigo actual no comprueba el secreto al arrancar: si falta, el login no puede firmar el token y devuelve HTTP 500. El middleware tambien devuelve HTTP 500 si recibe un token y falta el secreto. Cambiar el secreto invalida los tokens firmados con el valor anterior.

### 7.3. Creacion del token y envio de la cookie

En `backend/src/controllers/auth.controller.js`, el login primero llama al servicio para validar el correo y la contraseña. Solo si son correctos, el controlador crea el JWT con `jsonwebtoken`:

- Utiliza `HS256` y `JWT_SECRET` para firmarlo.
- Establece el identificador de la cuenta como `subject`; en el JWT aparece como `sub`.
- Establece una expiracion de 15 minutos. La libreria incluye tambien la fecha de emision `iat` y la expiracion `exp`.
- No añade la contraseña ni el perfil al token.

El controlador envia el JWT en una cookie llamada `token` y responde con HTTP 200. El JSON contiene el mensaje y los datos `id`, `email` y `role`; no contiene el token ni la contraseña.

Opciones actuales de la cookie:

| Opcion | Valor | Funcion |
| --- | --- | --- |
| `HttpOnly` | `true` | Impide que JavaScript del navegador lea la cookie. |
| `Secure` | Activo salvo con `NODE_ENV=development` | Exige HTTPS fuera de desarrollo. |
| `SameSite` | `Lax` | Restringe algunos envios entre sitios; no sustituye la proteccion CSRF. |
| `maxAge` | 15 minutos | Define cuanto tiempo conserva la cookie el cliente. |

El tiempo de la cookie y la expiracion del JWT son independientes, aunque ambos se configuran a 15 minutos. Un token caducado no se acepta aunque el cliente conserve una copia.

### 7.4. Lectura y verificacion

En `backend/src/index.js`, `cookie-parser` se ejecuta antes de las rutas y deja las cookies recibidas en `req.cookies`. El middleware `backend/src/middlewares/auth.middleware.js` se aplica a todas las rutas de `/users` y realiza estos pasos:

1. Lee `req.cookies.token`; si no existe, responde HTTP 401.
2. Comprueba que `JWT_SECRET` este disponible; si falta, responde HTTP 500.
3. Verifica la firma, la expiracion y que el algoritmo sea `HS256`. Un token invalido o caducado produce HTTP 401.
4. Comprueba que `sub` sea un identificador de MongoDB valido y que exista la fecha de expiracion `exp`.
5. Guarda el identificador en `req.auth.id` y llama a `next()` para continuar con la ruta.

El middleware identifica la cuenta por el token, pero no consulta si sigue existiendo. El servicio de perfiles filtra las consultas por `req.auth.id`: solo se puede gestionar el perfil propio, tambien para cuentas con rol `admin`. El registro y el login bajo `/auth` son publicos.

### 7.5. Probarlo con Thunder Client

1. Enviar `POST http://localhost:3000/auth/login` con el correo y la contraseña.
2. Si responde HTTP 200, revisar `Cookies` o la cabecera `Set-Cookie` de la respuesta para comprobar que se recibio `token`. No compartir su valor.
3. Enviar `GET http://localhost:3000/users` usando el mismo host. Si Thunder Client envia la cookie guardada, la peticion devolvera el perfil propio o una lista vacia.
4. Si el cliente no la envia automaticamente, añadir la cabecera `Cookie` con `token=<valor_del_JWT>`. No incluir en esa cabecera atributos como `HttpOnly` o `SameSite`.
5. Si el token caduca, volver a iniciar sesion. Una cookie ausente, invalida o caducada produce HTTP 401.

En HTTP local, configurar `NODE_ENV=development` para que la cookie no requiera HTTPS. Fuera de desarrollo se establece `Secure` y el cliente debe utilizar HTTPS.

### 7.6. Frontend y tareas pendientes

En el navegador la cookie se envia automaticamente cuando sus condiciones lo permiten. Si frontend y backend usan distintos origenes, las peticiones de login y las posteriores deben incluir credenciales, por ejemplo `credentials: 'include'` con `fetch`. Ademas, el backend debe permitir el origen concreto del frontend y las credenciales mediante CORS.

La configuracion actual `app.use(cors())` aun no esta preparada para ese intercambio de credenciales. `SameSite=Lax` puede restringir las cookies entre sitios distintos; cambiar esa configuracion requiere revisar tambien las restricciones del navegador y la proteccion CSRF.

Quedan pendientes:

- Comprobar `JWT_SECRET` al arrancar el backend.
- Implementar logout, un mecanismo para consultar la sesion al recargar y, si se necesita, renovacion de tokens.
- Valorar la revocacion: borrar una cookie no invalida un JWT ya copiado. Tampoco se comprueba en cada peticion si la cuenta ha sido eliminada.
- Completar la proteccion CSRF, la configuracion de CORS y las demas medidas de seguridad antes de produccion.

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

Actualmente hay pruebas locales con `node:test` para la validacion, las respuestas de login, el conflicto de registro y la creacion de indices. Usan simulaciones para las operaciones de base de datos y no sustituyen las pruebas de integracion con MongoDB real.

Ejecutar desde `backend/`:

```powershell
node --test test\email-uniqueness.test.js test\login-service.test.js test\user-profile.test.js test\user-profile-crud.test.js
```

El directorio `backend/test/` esta ignorado por Git; las pruebas locales no se incorporaran al repositorio mientras siga ignorado. El script `test` de `package.json` todavia no ejecuta estas pruebas.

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
