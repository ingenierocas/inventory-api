# Sistema de Inventario - API REST

API REST para sistema de inventario desarrollada con Node.js, Express, Sequelize y PostgreSQL.

## Características

- Autenticación JWT
- Roles de usuario (Admin/Cliente)
- CRUD de productos
- Sistema de compras
- Facturación
- Validaciones de datos
- Manejo de errores
- Logging
- Documentación API

## Instalación

1. Clonar el repositorio
2. Instalar dependencias: `npm install`
3. Configurar variables de entorno en `.env`
4. Crear base de datos PostgreSQL
5. Ejecutar migraciones: `npm run db:migrate`
6. Ejecutar seeds (opcional): `npm run db:seed`
7. Iniciar servidor: `npm run dev`

## Endpoints

### Autenticación
- POST `/api/auth/register` - Registrar usuario
- POST `/api/auth/login` - Iniciar sesión

### Productos
- GET `/api/products` - Obtener todos los productos
- GET `/api/products/:id` - Obtener producto por ID
- POST `/api/products` - Crear producto (Admin)
- PUT `/api/products/:id` - Actualizar producto (Admin)
- DELETE `/api/products/:id` - Eliminar producto (Admin)

### Compras
- GET `/api/purchases/my-purchases` - Obtener mis compras (Cliente)
- GET `/api/purchases/my-purchases/:id` - Obtener compra por ID (Cliente)
- POST `/api/purchases` - Crear compra (Cliente)
- GET `/api/purchases` - Obtener todas las compras (Admin)
- GET `/api/purchases/:id` - Obtener compra por ID (Admin)

## Documentación API

Ejecutar `npm run docs` para generar documentación con apidoc.