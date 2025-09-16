import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { HealthCheckResponse } from '../services/apiService'

export const useHealthStore = defineStore('health', () => {
  // State
  const healthStatus = ref<'success' | 'error' | 'loading' | null>(null)
  const lastCheck = ref<Date | null>(null)
  const isValidated = ref(false)
  const errorMessage = ref<string | null>(null)
  const healthData = ref<HealthCheckResponse | null>(null)

  // Getters
  const isHealthy = computed(() => healthStatus.value === 'success')
  const isLoading = computed(() => healthStatus.value === 'loading')
  const hasError = computed(() => healthStatus.value === 'error')
  const timeSinceLastCheck = computed(() => {
    if (!lastCheck.value) return null
    return Date.now() - lastCheck.value.getTime()
  })

  // Actions
  function setHealthStatus(status: 'success' | 'error' | 'loading' | null) {
    healthStatus.value = status
  }

  function setValidated(validated: boolean) {
    isValidated.value = validated
  }

  function setHealthData(data: HealthCheckResponse) {
    healthData.value = data
    healthStatus.value = 'success'
    lastCheck.value = new Date()
    errorMessage.value = null
  }

  function setError(error: string) {
    errorMessage.value = error
    healthStatus.value = 'error'
    lastCheck.value = new Date()
  }

  function setLoading() {
    healthStatus.value = 'loading'
    errorMessage.value = null
  }

  function resetHealth() {
    healthStatus.value = null
    lastCheck.value = null
    isValidated.value = false
    errorMessage.value = null
    healthData.value = null
  }

  return {
    // State
    healthStatus,
    lastCheck,
    isValidated,
    errorMessage,
    healthData,
    // Getters
    isHealthy,
    isLoading,
    hasError,
    timeSinceLastCheck,
    // Actions
    setHealthStatus,
    setValidated,
    setHealthData,
    setError,
    setLoading,
    resetHealth
  }
})
