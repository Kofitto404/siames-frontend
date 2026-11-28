# Librería Siames - Frontend

Frontend de la tienda Librería Siames (React + Vite). Consume la API REST del backend Spring Boot.

## Requisitos
- Node.js 20+
- Backend corriendo (por defecto en `http://localhost:8080`)

## Instalación
```bash
npm install
cp .env.example .env   # ajusta VITE_API_URL si es necesario
npm run dev
```

## Scripts
- `npm run dev`: servidor de desarrollo (http://localhost:5173)
- `npm run build`: build de producción
- `npm run lint`: ESLint
- `npm test`: pruebas con Vitest

## Estructura (diseño atómico)
```
src/
  api/          cliente axios y servicios por recurso
  context/      contexto de autenticación / sesión
  hooks/        hooks personalizados
  utils/        funciones auxiliares
  routes/       definición de rutas y rutas protegidas
  pages/        páginas
  components/
    atoms/      elementos básicos (botón, input...)
    molecules/  combinaciones de átomos (campo de formulario, tarjeta...)
    organisms/  secciones completas (navbar, tabla, formularios)
    templates/  layouts de página
```
