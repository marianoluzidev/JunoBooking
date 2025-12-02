# Guía de Configuración de Firebase - Paso a Paso

## Paso 1: Instalar Firebase CLI (si no está instalado)

Abrí una terminal PowerShell como administrador y ejecutá:

```powershell
npm install -g firebase-tools
```

Verificá la instalación:
```powershell
firebase --version
```

---

## Paso 2: Login a Firebase

```powershell
firebase login
```

Esto abrirá tu navegador para que inicies sesión con tu cuenta de Google.

---

## Paso 3: Crear Proyecto en Firebase Console

1. Abrí tu navegador y andá a: https://console.firebase.google.com/
2. Click en **"Agregar proyecto"** o **"Add project"**
3. Ingresá un nombre para tu proyecto, por ejemplo: `booking-app` o `turnos-app`
4. (Opcional) Deshabilitá Google Analytics si no lo necesitás
5. Click en **"Crear proyecto"**

---

## Paso 4: Habilitar Servicios Necesarios

### a) Habilitar Firestore

1. En el menú lateral, andá a **"Firestore Database"**
2. Click en **"Crear base de datos"**
3. Elegí **"Comenzar en modo de prueba"** (production mode)
4. Seleccioná la ubicación más cercana (ej: `southamerica-east1`)
5. Click en **"Habilitar"**

### b) Habilitar Authentication

1. En el menú lateral, andá a **"Authentication"**
2. Click en **"Comenzar"** o **"Get started"**
3. En la pestaña **"Sign-in method"**, hacé click en **"Email/Password"**
4. Habilitá el switch de **"Email/Password"**
5. Click en **"Guardar"**

### c) Crear Usuario Administrador

1. En Authentication, andá a la pestaña **"Users"**
2. Click en **"Add user"**
3. Ingresá:
   - Email: `admin@tuempresa.com` (o el que prefieras)
   - Password: (una contraseña segura)
4. Click en **"Add user"**

---

## Paso 5: Obtener Configuración de Firebase

1. En Firebase Console, andá a **Configuración del proyecto** (ícono de engranaje al lado de "Project Overview")
2. Bajá hasta la sección **"Tus apps"**
3. Click en el ícono **</>** (Web)
4. Ingresá un apodo para tu app: `booking-app-web`
5. **NO** marques "Also set up Firebase Hosting"
6. Click en **"Registrar app"**
7. Copiá el objeto `firebaseConfig` que aparece

Debería verse algo así:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto-id",
  storageBucket: "tu-proyecto.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:xxxxxxxxxxxxx"
};
```

---

## Paso 6: Configurar Firebase en tu Proyecto

### a) Actualizar src/firebase/config.ts

Reemplazá el contenido del archivo con tus credenciales copiadas del paso anterior.

**IMPORTANTE:** Voy a crear un archivo temporal con tus credenciales. Copiá y pegá tu `firebaseConfig` aquí abajo en el próximo paso.

### b) Actualizar .firebaserc

Editá el archivo `.firebaserc` y reemplazá:
```json
{
  "projects": {
    "default": "tu-proyecto-id"
  }
}
```

Donde `tu-proyecto-id` es el Project ID que ves en la consola de Firebase.

---

## Paso 7: Inicializar Firebase en el Proyecto

En la terminal, dentro de `static-juno`, ejecutá:

```powershell
firebase init
```

**Cuando te pregunte:**

1. **"Which Firebase features do you want to set up?"**
   - Seleccioná (con espacio):
     - ✓ Firestore
     - ✓ Hosting
   - Presioná Enter

2. **"Please select an option:"**
   - Elegí: **"Use an existing project"**
   - Seleccioná tu proyecto de la lista

3. **"What file should be used for Firestore Rules?"**
   - Presioná Enter (usa `firestore.rules` ya existente)

4. **"File firestore.rules already exists. Do you want to overwrite?"**
   - Escribí: **N** (no)

5. **"What file should be used for Firestore indexes?"**
   - Presioná Enter (usa `firestore.indexes.json`)

6. **"File firestore.indexes.json already exists. Overwrite?"**
   - Escribí: **N** (no)

7. **"What do you want to use as your public directory?"**
   - Escribí: **dist**

8. **"Configure as a single-page app?"**
   - Escribí: **Y** (yes)

9. **"Set up automatic builds and deploys with GitHub?"**
   - Escribí: **N** (no)

---

## Paso 8: Deployar Reglas de Firestore

```powershell
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

Esto subirá las reglas de seguridad y los índices a Firebase.

---

## Paso 9: Crear Datos de Prueba en Firestore

Ve a Firebase Console → Firestore Database y creá esta estructura manualmente:

### 1. Crear Tenant

Click en **"Start collection"** o **"Iniciar colección"**:
- Collection ID: `tenants`
- Document ID: `default`
- Campos:
  ```
  name: "Demo Salon"
  slug: "default"
  createdAt: <timestamp> (click en el tipo y elegí "timestamp", luego el ícono de reloj)
  ```

### 2. Crear Subcollection de Settings

Con el documento `default` seleccionado:
- Click en **"Start collection"**
- Collection ID: `settings`
- Document ID: `schedule`
- Campos:
  ```
  openTime: "09:00"
  closeTime: "18:00"
  closedDays: [0]  (tipo: array, valor: número 0)
  slotInterval: 15  (tipo: number)
  ```

### 3. Crear Algunos Servicios de Prueba

Con el documento `default` seleccionado:
- Click en **"Start collection"**
- Collection ID: `services`
- Document ID: `auto-ID` (déjalo automático)
- Campos:
  ```
  name: "Corte de Pelo"
  description: "Corte y peinado profesional"
  duration: 30  (number)
  price: 1500  (number)
  active: true  (boolean)
  createdAt: <timestamp>
  ```

Repetí para agregar más servicios:
- Nombre: "Tinte", Duration: 60, Price: 3500
- Nombre: "Manicura", Duration: 45, Price: 2000

### 4. Crear un Empleado

Con el documento `default` seleccionado:
- Click en **"Start collection"**
- Collection ID: `employees`
- Document ID: `auto-ID`
- Campos:
  ```
  name: "María García"
  email: "maria@salon.com"
  active: true  (boolean)
  createdAt: <timestamp>
  ```

---

## Paso 10: Verificar la Aplicación

1. Asegurate de que el dev server esté corriendo: `npm run dev`
2. Abrí: http://localhost:5173/t/default
3. Deberías ver:
   - El nombre "Demo Salon"
   - La lista de servicios con precios
4. Probá el login de admin:
   - Andá a: http://localhost:5173/t/default/admin/login
   - Usá el email/password que creaste en Authentication

---

## Comandos de Resumen

```powershell
# Instalar Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Inicializar proyecto
firebase init

# Deployar reglas
firebase deploy --only firestore:rules,firestore:indexes

# Cuando quieras deployar la app completa
npm run build
firebase deploy --only hosting
```

---

## ⚠️ Importante

- **NO COMMITEES** el archivo `src/firebase/config.ts` con tus credenciales reales a un repositorio público
- Agregá `.env` al `.gitignore` si usás variables de entorno
- Las credenciales de Firebase para apps web son públicas (solo están protegidas por las security rules)

---

## Próximos Pasos

Una vez configurado Firebase, podés:
1. ✅ Ver la lista de servicios en la homepage
2. ✅ Hacer login como admin
3. ✅ Ver servicios y empleados en el dashboard
4. 🚧 Implementar el flujo completo de reservas (lo siguiente en el roadmap)

¿Necesitás ayuda con algún paso específico?
