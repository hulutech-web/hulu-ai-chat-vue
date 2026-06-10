import { ref, onMounted, onUnmounted } from 'vue'

export function useDraggable() {
  // 默认位置：窗口右下角
  const defaultPosition = {
    x: window.innerWidth - 400,
    y: window.innerHeight - 620
  }

  const position = ref({ ...defaultPosition })

  // 加载保存的位置
  try {
    const saved = localStorage.getItem('ai-assistant-position')
    if (saved) {
      const parsed = JSON.parse(saved)
      const maxX = window.innerWidth - 100
      const maxY = window.innerHeight - 100
      position.value = {
        x: Math.min(Math.max(parsed.x, 0), maxX),
        y: Math.min(Math.max(parsed.y, 0), maxY)
      }
    }
  } catch (e) {
    console.error('Failed to load position:', e)
  }

  const isDragging = ref(false)
  const dragStart = { x: 0, y: 0 }
  const startPosition = { x: 0, y: 0 }
  const elementRef = ref(null)

  const handleMouseMove = (e) => {
    if (!isDragging.value) return

    const dx = e.clientX - dragStart.x
    const dy = e.clientY - dragStart.y

    let newX = startPosition.x + dx
    let newY = startPosition.y + dy

    const elementWidth = elementRef.value?.offsetWidth || 380
    const elementHeight = elementRef.value?.offsetHeight || 600
    newX = Math.min(Math.max(newX, 0), window.innerWidth - elementWidth)
    newY = Math.min(Math.max(newY, 0), window.innerHeight - elementHeight)

    position.value = { x: newX, y: newY }
  }

  const handleMouseUp = () => {
    if (isDragging.value) {
      isDragging.value = false
      localStorage.setItem('ai-assistant-position', JSON.stringify(position.value))
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }

  const handleMouseDown = (e) => {
    // 只在 header 区域拖动
    const isHeader = e.target.closest('.drag-handle')
    if (!isHeader) return

    e.preventDefault()
    isDragging.value = true
    dragStart.x = e.clientX
    dragStart.y = e.clientY
    startPosition.x = position.value.x
    startPosition.y = position.value.y

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }

  const handleResize = () => {
    if (elementRef.value) {
      const elementWidth = elementRef.value.offsetWidth
      const elementHeight = elementRef.value.offsetHeight
      position.value = {
        x: Math.min(position.value.x, window.innerWidth - elementWidth),
        y: Math.min(position.value.y, window.innerHeight - elementHeight)
      }
    }
  }

  onMounted(() => {
    window.addEventListener('resize', handleResize)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    window.removeEventListener('mousemove', handleMouseMove)
    window.removeEventListener('mouseup', handleMouseUp)
  })

  return { position, isDragging, elementRef, handleMouseDown }
}
