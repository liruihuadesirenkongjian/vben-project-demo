<script lang="ts" setup>
import CodeBlock from './index.vue';

// Props
const props = defineProps({
  // 模板代码
  templateCode: {
    type: String,
    default: DEFAULT_TEMPLATE_CODE,
  },
  // 模板语言
  templateLanguage: {
    type: String,
    default: 'vue',
  },
  // 配置代码
  configCode: {
    type: String,
    default: DEFAULT_CONFIG_CODE,
  },
  // 配置语言
  configLanguage: {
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
const DEFAULT_TEMPLATE_CODE = `<template>
  <div class="user-management">
    <h1>用户管理系统</h1>
    <a-button type="primary" @click="handleAddUser">
      添加用户
    </a-button>
    <a-table :columns="columns" :data-source="users" row-key="id">
      <template #operation="{ record }">
        <a-button size="small" @click="handleEditUser(record)">
          编辑
        </a-button>
        <a-button size="small" danger @click="handleDeleteUser(record.id)">
          删除
        </a-button>
      </template>
    </a-table>
  </div>
</template>`;

const DEFAULT_CONFIG_CODE = `// 表格列配置
const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
  },
  {
    title: '姓名',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '邮箱',
    dataIndex: 'email',
    key: 'email',
  },
  {
    title: '操作',
    key: 'operation',
    scopedSlots: { customRender: 'operation' },
  },
];

// 用户数据
const users = [
  { id: 1, name: '张三', email: 'zhangsan@example.com' },
  { id: 2, name: '李四', email: 'lisi@example.com' },
  { id: 3, name: '王五', email: 'wangwu@example.com' },
];

// 处理添加用户
function handleAddUser() {
  console.log('添加用户');
}

// 处理编辑用户
function handleEditUser(user) {
  console.log('编辑用户:', user);
}

// 处理删除用户
function handleDeleteUser(id) {
  console.log('删除用户:', id);
}`;
</script>

<template>
  <div class="code-block-group">
    <!-- 模板代码块 -->
    <div v-if="templateCode" class="code-block-item">
      <div class="code-block-title">模板</div>
      <CodeBlock
        :code="templateCode"
        :language="props.templateLanguage"
        :default-expanded="defaultExpanded"
      />
    </div>
    <!-- 配置代码块 -->
    <div v-if="configCode" class="code-block-item">
      <div class="code-block-title">配置</div>
      <CodeBlock
        :code="configCode"
        :language="configLanguage"
        :default-expanded="defaultExpanded"
      />
    </div>
  </div>
</template>

<style scoped>
.code-block-group {
  margin: 16px 0;
}

.code-block-item {
  margin-bottom: 16px;
}

.code-block-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #333;
}
</style>
