<template>
  <div>
    <button v-if="!chatOpen" class="floating-trigger" @click="chatOpen = true">
      <AIAvatar />
    </button>

    <div v-show="chatOpen && !isExpanded" ref="chatWindowRef" class="chat-window" :class="{ open: chatOpen }" :style="chatWindowStyle">
      <div class="chat-container">
        <div class="chat-header drag-handle" @mousedown="handleMouseDown" style="cursor: grab">
          <h1>AI 助手</h1>
          <div class="header-actions">
            <button v-if="token" class="btn-icon" @click="showSettings = !showSettings" title="设置">
              <svg viewBox="0 0 1024 1024" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
                <path d="M512.512 632.746667c-68.437333 0-123.818667-53.333333-123.818667-120.32 0-66.986667 55.381333-120.746667 123.818667-120.746667s122.538667 53.76 122.538667 120.746667-54.101333 120.32-122.538667 120.32z" fill="#200E32"/>
                <path d="M905.813333 613.12c-8.277333-12.8-20.053333-25.6-35.328-33.706667-12.202667-5.973333-20.053333-15.786667-27.008-27.306666-22.272-36.693333-9.173333-84.906667 27.904-106.666667a86.485333 86.485333 0 0 0 32.256-120.746667l-29.226666-50.346666a90.112 90.112 0 0 0-122.538667-32.426667c-38.357333 20.48-87.637333 6.826667-109.866667-29.44-6.954667-11.946667-10.88-24.746667-10.026666-37.546667 1.28-16.64-3.925333-32.426667-11.776-45.226666A91.818667 91.818667 0 0 0 542.592 85.333333h-61.44c-31.872 0.853333-61.098667 17.92-77.226667 44.373334-8.277333 12.8-13.056 28.586667-12.202666 45.226666 0.853333 12.8-3.029333 25.6-10.026667 37.546667-22.229333 36.266667-71.509333 49.92-109.44 29.44a90.624 90.624 0 0 0-122.965333 32.426667l-29.226667 50.346666c-24.832 42.24-10.88 96.426667 32.298667 120.746667 37.034667 21.76 50.133333 69.973333 28.330666 106.666667-7.424 11.52-15.274667 21.333333-27.477333 27.306666-14.805333 8.106667-27.904 20.906667-34.901333 33.706667-16.128 26.453333-15.232 59.733333 0.853333 87.466667l30.122667 51.2a91.050667 91.050667 0 0 0 77.653333 44.373333c14.805333 0 32.213333-4.266667 46.165333-12.8 10.922667-7.253333 24.021333-9.813333 38.4-9.813333 43.136 0 79.36 35.413333 80.213334 77.653333 0 49.066667 40.106667 87.466667 90.709333 87.466667h59.306667c50.133333 0 90.24-38.4 90.24-87.466667 1.28-42.24 37.504-77.653333 80.64-77.653333 13.994667 0 27.050667 2.56 38.4 9.813333 13.952 8.533333 30.976 12.8 46.208 12.8 30.976 0 61.056-17.066667 77.226666-44.373333l30.506667-51.2c15.658667-28.586667 16.981333-61.013333 0.853333-87.466667z" fill="#200E32"/>
              </svg>
            </button>
            <button class="btn-icon" @click="isExpanded = true" title="放大">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>
            <button class="btn-new-chat" @click="newChat">+ 新对话</button>
            <button class="btn-close-window" @click="chatOpen = false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <div v-if="showSettings" class="settings-panel">
          <h3>账户设置</h3>
          <div class="setting-actions">
            <button class="btn-small btn-danger btn-logout" @click="handleLogout">退出登录</button>
          </div>
        </div>

        <div class="messages-container">
          <div v-if="messages.length === 0 && !isLoading" class="welcome-screen">
            <div class="welcome-icon">✨</div>
            <h2>你好，我是 AI 助手小葫</h2>
            <p>可以问我关于房源、小区、合同等问题</p>
          </div>

          <div v-for="message in messages" :key="message.id" :class="['message', message.role === 'user' ? 'message-user' : 'message-assistant']">
            <div class="message-avatar">
              <UserAvatar v-if="message.role === 'user'" />
              <AIAvatar v-else />
            </div>
            <div class="message-body">
              <div class="message-content">
                <div v-if="message.role === 'user'" class="message-text">{{ message.content }}</div>
                <MarkdownRenderer v-else :content="message.content" />
              </div>
              <div class="message-actions">
                <button v-if="message.role === 'user'" class="action-btn" title="编辑消息" @click="handleEdit(message)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
                <button class="action-btn" :title="message.role === 'user' ? '复制消息' : '复制回复'" @click="handleCopy(message.content, message.role === 'user' ? '消息' : '回复')">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div v-if="isLoading && messages.length > 0 && messages[messages.length - 1].role === 'user'" class="message message-assistant">
            <div class="message-avatar"><AIAvatar /></div>
            <div class="message-body">
              <div class="message-content">
                <div class="loading-content">
                  <div class="typing-indicator"><span></span><span></span><span></span></div>
                  <span class="loading-text">AI 正在思考…</span>
                </div>
              </div>
            </div>
          </div>

          <div ref="messagesEndRef"></div>
        </div>

        <form class="chat-input-form" @submit.prevent="handleSend">
          <textarea ref="inputRef" v-model="input" class="chat-textarea" placeholder="输入消息..." @keydown="handleKeyDown" @input="handleInputChange" rows="1"></textarea>
          <button v-if="!isLoading" type="submit" class="btn-send" :disabled="!input.trim()">发送</button>
          <button v-else type="button" class="btn-stop" @click="stopChat">停止</button>
        </form>
      </div>
    </div>

    <div v-if="isExpanded" class="expanded-overlay" @click="closeExpanded">
      <div class="expanded-chat" @click.stop>
        <div class="expanded-header">
          <span class="expanded-title">AI 助手 - 全屏模式</span>
          <button class="expanded-close-btn" @click="closeExpanded">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div class="chat-container">
          <div class="messages-container">
            <div v-if="messages.length === 0 && !isLoading" class="welcome-screen">
              <div class="welcome-icon">✨</div>
              <h2>你好，我是 AI 助手小葫</h2>
              <p>可以问我关于房源、小区、合同等问题</p>
            </div>

            <div v-for="message in messages" :key="message.id" :class="['message', message.role === 'user' ? 'message-user' : 'message-assistant']">
              <div class="message-avatar">
                <UserAvatar v-if="message.role === 'user'" />
                <AIAvatar v-else />
              </div>
              <div class="message-body">
                <div class="message-content">
                  <div v-if="message.role === 'user'" class="message-text">{{ message.content }}</div>
                  <MarkdownRenderer v-else :content="message.content" />
                </div>
                <div class="message-actions">
                  <button v-if="message.role === 'user'" class="action-btn" title="编辑消息" @click="handleEdit(message)">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>
                  <button class="action-btn" :title="message.role === 'user' ? '复制消息' : '复制回复'" @click="handleCopy(message.content, message.role === 'user' ? '消息' : '回复')">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div v-if="isLoading && messages.length > 0 && messages[messages.length - 1].role === 'user'" class="message message-assistant">
              <div class="message-avatar"><AIAvatar /></div>
              <div class="message-body">
                <div class="message-content">
                  <div class="loading-content">
                    <div class="typing-indicator"><span></span><span></span><span></span></div>
                    <span class="loading-text">AI 正在思考…</span>
                  </div>
                </div>
              </div>
            </div>

            <div ref="messagesEndRefExpanded"></div>
          </div>

          <form class="chat-input-form" @submit.prevent="handleSend">
            <textarea ref="inputRefExpanded" v-model="input" class="chat-textarea" placeholder="输入消息..." @keydown="handleKeyDown" @input="handleInputChange" rows="1"></textarea>
            <button v-if="!isLoading" type="submit" class="btn-send" :disabled="!input.trim()">发送</button>
            <button v-else type="button" class="btn-stop" @click="stopChat">停止</button>
          </form>
        </div>
      </div>
    </div>

    <LoginModal v-if="showLogin" :login-url="computedLoginUrl" :force-login="!token" @login-success="handleLoginSuccess" @close="showLogin = false" />

    <div v-if="toast" class="copy-toast">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
      <span>{{ toast.message }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useDraggable } from '../composables/useDraggable.js'
