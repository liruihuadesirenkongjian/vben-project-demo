export { default as CodeBlockGroup } from './CodeBlockGroup.vue';
export { default as CodeBlock, default } from './index.vue';
export const DEFAULT_CODE = `// TypeScript 测试代码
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
// 默认测试代码
export const DEFAULT_TEMPLATE_CODE = `<template>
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

export const DEFAULT_CONFIG_CODE = `// 表格列配置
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
