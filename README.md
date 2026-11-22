# Frontend · Distribuidora de Gas El Volcán

Aplicación React del sistema de pedidos de gas licuado de la Distribuidora de Gas El Volcán (caso Forma C).

| | |
|---|---|
| Asignatura | DSY1104 Desarrollo Fullstack II · Duoc UC · Sección 006D · 2026 |
| Integrante | Vicente Hueichapan Poblete |
| Backend | [BackendStackll](https://github.com/vicenteehueichapan-boop/BackendStackll) (API, base de datos, diagramas y Swagger) |
| Aplicación desplegada | http://3.208.18.46:8080/ |
| Swagger (documentación viva) | http://3.208.18.46:8080/api/v1/docs/ |

## 1. Alcance

| Rol | Funciones |
|---|---|
| Visitante | Catálogo con búsqueda y categorías, detalle con tarifas, carrito, registro e ingreso. |
| Cliente | Confirmar pedidos, ver solo sus pedidos y eliminar uno pendiente sin asignar. |
| Operadora | Ver los pedidos del día y asignarlos a un repartidor activo. |
| Repartidor | Ver solo sus asignaciones y marcarlas en camino y entregadas. |
| Administración | CRUD de productos y de cuentas del personal, roles, baja lógica y consulta de pedidos. |

Las páginas informativas de EP2 (Nosotros, Blog y Contacto) se conservan sin backend. Reportes, categorías editables, productos críticos, perfil, comprobantes y mapa corresponden al examen final.

## 2. Cómo ejecutar

Requisitos: Node.js 24 y la API del [backend](https://github.com/vicenteehueichapan-boop/BackendStackll) en ejecución.

```bash
npm ci
cp .env.example .env.local     # VITE_API_URL=http://localhost:3000/api/v1
npm run dev                    # http://localhost:5173
```

El backend debe permitir el origen `http://localhost:5173` en CORS. Las variables `VITE_` quedan públicas en el navegador: nunca contienen contraseñas ni la clave JWT.

**Despliegue en EC2.** Se compila con `VITE_API_URL=/api/v1 npm run build` y nginx sirve `dist/` y reenvía `/api/v1` a la API en el mismo origen (puerto 8080). La configuración está en [`deploy/nginx-gas-volcan.conf`](deploy/nginx-gas-volcan.conf). El laboratorio de AWS Academy debe estar encendido y el grupo de seguridad debe permitir el puerto 8080 desde la red que abre la página.

## 3. Organización

```text
src/
  components/   atoms, molecules, organisms y templates (Atomic Design)
  pages/        una página por ruta
  routes/       AccesoPorRol: rutas protegidas por rol
  context/      sesión, datos de la API y carrito
  hooks/        acceso a los contextos
  services/     Axios: instancia (api.js) y una función por operación
  dto/          conversión entre formularios, API y componentes
  utils/        validaciones y cálculos de presentación
```

Axios solo vive en `src/services/`. `api.js` crea la instancia con `baseURL` y `timeout` de 10 s, agrega `Authorization: Bearer` a cada solicitud y traduce los errores (respuesta del servidor, tiempo agotado o sin conexión). Los componentes reciben datos y funciones por props y no conocen la dirección de la API.

| Pantalla | Endpoints bajo `/api/v1` |
|---|---|
| Registro, Ingresar, Acceso del personal | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` |
| Catálogo, detalle y carrito | `GET /productos`, `GET /productos/{codigo}`, `GET /categorias` |
| Confirmar pedido | `GET /zonas`, `POST /pedidos` |
| Mis pedidos y Seguimiento | `GET /pedidos`, `GET /pedidos/{id}`, `DELETE /pedidos/{id}` |
| Pedidos del día (operadora) | `GET /repartidores`, `PATCH /pedidos/{id}/asignacion` |
| Mis entregas (repartidor) | `GET /pedidos`, `PATCH /pedidos/{id}/estado` |
| Administración | CRUD de `/usuarios` y `/productos`, consulta de `/pedidos` |

El cliente envía productos, cantidades, dirección y zona; el servidor obtiene el dueño desde el token, calcula precios y total y descuenta el stock. Si el precio o el stock cambiaron responde 409 y React muestra el motivo.

## 4. Sesión y restricciones de acceso

- **Dónde se guarda:** el token va en `sessionStorage` para que la sesión sobreviva a una recarga. Al iniciar, React consulta `GET /auth/me` y obtiene la identidad y el rol desde el servidor.
- **Cuándo se limpia:** al cerrar sesión (el backend revoca el token), al vencer los 15 minutos, al recibir un 401 o al cerrar la pestaña.
- **Riesgo:** `sessionStorage` es legible por JavaScript ante un XSS. Se mitiga con vigencia corta, sin insertar HTML recibido y sin guardar la contraseña. El carrito, que no es sensible, usa `localStorage`.

| Tipo de ruta | Rutas | Sin permiso |
|---|---|---|
| Pública | `/`, `/catalogo`, `/productos/:codigo`, `/categorias`, `/destacados`, `/carrito`, `/registro`, `/ingreso`, `/personal` | — |
| Requiere sesión de cliente | `/confirmar-pedido`, `/mis-pedidos`, `/seguimiento/:id` | Redirige o enlaza a Ingresar |
| Requiere rol | `/administracion/*` (administración), `/operadora/pedidos` (operadora), `/repartidor/entregas` (repartidor) | Sin sesión redirige a `/personal`; con otro rol muestra «Acceso no permitido» |

Los menús muestran solo las opciones del rol. Ocultar una opción no es la seguridad: la API vuelve a comprobar rol y propiedad en cada solicitud.

## 5. Pruebas

```bash
npm test -- --run
npm run lint
npm run build
```

Resultado: **30 pruebas aprobadas en 14 archivos** (formularios, sesión, servicios, rutas y utilidades), lint sin errores y compilación correcta. Además se recorrieron en el navegador, con la API real, el registro, el login con recarga, la confirmación de pedido, la asignación, la entrega, el bloqueo por rol, el CRUD del personal y el CRUD de productos. El catálogo se revisó en 360, 768 y 1280 px.
