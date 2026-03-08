<script lang="ts" setup>
import { computed, h, onMounted, ref } from 'vue';

import { DownOutlined } from '@vben/icons';

import { Button, message } from 'ant-design-vue';
import { codeToHtml } from 'shiki';

// Props
const props = defineProps({
  // 代码内容
  code: {
    type: String,
    default: DEFAULT_CODE,
  },
  // 语言
  language: {
    type: String,
    default: 'ts',
  },
  // 是否默认展开
  defaultExpanded: {
    type: Boolean,
    default: true,
  },
});

// 默认测试代码
const DEFAULT_CODE = `// TypeScript 测试代码
interface User {
  id: number;
  name: string;
  email: string;
}

class UserService {
  private users: User[] = [];

  constructor() {
    this.users = [
      { id: 1, name: '张三', email: 'zhangsan@example.com' },
      { id: 2, name: '李四', email: 'lisi@example.com' },
    ];
  }

  // 获取所有用户
  getUsers(): User[] {
    return this.users;
  }

  // 根据 ID 获取用户
  getUserById(id: number): User | undefined {
    return this.users.find(user => user.id === id);
  }

  // 添加新用户
  addUser(user: Omit<User, 'id'>): User {
    const newUser: User = {
      ...user,
      id: this.users.length + 1,
    };
    this.users.push(newUser);
    return newUser;
  }
}

// 使用示例
const userService = new UserService();
const users = userService.getUsers();
console.log('所有用户:', users);

const newUser = userService.addUser({
  name: '王五',
  email: 'wangwu@example.com',
});
console.log('新添加的用户:', newUser);`;

// 响应式数据
const isExpanded = ref(props.defaultExpanded);
const copySuccess = ref(false);
const highlightedCode = ref('');

// 缓存变量：标记 Clipboard API 是否可用
let isClipboardApiAvailable: boolean | null = null;

// 计算属性
const lineCount = computed(() => {
  return props.code.split('\n').length;
});

// 方法
const handleCopy = async () => {
  try {
    // 检查 Clipboard API 是否可用（使用缓存结果）
    if (isClipboardApiAvailable === null) {
      // 首次检查
      try {
        if (navigator.clipboard && window.isSecureContext) {
          // 测试 Clipboard API 是否真的可用
          await navigator.clipboard.writeText('');
          isClipboardApiAvailable = true;
        } else {
          isClipboardApiAvailable = false;
        }
      } catch {
        // 任何错误都表示不可用
        isClipboardApiAvailable = false;
      }
    }

    // 根据缓存结果选择复制方法
    if (isClipboardApiAvailable) {
      // 使用现代的 Clipboard API
      await navigator.clipboard.writeText(props.code);
      copySuccess.value = true;
      message.success('复制成功');
      setTimeout(() => {
        copySuccess.value = false;
      }, 2000);
    } else {
      // 使用兼容方案：传统的 document.execCommand('copy')
      handleCopyWithFallback();
    }
  } catch (error) {
    console.error('复制失败:', error);
    message.error('复制失败，请手动复制');
  }
};

// 兼容方案：使用传统的 document.execCommand('copy')
const handleCopyWithFallback = () => {
  try {
    // 错误预处理：检查代码是否为空
    if (!props.code) {
      message.warning('没有可复制的内容');
      return;
    }

    const textArea = document.createElement('textarea');
    textArea.value = props.code;
    // 设置样式使其不可见
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    textArea.style.width = '2em';
    textArea.style.height = '2em';
    textArea.style.padding = '0';
    textArea.style.border = 'none';
    textArea.style.outline = 'none';
    textArea.style.boxShadow = 'none';
    textArea.style.background = 'transparent';

    document.body.append(textArea);

    // 错误预处理：检查元素是否成功添加
    if (!document.body.contains(textArea)) {
      throw new Error('无法创建临时元素');
    }

    textArea.focus();
    textArea.select();

    // 错误预处理：检查是否成功选中
    const selection = document.getSelection();
    if (!selection || selection.toString() !== props.code) {
      throw new Error('无法选中文本');
    }

    try {
      const successful = document.execCommand('copy');
      if (successful) {
        copySuccess.value = true;
        message.success('复制成功');
        setTimeout(() => {
          copySuccess.value = false;
        }, 2000);
      } else {
        throw new Error('复制命令执行失败');
      }
    } catch (error) {
      console.error('兼容方案复制失败:', error);
      message.error('复制失败，请手动复制');
    } finally {
      if (document.body.contains(textArea)) {
        textArea.remove();
      }
    }
  } catch (error) {
    console.error('兼容方案初始化失败:', error);
    message.error('复制失败，请手动复制');
  }
};

// 生命周期
onMounted(async () => {
  try {
    // 确保语言参数有效
    const lang = props.language || 'ts';
    // 使用 Shiki 进行语法高亮
    highlightedCode.value = await codeToHtml(props.code, {
      lang,
      theme: 'github-dark',
    });
  } catch (error) {
    console.error('语法高亮失败:', error);
    highlightedCode.value = props.code;
  }
});
</script>

<template>
  <div class="code-block-wrapper">
    <!-- 代码块头部 -->
    <div class="code-block-header">
      <!-- 语言标识 -->
      <div class="code-block-language">{{ language }}</div>
      <!-- 操作按钮 -->
      <div class="code-block-actions">
        <!-- 展开/收起按钮 -->
        <Button
          size="small"
          type="text"
          @click="isExpanded = !isExpanded"
          :icon="isExpanded ? h(DownOutlined) : h(DownOutlined)"
        >
          {{ isExpanded ? '收起' : '展开' }}
        </Button>
        <!-- 复制按钮 -->
        <Button
          size="small"
          type="text"
          @click="handleCopy"
          :icon="copySuccess ? h(DownOutlined) : h(DownOutlined)"
        >
          {{ copySuccess ? '已复制' : '复制' }}
        </Button>
      </div>
    </div>
    <!-- 代码块内容 -->
    <div
      class="code-block-content"
      :class="{ 'code-block-collapsed': !isExpanded }"
    >
      <!-- 行号 -->
      <div class="code-block-line-numbers">
        <div v-for="i in lineCount" :key="i" class="code-block-line-number">
          {{ i }}
        </div>
      </div>
      <!-- 代码 -->
      <pre class="code-block-pre">
        <code 
          class="code-block-code"
          v-html="highlightedCode"
        ></code>
      </pre>
    </div>
  </div>
</template>

<style scoped>
.code-block-wrapper {
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  overflow: hidden;
  margin: 16px 0;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.code-block-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background-color: #fafafa;
  border-bottom: 1px solid #e8e8e8;
}

.code-block-language {
  font-size: 12px;
  color: #999;
  font-weight: 500;
}

.code-block-actions {
  display: flex;
  gap: 8px;
}

.code-block-content {
  display: flex;
  min-height: 100px;
  max-height: none;
  height: auto;
  overflow: auto;
  transition: all 0.3s ease;
}

.code-block-collapsed {
  max-height: 200px;
  overflow: hidden;
}

.code-block-line-numbers {
  background-color: #fafafa;
  padding: 16px 8px;
  border-right: 1px solid #e8e8e8;
  user-select: none;
}

.code-block-line-number {
  font-size: 14px;
  color: #999;
  line-height: 1.5;
  text-align: right;
}

.code-block-pre {
  margin: 0;
  padding: 16px;
  flex: 1;
  background-color: #fafafa;
  overflow: auto;
}

.code-block-code {
  font-size: 14px;
  line-height: 1.5;
  white-space: pre;
}

/* 自定义滚动条 */
.code-block-content::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.code-block-content::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.code-block-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.code-block-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
