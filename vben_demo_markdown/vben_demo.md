# Vben 框架文档

## 1. 项目概述

Vben 框架是一个基于 Vue 3 的企业级前端开发框架，采用模块化、组件化的设计理念，提供了丰富的 UI 组件和工具函数，旨在帮助开发者快速构建高质量的企业级应用。

### 主要特点

- 基于 Vue 3 + TypeScript
- 支持多种 UI 库（如 Ant Design Vue）
- 模块化设计，易于扩展
- 丰富的内置组件和工具函数
- 支持国际化
- 完善的权限管理

## 2. 适配器系统

适配器系统是 Vben 框架的核心特性之一，它允许框架支持多种 UI 库，同时提供统一的 API 接口，便于开发者在不同 UI 库之间切换。

### 2.1 组件适配器

组件适配器位于 `src/adapter/component/index.ts`，负责注册和管理所有 UI 组件。

```typescript
/**
 * 通用组件共同的使用的基础组件，原先放在 adapter/form 内部，限制了使用范围，这里提取出来，方便其他地方使用
 * 可用于 vben-form、vben-modal、vben-drawer 等组件使用,
 */

import type { Component } from 'vue';

import type { BaseFormComponentType } from '@vben/common-ui';
import type { Recordable } from '@vben/types';

import { defineAsyncComponent, defineComponent, h, ref } from 'vue';

import { ApiComponent, globalShareState, IconPicker } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { notification } from 'ant-design-vue';

// 异步导入 Ant Design Vue 组件
const AutoComplete = defineAsyncComponent(
  () => import('ant-design-vue/es/auto-complete'),
);
const Button = defineAsyncComponent(() => import('ant-design-vue/es/button'));
const Checkbox = defineAsyncComponent(
  () => import('ant-design-vue/es/checkbox'),
);
// ... 其他组件导入

// 为组件添加默认占位符
const withDefaultPlaceholder = <T extends Component>(
  component: T,
  type: 'input' | 'select',
  componentProps: Recordable<any> = {},
) => {
  return defineComponent({
    name: component.name,
    inheritAttrs: false,
    setup: (props: any, { attrs, expose, slots }) => {
      const placeholder = 
        props?.placeholder ||
        attrs?.placeholder ||
        $t(`ui.placeholder.${type}`);
      // 透传组件暴露的方法
      const innerRef = ref();
      expose(
        new Proxy(
          {},
          {
            get: (_target, key) => innerRef.value?.[key],
            has: (_target, key) => key in (innerRef.value || {}),
          },
        ),
      );
      return () =>
        h(
          component,
          { ...componentProps, placeholder, ...props, ...attrs, ref: innerRef },
          slots,
        );
    },
  });
};

// 组件类型定义
export type ComponentType =
  | 'ApiCascader'
  | 'ApiSelect'
  | 'ApiTreeSelect'
  | 'AutoComplete'
  | 'Cascader'
  | 'Checkbox'
  | 'CheckboxGroup'
  | 'DatePicker'
  | 'DefaultButton'
  | 'Divider'
  | 'IconPicker'
  | 'Input'
  | 'InputNumber'
  | 'InputPassword'
  | 'Mentions'
  | 'PrimaryButton'
  | 'Radio'
  | 'RadioGroup'
  | 'RangePicker'
  | 'Rate'
  | 'Select'
  | 'Space'
  | 'Switch'
  | 'Textarea'
  | 'TimePicker'
  | 'TreeSelect'
  | 'Upload'
  | BaseFormComponentType;

// 初始化组件适配器
async function initComponentAdapter() {
  const components: Partial<Record<ComponentType, Component>> = {
    // 注册组件
    ApiSelect: withDefaultPlaceholder(
      {
        ...ApiComponent,
        name: 'ApiSelect',
      },
      'select',
      {
        component: Select,
        loadingSlot: 'suffixIcon',
        visibleEvent: 'onDropdownVisibleChange',
        modelPropName: 'value',
      },
    ),
    ApiCascader: withDefaultPlaceholder(ApiComponent, 'select', {
      component: Cascader,
      fieldNames: { label: 'label', value: 'value', children: 'children' },
      loadingSlot: 'suffixIcon',
      modelPropName: 'value',
      optionsPropName: 'options',
      visibleEvent: 'onPopupVisibleChange',
    }),
    // ... 其他组件注册
  };

  // 将组件注册到全局共享状态中
  globalShareState.setComponents(components);

  // 定义全局共享状态中的消息提示
  globalShareState.defineMessage({
    // 复制成功消息提示
    copyPreferencesSuccess: (title, content) => {
      notification.success({
        description: content,
        message: title,
        placement: 'bottomRight',
      });
    },
  });
}

export { initComponentAdapter };
```

