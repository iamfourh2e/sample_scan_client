<template>
    <component :is="auth.isAuthorized ? Dashboard : HealthCheck" />
</template>

<script setup lang="ts">
import { useAuthStore } from "../stores/auth";
import HealthCheck from "../components/HealthCheck.vue";
import Dashboard from "../components/Dashboard.vue";
const auth = useAuthStore();
</script>

<style scoped></style>
