# 富文本编辑器组件操作手册
## 组件介绍
富文本编辑器组件（RichTextEditor）是一个基于 wangEditor 的 Vue 3 组件，提供完整的富文本编辑功能，支持图片上传、内容格式化、样式定制等特性。该组件采用 Vue 3 组合式 API 实现，支持 TypeScript 类型定义，可轻松集成到各种 Vue 项目中。
  #### 基本引入
```js

<template>
  <div>
    <RichTextEditor v-model="content" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import RichTextEditor from '@/components/rich-text/index.vue';

const content = ref('');
</script>
```
#### 完整示例配置
```js
<template>
  <div>
    <RichTextEditor
      v-model="content"
      :height="'600px'"
      :placeholder="'请输入详细内容...'"
      :disabled="false"
      :toolbar-config="toolbarConfig"
      :editor-config="editorConfig"
      :upload-config="uploadConfig"
      @change="handleContentChange"
      @focus="handleFocus"
      @blur="handleBlur"
      @ready="handleEditorReady"
      @error="handleError"
    />
    <button @click="clearEditor">清空内容</button>
    <button @click="getPlainText">获取纯文本</button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import RichTextEditor from '@/components/rich-text/index.vue';
import type { Ref } from 'vue';

// 编辑器内容
const content = ref('');

// 编辑器实例引用
const editorInstance = ref<any>(null);

// 工具栏配置
const toolbarConfig = {
  excludeKeys: ['fullScreen', 'group-video', 'insertLink'] // 排除不需要的功能
};

// 编辑器配置
const editorConfig = {
  placeholder: '请输入内容...',
  fontSizeList: ['12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px']
};

// 上传配置
const uploadConfig = {
  server: '/api/upload/image',
  fieldName: 'file',
  maxSize: 10 * 1024 * 1024, // 10MB
  withCredentials: true,
  headers: {
    Authorization: 'Bearer your-token-here'
  }
};

// 内容变化处理
const handleContentChange = (value: string) => {
  console.log('Content changed:', value);
};

// 焦点事件处理
const handleFocus = (editor: any) => {
  console.log('Editor focused');
};

// 失焦事件处理
const handleBlur = (editor: any) => {
  console.log('Editor blurred');
};

// 编辑器就绪处理
const handleEditorReady = (editor: any) => {
  editorInstance.value = editor;
  console.log('Editor is ready');
};

// 错误处理
const handleError = (error: Error) => {
  console.error('Editor error:', error);
};

// 清空编辑器内容
const clearEditor = () => {
  if (editorInstance.value) {
    editorInstance.value.clearContent();
  }
};

// 获取纯文本内容
const getPlainText = () => {
  if (editorInstance.value) {
    const plainText = editorInstance.value.getText();
    console.log('Plain text:', plainText);
  }
};
</script>
```

## 组件属性（Props）
![alt text](image.png)
### uploadConfig 详细配置
![alt text](image-1.png)

## 组件事件（Emits）
![alt text](image-2.png)

## 组件暴露方法
![alt text](image-3.png)
