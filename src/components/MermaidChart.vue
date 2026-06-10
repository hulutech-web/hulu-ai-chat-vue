<template>
  <div ref="containerRef" class="mermaid-container"></div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import mermaid from 'mermaid'

mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
  fontFamily: 'system-ui',
})

const props = defineProps({
  chart: {
    type: String,
    required: true,
  },
})

const containerRef = ref(null)
const idRef = ref(`mermaid-${Math.random().toString(36).substr(2, 9)}`)

async function renderChart(chart) {
  if (!containerRef.value || !chart) return

  containerRef.value.innerHTML = ''
  try {
    const { svg } = await mermaid.render(idRef.value, chart)
    if (containerRef.value) {
      containerRef.value.innerHTML = svg
    }
  } catch (err) {
    console.error('Mermaid render error:', err)
    containerRef.value.innerHTML = `<pre class="mermaid-error">图表渲染失败: ${err.message}</pre>`
  }
}

watch(() => props.chart, (newChart) => {
  renderChart(newChart)
}, { immediate: true })
</script>

<style scoped>
.mermaid-container {
  background: #f9fafb;
  padding: 16px;
  border-radius: 12px;
  margin: 8px 0;
  overflow-x: auto;
  text-align: center;
}

.mermaid-container svg {
  max-width: 100%;
  height: auto;
}

.mermaid-error {
  color: #ef4444;
  background: #fee2e2;
  padding: 8px;
  border-radius: 8px;
  font-size: 13px;
}
</style>
