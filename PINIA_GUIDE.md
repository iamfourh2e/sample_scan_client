# Pinia State Management Guide

This project now uses **Pinia** for state management in Vue.js. Pinia is the official state management library for Vue 3 and provides a simple, type-safe way to manage application state.

## 📦 Installation

Pinia has already been installed and configured in this project:

```bash
npm install pinia
```

## 🔧 Setup

Pinia is already configured in `src/main.ts`:

```typescript
import { createApp } from "vue";
import { createPinia } from "pinia";
import "./style.css";
import App from "./App.vue";
import router from "./router";

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);
app.mount("#app");
```

## 🏪 Available Stores

### 1. Health Store (`useHealthStore`)

Located at `src/stores/health.ts`

**Purpose**: Manages health check status and validation state.

**State**:
- `healthStatus`: Current health status ('success' | 'error' | 'loading' | null)
- `lastCheck`: Timestamp of the last health check
- `isValidated`: Boolean indicating if validation is complete
- `errorMessage`: Error message if health check fails
- `healthData`: Raw health check response data

**Getters**:
- `isHealthy`: Computed boolean for success status
- `isLoading`: Computed boolean for loading status
- `hasError`: Computed boolean for error status
- `timeSinceLastCheck`: Computed milliseconds since last check

**Actions**:
- `setHealthStatus(status)`: Set the health status
- `setValidated(validated)`: Set validation state
- `setHealthData(data)`: Set health data (auto-sets success)
- `setError(error)`: Set error state
- `setLoading()`: Set loading state
- `resetHealth()`: Reset all health state

### 2. App Store (`useAppStore`)

Located at `src/stores/app.ts`

**Purpose**: Manages global application state including theme, notifications, and user data.

**State**:
- `isLoading`: Global loading state
- `theme`: Current theme ('light' | 'dark')
- `sidebarOpen`: Sidebar visibility state
- `notifications`: Array of notification objects
- `user`: User authentication and profile data

**Getters**:
- `notificationCount`: Number of active notifications
- `isAuthenticated`: User authentication status
- `isDarkTheme`: Boolean for dark theme check

**Actions**:
- `setLoading(loading)`: Set global loading state
- `toggleTheme()`: Switch between light and dark themes
- `setTheme(theme)`: Set specific theme
- `toggleSidebar()`: Toggle sidebar visibility
- `addNotification(notification)`: Add a new notification
- `removeNotification(id)`: Remove specific notification
- `clearNotifications()`: Clear all notifications
- `setUser(userData)`: Set user data
- `logout()`: Clear user session

## 📖 Usage Examples

### Using Health Store in Components

```vue
<script setup lang="ts">
import { useHealthStore } from '../stores/health'

const healthStore = useHealthStore()

// Access state
console.log(healthStore.healthStatus)
console.log(healthStore.isHealthy)

// Call actions
healthStore.setLoading()
healthStore.setHealthData(responseData)
healthStore.setError('Connection failed')
</script>

<template>
  <div>
    <div v-if="healthStore.isLoading">Loading...</div>
    <div v-else-if="healthStore.isHealthy">✅ System is healthy</div>
    <div v-else-if="healthStore.hasError">❌ {{ healthStore.errorMessage }}</div>
  </div>
</template>
```

### Using App Store for Theme and Notifications

```vue
<script setup lang="ts">
import { useAppStore } from '../stores/app'

const appStore = useAppStore()

const addSuccessNotification = () => {
  appStore.addNotification({
    type: 'success',
    title: 'Success!',
    message: 'Operation completed successfully'
  })
}
</script>

<template>
  <div :class="{ 'dark-theme': appStore.isDarkTheme }">
    <button @click="appStore.toggleTheme()">
      Switch to {{ appStore.isDarkTheme ? 'Light' : 'Dark' }} Theme
    </button>
    
    <button @click="addSuccessNotification">
      Add Notification ({{ appStore.notificationCount }})
    </button>

    <!-- Display notifications -->
    <div v-for="notification in appStore.notifications" :key="notification.id">
      {{ notification.title }}: {{ notification.message }}
    </div>
  </div>
</template>
```

## 🎯 Current Implementation

The following components have been updated to use Pinia:

1. **GenerateQR.vue**: Uses `useHealthStore` for health check management
2. **About.vue**: Demonstrates `useAppStore` usage with theme switching and notifications

## 🚀 Benefits of Using Pinia

1. **Type Safety**: Full TypeScript support
2. **DevTools**: Excellent Vue DevTools integration
3. **Composition API**: Works seamlessly with Vue 3's composition API
4. **Modular**: Easy to split stores by feature
5. **Performance**: Automatic reactivity and optimization
6. **Simple API**: Intuitive and easy to learn

## 🔄 Migration from Local State

When migrating from local component state to Pinia:

1. Move reactive state from `ref()` to store state
2. Move computed properties to store getters
3. Move methods to store actions
4. Import and use the store in your component

**Before** (Local state):
```vue
<script setup>
import { ref, computed } from 'vue'

const count = ref(0)
const doubleCount = computed(() => count.value * 2)
const increment = () => count.value++
</script>
```

**After** (Pinia store):
```vue
<script setup>
import { useCounterStore } from '../stores/counter'

const counterStore = useCounterStore()
// Access: counterStore.count, counterStore.doubleCount
// Actions: counterStore.increment()
</script>
```

## 📝 Best Practices

1. **Store Organization**: Keep stores focused on specific domains
2. **Action Names**: Use descriptive action names (e.g., `setUserProfile` vs `setUser`)
3. **Getters**: Use getters for computed values that multiple components need
4. **Error Handling**: Centralize error handling in store actions
5. **Loading States**: Manage loading states in stores for better UX

## 🛠️ Adding New Stores

To create a new store:

1. Create a new file in `src/stores/` (e.g., `counter.ts`)
2. Use the composition API pattern:

```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCounterStore = defineStore('counter', () => {
  // State
  const count = ref(0)
  
  // Getters
  const doubleCount = computed(() => count.value * 2)
  
  // Actions
  function increment() {
    count.value++
  }
  
  return { count, doubleCount, increment }
})
```

3. Export it from `src/stores/index.ts`
4. Use it in your components

## 🔍 Debugging

- Use Vue DevTools to inspect store state and mutations
- Console.log in actions to debug data flow
- Use the `$patch` method for batch updates when needed

---

For more information, visit the [official Pinia documentation](https://pinia.vuejs.org/).