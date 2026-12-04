# Documentación de Endpoints, Autenticación y Roles — Pastelería Mil Sabores

## 1. Autenticación y Esquema de Seguridad

La API REST utiliza autenticación stateless basada en **JWT (JSON Web Token)** firmado con HMAC y contraseñas encriptadas con **BCrypt**.

Todos los endpoints protegidos requieren el encabezado HTTP:

```http
Authorization: Bearer <token_jwt>
```

### Política de contraseñas para cuentas administrativas y vendedores

Las contraseñas definidas al crear o actualizar usuarios (`ADMIN` / `VENDEDOR`) deben cumplir:
- Mínimo 8 caracteres (máximo 100), sin espacios.
- Al menos una letra mayúscula (`A-Z`).
- Al menos una letra minúscula (`a-z`).
- Al menos un dígito (`0-9`).
- Al menos un carácter especial (por ejemplo: `!@#$%^&*._-`).

> Ninguna respuesta de la API devuelve contraseñas ni hashes BCrypt.

---

## 2. Matriz de Roles y Permisos

| Recurso / Endpoint | Público | CLIENTE | VENDEDOR | ADMIN |
| :--- | :---: | :---: | :---: | :---: |
| `POST /api/auth/login` | ✅ | ✅ | ✅ | ✅ |
| `POST /api/auth/registro` (crea solo `CLIENTE`) | ✅ | — | — | — |
| `GET /api/productos`, `GET /api/productos/{id}` | ✅ | ✅ | ✅ | ✅ |
| `POST/PUT/DELETE /api/productos/**` | ❌ | ❌ | ❌ | ✅ |
| `POST /api/pedidos` | ❌ | ✅ | ❌ | ✅ |
| `GET /api/pedidos/mis-pedidos/**` | ❌ | ✅ | ❌ | ✅ |
| `GET /api/pedidos`, `GET /api/pedidos/{id}` | ❌ | ❌ | ✅ | ✅ |
| `PUT/PATCH/DELETE /api/pedidos/**` | ❌ | ❌ | ❌ | ✅ |
| `GET/POST/PUT /api/usuarios/**` | ❌ | ❌ | ❌ | ✅ |
| `PATCH /api/usuarios/{id}/estado` | ❌ | ❌ | ❌ | ✅ |

### Reglas de negocio y seguridad adicionales
- Un usuario con `activo = false` no puede iniciar sesión (`HTTP 403`) y su JWT deja de autenticar solicitudes.
- El registro público (`POST /api/auth/registro`) asigna siempre `rol = "CLIENTE"`, ignorando cualquier rol enviado en el payload.
- `POST /api/usuarios` acepta únicamente los roles `ADMIN` y `VENDEDOR`.
- No se permite desactivar o cambiar el rol del único `ADMIN` activo del sistema (protección contra auto-desactivación accidental).

---

## 3. Endpoints de Autenticación y Usuarios

### 3.1. Inicio de sesión — `POST /api/auth/login`
**Acceso:** Público.

**Request JSON:**
```json
{
  "email": "admin@tudominio.cl",
  "password": "TuPasswordSegura!2026"
}
```

**Response `200 OK`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "id": 1,
  "nombre": "Administrador General",
  "email": "admin@tudominio.cl",
  "rol": "ADMIN",
  "mensaje": "Inicio de sesión correcto."
}
```

**Errores posibles:**
- `401 Unauthorized`: credenciales inválidas.
- `403 Forbidden`: cuenta desactivada (`activo = false`).

---

### 3.2. Registro público de clientes — `POST /api/auth/registro`
**Acceso:** Público (crea exclusivamente usuarios con rol `CLIENTE`).

**Request JSON:**
```json
{
  "nombre": "Marcela Paz",
  "email": "marcela@correo.cl",
  "password": "Password123"
}
```

**Response `201 Created`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "id": 12,
  "nombre": "Marcela Paz",
  "email": "marcela@correo.cl",
  "rol": "CLIENTE",
  "mensaje": "Cuenta creada correctamente."
}
```

**Errores posibles:**
- `400 Bad Request`: datos inválidos o faltantes.
- `409 Conflict`: el correo electrónico ya está registrado.

---

### 3.3. Crear administrador o vendedor — `POST /api/usuarios`
**Acceso:** Exclusivo `ADMIN`.