import { useChat } from '../composables/useChat.js'
import AIAvatar from './AIAvatar.vue'
import LoginModal from './LoginModal.vue'
import UserAvatar from './UserAvatar.vue'
import MarkdownRenderer from './MarkdownRenderer.vue'

const props = defineProps({
  apiUrl: { type: String, default: '/api/admin/ai/chat/stream' },
  loginUrl: { type: String, default: '/api/admin/auth/login' },
  headers: { type: Object, default: () => ({}) },
})

const chatOpen = ref(false)
const showSettings = ref(false)
const showLogin = ref(false)
const isExpanded = ref(false)
const input = ref('')
const toast = ref(null)
const conversationId = ref(null)
const token = ref('')

const inputRef = ref(null)
const inputRefExpanded = ref(null)
const messagesEndRef = ref(null)
const messagesEndRefExpanded = ref(null)
const chatWindowRef = ref(null)

const { position, elementRef, handleMouseDown } = useDraggable()

// 将 elementRef 绑定到 chatWindowRef
watch(chatWindowRef, (el) => {
  if (el) {
    elementRef.value = el
  }
}, { immediate: true })

const computedLoginUrl = computed(() => props.loginUrl)
const isLoading = computed(() => chatStatus.value === 'streaming' || chatStatus.value === 'submitted')

