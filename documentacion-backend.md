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
│ │ ├── database.js
│ │ └── env.js
│ ├── controllers/
│ ├── middleware/
│ ├── models/
│ ├── routes/
│ └── index.js
├── tests/
├── .env
└── package.json

## 5. Configuracion de MongoDB

- Crear una base de datos local o en MongoDB Atlas.
- Guardar la cadena de conexion en `MONGODB_URI`.
- No subir claves a Git.
- Probar la conexion antes de implementar las rutas.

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
