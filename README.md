<div align="center">

# Mi Tienda · Proyecto E-commerce

**Tienda en línea con catálogo, carrito, pedidos y panel de administración, desarrollada con Angular y Supabase.**

![Angular](https://img.shields.io/badge/Angular-20-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?logo=bootstrap&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-F38020?logo=cloudflare&logoColor=white)

### [Ver la tienda en vivo](https://proyecto-e-commerce-2026.pages.dev/home)

<img src="docs/capturas/01-catalogo.jpg" alt="Catálogo de productos de Mi Tienda" width="800">

</div>

## Contenido

- [Funcionalidades](#funcionalidades)
- [Capturas](#capturas)
- [Tecnologías](#tecnologías)
- [Rutas](#rutas)
- [Base de datos](#base-de-datos)
- [Instalación](#instalación)
- [Despliegue](#despliegue)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Autor](#autor)

## Funcionalidades

**Visitantes**

- Ver el catálogo, buscar por nombre o descripción y filtrar por categoría.
- Consultar el detalle y el stock de cada producto.
- Crear una cuenta e iniciar sesión.

**Clientes**

- Agregar y quitar productos del carrito, con el total calculado automáticamente.
- Confirmar el pedido y consultar su detalle y estado.
- Actualizar sus datos personales.

**Administradores**

- Crear, modificar y eliminar productos.
- La app impide eliminar un producto que esté en un carrito.

Además, toda la interfaz se adapta a móviles y tiene tema claro, oscuro o según el sistema.

> El pago es una simulación: al confirmar se registra el pedido, pero no se realiza ningún cobro.

## Capturas

### Compra

| Carrito | Método de pago |
| :---: | :---: |
| <img src="docs/capturas/04-carrito.png" alt="Carrito de compras" width="400"> | <img src="docs/capturas/05-metodo-de-pago.png" alt="Método de pago" width="400"> |

| Detalles del pedido | Tema oscuro |
| :---: | :---: |
| <img src="docs/capturas/06-detalles-del-pedido.png" alt="Detalles del pedido" width="400"> | <img src="docs/capturas/02-catalogo-oscuro.png" alt="Catálogo con tema oscuro" width="400"> |

### Cuenta

| Inicio de sesión | Perfil |
| :---: | :---: |
| <img src="docs/capturas/03-login.png" alt="Inicio de sesión" width="400"> | <img src="docs/capturas/07-perfil.png" alt="Perfil del usuario" width="400"> |

### Administración

| Gestión de productos | Crear producto |
| :---: | :---: |
| <img src="docs/capturas/08-gestion-productos.png" alt="Gestión de productos" width="400"> | <img src="docs/capturas/09-crear-producto.png" alt="Formulario para crear un producto" width="400"> |

### Versión móvil

<img src="docs/capturas/10-movil.png" alt="Catálogo en un teléfono" width="240">

_Las pantallas con sesión iniciada usan datos de ejemplo._

## Tecnologías

| Componente | Tecnología |
| --- | --- |
| Frontend | Angular 20 con componentes standalone |
| Lenguaje | TypeScript 5.9 |
| Backend | Supabase: base de datos PostgreSQL y autenticación |
| Estilos | CSS propio con variables de tema y Bootstrap 5.3 |
| Diálogos | SweetAlert2 |
| Hosting | Cloudflare Pages |

## Rutas

| Ruta | Pantalla | Acceso |
| --- | --- | --- |
| `/home` | Catálogo | Público |
| `/login` | Inicio de sesión | Público |
| `/register` | Registro | Público |
| `/perfil` | Datos personales | Con sesión |
| `/carrito-de-compras` | Carrito | Con sesión |
| `/metodo-de-pago` | Confirmación del pedido | Con sesión |
| `/detalles-del-pedido` | Resumen del pedido | Con sesión |
| `/admin` | Portal de administración | Administrador |
| `/lista-objetos` | Gestión de productos | Administrador |
| `/crear-objetos` | Nuevo producto | Administrador |
| `/modificar-objetos` | Edición de producto | Administrador |

## Base de datos

La aplicación utiliza estas tablas y columnas de Supabase:

| Tabla | Columnas que usa la app |
| --- | --- |
| `productos` | `id`, `nombre`, `descripcion`, `precio`, `stock`, `categoria`, `categoria_id`, `imagen_url` |
| `categorias` | `id`, `nombre` |
| `profiles` | `id`, `email`, `nombre`, `apellido` |
| `carrito` | `id`, `user_id`, `producto_id`, `imagen_id`, `cantidad` |
| `pedidos` | `id`, `user_id`, `total`, `estado`, `created_at` |
| `detalles_pedido` | `id`, `pedido_id`, `producto_id`, `cantidad`, `precio_unitario` |

`carrito` y `detalles_pedido` necesitan una clave foránea hacia `productos`, y `detalles_pedido` otra hacia `pedidos`, porque las consultas combinan esas tablas.

## Instalación

### Requisitos

- Node.js 20.19 o superior de la rama 20, 22.12 o superior de la rama 22, o 24 en adelante
- Un proyecto de [Supabase](https://supabase.com/) con las tablas anteriores

### Pasos

1. Clona el repositorio e instala las dependencias:

   ```bash
   git clone https://github.com/Adrian116-code/proyecto-e-commerce-2026.git
   cd proyecto-e-commerce-2026
   npm install
   ```

2. Crea los archivos de entorno a partir de la plantilla. Angular necesita los dos:

   ```bash
   cp src/environments/environment.template.ts src/environments/environment.ts
   cp src/environments/environment.template.ts src/environments/environment.development.ts
   ```

3. En ambos archivos, escribe la URL y la clave pública (_publishable key_) de tu proyecto de Supabase:

   ```ts
   export const environment = {
     production: false,
     supabaseUrl: 'https://TU-PROYECTO.supabase.co',
     supabaseKey: 'TU_CLAVE_PUBLICA'
   };
   ```

   Git ignora estos dos archivos. No uses nunca la clave secreta en el frontend.

4. Inicia el servidor y abre `http://localhost:4200`:

   ```bash
   npm start
   ```

## Despliegue

`npm run build` genera `environment.ts` a partir de las variables de entorno y compila la aplicación en `dist/proyecto-ecommerce/browser`. En Cloudflare Pages, configura:

| Variable | Valor |
| --- | --- |
| `supabaseUrl` | URL del proyecto de Supabase |
| `supabaseKey` | Clave pública del proyecto |

## Estructura del proyecto

```text
src/
├── app/
│   ├── auth/                   # Guards de sesión y de administrador
│   ├── components/             # Inicio, login, registro, perfil, admin y selector de tema
│   ├── carrito-de-compras/
│   ├── metodo-de-pago/
│   ├── detalles-del-pedido/
│   ├── lista-objetos/          # Gestión de productos
│   ├── crear-objetos/
│   ├── modificar-objetos/
│   ├── services/               # Conexión con Supabase y tema
│   ├── app.routes.ts
│   └── auth.ts                 # Registro e inicio de sesión
├── environments/               # Configuración de Supabase
└── styles.css                  # Estilos globales y variables de tema
```

## Autor

**Adrian** · [@Adrian116-code](https://github.com/Adrian116-code)
