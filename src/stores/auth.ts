import { defineStore } from "pinia";
import { ref, computed } from "vue";

export const useAuthStore = defineStore("auth", () => {
    // State
    const isAuthorized = ref(false);

    // Getters
    const getIsAuthorized = computed(() => isAuthorized.value);

    // Actions
    function setIsAuthorized(authorized: boolean) {
        isAuthorized.value = authorized;
    }

    return {
        // State
        isAuthorized,

        // Getters
        getIsAuthorized,

        // Actions
        setIsAuthorized,
    };
});
