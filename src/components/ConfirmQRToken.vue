<script lang="ts" setup>
import { onMounted } from "vue";
import { useRoute } from "vue-router";
import type { ConfirmTokenResponse } from "../services/apiService";
import ApiService from "../services/apiService";
import { useAuthStore } from "../stores/auth";
import router from "../router";
const authStore = useAuthStore();
const handleConfirmToken = () => {
    const route = useRoute();

    const { ticket_hash, ticket_id } = route.query;

    ApiService.confirmToken({
        ticketHash: ticket_hash as string,
        ticketId: ticket_id as string,
    })
        .then((response: ConfirmTokenResponse) => {
            authStore.setIsAuthorized(response.success);
            router.push("/");
        })
        .catch((error) => {
            console.error("Error confirming token:", error);
        });
};
onMounted(() => {
    handleConfirmToken();
});
</script>
<template>
    <div>
        <h2>Welcome to Cosmos Super App</h2>
    </div>
</template>
