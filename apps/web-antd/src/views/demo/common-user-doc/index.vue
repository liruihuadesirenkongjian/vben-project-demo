<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import { Button } from 'ant-design-vue';

import { CodeBlock } from '#/components/code-block';

const router = useRouter();

// 导航列表
const navItems = ref([
  { id: 'overview', title: '概述' },
  { id: 'table-config', title: '表格配置' },
  { id: 'cell-render', title: '单元格渲染' },
  { id: 'permissions', title: '权限控制' },
  { id: 'form-config', title: '表单配置' },
  { id: 'toolbar', title: '工具栏功能' },
  { id: 'modal', title: '弹窗组件' },
  { id: 'import-export', title: '导入导出' },
]);

// 滚动到指定位置
const scrollToSection = (id: string) => {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
};

// 监听滚动，更新当前激活的导航项
const activeNav = ref('overview');
const showBackTop = ref(false);

onMounted(() => {
  const docMain = document.querySelector('.doc-main');
  if (docMain) {
    docMain.addEventListener('scroll', handleScroll);
  }
});

const handleScroll = () => {
  const docMain = document.querySelector('.doc-main') as HTMLElement;
  if (!docMain) return;

  // 更新激活的导航项
  const scrollPosition = docMain.scrollTop + 100;
  for (const item of navItems.value) {
    const element = document.getElementById(item.id);
    if (element) {
      const { offsetTop, offsetHeight } = element;
      if (
        scrollPosition >= offsetTop &&
        scrollPosition < offsetTop + offsetHeight
      ) {
        activeNav.value = item.id;
        break;
      }
    }
  }

  // 控制回到顶部按钮显示
  showBackTop.value = docMain.scrollTop > 200;
};

