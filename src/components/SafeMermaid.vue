<template>
  <div ref="containerRef" class="mermaid-container"></div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import mermaid from 'mermaid'

const props = defineProps({
  chart: { type: String, required: true }
})

const containerRef = ref(null)
const idRef = ref(`mermaid-${Math.random().toString(36).substring(2, 9)}`)

// 初始化配置
mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
  fontFamily: 'system-ui',
})

async function renderChart() {
  if (!containerRef.current || !props.chart) return
  
  // 清除之前的内容
  containerRef.value.innerHTML = ''
  
  try {
    const { svg } = await mermaid.render(idRef.value, props.chart)
    if (containerRef.value) {
      containerRef.value.innerHTML = svg
    }
  } catch (err) {
    console.error('Mermaid render error:', err)
    if (containerRef.value) {
      containerRef.value.innerHTML = `<pre class="mermaid-error">图表渲染失败: ${err.message}</pre>`
    }
  }
}

watch(() => props.chart, renderChart, { immediate: true })

onMounted(() => {
  renderChart()
})
</script>
