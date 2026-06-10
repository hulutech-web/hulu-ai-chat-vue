<template>
  <div ref="containerRef" class="message-text markdown-body" v-html="renderedHtml"></div>
</template>

<script setup>
import { computed, nextTick, watch, ref } from 'vue'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import mermaid from 'mermaid'

const props = defineProps({
  content: { type: String, default: '' }
})

const containerRef = ref(null)

mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
  fontFamily: 'system-ui',
})

function fixPieChartJSONToMermaid(codeText) {
  const regex = /pieChart\s*\n?(\{[\s\S]*?\n\})/
  const match = codeText.match(regex)
  if (!match) return codeText
  try {
    const jsonStr = match[1]
    const data = JSON.parse(jsonStr)
    const title = data.title || '统计图'
    const datasets = data.dataSets || []
    if (datasets.length === 0) return codeText
    const labels = datasets[0].label || []
    const values = datasets[0].data || []
    if (labels.length === 0 || values.length === 0) return codeText
    let mermaidCode = `pie title ${title}\n`
    for (let i = 0; i < labels.length; i++) {
      mermaidCode += `    "${labels[i]}" : ${values[i]}\n`
    }
    return mermaidCode
  } catch (e) {
    console.error('修复 Mermaid 饼图失败:', e)
    return codeText
  }
}

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  highlight: function (str, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return '<pre class="hljs"><code>' + hljs.highlight(str, { language: lang, ignoreIllegals: true }).value + '</code></pre>'
      } catch (__) {}
    }
    return '<pre class="hljs"><code>' + md.utils.escapeHtml(str) + '</code></pre>'
  }
})

// 重写代码块渲染，将 mermaid 和 markdown 代码块标记为特殊类型
const defaultCodeBlock = md.renderer.rules.fence || function(tokens, idx, options, env, self) {
  return self.renderToken(tokens, idx, options)
}

md.renderer.rules.fence = function(tokens, idx, options, env, self) {
  const token = tokens[idx]
  const lang = token.info.trim()
  const code = token.content
  
  if (lang === 'mermaid') {
    const fixedChart = fixPieChartJSONToMermaid(code)
    const id = `mermaid-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
    return `<div class="mermaid-wrapper" data-chart="${encodeURIComponent(fixedChart)}" data-id="${id}"><div id="${id}"></div></div>`
  }
  
  if (lang === 'markdown') {
    // 递归渲染 markdown 代码块
    const innerHtml = md.render(code)
    return `<div class="markdown-inner">${innerHtml}</div>`
  }
  
  // 普通代码块使用默认高亮
  return defaultCodeBlock(tokens, idx, options, env, self)
}

const renderedHtml = computed(() => {
  if (!props.content) return ''
  return md.render(props.content)
})

// 渲染 Mermaid 图表
async function renderMermaidDiagrams() {
  await nextTick()
  
  if (!containerRef.value) return
  
  const wrappers = containerRef.value.querySelectorAll('.mermaid-wrapper')
  for (const wrapper of wrappers) {
    const chartId = wrapper.dataset.id
    const chartCode = decodeURIComponent(wrapper.dataset.chart)
    const target = document.getElementById(chartId)
    
    if (!target || target.querySelector('svg') || target.querySelector('.mermaid-error')) continue
    
    try {
      const renderId = `mrd-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`
      const { svg } = await mermaid.render(renderId, chartCode)
      target.innerHTML = svg
    } catch (err) {
      console.error('Mermaid render error:', err)
      target.innerHTML = `<pre class="mermaid-error">图表渲染失败: ${err.message}</pre>`
    }
  }
}

watch(() => props.content, renderMermaidDiagrams, { immediate: true })
</script>
