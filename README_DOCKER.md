# Guía de Dockerización y Despliegue en AWS EC2
## Proyecto: Pastelería Mil Sabores

Esta guía detalla la arquitectura de contenedores, la configuración de variables de entorno, la ejecución mediante **Docker Compose** y el procedimiento para desplegar la aplicación en una instancia **AWS EC2**.

---

## 1. Arquitectura de Contenedores

La aplicación se compone de 3 servicios orquestados a través de una red interna tipo `bridge` (`pasteleria-network`):

```
┌─────────────────────────────────────────────────────────────────┐
│                    NAVEGADOR DEL CLIENTE                        │
│                http://<IP-EC2-o-localhost>/                     │
└────────────────────────────────┬────────────────────────────────┘
                                 │ Puerto 80
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ SERVICIO 1: pasteleria-frontend (Nginx 1.27 Alpine)            │
│  - Sirve el bundle de React 19 compilado con Vite.              │
│  - Manejo de rutas SPA: try_files $uri $uri/ /index.html.      │
│  - Proxy Inverso: redirige /api/* a http://backend:8080/api/*. │
└────────────────────────────────┬────────────────────────────────┘
                                 │ Red interna Docker: pasteleria-network
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ SERVICIO 2: pasteleria-backend (Spring Boot 4.1.2 - Java 21)   │
│  - Expone API REST en el puerto 8080.                           │
│  - Autenticación JWT y roles CLIENTE / VENDEDOR / ADMIN.        │
│  - Gestión segura de usuarios e inicialización sin defaults.    │
│  - Bloqueo pesimista y recálculo de precios/stock en servidor.  │
│  - Espera a que MySQL esté saludable antes de iniciar.         │
└────────────────────────────────┬────────────────────────────────┘
                                 │ Red interna Docker: pasteleria-network
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ SERVICIO 3: pasteleria-mysql (MySQL 8.0)                        │
│  - Base de datos relacional: pasteleria_mil_sabores.           │
│  - Puerto interno 3306 (opcionalmente mapeado al host).         │
│  - Healthcheck activo mediante mysqladmin ping.                │
│  - Persistencia de datos en volumen: mysql_data.               │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Requisitos Previos

- **Docker Engine** (versión 24.0 o superior) y **Docker Compose v2** (`docker compose`).
  - En Windows o macOS: [Docker Desktop](https://www.docker.com/products/docker-desktop/).
  - En Linux / AWS EC2: Docker CE y el plugin `docker-compose-plugin`.
- **Git** para clonar el repositorio.
- Recursos mínimos recomendados del sistema / servidor:
  - **RAM:** 2 GB mínimo (recomendado 4 GB en AWS EC2, tipo `t3.small` o `t3.medium`).
  - **CPU:** 1-2 vCPUs.
  - **Disco:** 15 GB de espacio libre.

---

## 3. Configuración de Variables de Entorno

Antes de iniciar el proyecto, crea el archivo `.env` en la raíz del proyecto a partir de la plantilla `.env.example`:

### En Windows (PowerShell):
```powershell
Copy-Item .env.example .env
```

### En Linux / macOS / AWS EC2:
```bash
cp .env.example .env
```

Edita el archivo `.env` según tus requerimientos. Ejemplo de configuración:

```env
# Base de Datos MySQL
MYSQL_DATABASE=pasteleria_mil_sabores
MYSQL_USER=pasteleria_user
MYSQL_PASSWORD=TuPasswordSegura_2026!
MYSQL_ROOT_PASSWORD=RootPasswordSuperSegura_2026!
MYSQL_LOCAL_PORT=3306

# Seguridad JWT
APP_JWT_SECRET=MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=
APP_JWT_EXPIRATION=86400000

# Cuenta Inicial del Administrador (sin credenciales predeterminadas en código)
APP_ADMIN_NOMBRE=Administrador
APP_ADMIN_APELLIDO=General
APP_ADMIN_EMAIL=admin@tudominio.cl
APP_ADMIN_PASSWORD=DefinirPasswordRobusta!2026

