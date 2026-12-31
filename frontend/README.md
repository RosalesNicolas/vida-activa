# Frontend de Vida Activa

Frontend React de la aplicación de seguimiento para preparadores físicos.
`FitCoach` es el nombre técnico histórico del repositorio; el producto se
presenta como **Vida Activa**.

## Requisitos

- Node.js `20.19.0` o superior.
- npm.
- Backend ejecutándose en `http://localhost:3000`.

## Comandos

Instalar dependencias:

```bash
npm install
```

Iniciar el entorno de desarrollo:

```bash
npm run dev
```

Ejecutar validaciones:

```bash
npm run lint
npm run build
```

El frontend se ejecuta por defecto en `http://localhost:5173`.

## Configuración

Crear `frontend/.env.local` con la URL del backend:

```env
VITE_API_URL=http://localhost:3000
```

No subir archivos `.env*` con credenciales o configuraciones privadas.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
