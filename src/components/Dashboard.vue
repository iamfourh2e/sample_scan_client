<script lang="ts" setup>
import ApiService from "../services/apiService";
const handleLogout = () => {
    ApiService.logout().then(() => {
        window.location.reload();
    });
};
</script>

<template>
    <div>
        WElcome to dashboard
        <button @click="handleLogout">Logout</button>
    </div>
</template>