### 2.2 表单适配器

表单适配器位于 `src/adapter/form.ts`，负责配置表单组件的行为。

```typescript
import type {
  VbenFormSchema as FormSchema,
  VbenFormProps,
} from '@vben/common-ui';

import type { ComponentType } from './component';

import { setupVbenForm, useVbenForm as useForm, z } from '@vben/common-ui';
import { $t } from '@vben/locales';

async function initSetupVbenForm() {
  setupVbenForm<ComponentType>({
    config: {
      // ant design vue组件库默认都是 v-model:value
      baseModelPropName: 'value',

      // 一些组件是 v-model:checked 或者 v-model:fileList
      modelPropNameMap: {
        Checkbox: 'checked',
        Radio: 'checked',
        Switch: 'checked',
        Upload: 'fileList',
      },
    },
    defineRules: {
      // 输入项目必填国际化适配
      required: (value, _params, ctx) => {
        if (value === undefined || value === null || value.length === 0) {
          return $t('ui.formRules.required', [ctx.label]);
        }
        return true;
      },
      // 选择项目必填国际化适配
      selectRequired: (value, _params, ctx) => {
        if (value === undefined || value === null) {
          return $t('ui.formRules.selectRequired', [ctx.label]);
        }
        return true;
      },
    },
  });
}

const useVbenForm = useForm<ComponentType>;

export { initSetupVbenForm, useVbenForm, z };

export type VbenFormSchema = FormSchema<ComponentType>;
export type { VbenFormProps };
```

### 2.3 VXE表格适配器

VXE表格适配器位于 `src/adapter/vxe-table.ts`，负责配置 VXE 表格组件。

