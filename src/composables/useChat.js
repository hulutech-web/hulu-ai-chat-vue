import { ref } from 'vue'

function generateId(prefix = 'msg', size = 16) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = prefix + '-'
  for (let i = 0; i < size; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export function useChat(options = {}) {
  const { apiUrl, headers: getHeaders, body: getBody, onFinish, onError } = options

  const messages = ref([])
  const status = ref('ready') // 'ready' | 'submitted' | 'streaming' | 'error'

  let abortController = null

  async function sendMessage(text) {
    if (!text || status.value === 'streaming' || status.value === 'submitted') return

    const userMessage = {
      id: generateId(),
      role: 'user',
      content: text,
    }
    messages.value = [...messages.value, userMessage]
    status.value = 'submitted'

    const assistantMessage = {
      id: generateId(),
      role: 'assistant',
      content: '',
    }
    messages.value = [...messages.value, assistantMessage]

    abortController = new AbortController()

    try {
      const headers = typeof getHeaders === 'function' ? getHeaders() : (getHeaders || {})
      const bodyData = typeof getBody === 'function' ? getBody({ messages: messages.value }) : (getBody || { message: text })

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify(bodyData),
        signal: abortController.signal,
      })

      if (!response.ok) {
        const error = new Error(`HTTP ${response.status}: ${response.statusText}`)
        error.response = response
        if (onError) onError(error)
        status.value = 'error'
        return
      }

      status.value = 'streaming'
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let accumulatedText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })

        // SSE 格式：按空行分割事件
        const events = buffer.split('\n\n')
        buffer = events.pop() || ''

        for (const event of events) {
          const trimmedEvent = event.trim()
          if (!trimmedEvent) continue

          // 提取 data: 行
          const lines = trimmedEvent.split('\n')
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            
            const jsonStr = line.slice(6).trim()
            if (!jsonStr) continue

            try {
              const data = JSON.parse(jsonStr)

              // 处理不同类型的 SSE 事件
              if (data.type === 'text-delta' && data.delta) {
                accumulatedText += data.delta
              } else if (data.type === 'start' && data.messageId) {
                // 更新 assistant message id
                const msgIdx = messages.value.findIndex(m => m.id === assistantMessage.id)
                if (msgIdx !== -1) {
                  const updated = [...messages.value]
                  updated[msgIdx].id = data.messageId
                  messages.value = updated
                }
              } else if (data.type === 'finish' || data.type === 'text-end') {
                // 流结束或文本结束
                continue
              }

              // 更新消息内容
              const updatedMessages = [...messages.value]
              const lastMsg = updatedMessages[updatedMessages.length - 1]
              if (lastMsg && lastMsg.role === 'assistant') {
                lastMsg.content = accumulatedText
                messages.value = updatedMessages
              }
            } catch (e) {
              console.warn('Failed to parse SSE data:', jsonStr, e)
            }
          }
        }
      }

      status.value = 'ready'

      if (onFinish) {
        onFinish({
          message: assistantMessage,
          headers: response.headers,
        })
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        status.value = 'ready'
        return
      }
      console.error('Chat error:', error)
      if (onError) onError(error)
      status.value = 'error'
    }
  }

  function stop() {
    if (abortController) {
      abortController.abort()
      abortController = null
      status.value = 'ready'
    }
  }

  function setMessages(newMessages) {
    messages.value = newMessages
  }

  function clearMessages() {
    messages.value = []
  }

  return {
    messages,
    status,
    sendMessage,
    stop,
    setMessages,
    clearMessages,
  }
}
