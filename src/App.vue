<template>
  <AiChatWidget
    :api-url="apiUrl"
    :login-url="loginUrl"
    :headers="headers"
  />
</template>

<script setup>
import { ref } from 'vue'
import AiChatWidget from './components/AiChatWidget.vue'

const apiUrl = ref('/api/admin/ai/chat/stream')
const loginUrl = ref('/api/admin/auth/login')
const headers = ref({})
</script>
