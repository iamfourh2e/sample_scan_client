<script lang="ts" setup>
import ApiService from "../services/apiService";
import { useApi } from "../composables/useApi";
import type { HealthCheckResponse } from "../services/apiService";
import apiClient from "../utils/axios_instance";
import { onMounted } from "vue";
import { useHealthStore } from "../stores/health";
import { useAuthStore } from "../stores/auth";
// Use Pinia store
const healthStore = useHealthStore();
const authStore = useAuthStore();
// Using the useApi composable
const { execute: checkHealth } = useApi<HealthCheckResponse>(
    () => ApiService.healthCheck(),
    {
        onSuccess: (healthData) => {
            healthStore.setHealthData(healthData);
            authStore.setIsAuthorized(true);
        },
        onError: (err) => {
            const errString = err instanceof Error ? err.message : String(err);
            console.log(errString);
            healthStore.setError(errString);
            if (
                errString.toLowerCase().includes("no cookies found") ||
                errString.toLowerCase().includes("auth_token not found") ||
                errString.toLowerCase().includes("invalid or expired") ||
                errString.toLowerCase().includes("auth_token not found")
            ) {
                callingAndRedirectQRLogin();
            }
        },
    },
);
const callingAndRedirectQRLogin = () => {
    apiClient
        .post("http://localhost:8080/v1/qrscans/generate", {})
        .then((response) => {
            if (response.status == 200) {
                console.log("inside here");
                const { qr } = response.data;
                // Redirect to the QR code URL
                window.location.href = `http://localhost:5174/?qr=${qr.id}`;
            }
        })
        .catch((err) => {
            console.log(err);
        });
};
onMounted(() => {
    // Set loading state and perform the health check when the component is mounted
    healthStore.setLoading();
    checkHealth();
    // Simulate validation success after 3 seconds
    setTimeout(() => {
        healthStore.setValidated(true);
    }, 1000);
});
</script>
<template>
    <div class="header">
        <h3>Validating auth with cosmos....</h3>
    </div>
    <div class="auth-animation">
        <div
            class="spinner"
            :class="{ 'validate-success': healthStore.isValidated }"
        >
            <div class="double-bounce1"></div>
            <div class="double-bounce2"></div>
            <svg viewBox="0 0 52 52">
                <circle
                    class="checkmark-circle"
                    cx="26"
                    cy="26"
                    r="25"
                    fill="none"
                />
                <path
                    class="checkmark-check"
                    fill="none"
                    d="M14.1 27.2l7.1 7.2 16.7-16.8"
                />
            </svg>
        </div>
    </div>
</template>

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

.checkmark {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    display: block;
    stroke-width: 2;
    stroke: #fff;
    stroke-miterlimit: 10;
    margin: 10% auto;
    box-shadow: inset 0px 0px 0px #4caf50;
    animation:
        fill 0.4s ease-in-out 0.4s forwards,
        scale 0.3s ease-in-out 0.9s both;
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
