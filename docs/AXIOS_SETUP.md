# Axios Setup Documentation

This document provides a comprehensive guide to the axios setup implemented in this Vue 3 project, including error handling, TypeScript support, and usage patterns.

## Overview

The project includes a robust axios configuration with:
- **Custom Error Handling**: Typed error responses with specific error classes
- **Request/Response Interceptors**: Automatic token handling and logging
- **TypeScript Support**: Full type safety throughout the API layer
- **Vue Composables**: Reactive API state management
- **Service Layer**: Organized API methods with proper typing

## File Structure

```
src/
├── utils/
│   └── axios_instance.ts      # Main axios configuration
├── services/
│   └── apiService.ts          # API service methods
├── composables/
│   └── useApi.ts              # Vue composables for API calls
└── components/
    └── HealthCheck.vue        # Example usage component
```

## Core Components

### 1. Axios Instance (`src/utils/axios_instance.ts`)

The main axios instance with comprehensive error handling:

```typescript
import { apiClient } from './utils/axios_instance';

// Basic usage
const response = await apiClient.get('/api/endpoint');
```

**Key Features:**
- **Base Configuration**: Configurable base URL, timeout, credentials
- **Request Interceptor**: Automatic auth token injection and request logging
- **Response Interceptor**: Centralized error handling and response logging
- **Custom Error Types**: `CustomApiError` with status codes and details

### 2. API Service (`src/services/apiService.ts`)

Organized API methods with proper TypeScript typing:

```typescript
import ApiService from './services/apiService';

// Health check
const health = await ApiService.healthCheck();

// Authentication
const loginResponse = await ApiService.login({ email, password });
const user = await ApiService.getCurrentUser();

// QR Code operations
const qrHistory = await ApiService.getQRHistory(1, 20);
const scanResult = await ApiService.scanQRCode(scanData);
```

### 3. Vue Composables (`src/composables/useApi.ts`)

Reactive API state management:

```typescript
import { useApi } from './composables/useApi';

// Basic usage
const { data, loading, error, execute } = useApi(
  () => ApiService.healthCheck(),
  {
    onSuccess: (data) => console.log('Success:', data),
    onError: (error) => console.error('Error:', error)
  }
);

// Execute the API call
await execute();
```

## Usage Examples

### Basic API Call

```typescript
// In a Vue component
<script setup lang="ts">
import { ref } from 'vue';
import { apiUtils, CustomApiError } from '../utils/axios_instance';

const data = ref(null);
const loading = ref(false);
const error = ref(null);

const fetchData = async () => {
  try {
    loading.value = true;
    data.value = await apiUtils.get('/api/data');
  } catch (err) {
    if (err instanceof CustomApiError) {
      error.value = err.message;
      console.error('API Error:', err.status, err.code, err.details);
    }
  } finally {
    loading.value = false;
  }
};
</script>
```

### Using Composables

```typescript
<script setup lang="ts">
import { useApi } from '../composables/useApi';
import ApiService from '../services/apiService';

// Reactive API call
const {
  data: healthData,
  loading,
  error,
  execute: checkHealth
} = useApi(() => ApiService.healthCheck(), {
  immediate: true, // Execute on mount
  onSuccess: (data) => {
    console.log('Health check passed:', data);
  },
  onError: (error) => {
    console.error('Health check failed:', error);
  }
});

// Manual execution
const handleRefresh = () => {
  checkHealth();
};
</script>
```

### Paginated API Calls

```typescript
<script setup lang="ts">
import { usePaginatedApi } from '../composables/useApi';
import ApiService from '../services/apiService';

const {
  items,
  pagination,
  loading,
  error,
  hasMore,
  load,
  loadMore,
  refresh
} = usePaginatedApi(
  (page, limit) => ApiService.getQRHistory(page, limit),
  20 // items per page
);

// Load first page
await load();

// Load more items
if (hasMore.value) {
  await loadMore();
}
</script>
```

### File Upload

```typescript
<script setup lang="ts">
import { useFileUpload } from '../composables/useApi';
import ApiService from '../services/apiService';

const {
  uploading,
  progress,
  error,
  result,
  upload,
  reset
} = useFileUpload(
  (file, onProgress) => ApiService.uploadImage(file, onProgress),
  {
    onSuccess: (result) => {
      console.log('Upload successful:', result);
    },
    onError: (error) => {
      console.error('Upload failed:', error);
    }
  }
);

const handleFileSelect = async (event) => {
  const file = event.target.files[0];
  if (file) {
    await upload(file);
  }
};
</script>
```

## Error Handling

### Error Types

The system provides several error types for different scenarios:

