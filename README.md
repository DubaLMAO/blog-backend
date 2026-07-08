# Blog API — Backend

API REST para un blog sencillo con autenticación por JWT, gestión de usuarios y comentarios en feed. Construida con Node.js, Express, Sequelize y PostgreSQL.

## Stack técnico

| Capa | Tecnología |
|---|---|
| Runtime | Node.js 20 |
| Framework | Express 5 |
| ORM / DB | Sequelize + PostgreSQL |
| Autenticación | JWT (jsonwebtoken) + bcryptjs |
| Validación | Zod |
| Seguridad | helmet, cors, express-rate-limit |
| Subida de archivos | multer |
| Pruebas | Jest + Supertest (SQLite en memoria) |
| Contenedores | Docker + docker-compose |

## Estructura del proyecto

```
src/
  config/         conexión a base de datos
  controllers/    lógica de cada endpoint
  middlewares/    auth, validación, rate limiting, upload
  models/         modelos Sequelize (User, Comment)
  routes/         definición de rutas
  utils/          helpers (JWT)
  validators/     esquemas Zod
tests/            pruebas unitarias por módulo
```

## Endpoints

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/register` | No | Registro de usuario (multipart/form-data, incluye `profilePhoto` opcional) |
| POST | `/login` | No | Login, devuelve `access_token`, `token_type`, `expiration` |
| GET | `/me` | Sí | Perfil del usuario autenticado |
| POST | `/change-password` | Sí | Cambia la contraseña (`currentPassword`, `newPassword`) |
| GET | `/feed` | Sí | Lista comentarios (paginado: `?page=1&pageSize=20`) |
| POST | `/feed` | Sí | Crea un comentario (`content`) |

**Nota sobre códigos de estado de autenticación** (definido así por el spec de la prueba):
- `/me`: sin cabecera `Authorization` → `400`. Token inválido/expirado → `401`.
- `/change-password` y `/feed`: sin cabecera `Authorization` → `403`. Token inválido/expirado → `401`.

Todas las rutas protegidas esperan `Authorization: Bearer <access_token>`.

## Construcción y ejecución

### Opción A — Docker (recomendada)

```bash
cp .env.example .env
# edita .env si quieres cambiar credenciales de DB o el JWT_SECRET
docker compose up --build
```

La API queda disponible en `http://localhost:4000`. Postgres se levanta automáticamente con los datos definidos en `.env`.

### Opción B — Local (sin Docker)

Requiere PostgreSQL 14+ corriendo localmente.

```bash
npm install
cp .env.example .env
# edita .env con tus credenciales locales de Postgres (DB_HOST=localhost)
npm run dev
```

El servidor sincroniza los modelos automáticamente al iniciar (`sequelize.sync()`).

## Pruebas

```bash
npm test
```

Las pruebas corren contra SQLite en memoria (no requieren Postgres) y cubren los escenarios de aceptación definidos en la prueba técnica: login, register, /me, /change-password y /feed, incluyendo los casos de éxito, datos inválidos/faltantes, y autenticación ausente/inválida.

Para reporte de cobertura:

```bash
npm run test:coverage
```

## Seguridad implementada (OWASP ASVS Nivel 2)

- Contraseñas con hash `bcrypt` (12 rounds), nunca almacenadas ni devueltas en texto plano.
- Validación estricta de entrada en todos los endpoints (Zod) — mitiga inyección.
- Uso de ORM (Sequelize) con queries parametrizadas — mitiga SQL injection.
- Rate limiting en `/login` y `/register` (20 intentos / 15 min) contra fuerza bruta.
- Cabeceras HTTP seguras vía `helmet`.
- CORS configurado explícitamente (no abierto por defecto en producción).
- JWT firmado con secreto de entorno, expiración configurable.
- Mensajes de error genéricos en login (no se revela si falló el usuario o la contraseña).
- Manejador de errores centralizado — nunca se exponen stack traces al cliente.
- Validación de tipo/tamaño de archivo en subida de foto de perfil (máx. 5MB, solo JPEG/PNG/WebP), con nombres de archivo aleatorios para evitar path traversal.
- Variables sensibles fuera del repositorio (`.env` en `.gitignore`).

## Metodología de uso de IA

Este proyecto fue desarrollado con asistencia de Claude (Anthropic) como par de programación. El flujo de trabajo fue:
1. Definición manual de la arquitectura y stack (capas controller/service/model/routes).
2. Generación asistida de scaffolding, middlewares y controladores a partir de especificaciones dadas explícitamente (endpoints, códigos de estado, reglas de negocio).
3. Revisión manual de cada archivo generado, con ajustes a la lógica de negocio y validaciones.
4. Generación asistida de casos de prueba mapeados 1:1 contra los escenarios de aceptación del documento de la prueba técnica.
5. Verificación local: ejecución de `npm test` y `npm run build`/`docker compose up` antes de considerar cada módulo terminado.

## Git Flow

Este repositorio sigue Git Flow: `main` (estable), `develop` (integración), y ramas `feature/*` por endpoint/módulo. Ver `git log --graph --oneline --all` para el historial de ramas.