```typescript
import type { VxeTableGridOptions } from '@vben/plugins/vxe-table';

import { h } from 'vue';

import { SvgExcel, SvgFile, SvgPDF, SvgWord } from '@vben/icons';
import { setupVbenVxeTable, useVbenVxeGrid } from '@vben/plugins/vxe-table';
import { get } from '@vben/utils';

import { objectOmit } from '@vueuse/core';
import { Badge, Button, Image, Modal, Tag } from 'ant-design-vue';

import { $t } from '#/locales';

import { useVbenForm } from './form';

setupVbenVxeTable({
  configVxeTable: (vxeUI) => {
    vxeUI.setConfig({
      grid: {
        align: 'center',
        border: false,
        columnConfig: {
          resizable: true,
        },
        minHeight: 180,
        formConfig: {
          // 全局禁用vxe-table的表单配置，使用formOptions
          enabled: false,
        },
        proxyConfig: {
          autoLoad: true,
          response: {
            result: 'records',
            total: 'total',
            list: 'records',
          },
          showActiveMsg: true,
          showResponseMsg: false,
        },
        round: true,
        showOverflow: true,
        size: 'small',
      } as VxeTableGridOptions,
    });

    // 表格配置项可以用 cellRender: { name: 'Cell' },
    vxeUI.renderer.add('Cell', {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      renderTableDefault({ options, props }, { column, row }) {
        const value = get(row, column.field);
        const tagOptions = options ?? [
          { color: 'success', label: $t('common.enabled'), value: 1 },
          { color: 'error', label: $t('common.disabled'), value: 0 },
        ];
        const tagItem = tagOptions.find(
          (item) => String(item.value) === String(value),
        );
        return h('span', tagItem?.label);
      },
    });

    // 表格配置项可以用 cellRender: { name: 'CellTag' },
    vxeUI.renderer.add('CellTag', {
      renderTableDefault({ options, props }, { column, row }) {
        const value = get(row, column.field);
        const tagOptions = options ?? [
          { color: 'success', label: $t('common.enabled'), value: 1 },
          { color: 'error', label: $t('common.disabled'), value: 0 },
        ];
        const tagItem = tagOptions.find(
          (item) => String(item.value) === String(value),
        );
        return h(
          Tag,
          {
            ...props,
            ...objectOmit(tagItem ?? {}, ['label']),
          },
          { default: () => tagItem?.label ?? value },
        );
      },
    });

    // 表格配置项可以用 cellRender: { name: 'CellButtonAttachment' },
    vxeUI.renderer.add('CellButtonAttachment', {
      renderTableDefault(_renderOpts, params) {
        const { column, row } = params;
        const { props } = _renderOpts;

        // 将任意输入规范化为 URL 列表
        const toUrlList = (input: any): string[] => {
          // ... URL 规范化逻辑
        };

        // 获取文件扩展名
        const getExt = (url: any | string): string => {
          // ... 获取文件扩展名逻辑
        };

        // 判断文件是否可预览
        const isPreviewable = (ext: string): boolean => {
          return [
            'doc',
            'docx',
            'gif',
            'jpeg',
            'jpg',
            'pdf',
            'png',
            'svg',
            'webp',
            'xls',
            'xlsx',
          ].includes(ext);
        };

        // 处理附件查看和下载
        const handleAttachment = async (url: string) => {
          const ext = getExt(url);
          if (isPreviewable(ext)) {
            // 对于可预览的文件，显示预览模态框
            Modal.info({
              title: '预览',
              content: () => {
                // 根据文件类型渲染不同内容
                const renderPreviewContent = () => {
                  if (
                    ['gif', 'jpeg', 'jpg', 'png', 'svg', 'webp'].includes(ext)
                  ) {
                    // 图片类型使用Image组件
                    return h(Image, {
                      src: url,
                      style: {
                        maxWidth: '80%',
                        maxHeight: '250px',
                        objectFit: 'contain',
                        display: 'block',
                        margin: '0 auto',
                      },
                      preview: false,
                    });
                  } else if (['pdf'].includes(ext)) {
                    // PDF类型使用PDF图标
                    return h('div', {
                      style: {
                        fontSize: '80px',
                        color: '#1890ff',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '250px',
                      }
                    }, [h(SvgPDF)]);
                  } else if (['doc', 'docx'].includes(ext)) {
                    // Word类型使用Word图标
                    return h('div', {
                      style: {
                        fontSize: '80px',
                        color: '#217346',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '250px',
                      }
                    }, [h(SvgWord)]);
                  } else if (['xls', 'xlsx'].includes(ext)) {
                    // Excel类型使用Excel图标
                    return h('div', {
                      style: {
                        fontSize: '80px',
                        color: '#18a058',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '250px',
                      }
                    }, [h(SvgExcel)]);
                  } else {
                    // 其他类型使用文件图标
                    return h('div', {
                      style: {
                        fontSize: '80px',
                        color: '#666',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '250px',
                      }
                    }, [h(SvgFile)]);
                  }
                };

                return h('div', { style: { textAlign: 'center', padding: '20px 0' } }, [
                  renderPreviewContent(),
                  h(
                    'div',
                    { style: { marginTop: '16px', fontSize: '14px', color: '#666' } },
                    getFilenameFromUrl(url),
                  ),
                ]);
              },
              footer: () =>
                h('div', { class: 'text-right' }, [
                  h(
                    Button,
                    {
                      size: 'small',
                      onClick: () => {
                        // 查看：在新标签页中打开
                        openInNewTab(url);
                        Modal.destroyAll();
                      },
                      style: { marginRight: '8px' },
                    },
                    { default: () => '查看' },
                  ),
                  h(
                    Button,
                    {
                      size: 'small',
                      type: 'primary',
                      onClick: async () => {
                        // 下载：直接下载，不需要打开标签
                        await downloadAsBlob(url);
                        Modal.destroyAll();
                      },
                    },
                    { default: () => '下载' },
                  ),
                ]),
              centered: true,
              width: 600,
              // 关闭按钮配置
              closable: true,
              // 禁止点击遮罩关闭
              maskClosable: false,
              // 关闭时不触发下载
              onCancel: () => {
                Modal.destroyAll();
              },
            });
          } else {
            // 对于不可预览的文件，直接下载
            await downloadAsBlob(url);
          }
        };

        // 渲染附件按钮列表
        return h(
          'div',
          { class: 'flex-wrap gap-2' },
          urls.map((url, index) =>
            h(
              Button,
              {
                key: index,
                size: 'small',
                type: 'link',
                onClick: () => handleAttachment(url),
              },
              { default: () => props?.text || '查看附件' },
            ),
          ),
        );
      },
    });

    // 表格配置项可以用 cellRender: { name: 'CellLink' },
    vxeUI.renderer.add('CellLink', {
      renderTableDefault(renderOpts, params) {
        const { props } = renderOpts;
        const { row, column } = params;
        return h(
          Button,
          {
            size: 'small',
            type: 'link',
            onClick: () => {
              // 如果传入了 onClick 回调，则调用它，并传递 row 和 column 信息
              if (props?.onClick) {
                props.onClick(row, column);
              }
            },
          },
          { default: () => props?.text },
        );
      },
    });
  },
  useVbenForm,
});

export { useVbenVxeGrid };

export type * from '@vben/plugins/vxe-table';
```

