<template>
  <div class="login-overlay" @click="forceLogin ? undefined : $emit('close')">
    <div class="login-modal" @click.stop>
      <div class="login-header">
        <h2>登录</h2>
        <button class="login-close" @click="$emit('close')">&times;</button>
      </div>

      <form class="login-form" @submit.prevent="handleSubmit">
        <div class="form-group">
          <label>账号</label>
          <input
            type="text"
            v-model="account"
            placeholder="手机号或用户名"
            required
          />
        </div>

        <div class="form-group">
          <label>密码</label>
          <input
            type="password"
            v-model="password"
            placeholder="请输入密码"
            required
          />
        </div>

        <div :class="['login-error', { show: error }]">
          {{ error }}
        </div>

        <button type="submit" class="login-btn" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  loginUrl: {
    type: String,
    required: true,
  },
  forceLogin: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['loginSuccess', 'close'])

const account = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function handleSubmit() {
  error.value = ''
  loading.value = true

  try {
    const res = await fetch(props.loginUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ account: account.value, password: password.value }),
    })

    const data = await res.json()

    if (res.ok && data.data?.token) {
      localStorage.setItem('token', data.data.token)
      localStorage.setItem('user', JSON.stringify(data.data.user))
      emit('loginSuccess', data.data.token, data.data.user)
    } else {
      error.value = data.message || data.fail || '登录失败'
    }
  } catch (err) {
    error.value = '网络错误，请重试'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.login-modal {
  background-color: #ffffff !important;
  border-radius: 16px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 20px 35px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  color: #1f2937 !important;
}

.login-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px 12px 24px;
  border-bottom: 1px solid #e5e7eb;
  background-color: #ffffff;
}

.login-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
}

.login-close {
  background: transparent;
  border: none;
  font-size: 28px;
  line-height: 1;
  cursor: pointer;
  color: #6b7280;
  padding: 0 8px;
  border-radius: 20px;
  transition: all 0.2s;
}

.login-close:hover {
  background-color: #f3f4f6;
  color: #111827;
}

.login-form {
  padding: 24px;
  background-color: #ffffff;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #374151;
  font-size: 14px;
}

.form-group input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  font-size: 14px;
  background-color: #ffffff !important;
  color: #000000 !important;
  outline: none;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-group input:focus {
  border-color: #6C5CE7;
  box-shadow: 0 0 0 3px rgba(108, 92, 231, 0.1);
}

.login-error {
  min-height: 48px;
  margin-bottom: 16px;
  background-color: #fee2e2;
  color: #b91c1c;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 13px;
  text-align: center;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.2s, visibility 0.2s;
  box-sizing: border-box;
}

.login-error.show {
  opacity: 1;
  visibility: visible;
}

.login-btn {
  width: 100%;
  padding: 10px;
  background-color: #6C5CE7;
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.login-btn:hover:not(:disabled) {
  background-color: #5a4bd1;
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