// 回到顶部
const scrollToTop = () => {
  const docMain = document.querySelector('.doc-main') as HTMLElement;
  if (docMain) {
    docMain.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

// 权限控制示例代码
const permissionCode = `// 模板中的权限控制示例
<MenuItem
  v-access="[
    'ratingEvaluation:enterpriseClassification:approve',
  ]"
  @click="onAudit(row)"
>
  审核
</MenuItem>

<MenuItem
  v-access="['ratingEvaluation:enterpriseClassification:sure']"
  @click="onAffirm(row)"
>
  确认
</MenuItem>`;

// 表格列配置示例代码
const tableColumnsCode = `// 表格列配置示例
export function useColumns(callBack: any) {
  return [
    {
      title: '全选',
      type: 'checkbox',
      width: 100,
      treeNode: true,
      fixed: 'left',
    },
    { type: 'seq', width: 70, fixed: 'left' },
    {
      field: 'title',
      fixed: 'left',
      title: '预案名称',
      sortable: true,
      cellRender: {
        name: 'CellLink',
        props: {
          onClick: callBack,
        },
      },
    },
    // 更多列配置...
  ];
}`;

// 单元格渲染示例代码
const cellRenderCode = `// 单元格渲染示例
{
  field: 'status',
  title: '审核状态',
  filters: [
    { label: '已完成', value: 4 },
    { label: '改造中', value: 1 },
    { label: '预拨付待审批', value: 2 },
  ],
  cellRender: {
    name: 'CellBadge',
    options: [
      { color: 'blue', value: 1, label: '改造中' },
      { color: 'green', value: 2, label: '预拨付待审批' },
      { color: 'yellow', value: 3, label: '预验收待审批' },
      { color: 'orange', value: 4, label: '已完成' },
      { color: 'pink', value: 5, label: '预拨付已拒绝' },
      { color: 'purple', value: 6, label: '预验收已拒绝' },
    ],
  },
}

// 开关渲染示例
{
  field: 'switch',
  title: '状态',
  cellRender: {
    name: 'VxeSwitch',
    props: {
      onChange: callBack,
    },
  },
}`;

// 表单配置示例代码
const formConfigCode = `// 列表搜索表单配置
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'enterpriseName',
      label: '企业名称',
    },
    {
      component: 'Cascader',
      fieldName: 'areaCode',
      label: '所属区域',
      componentProps: {
        allowClear: true,
        placeholder: '请选择',
        showSearch: true,
        options: cityCounty,
        displayRender: (info: any) => {
          const { labels } = info;
          return labels.join(' - ');
        },
      },
    },
    // 更多表单配置...
  ];
}`;

// 工具栏功能示例代码
const toolbarCode = `// 工具栏功能示例
<template #toolbar-tools>
  <Space>
    <Button type="primary" @click="downloadTemplate"> 下载模版 </Button>
    <Button type="primary" @click="onTolead"> 导入数据(弹窗式) </Button>
    <Button type="primary" @click="importFiles">
      导入数据(按钮式)
    </Button>
    <Button type="primary" @click="exportFiles"> 导出数据 </Button>
    <Button type="primary" @click="onCreate"> 新增企业定级评测 </Button>
    <Button type="primary" @click="allRemove"> 批量删除 </Button>
  </Space>
</template>`;

// 弹窗组件示例代码
const modalCode = `// 弹窗组件示例
const [FormModal, formDrawerApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

// 打开弹窗
function onCreate() {
  formDrawerApi.setState({ title: '新增' }).setData({}).open();
}

function onEdit(row: any) {
  formDrawerApi.setState({ title: '编辑' }).setData(row).open();
}

function onView(row: any) {
  formDrawerApi
    .setState({ title: '查看' })
    .setData({ ...row, isView: true })
    .open();
}`;

// 导入导出示例代码
const importExportCode = `// 导入功能示例
const importExcelRef = ref<any>();
const onTolead = async () => {
  importExcelRef.value.open();
};

const importFiles = async () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.xlsx,.xls';
  input.addEventListener('change', async () => {
    const file = input.files && input.files[0];
    if (!file) return;
    try {
      // await importExcel(file);
      message.success('导入成功');
      gridApi.query();
    } catch {
      message.error('导入失败');
    }
  });
  input.click();
};

// 导出功能示例
const exportFiles = async () => {
  try {
    // const param: any = gridApi.formApi.getValues();
    // const res = await exportPosition({ name: param.name });
    message.success('导出成功');
    // downloadExcel(res, table_title.value);
  } catch (error) {
    console.warn(error);
  }
};`;
</script>

<template>
  <div class="common-user-doc">
    <div class="doc-header">
      <h1>常用页面使用文档</h1>
      <Button type="primary" @click="router.push('/demo/common-user')">
        回到功能页面
      </Button>
    </div>

    <div class="doc-content">
      <!-- 左侧导航 -->
      <div class="doc-nav">
        <ul>
          <li
            v-for="item in navItems"
            :key="item.id"
            :class="{ active: activeNav === item.id }"
            @click="scrollToSection(item.id)"
          >
            {{ item.title }}
          </li>
        </ul>
      </div>

      <!-- 右侧内容 -->
      <div class="doc-main">
        <!-- 概述 -->
        <section id="overview">
          <h2>概述</h2>
          <p>
            常用页面组件是一个集成了表格、表单、弹窗等功能的综合页面解决方案，适用于企业管理系统中的各种数据管理场景。
          </p>
          <p>主要功能包括：</p>
          <ul>
            <li>表格数据展示与分页</li>
            <li>高级搜索表单</li>
            <li>单元格自定义渲染</li>
            <li>权限控制</li>
            <li>新增/编辑/查看/删除操作</li>
            <li>导入导出功能</li>
            <li>批量操作</li>
          </ul>
        </section>

        <!-- 表格配置 -->
        <section id="table-config">
          <h2>表格配置</h2>
          <p>表格配置通过 useColumns 函数定义，支持多种列类型和配置选项。</p>
          <CodeBlock language="typescript" :code="tableColumnsCode" />
        </section>

        <!-- 单元格渲染 -->
        <section id="cell-render">
          <h2>单元格渲染</h2>
          <p>
            通过 cellRender
            属性可以自定义单元格的渲染方式，支持多种内置渲染组件。
          </p>
          <CodeBlock language="typescript" :code="cellRenderCode" />
        </section>

        <!-- 权限控制 -->
        <section id="permissions">
          <h2>权限控制</h2>
          <p>使用 v-access 指令可以根据用户权限控制按钮的显示与隐藏。</p>
          <CodeBlock language="vue" :code="permissionCode" />
        </section>

        <!-- 表单配置 -->
        <section id="form-config">
          <h2>表单配置</h2>
          <p>
            搜索表单通过 useGridFormSchema
            函数定义，支持多种表单组件和依赖关系。
          </p>
          <CodeBlock language="typescript" :code="formConfigCode" />
        </section>

        <!-- 工具栏功能 -->
        <section id="toolbar">
          <h2>工具栏功能</h2>
          <p>
            工具栏包含了各种操作按钮，如下载模板、导入数据、导出数据、新增、批量删除等。
          </p>
          <CodeBlock language="vue" :code="toolbarCode" />
        </section>

        <!-- 弹窗组件 -->
        <section id="modal">
          <h2>弹窗组件</h2>
          <p>
            使用 useVbenModal 可以创建各种类型的弹窗，如新增、编辑、查看等。
          </p>
          <CodeBlock language="typescript" :code="modalCode" />
        </section>

        <!-- 导入导出 -->
        <section id="import-export">
          <h2>导入导出</h2>
          <p>支持Excel文件的导入和导出功能。</p>
          <CodeBlock language="typescript" :code="importExportCode" />
        </section>

        <!-- 回到顶部按钮 -->
        <div v-if="showBackTop" class="back-top-btn" @click="scrollToTop">
          ↑
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.common-user-doc {
  padding: 24px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.doc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e8e8e8;
}

.doc-header h1 {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.doc-content {
  display: flex;
  gap: 24px;
  height: calc(100vh - 160px); /* 计算高度，减去头部高度 */
}

.doc-nav {
  width: 200px;
  background-color: #fff;
  border-radius: 8px;
  padding: 16px;
  position: sticky;
  top: 24px;
  height: fit-content;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
  overflow-y: auto;
  max-height: 100%;
}

.doc-nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.doc-nav li {
  padding: 12px 16px;
  margin-bottom: 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.doc-nav li:hover {
  background-color: #f0f0f0;
}

.doc-nav li.active {
  background-color: #1890ff;
  color: #fff;
}

.doc-main {
  flex: 1;
  background-color: #fff;
  border-radius: 8px;
  padding: 32px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
  overflow-y: auto;
  height: 100%;
  position: relative;
}

/* 自定义回到顶部按钮样式 */
.back-top-btn {
  width: 60px;
  height: 60px;
  line-height: 60px;
  border-radius: 50%;
  background-color: #1890ff;
  color: white;
  text-align: center;
  font-size: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  transition: all 0.3s ease;
  position: fixed;
  bottom: 40px;
  right: 40px;
  z-index: 1000;
}

.back-top-btn:hover {
  background-color: #40a9ff;
  transform: scale(1.1);
}

.doc-main section {
  margin-bottom: 48px;
  scroll-margin-top: 80px;
}

.doc-main h2 {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid #1890ff;
}

.doc-main p {
  margin-bottom: 16px;
  line-height: 1.6;
}

.doc-main ul {
  margin-bottom: 16px;
  padding-left: 24px;
}

.doc-main li {
  margin-bottom: 8px;
}
</style>