## 3. 自定义组件

Vben 框架支持开发者创建自定义组件，以满足特定业务需求。

### 3.1 导入组件

导入组件位于 `src/components/import/index.vue`，用于实现 Excel 文件的导入功能。

```vue
<script lang="ts" setup>
import { computed, reactive } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { RequestClient } from '@vben/request';

import { message, Spin, UploadDragger } from 'ant-design-vue';

import { getAuthorization } from '#/utils/utils';

// 定义组件接口类型
interface ImportComponentProps {
  title?: string;
  uploadMsg?: string;
  uploadAction: string;
  projectCode?: string;
  iconSize?: number;
  showDownload?: boolean;
  downloadText?: string;
  onRefresh?: () => Promise<void> | void;
}

interface ImportComponentEmits {
  importTemplate: [];
  success: [data?: any];
  close: [];
}

// 定义Props
const props = withDefaults(defineProps<ImportComponentProps>(), {
  title: 'Excel导入',
  uploadMsg: '是否更新已经存在的数据',
  projectCode: 'digital-trans-workbance',
  iconSize: 48,
  showDownload: true,
  downloadText: '下载模板',
  onRefresh: undefined,
});

// 定义Emits
const emits = defineEmits<ImportComponentEmits>();

// 创建Modal实例
const [Modal, ModalApi] = useVbenModal({
  title: props.title,
  destroyOnClose: true,
  showCancelButton: false,
  showConfirmButton: false,
  onOpenChange: (open) => {
    if (!open) {
      handleModalClose();
    }
  },
});

// 自定义上传请求
const customRequest = async (options: any) => {
  // ... 自定义上传逻辑
};

// 暴露方法给父组件
defineExpose({
  open: () => {
    ModalApi.open();
  },
  close: () => {
    ModalApi.close();
  },
  reset: resetUploadState,
});
</script>

<template>
  <Modal :title="props.title">
    <Spin tip="上传中..." :spinning="upload.uploadStatus === 'uploading'">
      <div class="import-container">
        <UploadDragger
          name="file"
          accept=".xlsx, .xls"
          :file-list:any="upload.fileList"
          :multiple="false"
          :custom-request="customRequest"
        >
          <div class="upload-icon-container">
            <p
              class="ant-upload-drag-icon"
              :style="{ fontSize: `${iconSize}px` }"
            >
              <span class="icon-placeholder">📁</span>
            </p>
            <p class="ant-upload-text">请将文件拖拽到此处上传</p>
            <p class="ant-upload-hint">
              支持单个上传，也可以点击后选择文件上传
            </p>
          </div>
        </UploadDragger>

        <!-- 动态显示下载模板按钮 -->
        <div v-if="props.showDownload" class="download-container">
          <a @click="importTemplate" class="download-link">
            {{ props.downloadText }}
          </a>
        </div>
      </div>
    </Spin>
  </Modal>
</template>

<style scoped>
.upload-icon-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.ant-upload-drag-icon {
  color: #1890ff;
  margin-bottom: 16px;
}

.icon-placeholder {
  display: inline-block;
  font-size: inherit;
}

.ant-upload-text {
  margin-top: 16px;
  color: rgba(0, 0, 0, 0.85);
  font-size: 16px;
  margin-bottom: 8px;
}

.ant-upload-hint {
  color: rgba(0, 0, 0, 0.45);
  font-size: 14px;
  text-align: center;
  max-width: 400px;
}

.download-container {
  margin-top: 20px;
}

.download-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #1890ff;
  text-decoration: none;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 4px;
  transition: all 0.3s;
}

.download-link:hover {
  background-color: rgba(24, 144, 255, 0.1);
  text-decoration: underline;
}
</style>
```