**Request JSON:**
```json
{
  "nombre": "Camila",
  "apellido": "Rojas",
  "email": "camila.rojas@pasteleria.cl",
  "password": "Password123!",
  "confirmarPassword": "Password123!",
  "rol": "VENDEDOR"
}
```

**Response `201 Created`:**
```json
{
  "id": 15,
  "nombre": "Camila",
  "apellido": "Rojas",
  "nombreCompleto": "Camila Rojas",
  "email": "camila.rojas@pasteleria.cl",
  "rol": "VENDEDOR",
  "activo": true,
  "fechaRegistro": "2026-12-04T11:45:00"
}
```

**Errores posibles:**
- `400 Bad Request`: campos obligatorios faltantes, contraseña débil, contraseñas no coinciden o rol distinto de `ADMIN`/`VENDEDOR`.
- `401 Unauthorized`: sin token o token JWT inválido/expirado.
- `403 Forbidden`: usuario autenticado sin rol `ADMIN`.
- `409 Conflict`: correo electrónico duplicado.

---

### 3.4. Listar usuarios — `GET /api/usuarios`
**Acceso:** Exclusivo `ADMIN`.

**Response `200 OK`:**
```json
[
  {
    "id": 15,
    "nombre": "Camila",
    "apellido": "Rojas",
    "nombreCompleto": "Camila Rojas",
    "email": "camila.rojas@pasteleria.cl",
    "rol": "VENDEDOR",
    "activo": true,
    "fechaRegistro": "2026-12-04T11:45:00"
  }
]
```

---

### 3.5. Consultar usuario por ID — `GET /api/usuarios/{id}`
**Acceso:** Exclusivo `ADMIN`.

**Response `200 OK`:** mismo formato de objeto usuario sin campo `password`.  
**Error `404 Not Found`:** usuario inexistente.

---

### 3.6. Actualizar datos y rol de usuario — `PUT /api/usuarios/{id}`
**Acceso:** Exclusivo `ADMIN`.

`password` y `confirmarPassword` son opcionales al editar (si se omiten o envían vacíos, se mantiene la contraseña actual).

**Request JSON:**
```json
{
  "nombre": "Camila",
  "apellido": "Rojas Morales",
  "email": "camila.rojas@pasteleria.cl",
  "rol": "ADMIN"
}
```

**Response `200 OK`:** objeto `UsuarioResponse` actualizado.

---

### 3.7. Activar o desactivar usuario — `PATCH /api/usuarios/{id}/estado`
**Acceso:** Exclusivo `ADMIN`.

**Request JSON:**
```json
{
  "activo": false
}
```

**Response `200 OK`:** objeto `UsuarioResponse` con `activo` actualizado.

**Error `400 Bad Request` (protección último administrador):**
```json
{
  "timestamp": "2026-12-04T11:50:00",
  "status": 400,
  "error": "400 BAD_REQUEST",
  "message": "No puedes desactivar tu propia cuenta porque dejarías el sistema sin administradores activos.",
  "path": "/api/usuarios/1/estado"
}
```

---

## 4. Inicialización del Primer Administrador

El sistema **no incluye contraseñas predeterminadas en el código fuente ni en `docker-compose.yml`**.  
En el arranque (`AdminInitializer`), si no existe ningún usuario con rol `ADMIN` en MySQL, lee las variables de entorno:

- `APP_ADMIN_NOMBRE` (opcional, por defecto `Administrador`)
- `APP_ADMIN_APELLIDO` (opcional, por defecto `General`)
- `APP_ADMIN_EMAIL` (obligatorio para crear el primer admin)
- `APP_ADMIN_PASSWORD` (obligatorio, mínimo 8 caracteres)

### Pasos de despliegue con Docker Compose

1. Copiar `.env.example` a `.env` en la raíz del proyecto.
2. Definir valores seguros para `MYSQL_*`, `APP_JWT_SECRET`, `APP_ADMIN_EMAIL` y `APP_ADMIN_PASSWORD`.
3. Ejecutar:
   ```bash
   docker compose up -d --build
   ```
4. Verificar los logs del backend para confirmar la creación del administrador inicial:
   ```bash
   docker compose logs -f backend
   ```
