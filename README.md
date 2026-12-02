# Aplicación web full-stack (Node.js / Express / MongoDB Atlas / Google Calendar API / Render)

Este proyecto corresponde a una aplicación web full-stack desarrollada con **Node.js, Express, MongoDB Atlas y JavaScript Vanilla**, implementando una arquitectura modular desacoplada, control de acceso basado en roles (**RBAC** con JWT), suite de pruebas automatizadas con **Jest / Supertest** e integración con servicios externos mediante **Google Calendar API (v3)**. El sistema se encuentra optimizado y desplegado en la plataforma **Render**.

---

## 📋 Características principales

- **Arquitectura Desacoplada y Modular:** Separación limpia de capas entre servidor backend, modelos Mongoose, rutas RESTful, middlewares de autorización y vistas estáticas del cliente.
- **Autenticación y Autorización RBAC (JWT):** Control de acceso basado en roles (`user` y `admin`), hashing seguro de contraseñas con `bcryptjs`, protección de endpoints y almacenamiento seguro de sesión en el cliente.
- **Operaciones CRUD Completas:** Gestión integral de tareas (crear, leer, actualizar con modal contextual y eliminar) de forma asíncrona mediante la API Fetch con filtrado dinámico en tiempo real.
- **Integración con Google Calendar API (v3):** Conexión externa a través de OAuth2 (`refresh_token` y renovación transparente de credenciales) para programar tareas como bloques de tiempo y consultar la agenda diaria directamente desde el panel.
- **Pruebas Automatizadas (Testing):** Cobertura de pruebas unitarias y de integración para autenticación, control de acceso RBAC y validación de formatos de agenda utilizando **Jest** y **Supertest**.
- **Diseño UI/UX Responsivo:** Interfaz moderna estilizada con variables CSS, transiciones fluidas, modales de asignación de horario y adaptabilidad completa para entornos móviles y de escritorio.
- **Despliegue Continuo en Render:** Configuración preparada para producción utilizando puertos dinámicos y variables de entorno seguras para credenciales de base de datos y OAuth2.

---

## 🛠️ Pila tecnológica (tech stack)

- **Backend:** Node.js, Express.js.
- **Base de Datos & ODM:** MongoDB Atlas (NoSQL), Mongoose.
- **Autenticación & Seguridad:** `jsonwebtoken` (JWT), `bcryptjs`, CORS.
- **APIs Externas & SDKs:** Google Calendar API v3 (`googleapis`), OAuth 2.0.
- **Testing & Calidad de Código:** Jest, Supertest.
- **Frontend:** HTML5 semántico, CSS3 moderno (Variables, Flexbox, CSS Grid), JavaScript Vanilla (DOM API, Fetch).
- **Control de Versiones y Despliegue:** Git, GitHub, Render PaaS.

---

## 📂 Estructura del proyecto

```text
Proyecto_Fullstack/
├── public/                 # Archivos estáticos del Frontend
│   ├── login.html          # Vista de inicio de sesión
│   ├── register.html       # Vista de registro de usuarios (con selección de rol)
│   ├── dashboard.html      # Panel principal protegido (CRUD + Google Calendar)
│   └── style.css           # Estilos globales y diseño UI/UX
├── models/                 # Modelos de datos de MongoDB (Mongoose)
│   ├── User.js             # Esquema de usuarios y roles (user/admin)
│   └── Item.js             # Esquema de tareas con fechas y enlaces de agenda
├── middleware/             # Middlewares de seguridad
│   ├── auth.js             # Verificación y decodificación de tokens JWT
│   └── authorizeRole.js    # Guardián de autorización por roles (RBAC)
├── routes/                 # Endpoints de la API REST
│   ├── authRoutes.js       # Registro, login y cierre de sesión
│   ├── itemRoutes.js       # Rutas CRUD de tareas protegidas por rol/usuario
│   └── externalRoutes.js   # Integración con Google Calendar API (list / insert)
├── tests/                  # Suite de pruebas automatizadas
│   └── taskAndCalendar.test.js # Pruebas de autenticación, RBAC y validaciones
├── .env                    # Variables de entorno locales (Excluido de Git)
├── .gitignore              # Archivos excluidos del control de versiones
├── package.json            # Dependencias, metadatos y scripts de ejecución
└── server.js               # Punto de entrada y configuración del servidor Express
```

---

## ⚙️ Configuración y ejecución local

Si deseas clonar y ejecutar este proyecto en tu entorno local, sigue los siguientes pasos:

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/alovillagar24/Proyecto_Fullstack.git
   cd Proyecto_Fullstack
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar las variables de entorno:**
   Crea un archivo `.env` en la raíz del proyecto y define las siguientes variables:
   ```env
   PORT=3000
   MONGODB_URI=tu_cadena_de_conexion_de_mongodb_atlas
   JWT_SECRET=tu_llave_secreta_para_jwt
   GOOGLE_CALENDAR_ID=primary
   GOOGLE_CLIENT_ID=tu_client_id_de_google_cloud
   GOOGLE_CLIENT_SECRET=tu_client_secret_de_google_cloud
   GOOGLE_REFRESH_TOKEN=tu_refresh_token_obtenido_en_oauth_playground
   GOOGLE_TIMEZONE=America/Mexico_City
   GOOGLE_REDIRECT_URI=http://localhost:3000
   ```

4. **Ejecutar la suite de pruebas:**
   ```bash
   npm test
   ```

5. **Iniciar el servidor en desarrollo:**
   ```bash
   npm run dev
   ```
   *O para ejecución directa en modo producción local:*
   ```bash
   npm start
   ```
   *Abre tu navegador e ingresa a `http://localhost:3000`.*

---

## ☁️ Despliegue en producción (Render)

La aplicación está preparada para integrarse y desplegarse en Render vinculando la rama `main` de GitHub:

- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables en Render:**
  - `PORT`: (Manejado dinámicamente por Render o `10000`).
  - `MONGODB_URI`: Cadena de conexión hacia el clúster de MongoDB Atlas.
  - `JWT_SECRET`: Secreto criptográfico de firma de tokens.
  - `GOOGLE_CALENDAR_ID`: `primary`
  - `GOOGLE_CLIENT_ID`: Identificador de cliente OAuth 2.0.
  - `GOOGLE_CLIENT_SECRET`: Clave secreta del cliente OAuth 2.0.
  - `GOOGLE_REFRESH_TOKEN`: Token de actualización offline obtenido previamente.
  - `GOOGLE_TIMEZONE`: `America/Mexico_City`
  - `GOOGLE_REDIRECT_URI`: `https://tu-servicio.onrender.com`

---

## 🌐 Enlace del proyecto en vivo

Puedes acceder a la versión desplegada en producción a través del siguiente enlace:
🔗 [https://proyecto-fullstack-app.onrender.com](https://proyecto-fullstack-app.onrender.com)