```typescript
import { CustomApiError, useApiHelpers } from '../utils/axios_instance';

const { isNetworkError, isServerError, isClientError } = useApiHelpers();

try {
  await apiCall();
} catch (error) {
  if (error instanceof CustomApiError) {
    switch (error.status) {
      case 0:
        // Network error
        console.error('Server is unreachable');
        break;
      case 401:
        // Unauthorized
        console.error('Authentication required');
        break;
      case 403:
        // Forbidden
        console.error('Access denied');
        break;
      case 404:
        // Not found
        console.error('Resource not found');
        break;
      case 422:
        // Validation error
        console.error('Validation failed:', error.details);
        break;
      case 500:
        // Server error
        console.error('Server error');
        break;
      default:
        console.error('API error:', error.message);
    }
  }
}
```

### Global Error Handling

The axios instance automatically handles common error scenarios:

- **Network Errors**: When the server is unreachable
- **HTTP Errors**: 4xx and 5xx status codes
- **Authentication**: Automatic token cleanup on 401
- **Logging**: Development-mode request/response logging

## Configuration

### Base Configuration

Update the axios instance configuration:

```typescript
// src/utils/axios_instance.ts
const defaultConfig: ApiConfig = {
  baseURL: "http://localhost:8080", // Change to your API URL
  timeout: 10000,                   // Request timeout
  withCredentials: true,            // Include cookies
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json",
  },
};
```

### Authentication

The system automatically handles JWT tokens:

```typescript
// Set token (automatically added to future requests)
apiUtils.setAuthToken('your-jwt-token');

// Clear token (removes from storage and headers)
apiUtils.clearAuthToken();

// Update base URL
apiUtils.updateBaseURL('https://new-api.example.com');
```

## Best Practices

### 1. Service Organization

Organize API calls by feature:

```typescript
// src/services/userService.ts
export class UserService {
  static async getProfile(): Promise<User> {
    return await apiUtils.get('/user/profile');
  }

  static async updateProfile(data: Partial<User>): Promise<User> {
    return await apiUtils.put('/user/profile', data);
  }
}
```

### 2. Type Safety

Always define proper TypeScript interfaces:

```typescript
interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

interface User {
  id: string;
  email: string;
  name: string;
}

// Typed API call
const user = await apiUtils.get<ApiResponse<User>>('/user/me');
```

### 3. Error Handling

Use the provided error helpers:

```typescript
import { useApiHelpers } from '../composables/useApi';

const { getErrorMessage, isNetworkError } = useApiHelpers();

try {
  await apiCall();
} catch (error) {
  const message = getErrorMessage(error);
  
  if (isNetworkError(error)) {
    // Handle network issues
    showNetworkError();
  } else {
    // Handle other errors
    showError(message);
  }
}
```

### 4. Loading States

Use composables for reactive loading states:

```typescript
const { loading, execute } = useApi(() => someApiCall());

// In template
<button :disabled="loading" @click="execute">
  {{ loading ? 'Loading...' : 'Submit' }}
</button>
```

## Testing

### Mock API Calls

For testing, you can mock the API service:

```typescript
// In tests
vi.mock('../services/apiService', () => ({
  default: {
    healthCheck: vi.fn().mockResolvedValue({ status: 'ok' }),
    login: vi.fn().mockResolvedValue({ token: 'mock-token' })
  }
}));
```

### Error Simulation

Test error scenarios:

```typescript
// Simulate network error
ApiService.healthCheck = vi.fn().mockRejectedValue(
  new CustomApiError('Network error', 0, 'NETWORK_ERROR')
);

// Simulate validation error
ApiService.login = vi.fn().mockRejectedValue(
  new CustomApiError('Invalid credentials', 422, 'VALIDATION_ERROR', {
    email: 'Email is required',
    password: 'Password must be at least 8 characters'
  })
);
```

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure your backend allows requests from your frontend domain
2. **Network Errors**: Check if the backend server is running and accessible
3. **Authentication Issues**: Verify JWT tokens are being sent correctly
4. **Type Errors**: Ensure your interfaces match the API response structure

### Debug Mode

Enable debug logging in development:

```typescript
// The axios instance automatically logs requests/responses in development
// Check browser console for detailed information
```

### Health Check Component

Use the included HealthCheck component to verify connectivity:

```vue
<template>
  <HealthCheck />
</template>

<script setup lang="ts">
import HealthCheck from '../components/HealthCheck.vue';
</script>
```

## Conclusion

This axios setup provides a robust foundation for API communication in your Vue 3 application with:

- Comprehensive error handling
- TypeScript support throughout
- Reactive state management
- Organized service layer
- Proper authentication handling
- Development-friendly debugging

The modular design allows for easy customization and extension as your application grows.