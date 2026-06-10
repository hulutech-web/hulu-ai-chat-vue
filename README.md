# Hulu AI Chat Vue

Hulu AI 聊天组件的 Vue 3 版本，支持流式对话、Markdown 渲染、Mermaid 图表渲染等功能。

## 功能特性

- **流式对话**：支持 SSE 流式数据传输，实时显示 AI 回复
- **Markdown 渲染**：支持 GFM 表格、代码块高亮、链接等
- **Mermaid 图表**：支持饼图、流程图、时序图等多种图表渲染
- **可拖拽窗口**：支持小窗口拖拽，默认位于右下角
- **全屏模式**：支持全屏展开聊天窗口
- **组件化设计**：支持通过 props 传递 headers 和 API 地址

## 安装

```bash
pnpm install
```

## 开发

```bash
pnpm dev
```

## 构建

```bash
pnpm build
```

## 使用方式

```vue
<template>
  <AiChatWidget :headers="headers" :url="apiUrl" />
</template>

<script setup>
import { AiChatWidget } from 'hulu-ai-chat-vue'

const headers = {
  'Authorization': 'Bearer your-token'
}

const apiUrl = 'https://your-api.com/chat'
</script>
```

## Props

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| headers | Object | 否 | 请求头信息 |
| url | String | 是 | API 地址 |

## 技术栈

- Vue 3 (Composition API)
- Vite
- markdown-it
- mermaid
- highlight.js

## License

MIT
