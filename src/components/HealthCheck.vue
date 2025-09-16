<template>
    <div class="container" v-if="isGeneratedQR">
        <GenerateQR />
    </div>
    <div v-else>
        <ConfirmQRToken />
    </div>
</template>

<script setup lang="ts">
import ConfirmQRToken from "./ConfirmQRToken.vue";
import { ref, watchEffect } from "vue";
import { useRoute } from "vue-router";
import GenerateQR from "./GenerateQR.vue";
// import apiClient from "../utils/axios_instance";
const route = useRoute();
const isGeneratedQR = ref(false);
watchEffect(() => {
    const { ticket_id, ticket_hash } = route.query;
    if (ticket_hash && ticket_id) {
        isGeneratedQR.value = false;
    } else {
        isGeneratedQR.value = true;
    }
});
</script>

<style scoped>
.header h3 {
    color: #333;
    font-size: 24px;
    font-weight: bold;
}

.auth-animation {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.spinner {
    width: 60px;
    height: 60px;
    position: relative;
    margin: 20px auto;
}

.double-bounce1,
.double-bounce2 {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background-color: #3498db;
    opacity: 0.6;
    position: absolute;
    top: 0;
    left: 0;
    animation: bounce 2s infinite ease-in-out;
}

.double-bounce2 {
    animation-delay: -1s;
}

@keyframes bounce {
    0%,
    100% {
        transform: scale(0);
    }
    50% {
        transform: scale(1);
    }
}

.validate-success .double-bounce1,
.validate-success .double-bounce2 {
    animation: bounce 2s infinite ease-in-out;
}

.validate-success {
    animation: none;
}

@keyframes fadeOut {
    0% {
        opacity: 1;
    }
    100% {
        opacity: 0;
    }
}

.checkmark-circle {
    stroke: #4caf50;
    stroke-width: 2;
    stroke-miterlimit: 10;
    stroke-dasharray: 166;
    stroke-dashoffset: 166;
    animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
}

.checkmark-check {
    stroke-dasharray: 48;
    stroke-dashoffset: 48;
    animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards;
}

@keyframes stroke {
    100% {
        stroke-dashoffset: 0;
    }
}

@keyframes scale {
    0%,
    100% {
        transform: none;
    }
    50% {
        transform: scale3d(1.1, 1.1, 1);
    }
}

@keyframes fill {
    100% {
        box-shadow: inset 0px 0px 0px 30px #4caf50;
    }
}

.status-text {
    font-size: 18px;
    color: #333;
    margin-top: 20px;
    transition: color 0.3s ease;
}

.status-text.success {
    color: #4caf50;
}
</style>