const chatWindowStyle = computed(() => {
  if (isExpanded.value) return {}
  return { left: `${position.value.x}px`, top: `${position.value.y}px` }
})

const chatHeaders = computed(() => {
  const h = { ...props.headers }
  if (token.value) {
    h['Authorization'] = `Bearer ${token.value}`
  }
  return h
})

const {
  messages,
  status: chatStatus,
  sendMessage: chatSendMessage,
  stop: chatStop,
  setMessages,
  clearMessages,
} = useChat({
  apiUrl: props.apiUrl,
  headers: () => chatHeaders.value,
  body: ({ messages: msgs }) => {
    const lastUserMsg = [...msgs].reverse().find(m => m.role === 'user')
    const text = lastUserMsg?.content || ''
    return { message: text, conversation_id: conversationId.value || '', agent: 'assistant' }
  },
  onFinish: ({ message, headers: respHeaders }) => {
    const convId = respHeaders?.get?.('X-Conversation-ID')
    if (convId) conversationId.value = convId
  },
  onError: (error) => {
    console.error('Chat error:', error)
    if (error?.response?.status === 401 || error?.message?.includes('请先登录')) {
      token.value = ''
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      conversationId.value = null
      clearMessages()
      chatOpen.value = false
      showLogin.value = true
    }
  },
})

watch(messages, () => {
  nextTick(() => {
    messagesEndRef.value?.scrollIntoView({ behavior: 'smooth' })
    messagesEndRefExpanded.value?.scrollIntoView({ behavior: 'smooth' })
  })
}, { deep: true })

onMounted(() => {
  try {
    const savedToken = localStorage.getItem('token')
    if (savedToken) {
      token.value = savedToken
    } else {
      showLogin.value = true
    }
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    const uid = user?.id ?? user?.ID
    if (uid) conversationId.value = `user_${uid}`
  } catch (e) {
    console.error('Failed to load user:', e)
  }
})

function handleEscKey(e) {
  if (e.key === 'Escape' && isExpanded.value) isExpanded.value = false
}

onMounted(() => { window.addEventListener('keydown', handleEscKey) })
onUnmounted(() => { window.removeEventListener('keydown', handleEscKey) })

function handleLoginSuccess(newToken, user) {
  token.value = newToken
  const uid = user?.id ?? user?.ID
  if (uid) conversationId.value = `user_${uid}`
  showLogin.value = false
}

function handleLogout() {
  token.value = ''
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  conversationId.value = null
  clearMessages()
  showSettings.value = false
}

function newChat() {
  conversationId.value = null
  clearMessages()
}

function handleSend() {
  const trimmed = input.value.trim()
  if (!trimmed) return
  chatSendMessage(trimmed)
  input.value = ''
  nextTick(() => {
    if (inputRef.value) inputRef.value.style.height = 'auto'
    if (inputRefExpanded.value) inputRefExpanded.value.style.height = 'auto'
  })
}

function handleKeyDown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}

function handleInputChange(e) {
  const textarea = e.target
  textarea.style.height = 'auto'
  const newHeight = Math.min(textarea.scrollHeight, 120)
  textarea.style.height = `${newHeight}px`
}

async function handleCopy(text, type = '消息') {
  try {
    await navigator.clipboard.writeText(text)
    toast.value = { message: `${type}复制成功！`, type: 'success' }
    setTimeout(() => { toast.value = null }, 2000)
  } catch (err) {
    console.error('Copy failed:', err)
    toast.value = { message: '复制失败，请重试', type: 'error' }
    setTimeout(() => { toast.value = null }, 2000)
  }
}

function handleEdit(message) {
  const text = message.content
  const idx = messages.value.findIndex(m => m.id === message.id)
  if (idx !== -1) setMessages(messages.value.slice(0, idx))
  input.value = text
  nextTick(() => {
    const targetRef = isExpanded.value ? inputRefExpanded.value : inputRef.value
    if (targetRef) {
      targetRef.focus()
      targetRef.style.height = 'auto'
      targetRef.style.height = `${Math.min(targetRef.scrollHeight, 120)}px`
      targetRef.setSelectionRange(text.length, text.length)
    }
  })
}

function stopChat() { chatStop() }
function closeExpanded() { isExpanded.value = false }
</script>
