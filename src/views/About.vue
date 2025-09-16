<template>
    <div class="about" :class="{ 'dark-theme': appStore.isDarkTheme }">
        <h1>About Page</h1>
        <p>This is the about view of your Vue Router application.</p>
        <p>Here you can add information about your app, company, or project.</p>

        <div class="demo-section">
            <h2>Pinia Store Demo</h2>
            <div class="store-controls">
                <button @click="appStore.toggleTheme()" class="control-btn">
                    Toggle Theme ({{ appStore.theme }})
                </button>
                <button @click="addNotification" class="control-btn">
                    Add Notification ({{ appStore.notificationCount }})
                </button>
                <button
                    @click="appStore.clearNotifications()"
                    class="control-btn"
                    v-if="appStore.notificationCount > 0"
                >
                    Clear Notifications
                </button>
            </div>

            <div class="notifications" v-if="appStore.notifications.length > 0">
                <h3>Notifications:</h3>
                <div
                    v-for="notification in appStore.notifications"
                    :key="notification.id"
                    class="notification"
                    :class="notification.type"
                >
                    <strong>{{ notification.title }}</strong
                    >: {{ notification.message }}
                    <button
                        @click="appStore.removeNotification(notification.id)"
                        class="close-btn"
                    >
                        ×
                    </button>
                </div>
            </div>
        </div>

        <router-link to="/" class="nav-link">Back to Home</router-link>
    </div>
</template>

<script setup lang="ts">
import { useAppStore } from "../stores/app";

const appStore = useAppStore();

const addNotification = () => {
    const types = ["success", "error", "warning", "info"] as const;
    const type = types[Math.floor(Math.random() * types.length)];

    appStore.addNotification({
        type,
        title: `${type.charAt(0).toUpperCase() + type.slice(1)} Notification`,
        message: `This is a ${type} message from Pinia store!`,
    });
};
</script>

<style scoped>
.about {
    text-align: center;
    padding: 2rem;
    min-height: 100vh;
    transition: all 0.3s ease;
}

.about.dark-theme {
    background-color: #1a1a1a;
    color: #f0f0f0;
}

h1 {
    color: #2c3e50;
    margin-bottom: 1rem;
}

.dark-theme h1 {
    color: #61dafb;
}

p {
    font-size: 1.1rem;
    margin-bottom: 1.5rem;
    color: #666;
}

.dark-theme p {
    color: #ccc;
}

.demo-section {
    margin: 2rem 0;
    padding: 1.5rem;
    border: 2px solid #42b883;
    border-radius: 8px;
    background: rgba(66, 184, 131, 0.1);
}

.dark-theme .demo-section {
    border-color: #61dafb;
    background: rgba(97, 218, 251, 0.1);
}

.store-controls {
    display: flex;
    gap: 1rem;
    justify-content: center;
    margin-bottom: 1.5rem;
    flex-wrap: wrap;
}

.control-btn {
    padding: 0.5rem 1rem;
    background-color: #42b883;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    transition: background-color 0.3s;
}

.control-btn:hover {
    background-color: #369870;
}

.dark-theme .control-btn {
    background-color: #61dafb;
    color: #1a1a1a;
}

.dark-theme .control-btn:hover {
    background-color: #4fa8c5;
}

.notifications {
    margin-top: 1.5rem;
    text-align: left;
}

.notification {
    padding: 0.75rem;
    margin: 0.5rem 0;
    border-radius: 4px;
    position: relative;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.notification.success {
    background-color: #d4edda;
    border: 1px solid #c3e6cb;
    color: #155724;
}

.notification.error {
    background-color: #f8d7da;
    border: 1px solid #f5c6cb;
    color: #721c24;
}

.notification.warning {
    background-color: #fff3cd;
    border: 1px solid #ffeaa7;
    color: #856404;
}

.notification.info {
    background-color: #d1ecf1;
    border: 1px solid #bee5eb;
    color: #0c5460;
}

.close-btn {
    background: none;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    color: inherit;
    padding: 0;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.close-btn:hover {
    opacity: 0.7;
}

.nav-link {
    display: inline-block;
    padding: 0.5rem 1rem;
    background-color: #42b883;
    color: white;
    text-decoration: none;
    border-radius: 4px;
    transition: background-color 0.3s;
}

.nav-link:hover {
    background-color: #369870;
}

.dark-theme .nav-link {
    background-color: #61dafb;
    color: #1a1a1a;
}

.dark-theme .nav-link:hover {
    background-color: #4fa8c5;
}
</style>
