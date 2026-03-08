import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { h } from 'vue';

import { Plus } from '@vben/icons';
import { useAccessStore, useUserStore } from '@vben/stores';

import dayjs from 'dayjs';

// import { getCity } from '#/api/common/api';
// import { getEntInfoType } from '#/api/common/dict';
import { configs } from '#/config/index';
import { enterpriseZD, enterTypeSH, testLevel } from '#/utils/dictionary';

import { cascaderDataList, dataList, treeDataList } from './mock';

const accessStore = useAccessStore();
const userStore = useUserStore();
const serve = configs.getServe('file');
// 表格列配置
export function useColumns(callBack: any) {
  return [
    { title: '全选', type: 'checkbox', width: 100, treeNode: true },
    {
      field: 'title',
      title: '预案名称',
      cellRender: {
        name: 'CellLink',
        props: {
          onClick: callBack?.title,
        },
      },
    },
    {
      field: 'status',
      title: '审核状态',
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
    },

    {
      field: 'type',
      title: '预案类型Tag',
      cellRender: {
        name: 'CellTag',
        options: [
          { color: 'red', label: '突发事件总体应急预案', value: 1 },
          { color: 'green', label: '专项预案', value: 2 },
          { color: 'blue', label: '主要应急联动部门预案', value: 3 },
          { color: 'yellow', label: '市应急预案', value: 4 },
        ],
      },
    },
    {
      title: '附件',
      field: 'files',
      cellRender: {
        name: 'CellButtonAttachment',
      },
    },
    {
      field: 'createTime',
      title: '创建时间',
      formatter: (cell: any) => {
        return cell.cellValue
          ? dayjs(cell.cellValue).format('YYYY-MM-DD HH:mm:ss')
          : '';
      },
    },
    {
      field: 'updateTime',
      title: '更新时间',
      formatter: (cell: any) => {
        return cell.cellValue
          ? dayjs(cell.cellValue).format('YYYY-MM-DD HH:mm:ss')
          : '';
      },
    },
    {
      field: 'createBy',
      title: '创建人',
    },
    {
      align: 'center',
      slots: { default: 'action' },
      field: 'action',
      fixed: 'right',
      title: '操作',
      width: 420,
    },
  ] as VxeTableGridOptions['columns'];
}

// 列表搜索表单配置
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'enterpriseName',
      label: '企业名称',
    },
    {
      component: 'ApiTreeSelect',
      fieldName: 'areaCode',
      label: '所属区域',
      componentProps: {
        allowClear: true,
        // api: getCity,
        labelField: 'name',
        valueField: 'shortCode',
        childrenField: 'childList',
        placeholder: '请选择',
      },
    },
    {
      component: 'ApiSelect',
      fieldName: 'entInfoType',
      label: '所属细分行业',
      labelWidth: 150,
      componentProps: {
        allowClear: true,
        class: 'w-full',
        placeholder: '请选择',
        afterFetch: (data: { name: string; path: string }[]) => {
          return data.map((item: any) => ({
            label: item.name,
            value: item.id,
          }));
        },
        // api: getEntInfoType,
      },
    },
    {
      fieldName: 'approveStatus',
      label: '审核状态',
      component: 'Select',
      componentProps: {
        allowClear: true,
        placeholder: '请选择',
        options: enterTypeSH,
      },
    },
    {
      component: 'Select',
      fieldName: 'institutionStatus',
      label: '诊断状态',
      componentProps: {
        allowClear: true,
        options: enterpriseZD,
      },
    },
  ];
}