## 4. 图标系统

Vben 框架提供了完善的图标系统，支持 SVG 图标和 Iconify 图标。

### 4.1 SVG图标

SVG 图标位于 `packages/icons/src/svg/icons/` 目录下，每个图标都是一个独立的 SVG 文件。

```typescript
import { createIconifyIcon } from '@vben-core/icons';

import './load.js';

const SvgAvatar1Icon = createIconifyIcon('svg:avatar-1');
const SvgAvatar2Icon = createIconifyIcon('svg:avatar-2');
const SvgAvatar3Icon = createIconifyIcon('svg:avatar-3');
const SvgAvatar4Icon = createIconifyIcon('svg:avatar-4');
const SvgDownloadIcon = createIconifyIcon('svg:download');
const SvgCardIcon = createIconifyIcon('svg:card');
const SvgBellIcon = createIconifyIcon('svg:bell');
const SvgCakeIcon = createIconifyIcon('svg:cake');
const SvgAntdvLogoIcon = createIconifyIcon('svg:antdv-logo');
const SvgGithubIcon = createIconifyIcon('svg:github');
const SvgGoogleIcon = createIconifyIcon('svg:google');
const SvgQQChatIcon = createIconifyIcon('svg:qqchat');
const SvgWeChatIcon = createIconifyIcon('svg:wechat');
const SvgDingDingIcon = createIconifyIcon('svg:dingding');
const SvgPDF = createIconifyIcon('svg:PDF');
const SvgWord = createIconifyIcon('svg:Word');
const SvgExcel = createIconifyIcon('svg:Excel');
const SvgWeiZhi = createIconifyIcon('svg:weizhi');

export {
  SvgAntdvLogoIcon,
  SvgAvatar1Icon,
  SvgAvatar2Icon,
  SvgAvatar3Icon,
  SvgAvatar4Icon,
  SvgBellIcon,
  SvgCakeIcon,
  SvgCardIcon,
  SvgDingDingIcon,
  SvgDownloadIcon,
  SvgExcel,
  SvgGithubIcon,
  SvgGoogleIcon,
  SvgPDF,
  SvgQQChatIcon,
  SvgWeChatIcon,
  SvgWeiZhi,
  SvgWord,
};
```

### 4.2 使用方式

