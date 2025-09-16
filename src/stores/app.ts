import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  // State
  const isLoading = ref(false)
  const theme = ref<'light' | 'dark'>('light')
  const sidebarOpen = ref(false)
  const notifications = ref<Array<{
    id: string
    type: 'success' | 'error' | 'warning' | 'info'
    title: string
    message: string
    timestamp: Date
  }>>([])
  const user = ref<{
    id?: string
    username?: string
    email?: string
    isAuthenticated: boolean
  }>({ isAuthenticated: false })

  // Getters
  const notificationCount = computed(() => notifications.value.length)
  const isAuthenticated = computed(() => user.value.isAuthenticated)
  const isDarkTheme = computed(() => theme.value === 'dark')

  // Actions
  function setLoading(loading: boolean) {
    isLoading.value = loading
  }

  function toggleTheme() {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }

  function setTheme(newTheme: 'light' | 'dark') {
    theme.value = newTheme
  }

  function toggleSidebar() {
    sidebarOpen.value = !sidebarOpen.value
  }

  function setSidebar(open: boolean) {
    sidebarOpen.value = open
  }

  function addNotification(notification: {
    type: 'success' | 'error' | 'warning' | 'info'
    title: string
    message: string
  }) {
    notifications.value.push({
      id: Date.now().toString(),
      ...notification,
      timestamp: new Date()
    })
  }

  function removeNotification(id: string) {
    const index = notifications.value.findIndex(n => n.id === id)
    if (index > -1) {
      notifications.value.splice(index, 1)
    }
  }

  function clearNotifications() {
    notifications.value = []
  }

  function setUser(userData: {
    id?: string
    username?: string
    email?: string
    isAuthenticated: boolean
  }) {
    user.value = userData
  }

  function logout() {
    user.value = { isAuthenticated: false }
  }

  return {
    // State
    isLoading,
    theme,
    sidebarOpen,
    notifications,
    user,
    // Getters
    notificationCount,
    isAuthenticated,
    isDarkTheme,
    // Actions
    setLoading,
    toggleTheme,
    setTheme,
    toggleSidebar,
    setSidebar,
    addNotification,
    removeNotification,
    clearNotifications,
    setUser,
    logout
  }
})
