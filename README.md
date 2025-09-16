# Vue 3 + TypeScript + Vite + Vue Router + Axios

This template should help get you started developing with Vue 3, TypeScript, Vue Router, and a comprehensive Axios setup in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

## Features

- ✅ **Vue 3** with Composition API
- ✅ **TypeScript** support throughout
- ✅ **Vue Router 4** with typed routes
- ✅ **Axios** with comprehensive error handling
- ✅ **API Service Layer** with organized endpoints
- ✅ **Vue Composables** for reactive API calls
- ✅ **Custom Error Handling** with typed errors
- ✅ **Authentication** handling with JWT tokens
- ✅ **Development Tools** with request/response logging

## Vue Router Setup

This project includes Vue Router 4 with the following features:

- **Router Configuration**: Located in `src/router/index.ts`
- **Views**: Example views are in `src/views/` directory
- **Navigation**: Navigation bar with active link highlighting
- **TypeScript Support**: Full TypeScript integration with Vue Router

## Axios Setup

The project includes a robust axios configuration with:

- **Custom Error Handling**: Typed error responses with specific error classes
- **Request/Response Interceptors**: Automatic token handling and logging
- **TypeScript Support**: Full type safety throughout the API layer
- **Vue Composables**: Reactive API state management
- **Service Layer**: Organized API methods with proper typing

### Quick Start with Axios

```typescript
// Basic API call
import { apiUtils } from './utils/axios_instance';
const data = await apiUtils.get('/api/endpoint');

// Using the service layer
import ApiService from './services/apiService';
const healthData = await ApiService.healthCheck();

// Using composables
import { useApi } from './composables/useApi';
const { data, loading, error, execute } = useApi(
  () => ApiService.healthCheck()
);
```

### Project Structure
```
src/
├── router/
│   └── index.ts          # Router configuration
├── views/
│   ├── Home.vue          # Home page with HealthCheck component
│   └── About.vue         # About page component
├── components/
│   └── HealthCheck.vue   # Example API usage component
├── services/
│   └── apiService.ts     # API service methods
├── utils/
│   └── axios_instance.ts # Axios configuration
├── composables/
│   └── useApi.ts         # Vue composables for API calls
├── App.vue              # Root component with navigation
└── main.ts              # App entry point with router
```

### Adding New Routes

To add a new route, follow these steps:

1. Create a new view component in `src/views/`
2. Add the route to `src/router/index.ts`:
```typescript
{
  path: '/your-route',
  name: 'YourRoute',
  component: () => import('../views/YourView.vue')
}
```
3. Add navigation link in `App.vue` if needed

### Adding New API Endpoints

To add new API endpoints:

1. Add method to `src/services/apiService.ts`:
```typescript
static async newEndpoint(data: any): Promise<ResponseType> {
  return await apiUtils.post('/api/new-endpoint', data);
}
```
2. Use in components with composables or direct calls

### Development

Run the development server:
```bash
npm run dev
```

The HealthCheck component on the home page will test your API connection to `http://localhost:8080/v1/health`.

## Documentation

- **Axios Setup**: See `docs/AXIOS_SETUP.md` for comprehensive axios documentation
- **Error Types**: Check the CustomApiError class for typed error handling
- **Composables**: Use `useApi`, `usePaginatedApi`, and `useFileUpload` for reactive API calls

Learn more about the recommended Project Setup and IDE Support in the [Vue Docs TypeScript Guide](https://vuejs.org/guide/typescript/overview.html#project-setup).