export function useFormModelSchemaOne(): VbenFormSchema[] {
  return [
    {
      fieldName: 'shurukuang',
      label: '输入框',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
    },
    {
      fieldName: 'wenbenkuang',
      label: '文本框',
      component: 'Textarea',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
        autoSize: { minRows: 2, maxRows: 4 },
      },
    },
    {
      fieldName: 'mimasurukuang',
      label: '密码输入框',
      component: 'InputPassword',
      componentProps: {
        placeholder: '请输入密码',
        allowClear: true,
      },
    },
    {
      fieldName: 'shuzishurukuang',
      label: '数字输入框',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入数字',
        min: 0,
        max: 100,
        step: 1,
      },
    },
    {
      component: 'Select',
      fieldName: 'xialakaung',
      label: '下拉框',
      componentProps: {
        placeholder: '请选择',
        options: testLevel,
        allowClear: true,
        showSearch: true,
        filterOption: (inputValue: any, option: any) => {
          return (
            option?.name.toLowerCase().indexOf(inputValue.toLowerCase()) >= 0
          );
        },
      },
    },

    {
      fieldName: 'apixialakaung',
      label: 'API下拉框',
      labelWidth: 160,
      component: 'ApiSelect',
      componentProps: {
        allowClear: true,
        afterFetch: (data: any) => {
          return data.map((item: any) => ({
            name: item.label,
            id: item.value,
          }));
        },
        api: dataList,
        placeholder: '请选择',
        fieldNames: { label: 'name', value: 'id', children: 'children' },
        showSearch: true,
        filterOption: (inputValue: any, option: any) => {
          return (
            option?.name.toLowerCase().indexOf(inputValue.toLowerCase()) >= 0
          );
        },
        multiple: false,
        treeCheckable: false,
      },
    },

    {
      component: 'Checkbox',
      fieldName: 'duoxuankuang',
      label: '多选框',
      renderComponentContent: () => {
        return {
          default: () => ['我已阅读并同意'],
        };
      },
    },
    {
      component: 'CheckboxGroup',
      fieldName: 'duoxuankuangkaungzu',
      label: '多选框组',
      componentProps: {
        options: [
          { label: 'Apple', value: 'Apple' },
          { label: 'Pear', value: 'Pear' },
          { label: 'Orange', value: 'Orange' },
        ],
      },
    },
    {
      component: 'Radio',
      fieldName: 'danxuan',
      label: '单选框',
      renderComponentContent: () => {
        return {
          default: () => ['单选框'],
        };
      },
    },
    {
      component: 'RadioGroup',
      fieldName: 'danxuanzu',
      label: '单选框组',
      componentProps: {
        options: [
          { label: '选项1', value: '1' },
          { label: '选项2', value: '2' },
          { label: '选项3', value: '3' },
        ],
      },
    },
    {
      component: 'Switch',
      fieldName: 'kaiguan',
      label: '开关',
      componentProps: {
        class: 'w-[50px]',
        checkedChildren: '开',
        unCheckedChildren: '关',
      },
    },
    {
      component: 'Rate',
      fieldName: 'pingfen',
      label: '评分',
      componentProps: {
        allowHalf: true,
        defaultValue: 3.5,
      },
    },
    {
      component: 'DatePicker',
      fieldName: 'day',
      componentProps: {
        placeholder: '请选择日期',
        valueFormat: 'YYYY-MM-DD',
        disabledDate: (current: any) => {
          return current && current < dayjs().subtract(1, 'day').endOf('day');
        },
      },
      label: '日期',
    },
    {
      component: 'MonthPicker',
      componentProps: {
        placeholder: '请选择月份',
        valueFormat: 'YYYY-MM',
        disabledDate: (current: any) => {
          return current && current > dayjs().endOf('month');
        },
      },

      fieldName: 'month',
      label: '月份',
    },
    {
      component: 'DatePicker',
      componentProps: {
        picker: 'quarter',
        placeholder: '请选择季度',
        format: 'YYYY年第Q季度',
        valueFormat: 'YYYY年第Q季度',
        disabledDate: (current: any) => {
          const currentQuarter = Math.floor((current.month() + 3) / 3);
          const now = dayjs();
          const nowQuarter = Math.floor((now.month() + 3) / 3);
          return (
            (current && current.year() > now.year()) ||
            (current.year() === now.year() && currentQuarter > nowQuarter)
          );
        },
      },
      fieldName: 'quarter',
      label: '季度',
    },
    {
      component: 'DatePicker',
      componentProps: {
        picker: 'year',
        placeholder: '请选择年份',
        format: 'YYYY',
        valueFormat: 'YYYY',
        disabledDate: (current: any) => {
          return current && current > dayjs();
        },
      },
      fieldName: 'year',
      label: '年份',
    },
    {
      component: 'TimePicker',
      fieldName: 'time',
      label: '时间选择器',
      componentProps: {
        placeholder: '请选择时间',
        valueFormat: 'HH:mm:ss',
        disabledHours: () => {
          const now = dayjs();
          return Array.from({ length: now.hour() }, (_, i) => i);
        },
        disabledMinutes: (selectedHour: any) => {
          if (selectedHour === dayjs().hour()) {
            return Array.from({ length: dayjs().minute() }, (_, i) => i);
          }
          return [];
        },
      },
    },
    {
      component: 'RangePicker',
      fieldName: 'rangeshiian',
      label: '日期范围选择器',
      componentProps: {
        placeholder: ['开始日期', '结束日期'],
        valueFormat: 'YYYY-MM-DD',
        disabledDate: (current: any) => {
          return current && current < dayjs().subtract(1, 'day').endOf('day');
        },
      },
    },
    {
      component: 'Cascader',
      fieldName: 'jilianxuanze',
      label: '级联选择',
      componentProps: {
        placeholder: '请选择',
        options: [
          {
            value: 'zhejiang',
            label: '浙江',
            children: [
              {
                value: 'hangzhou',
                label: '杭州',
                children: [{ value: 'xihu', label: '西湖' }],
              },
            ],
          },
          {
            value: 'jiangsu',
            label: '江苏',
            children: [
              {
                value: 'nanjing',
                label: '南京',
                children: [{ value: 'zhonghuamen', label: '中华门' }],
              },
            ],
          },
        ],
      },
    },
    {
      component: 'TreeSelect',
      fieldName: 'shuxuanze',
      label: '树选择',
      componentProps: {
        placeholder: '请选择',
        treeData: [
          {
            title: 'Node1',
            value: '0-0',
            children: [
              {
                title: 'Child Node1',
                value: '0-0-0',
              },
              {
                title: 'Child Node2',
                value: '0-0-1',
              },
            ],
          },
          {
            title: 'Node2',
            value: '0-1',
          },
        ],
      },
    },
    {
      component: 'ApiCascader',
      fieldName: 'apijilian',
      label: 'API级联选择',
      componentProps: {
        allowClear: true,
        placeholder: '请选择',
        api: cascaderDataList,
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
        showSearch: true,
        filterOption: (inputValue: any, path: any) => {
          return path.some((option: any) =>
            option.name.toLowerCase().includes(inputValue.toLowerCase()),
          );
        },
      },
    },
    {
      component: 'ApiTreeSelect',
      fieldName: 'apitree',
      label: 'API树选择',
      componentProps: {
        allowClear: true,
        placeholder: '请选择',
        api: treeDataList,
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
        showSearch: true,
        treeNodeFilterProp: 'name',
        filterTreeNode: (inputValue: any, treeNode: any) => {
          if (!inputValue) return true;
          const searchCache = new Map();
          const checkNode = (node: any) => {
            if (searchCache.has(node)) {
              return searchCache.get(node);
            }
            const isMatch = node.label
              .toLowerCase()
              .includes(inputValue.toLowerCase());

            if (!isMatch && node.children && node.children.length > 0) {
              const childMatch = node.children.some((child: any) =>
                checkNode(child),
              );
              searchCache.set(node, childMatch);
              return childMatch;
            }
            searchCache.set(node, isMatch);
            return isMatch;
          };

          return checkNode(treeNode);
        },
      },
    },
    {
      component: 'IconPicker',
      fieldName: 'tubiaoxuanze',
      label: '图标选择器',
      componentProps: {
        placeholder: '请选择图标',
      },
    },
    {
      component: 'Divider',
      fieldName: 'fengexian',
      label: '',
      renderComponentContent: () => {
        return {
          default: () => ['分割线'],
        };
      },
    },
    {
      component: 'PrimaryButton',
      fieldName: 'zhuyiandianji',
      label: '',
      renderComponentContent: () => {
        return {
          default: () => ['主要按钮'],
        };
      },
    },
    {
      component: 'DefaultButton',
      fieldName: 'putonganni',
      label: '',
      renderComponentContent: () => {
        return {
          default: () => ['普通按钮'],
        };
      },
    },
    // {
    //   component: 'Upload',
    //   fieldName: 'shangchuan',
    //   label: '上传组件',
    //   componentProps: {
    //     action: '/api/upload',
    //     listType: 'picture',
    //     maxCount: 3,
    //     showUploadList: true,
    //   },
    //   renderComponentContent: () => {
    //     return {
    //       default: () => [
    //         h('div', [
    //           h(Plus, { style: { margin: '5px auto', color: '#bdbbbb' } }),
    //           '上传文件',
    //         ]),
    //       ],
    //     };
    //   },
    // },
    {
      fieldName: 'lunchImages',
      component: 'Upload',
      label: '上传组件',
      componentProps: {
        // accept: ".png,.jpg,.jpeg",
        headers: {
          projectCode: configs?.projectCode,
          [configs?.ysdLoginFlag
            ? 'Third-Party-Authority'
            : 'JZ-Authorization']: `Bearer ${accessStore.accessToken}`,
          EP_USER_ID: userStore?.userInfo?.current_user_id,
        },
        action: `${serve}/media/file/upload`,
        disabled: false,
        multiple: true,
        showUploadList: {
          showPreviewIcon: false,
          showRemoveIcon: true,
          showDownloadIcon: true,
        },
        //         showPreviewIcon: true,
        // showRemoveIcon: true,
        // showDownloadIcon: true,
        // downloadIcon: true,
        listType: 'picture-card',
        name: 'file',
        // onDownload: (file: any) => {
        //   if (file && file.response && file.response.data) {
        //     window.open(file.response.data);
        //     return;
        //   }
        // },
        onPreview: (file: any) => {
          if (file && file.response && file.response.data) {
            window.open(file.response.data);
          }
        },
      },
      renderComponentContent: () => {
        return {
          default: () =>
            h(
              h('div', [
                h(Plus, {
                  style: { margin: '5px auto', color: '#bdbbbb' },
                }),
                '上传图片',
              ]),
            ),
        };
      },
    },

    {
      component: 'Textarea',
      componentProps: {
        placeholder: '请输入内容',
        autoSize: {
          minRow: 2,
        },
      },
      fieldName: 'editor',
      label: '富文本',
      rules: 'required',
    },
    {
      component: 'Editor',
      fieldName: 'editor1',
      label: '富文本1',
      componentProps: {
        placeholder: '请输入内容...',
        height: '500px',
        minHeight: '300px',
        toolbarConfig: {
          toolbarKeys: [
            'headerSelect',
            'bold',
            'italic',
            'through',
            'underline',
            'justifyCenter',
            'justifyJustify',
            'justifyLeft',
            'justifyRight',
            'bulletedList',
            'numberedList',
            'color',
            'fontSize',
            'lineHeight',
            'delIndent',
            'indent',
            'divider',
            'insertTable',
            'blockquote',
            'codeBlock',
            'insertImage',
            'uploadImage',
            'undo',
            'redo',
            'clearStyle',
            'fullScreen',
          ],
        },
        editorConfig: {
          placeholder: '请输入内容...',
        },
      },
      rules: 'required',
    },
  ];
}
