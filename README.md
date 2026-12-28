# Morada · home & cool stuff

E-commerce de muebles y objetos para la casa, con catálogo, carrito, compras y panel de administración. Es mi proyecto integrador del Módulo 5 de Henry.

**Tienda online:** https://ecommerce-m5.vercel.app

> Es un proyecto de estudio: las compras son simuladas y no se cobra nada.

## Contenido

- [Capturas](#capturas)
- [El cliente](#el-cliente)
- [Funcionalidades](#funcionalidades)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Decisiones técnicas](#decisiones-técnicas)
- [Cómo se suben las fotos a S3](#cómo-se-suben-las-fotos-a-s3)
- [Seguridad](#seguridad)
- [Instalación](#instalación)
- [Variables de entorno](#variables-de-entorno)
- [Tests](#tests)
- [Deploy](#deploy)
- [Bitácora de uso de IA](#bitácora-de-uso-de-ia)
- [Mejoras futuras](#mejoras-futuras)
- [Créditos](#créditos)

## Capturas

### Escritorio

![Inicio de la tienda en escritorio](docs/capturas/desktop-inicio.webp)

| Catálogo | Detalle de producto |
|---|---|
| ![Catálogo en escritorio, en cuatro columnas](docs/capturas/desktop-catalogo.webp) | ![Detalle de un producto en escritorio](docs/capturas/desktop-producto.webp) |

### Celular

Inicio, menú, catálogo y detalle de producto:

<img src="docs/capturas/mobile-inicio.webp" alt="Inicio en celular" width="23%">
<img src="docs/capturas/mobile-menu.webp" alt="Menú desplegado en celular" width="23%">
<img src="docs/capturas/mobile-catalogo.webp" alt="Catálogo en celular, en una columna" width="23%">
<img src="docs/capturas/mobile-producto.webp" alt="Detalle de un producto en celular" width="23%">

## El cliente

Morada es una tienda ficticia de iluminación, mesas, estanterías y decoración. Necesita dos cosas:

- **Vender online:** que sus clientes encuentren un producto, lo compren y sigan el estado de su orden, sobre todo desde el celular.
- **Administrarse sola:** que el equipo cargue productos, suba fotos y gestione órdenes sin tocar código.

## Funcionalidades

**Tienda**

- Registro e inicio de sesión con email o Google. La sesión se mantiene al recargar.
- Catálogo con filtro por categoría y búsqueda por nombre.
- Carrito guardado en la nube: es el mismo en cualquier dispositivo.
- Compra simulada, historial de órdenes y detalle con el estado en vivo.
- Modo claro y oscuro, y diseño mobile-first.

**Panel de administración** (solo rol `admin`)

- Métricas de los últimos 30 días: ventas, ticket promedio, órdenes por estado y productos más vendidos.
- Alta, edición y baja de productos, con foto y hasta 4 destacados.
- Órdenes en vivo, con filtro y cambio de estado.

## Tecnologías

| Área | Herramientas |
|---|---|
| Frontend | React 19, TypeScript 6 (modo estricto), Vite 8, React Router 8 |
| Estilos | CSS propio con variables de tema y metodología BEM, sobre la base de Tailwind 4 |
| Datos y sesión | Firebase Auth y Firestore |
| Imágenes | AWS S3, con una función serverless de Vercel |
| Calidad | Vitest, Testing Library, ESLint |
| Deploy | Vercel, conectado a GitHub |

## Arquitectura

El proyecto está organizado por capas. Cada una le pide a la de abajo:

```mermaid
flowchart TD
    A["Páginas y componentes<br/>lo que se ve"] --> B["Hooks y contextos<br/>el estado global"]
    A --> C["Servicios<br/>acceso a datos"]
    B --> C
    C --> D["Firebase Auth y Firestore"]
    C --> E["Función /api/upload-url"]
    E -->|firma el permiso| F["AWS S3"]
    C -->|sube la foto| F
```

Cada archivo se encuentra con dos preguntas: **¿qué es?** (la carpeta) y **¿de qué tema?** (la subcarpeta).

```text
├── api/                 función serverless que firma las subidas a S3
├── docs/                capturas de este README
├── public/              logo, firma y fotos de las categorías
├── src/
│   ├── components/      piezas de pantalla
│   │   ├── admin/       filas, formulario y métricas del panel
│   │   ├── auth/        protección de rutas
│   │   ├── cart/        botón de agregar, carrito lateral y sus filas
│   │   ├── home/        carrusel, favoritos y preguntas frecuentes
│   │   ├── navigation/  Navbar, Footer, logo y enlaces
│   │   ├── orders/      estado y resumen de una orden
│   │   ├── products/    tarjeta y lista de productos
│   │   └── ui/          piezas genéricas: Button, Card, FormField, Spinner...
│   ├── config/          Firebase y valores fijos: categorías, estados, límites
│   ├── contexts/        estado global: auth, cart, products y theme
│   ├── hooks/           lógica reutilizable: useCart, useDebounce, useModal...
│   ├── layouts/         marco de la tienda y marco del panel
│   ├── pages/           una por ruta: admin, auth, cart, errors, home, orders, products
│   ├── services/        todas las consultas a Firestore y la subida a S3
│   ├── styles/          todo el CSS, por tema; en base/ están los estilos generales
│   ├── types/           tipos del dominio: Product, Order, User...
│   ├── utils/           funciones puras: métricas, formato y validators/
│   ├── App.tsx          mapa de rutas
│   └── main.tsx         punto de entrada
├── tests/               por tipo: components, hooks, logic, pages, services; ayudas en helpers/
└── firestore.rules      reglas de seguridad de la base de datos
```

Los temas se repiten a propósito: `components/cart`, `pages/cart` y `styles/cart` son las piezas, las pantallas y los estilos del carrito.

## Decisiones técnicas

### ¿Por qué Context y useReducer?

La sesión, el carrito, el catálogo y el tema se usan en muchas pantallas. Context los comparte sin pasar props de componente en componente y viene con React: para una app de este tamaño, sumar Redux o Zustand agregaba una dependencia sin una necesidad real.

- **Contextos separados:** cambiar el tema no obliga a actualizar a quienes solo usan el carrito.
- **`useReducer` solo en el carrito**, porque tiene varias acciones con reglas propias, como no superar el stock. Están juntas en `cartReducer`, una función pura fácil de testear. En los otros contextos alcanza con `useState`.

### ¿Por qué S3 para las fotos?

Firestore guarda datos, no archivos: cada documento tiene un máximo de 1 MB. Las fotos van a S3 y en Firestore queda solo su dirección. El navegador las sube directo a S3, así los archivos no pasan por la función.

### Otras decisiones

| Decisión | Motivo |
|---|---|
| El carrito guarda solo id y cantidad | El precio y el stock que se muestran son siempre los actuales |
| La orden copia nombre y precio | Es un comprobante: no cambia si después cambia el producto |
| `onSnapshot` en las órdenes y `getDocs` en el catálogo | El estado de una orden interesa en vivo; el catálogo cambia poco |
| Categoría filtrada en Firestore, búsqueda en el navegador | Firestore no busca texto parcial |
| Debounce de 300 ms en la búsqueda | El catálogo se filtra recién cuando se deja de escribir |
| Métricas como función pura | `getMetrics` recibe órdenes y devuelve números, sin depender de Firebase |

## Cómo se suben las fotos a S3

Las claves de AWS nunca llegan al navegador. La función entrega un permiso temporal, que sirve para un solo archivo y vence a los 60 segundos.

```mermaid
sequenceDiagram
    participant P as Panel admin
    participant F as /api/upload-url
    participant D as Firestore
    participant S as AWS S3
    P->>F: 1. Pide permiso, con su token de sesión
    F->>D: 2. ¿Es admin?
    D-->>F: Sí
    F-->>P: 3. uploadUrl (temporal) e imageUrl
    P->>S: 4. Sube la foto con PUT a uploadUrl
    P->>D: 5. Guarda el producto con imageUrl
```

Si falta el token responde 401; si no es admin, 403; si no es JPG, PNG o WebP, 400.

## Seguridad

- **Reglas de Firestore:** cada persona accede solo a su carrito y a sus órdenes, y un admin ve todas las órdenes. Nadie puede asignarse el rol de admin, y solo un admin modifica productos o estados.
- **Rutas protegidas:** mejoran la experiencia, pero la protección real de los datos está en las reglas.
- **Mínimo privilegio en AWS:** el usuario de la función solo puede guardar archivos en `products/`.
- **Variables de entorno:** `.env` está en `.gitignore` y nunca se subió al repositorio.

## Instalación

Requiere Node 24, un proyecto de Firebase y un bucket de S3.

```bash
git clone https://github.com/solangeAimery98/proyectoM5SolangeAimery.git
cd proyectoM5SolangeAimery
npm install
cp .env.example .env
```

Después de completar `.env`:

| Comando | Qué hace |
|---|---|
| `npm run dev` | Levanta la tienda, sin la función de las fotos |
| `npx vercel dev` | Levanta la tienda y la función, para probar la subida de fotos |
| `npm test` | Corre los tests |
| `npm run coverage` | Mide la cobertura |
| `npm run lint` | Revisa el código con ESLint |
| `npm run build` | Revisa los tipos y genera la versión de producción |

<details>
<summary><strong>Configurar Firebase</strong></summary>

1. En Authentication, activar **Email/contraseña** y **Google**.
2. Crear la base de Firestore y publicar el contenido de `firestore.rules`.
3. Crear estos índices compuestos. Si falta uno, la consola del navegador muestra un link para crearlo:

| Colección | Campos |
|---|---|
| `products` | `categoryId` ascendente, `price` ascendente |
| `orders` | `userId` ascendente, `createdAt` descendente |
| `orders` | `status` ascendente, `createdAt` descendente |

4. Para tener un admin, registrarse en la tienda y cambiar a mano el campo `role` a `admin` en `users/{uid}`.

</details>

<details>
<summary><strong>Configurar S3</strong></summary>

1. Crear un bucket con lectura pública solo en `products/*`.
2. En CORS, permitir `PUT` desde `http://localhost:3000` y desde la dirección de producción.
3. Crear un usuario de IAM con un solo permiso: `s3:PutObject` sobre `products/*`.

</details>

## Variables de entorno

| Variable | Dónde se usa |
|---|---|
| `VITE_FIREBASE_API_KEY` | Navegador |
| `VITE_FIREBASE_AUTH_DOMAIN` | Navegador |
| `VITE_FIREBASE_PROJECT_ID` | Navegador y función |
| `VITE_FIREBASE_STORAGE_BUCKET` | Navegador |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Navegador |
| `VITE_FIREBASE_APP_ID` | Navegador |
| `S3_REGION` | Función |
| `S3_BUCKET` | Función |
| `S3_ACCESS_KEY_ID` | Función |
| `S3_SECRET_ACCESS_KEY` | Función |

Las que empiezan con `VITE_` quedan visibles en el navegador. En Firebase es lo esperado: identifican al proyecto, y a los datos los protegen las reglas. Las de AWS **nunca** deben llevar ese prefijo.

## Tests

134 tests, con 88 % de las líneas cubiertas:

- **Funciones puras:** reducer del carrito, validaciones y métricas.
- **Hooks:** `useCart` y `useAuth`.
- **Componentes:** formulario de producto, botón de agregar y rutas protegidas.
- **Integración:** compra completa, login, catálogo y gestión de productos y órdenes.
- **Función de S3:** quién recibe el permiso y quién no.

Firebase y AWS están simulados: los tests no usan datos reales.

## Deploy

Vercel está conectado a GitHub y publica cada push a `main`. Las variables de entorno se cargan en el proyecto de Vercel. `vercel.json` hace que recargar una ruta como `/orders` devuelva la app y no un 404.

En Firebase hay que sumar el dominio de Vercel a los dominios autorizados; sin eso, el login con Google falla.

## Bitácora de uso de IA

Empecé el proyecto con ChatGPT y lo continué con Claude Code como mentor técnico. Con Claude trabajé con una regla fija: **la IA propone, justifica y enseña; yo evalúo y apruebo**. Los casos de esta tabla son de esa segunda etapa.

Los prompts están abreviados y con la ortografía corregida.

| # | Etapa | Prompt | Qué aportó la IA | Qué decidí o aprendí |
|---|---|---|---|---|
| 1 | Planificación | "La rúbrica es nuestra fuente principal de verdad. No inventes requisitos" | Revisó lo que ya tenía hecho, lo comparó con la rúbrica y propuso un orden de trabajo por fases | Adelanté los componentes reutilizables, antes de la autenticación, y dejé los extras para el final. Un plan sirve si puedo ajustarlo |
| 2 | Validación de decisiones | "Volvé a `getDocs`, yo soy la que tiene que entender el código. Busquemos una alternativa para cuando no hay internet" | Descubrió que, sin conexión, `getDocs` devuelve una lista vacía. Lo cambió por otra función sin consultarme | Rechacé ese cambio y elegí comprobar la conexión antes de consultar. Desde ese día, todo cambio importante pasa por mi aprobación |
| 3 | Code review | Pedí una auditoría del código, sin modificar nada | Encontró que la categoría no aparecía en ningún producto: `as Product` ocultaba que ese campo no existía | Armamos una única lista de categorías. `as` no comprueba los datos, solo silencia a TypeScript |
| 4 | Revisión del código de la IA | Función serverless para S3 | Su primera versión aceptaba `toString` como formato de foto | Lo encontró una prueba y se corrigió. El código de la IA también se prueba |
| 5 | Resolución de problemas | "Probé online pero no funciona" y "Quise guardar un producto nuevo y pasó esto" | Encontró las dos causas: entré desde una dirección que Firebase no tenía autorizada, y la clave secreta de S3 tenía un carácter de más | El mensaje en pantalla es general. Para la causa exacta hay que mirar la consola y revisar las variables |
| 6 | Arquitectura | "Analizá, detectá oportunidades de mejora y no modifiques nada sin mi autorización" | Separó problemas reales de preferencias y propuso mejoras chicas | Aprobé tres y dejé `AuthProvider` como estaba, para no tocar el login antes de entregar |
| 7 | Componentes UI | "No propongas abstracciones innecesarias ni componentes genéricos que compliquen el código" | Probando en el navegador, encontró que el foco del teclado se perdía al cerrar ventanas | Aprobé el hook `useModal`. Los tests no lo detectaban: hay que probar la app de verdad |

**Qué me llevo:** la IA acelera, pero también se equivoca y a veces decide de más. Me sirvió cuando le pedí explicaciones y no solo código, y cuando comprobé lo que proponía.

## Mejoras futuras

- **Compra validada en el servidor:** descontar el stock y calcular el total ahí. Hoy el total lo calcula el navegador.
- **Carga diferida del panel admin**, para que los clientes no descarguen su código.
- **Búsqueda sin acentos** y paginación, si el catálogo crece.
- **Borrar de S3** las fotos que se reemplazan.
- **`AuthProvider`:** es el único lugar fuera de los servicios que usa Firebase directamente. Movería esa parte a `auth.service.ts`.
- **Estados de carga con una discriminated union**, para que cargando y error no puedan darse a la vez.
- **Accesibilidad:** devolver el foco al cerrar el menú de cuenta con Escape.

## Créditos

- La frase "home & cool stuff" y parte de la estética se inspiran en [Vibra](https://www.vibradeco.com.ar/).
- Las fotos de los productos son de [Alto Rancho](https://altorancho.com/), y el catálogo toma sus productos como referencia. Pertenecen a sus dueños y acá tienen un uso académico, sin fines comerciales.
- Fotos de las categorías, de [Unsplash](https://unsplash.com): @hioozlight, @spxclicks, @ford_563 y @spacejoy.

Hecho con ♥ por **Solange Aimery**.
