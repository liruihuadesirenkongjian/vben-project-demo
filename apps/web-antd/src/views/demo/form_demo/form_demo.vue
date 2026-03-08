<script setup lang="ts">
import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Card, TabPane, Tabs } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import EdiTor from '#/components/EdiTor/index.vue';

import { useFormModelSchemaOne } from './config/dataOne';
import { useFormModelSchemaThree } from './config/dataThree';

const editorRef = ref<any>();

const content = ref<any>();

const activeTab = ref<any>('1');
const [FormOne, oneFormApi] = useVbenForm({
  schema: useFormModelSchemaOne(),
  commonConfig: {
    componentProps: {
      class: 'w-full',
    },
    formItemClass: 'col-span-12',
  },
  showDefaultActions: false,
  wrapperClass: 'grid-cols-12',
});
const [FormThree, threeFormApi] = useVbenForm({
  schema: useFormModelSchemaThree(),
  commonConfig: {
    componentProps: {
      class: 'w-full',
    },
    formItemClass: 'col-span-12',
  },
  showDefaultActions: false,
  wrapperClass: 'grid-cols-12',
});

// const [FormTwo, twoFormApi] = useVbenForm({
//   schema: useFormModelSchemaOne(),
//   showDefaultActions: false,
//   wrapperClass: 'grid-cols-2',
// });

// const [BaseForm] = useVbenForm({
//   // 所有表单项共用，可单独在表单内覆盖
//   commonConfig: {
//     // 所有表单项
//     componentProps: {
//       class: 'w-full',
//     },
//   },
//   // 提交函数
//   handleSubmit: onSubmit,
//   // 垂直布局，label和input在不同行，值为vertical
//   // 水平布局，label和input在同一行
//   layout: 'horizontal',
//   schema: [
//     {
//       // 组件需要在 #/adapter.ts内注册，并加上类型
//       component: 'Input',
//       // 对应组件的参数
//       componentProps: {
//         placeholder: '请输入用户名',
//       },
//       // 字段名
//       fieldName: 'username',
//       // 界面显示的label
//       label: '字符串',
//     },
//     {
//       component: 'InputPassword',
//       componentProps: {
//         placeholder: '请输入密码',
//       },
//       fieldName: 'password',
//       label: '密码',
//     },
//     {
//       component: 'InputNumber',
//       componentProps: {
//         placeholder: '请输入',
//         addonAfter: '¥', // 添加单位后缀  props中添加
//       },
//       fieldName: 'number',
//       label: '数字(带后缀)',
//       suffix: () => '¥',
//     },
//     {
//       component: 'Select',
//       componentProps: {
//         allowClear: true,
//         filterOption: true,
//         options: [
//           {
//             label: '选项1',
//             value: '1',
//           },
//           {
//             label: '选项2',
//             value: '2',
//           },
//         ],
//         placeholder: '请选择',
//         showSearch: true,
//       },
//       fieldName: 'options',
//       label: '下拉选',
//     },
//     {
//       component: 'RadioGroup',
//       componentProps: {
//         options: [
//           {
//             label: '选项1',
//             value: '1',
//           },
//           {
//             label: '选项2',
//             value: '2',
//           },
//         ],
//       },
//       fieldName: 'radioGroup',
//       label: '单选组',
//     },
//     {
//       component: 'Radio',
//       fieldName: 'radio',
//       label: '',
//       renderComponentContent: () => {
//         return {
//           default: () => ['Radio'],
//         };
//       },
//     },
//     {
//       component: 'CheckboxGroup',
//       componentProps: {
//         name: 'cname',
//         options: [
//           {
//             label: '选项1',
//             value: '1',
//           },
//           {
//             label: '选项2',
//             value: '2',
//           },
//         ],
//       },
//       fieldName: 'checkboxGroup',
//       label: '多选组',
//     },
//     {
//       component: 'Checkbox',
//       fieldName: 'checkbox',
//       label: '',
//       renderComponentContent: () => {
//         return {
//           default: () => ['我已阅读并同意'],
//         };
//       },
//     },
//     {
//       component: 'Mentions',
//       componentProps: {
//         options: [
//           {
//             label: 'afc163',
//             value: 'afc163',
//           },
//           {
//             label: 'zombieJ',
//             value: 'zombieJ',
//           },
//         ],
//         placeholder: '请输入',
//       },
//       fieldName: 'mentions',
//       label: '提及',
//     },
//     {
//       component: 'Rate',
//       fieldName: 'rate',
//       label: '评分',
//     },
//     {
//       component: 'Switch',
//       componentProps: {
//         class: 'w-auto',
//       },
//       fieldName: 'switch',
//       label: '开关',
//     },
//     {
//       component: 'DatePicker',
//       fieldName: 'datePicker',
//       label: '日期选择框',
//     },
//     {
//       component: 'RangePicker',
//       fieldName: 'rangePicker',
//       label: '范围选择器',
//     },
//     {
//       component: 'TimePicker',
//       fieldName: 'timePicker',
//       label: '时间选择框',
//     },
//     {
//       component: 'TreeSelect',
//       componentProps: {
//         allowClear: true,
//         placeholder: '请选择',
//         showSearch: true,
//         treeData: [
//           {
//             label: 'root 1',
//             value: 'root 1',
//             children: [
//               {
//                 label: 'parent 1',
//                 value: 'parent 1',
//                 children: [
//                   {
//                     label: 'parent 1-0',
//                     value: 'parent 1-0',
//                     children: [
//                       {
//                         label: 'my leaf',
//                         value: 'leaf1',
//                       },
//                       {
//                         label: 'your leaf',
//                         value: 'leaf2',
//                       },
//                     ],
//                   },
//                   {
//                     label: 'parent 1-1',
//                     value: 'parent 1-1',
//                   },
//                 ],
//               },
//               {
//                 label: 'parent 2',
//                 value: 'parent 2',
//               },
//             ],
//           },
//         ],
//         treeNodeFilterProp: 'label',
//       },
//       fieldName: 'treeSelect',
//       label: '树选择',
//     },
//   ],
//   wrapperClass: 'grid-cols-1',
// });

// function onSubmit(values: Record<string, any>) {
//   message.success({
//     content: `form values: ${JSON.stringify(values)}`,
//   });
// }
</script>

<template>
  <Page>
    <Tabs v-model:active-key="activeTab" type="card">
      <TabPane key="TabPane1" tab="基础表单控件">
        <Card>
          <FormOne>
            <template #editor>
              <EdiTor
                ref="editorRef"
                v-model="content"
                height="500px"
                placeholder="请输入详细内容..."
                :read-only="false"
              />
              <!-- :upload-config="{
                  server: `${serve}/media/file/upload`,
                  fieldName: 'file',
                  maxSize: 1024 * 1024 * 10, // 10MB
                  headers: {
                    projectCode: configs?.projectCode,
                    [configs?.ysdLoginFlag
                      ? 'Third-Party-Authority'
                      : 'JZ-Authorization']:
                      `Bearer ${accessStore.accessToken}`,
                    EP_USER_ID: userStore?.userInfo?.current_user_id,
                  },
                }" -->
            </template>
          </FormOne>
        </Card>
      </TabPane>

      <TabPane key="2" tab="关联性表单控件">
        <Card>
          <FormOne />
        </Card>
      </TabPane>

      <TabPane key="3" tab="多种校验">
        <Card>
          <FormThree />
        </Card>
      </TabPane>
      <TabPane key="4" tab="动态表单">
        <Card>
          <FormOne />
        </Card>
      </TabPane>
    </Tabs>
  </Page>
</template>

<style lang="scss" scoped></style>