# Red y Puertos
FRONTEND_PORT=80
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost,http://127.0.0.1
VITE_API_URL=/api
```

> [!IMPORTANT]
> El archivo `.env` está expresamente excluido en el `.gitignore`. **Nunca subas este archivo a GitHub o repositorios públicos.**

---

## 4. Comandos de Gestión con Docker Compose

Ejecuta todos los comandos desde la **raíz del proyecto** (donde se encuentra `docker-compose.yml`):

### 4.1 Construir los contenedores (Build)
Construye las imágenes del frontend (compilación Vite + Nginx) y del backend (Maven + Java 21):
```bash
docker compose build
```
O si deseas forzar la descarga de dependencias limpias:
```bash
docker compose build --no-cache
```

### 4.2 Iniciar la aplicación
Inicia los tres servicios en segundo plano (`detached mode`):
```bash
docker compose up -d
```
Docker seguirá este orden automáticamente:
1. Inicia `pasteleria-mysql`.
2. Espera a que el `healthcheck` de MySQL reporte estado **healthy**.
3. Construye/inicia `pasteleria-backend`.
4. Inicia `pasteleria-frontend`.

### 4.3 Comprobar el estado de los servicios
Verifica que los tres contenedores estén en estado `Up` y `healthy`:
```bash
docker compose ps
```

### 4.4 Revisar los logs
Para ver los logs en tiempo real de todos los servicios:
```bash
docker compose logs -f
```
O filtrar por un servicio específico:
```bash
docker compose logs -f backend   # Ver logs de Spring Boot
docker compose logs -f mysql     # Ver logs de MySQL
docker compose logs -f frontend  # Ver logs de Nginx
```

### 4.5 Reiniciar los servicios
Para reiniciar los contenedores sin reconstruirlos:
```bash
docker compose restart
```
O reiniciar únicamente el backend tras un cambio:
```bash
docker compose restart backend
```

### 4.6 Detener la aplicación
Detiene y elimina los contenedores y la red, **preservando intactos todos los datos de MySQL**:
```bash
docker compose down
```

> [!CAUTION]
> **No uses la bandera `-v` o `--volumes`** a menos que desees eliminar permanentemente toda la base de datos:
> ```bash
> # ⚠️ PELIGRO: Este comando ELIMINA los datos de MySQL
> docker compose down -v
> ```

---

## 5. Persistencia y Respaldo de Datos en MySQL

### 5.1 Conservación automática de datos
Los datos de MySQL se almacenan en el volumen nombrado de Docker:
```yaml
volumes:
  mysql_data:
    driver: local
```
Este volumen reside fuera del ciclo de vida de los contenedores en `/var/lib/docker/volumes/`. Incluso si detienes, eliminas o actualizas la imagen de MySQL, tus productos, usuarios y pedidos continuarán existiendo.

### 5.2 Realizar una copia de seguridad (Backup / Dump)
Para exportar la base de datos a un archivo SQL en tu máquina:
```bash
docker compose exec -T mysql mysqldump -u root -pTuPasswordRoot pasteleria_mil_sabores > backup_pasteleria.sql
```

### 5.3 Restaurar una copia de seguridad
Para restaurar un respaldo SQL dentro del contenedor:
```bash
docker compose exec -T mysql mysql -u root -pTuPasswordRoot pasteleria_mil_sabores < backup_pasteleria.sql
```

---

## 6. Procedimiento para Desplegar en AWS EC2

### Paso 1: Lanzar la Instancia en AWS
1. Inicia sesión en la consola de AWS y ve a **EC2**.
2. Haz clic en **Launch Instance**.
3. Configuración recomendada:
   - **Nombre:** `pasteleria-mil-sabores-server`
   - **AMI:** Ubuntu Server 24.04 LTS o 22.04 LTS (x86_64).
   - **Instance Type:** `t3.small` (2 GB RAM) o `t3.medium` (4 GB RAM).
   - **Key Pair:** Selecciona o crea un par de llaves `.pem` para acceso SSH.
   - **Storage:** 20 GiB gp3.

### Paso 2: Configurar Security Group (Firewall de AWS)
En la sección de red, configura las siguientes reglas de entrada (**Inbound Rules**):

| Tipo | Protocolo | Puerto | Origen | Descripción |
| :--- | :---: | :---: | :--- | :--- |
| **SSH** | TCP | `22` | `Mi IP` (o Anywhere) | Acceso a la terminal remota |
| **HTTP** | TCP | `80` | `0.0.0.0/0` | Acceso web de clientes al Frontend |
| **HTTPS** | TCP | `443` | `0.0.0.0/0` | Certificado SSL (opcional) |
| **Custom TCP** | TCP | `8080` | *Solo si se audita directo* | Generalmente cerrado (el frontend usa proxy interno en puerto 80) |

### Paso 3: Conectarse e Instalar Docker en EC2
Conéctate por SSH a tu instancia:
```bash
ssh -i "tu-llave.pem" ubuntu@<IP-PUBLICA-EC2>
```

Actualiza los paquetes e instala Docker con Docker Compose:
```bash
# 1. Actualizar el sistema
sudo apt-get update && sudo apt-get upgrade -y

# 2. Instalar certificados y dependencias
sudo apt-get install -y ca-certificates curl gnupg

# 3. Agregar la clave oficial de Docker
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# 4. Configurar repositorio de Docker
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 5. Instalar Docker Engine y Docker Compose
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# 6. Permitir usar Docker sin 'sudo'
sudo usermod -aG docker $USER
newgrp docker
```

Verifica la instalación:
```bash
docker --version
docker compose version
```

### Paso 4: Clonar el Repositorio y Configurar
Clona tu proyecto en la instancia:
```bash
git clone https://github.com/tu-usuario/PasteleriaMilSabores.git
cd PasteleriaMilSabores
```

Crea el archivo `.env`:
```bash
cp .env.example .env
nano .env   # Edita tus contraseñas seguras
```

### Paso 5: Construir y Levantar en EC2
```bash
# Levantar en segundo plano
docker compose up -d --build

# Verificar que los 3 contenedores estén arriba
docker compose ps
```

### Paso 6: Acceder desde el Navegador
Abre tu navegador e ingresa a:
```
http://<IP-PUBLICA-DE-TU-EC2>/
```
- El frontend cargará inmediatamente servido por Nginx en el puerto 80.
- Nginx transmitirá las solicitudes a `/api/*` directamente a Spring Boot.
- La base de datos persistirá en el volumen de Docker de la máquina EC2.