```typescript
import { SvgPDF, SvgWord, SvgExcel } from '@vben/icons';

// 在组件中使用
const renderPreviewContent = () => {
  if (['pdf'].includes(ext)) {
    return h('div', {
      style: {
        fontSize: '80px',
        color: '#1890ff',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '250px',
      }
    }, [h(SvgPDF)]);
  } else if (['doc', 'docx'].includes(ext)) {
    return h('div', {
      style: {
        fontSize: '80px',
        color: '#217346',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '250px',
      }
    }, [h(SvgWord)]);
  } else if (['xls', 'xlsx'].includes(ext)) {
    return h('div', {
      style: {
        fontSize: '80px',
        color: '#18a058',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '250px',
      }
    }, [h(SvgExcel)]);
  }
};
```

## 5. 演示示例

演示示例位于 `src/views/demo/` 目录下，展示了框架的各种功能和组件的使用方式。

### 5.1 表格示例

表格示例展示了 VXE 表格的基本使用方式，包括数据加载、分页、排序、筛选等功能。

```vue
<template>
  <Grid :table-title="table_title">
    <template #toolbar-tools>
      <!-- 自定义工具栏按钮 -->
      <Space>
        <Button type="primary" @click="onCreate"> 新增 </Button>
        <Button type="primary" @click="exportFiles"> 导出数据 </Button>
      </Space>
    </template>
    <template #action="{ row }">
      <!-- 自定义操作列 -->
      <Space>
        <Button type="primary" size="small" @click="onView(row)">查看</Button>
        <Button type="primary" size="small" @click="onEdit(row)">编辑</Button>
        <Button type="primary" size="small" danger @click="onDelete(row)">删除</Button>
      </Space>
    </template>
  </Grid>
</template>

<script setup lang="ts">
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useColumns, useGridFormSchema } from './config/data';
import { api } from './config/mock';

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
    submitOnChange: true,
  },
  gridOptions: {
    columns: useColumns(),
    height: '800px',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }: any, formValues: any) => {
          return await api.projectPage({
            current: page.currentPage,
            size: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'id',
    },
    toolbarConfig: {
      custom: true,
      export: false,
      refresh: { code: 'query' },
      search: true,
      zoom: false,
    },
  },
});

// 新增
function onCreate() {
  // ... 新增逻辑
}

// 编辑
function onEdit(row: any) {
  // ... 编辑逻辑
}

// 查看
function onView(row: any) {
  // ... 查看逻辑
}

// 删除
function onDelete(row: any) {
  // ... 删除逻辑
}
</script>
```

## 6. 使用指南

本章节介绍如何使用 Vben 框架开发应用。

### 6.1 表格使用

使用 VXE 表格需要以下步骤：

1. 导入 `useVbenVxeGrid` 函数
2. 配置表格列和数据源
3. 在模板中使用 `Grid` 组件

### 6.2 表单使用

使用 Vben 表单需要以下步骤：

1. 导入 `useVbenForm` 函数
2. 配置表单字段和验证规则
3. 在模板中使用 `VbenForm` 组件

```vue
<template>
  <VbenForm
    :schema="formSchema"
    :model="formData"
    @submit="handleSubmit"
    :label-width="120"
  />
</template>

<script setup lang="ts">
import { VbenFormSchema } from '@vben/common-ui';
import { useVbenForm } from './adapter/form';

const { model: formData, schema: formSchema } = useVbenForm({
  fields: {
    username: {
      type: 'input',
      label: '用户名',
      rules: z.string().min(3, '用户名长度不能少于3个字符').max(20, '用户名长度不能超过20个字符'),
      componentProps: {
        placeholder: '请输入用户名',
        allowClear: true,
      },
      colProps: {
        span: 12,
      },
    },
    email: {
      type: 'input',
      label: '邮箱',
      rules: z.string().email('请输入有效的邮箱地址'),
      componentProps: {
        placeholder: '请输入邮箱',
        allowClear: true,
      },
      colProps: {
        span: 12,
      },
    },
    // 更多字段...
  },
  labelWidth: 120,
});

const handleSubmit = () => {
  console.log('表单数据:', formData.value);
  // 提交表单数据到服务器
};
</script>
```
