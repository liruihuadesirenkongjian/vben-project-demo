import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { h } from 'vue';

import { Plus } from '@vben/icons';
import { useAccessStore, useUserStore } from '@vben/stores';

import dayjs from 'dayjs';

// import { getCity } from '#/api/common/api';
// import { getEntInfoType } from '#/api/common/dict';
import { configs } from '#/config/index';
import cityCounty from '#/utils/city-county';
import {
  cloudApplicationType,
  enterpriseSP,
  enterpriseZD,
  enterTypeSH,
  testLevel,
} from '#/utils/dictionary';

const accessStore = useAccessStore();
const userStore = useUserStore();
const serve = configs.getServe('file');
// 表格列配置
/**
 *
 * @param callBack link点击配置 对象中key为field的字段 内部会自动对应绑定方法
 *
 */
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
    {
      field: 'createBy',
      title: '创建人',
    },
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
      minWidth: 260,
      cellRender: {
        name: 'CellButtonAttachment',
      },
    },
    {
      title: '图片',
      field: 'images',
      cellRender: {
        name: 'CellImage',
      },
    },
    {
      field: 'createTime',
      title: '创建时间',
      formatter: (cell: any) => {
        return cell.cellValue
          ? dayjs(cell.cellValue).format('YYYY-MM-DD HH:mm:ss')
          : '--';
      },
    },
    {
      field: 'updateTime',
      title: '更新时间',
      formatter: (cell: any) => {
        return cell.cellValue
          ? dayjs(cell.cellValue).format('YYYY-MM-DD HH:mm:ss')
          : '--';
      },
    },
    // 在表格列配置中使用
    {
      field: 'switch',
      title: '状态',
      cellRender: {
        name: 'VxeSwitch',
        props: {
          onChange: callBack,
        },
      },
    },
    {
      align: 'center',
      slots: { default: 'action' },
      field: 'action',
      fixed: 'right',
      title: '操作',
      width: 250,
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
      component: 'Cascader',
      fieldName: 'areaCode',
      label: '所属区域',
      componentProps: {
        allowClear: true,
        // api: getCity,
        placeholder: '请选择',
        showSearch: true,
        options: cityCounty,
        displayRender: (info: any) => {
          const { labels } = info;
          return labels.join(' - ');
        },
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
        showSearch: true,
        filterOption: (input: string, option: any) => {
          return option.label.toLowerCase().includes(input.toLowerCase());
        },
        // 使用模拟的行业列表数据
        options: [
          { value: 1, label: '电子信息' },
          { value: 2, label: '装备制造' },
          { value: 3, label: '新材料' },
          { value: 4, label: '生物医药' },
          { value: 5, label: '新能源' },
          { value: 6, label: '节能环保' },
          { value: 7, label: '现代服务业' },
          { value: 8, label: '农业产业化' },
          { value: 9, label: '食品加工' },
          { value: 10, label: '纺织服装' },
        ],
        // 取消注释以启用API调用
        // afterFetch: (data: { name: string; path: string }[]) => {
        //   return data.map((item: any) => ({
        //     label: item.name,
        //     value: item.id,
        //   }));
        // },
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
        showSearch: true,
        filterOption: true,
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
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { value: 1, label: '日' },
          { value: 2, label: '月' },
          { value: 3, label: '季度' },
          { value: 4, label: '年' },
        ],
      },
      fieldName: 'time',
      label: '触发时间',
    },
    {
      component: 'DatePicker',
      fieldName: 'range',
      componentProps: {
        placeholder: '请选择时间',
        valueFormat: 'YYYY-MM-DD',
      },
      label: '时间',
      dependencies: {
        show(values) {
          return values.time === 1;
        },
        triggerFields: ['time'],
      },
    },
    {
      component: 'MonthPicker',
      componentProps: {
        placeholder: '请选择月份',
        valueFormat: 'YYYY-MM',
      },
      dependencies: {
        show(values) {
          return values.time === 2;
        },
        triggerFields: ['time'],
      },
      fieldName: 'month',
      label: '月份',
    },
    {
      component: 'DatePicker',
      componentProps: {
        picker: 'quarter',
        placeholder: '请选择季度',
        // popupClassName:'quarterPicker',
        format: 'YYYY年第Q季度',
        valueFormat: 'YYYY年第Q季度',
      },
      fieldName: 'quarter',
      label: '季度',
      dependencies: {
        show(values) {
          return values.time === 3;
        },
        triggerFields: ['time'],
      },
    },
    {
      component: 'DatePicker',
      componentProps: {
        picker: 'year',
        placeholder: '请选择年份',
        format: 'YYYY',
        valueFormat: 'YYYY',
      },
      fieldName: 'year',
      label: '年份',
      dependencies: {
        show(values) {
          return values.time === 4;
        },
        triggerFields: ['time'],
      },
    },

    {
      component: 'RangePicker',
      componentProps: {
        valueFormat: 'YYYY-MM-DD',
      },
      dependencies: {
        show: false,
        trigger(values, form) {
          const { time, range, month, year, quarter } = values as any;
          let start: string | undefined;
          let end: string | undefined;

          switch (time) {
            case 1: {
              if (range) {
                const s = dayjs(range).startOf('day');
                const e = dayjs(range).endOf('day');
                start = s.format('YYYY-MM-DD');
                end = e.format('YYYY-MM-DD');
              }

              break;
            }
            case 2: {
              if (month) {
                const s = dayjs(month).startOf('month');
                const e = dayjs(month).endOf('month');
                start = s.format('YYYY-MM-DD');
                end = e.format('YYYY-MM-DD');
              }

              break;
            }
            case 3: {
              if (quarter) {
                const m = String(quarter).match(/(\d{4})年第(\d)季度/);
                if (m) {
                  const y = Number(m[1]);
                  const q = Number(m[2]);

                  const startMonth =
                    // eslint-disable-next-line unicorn/no-nested-ternary
                    q === 1 ? 1 : q === 2 ? 4 : q === 3 ? 7 : 10;
                  const endMonth = startMonth + 2;
                  const s = dayjs(
                    `${y}-${String(startMonth).padStart(2, '0')}-01`,
                  ).startOf('month');
                  const e = dayjs(
                    `${y}-${String(endMonth).padStart(2, '0')}-01`,
                  ).endOf('month');
                  start = s.format('YYYY-MM-DD');
                  end = e.format('YYYY-MM-DD');
                }
              }

              break;
            }
            default: {
              if (time === 4 && year) {
                const yStr = String(year).slice(0, 4);
                const s = dayjs(`${yStr}-01-01`);
                const e = dayjs(`${yStr}-12-31`);
                start = s.format('YYYY-MM-DD');
                end = e.format('YYYY-MM-DD');
              }
            }
          }

          if (start && end) {
            form.setFieldValue('createTime', [start, end]);
          } else {
            form.setFieldValue('createTime', undefined);
          }
        },
        triggerFields: ['time', 'range', 'month', 'year', 'quarter'],
      },
      fieldName: 'createTime',
      label: '筛选时间',
    },
  ];
}

export function useFormModelSchemaOne(): VbenFormSchema[] {
  return [
    {
      fieldName: 'enterpriseName',
      label: '企业名称',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      disabled: true,
    },
    {
      fieldName: 'providerName',
      label: '服务商名称',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      disabled: true,
    },
    {
      fieldName: 'entInfoTypeName',
      label: '所属细分行业',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      disabled: true,
    },
    {
      fieldName: 'enterpriseDTO.entNature',
      label: '企业性质',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      disabled: true,
    },
    {
      fieldName: 'enterpriseDTO.entScale',
      label: '企业规模',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      disabled: true,
    },
    {
      fieldName: 'enterpriseDTO.scaleRange',
      label: '规模范围',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      disabled: true,
    },
    {
      fieldName: 'enterpriseDTO.entInfo',
      label: '优质中小企业情况',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      disabled: true,
    },
    {
      fieldName: 'enterpriseDTO.operatingRevenue',
      label: '上年营业收入',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      suffix: () =>
        h('span', { class: 'w-[35px]', style: 'display:block' }, '万元'),
      disabled: true,
    },
    {
      fieldName: 'enterpriseDTO.profit',
      label: '上年利润',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      disabled: true,
      suffix: () =>
        h('span', { class: 'w-[35px]', style: 'display:block' }, '万元'),
    },
    {
      fieldName: 'enterpriseDTO.perRevenue',
      label: '上年人均收入',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      disabled: true,
      suffix: () =>
        h('span', { class: 'w-[35px]', style: 'display:block' }, '万元'),
    },
    {
      fieldName: 'enterpriseDTO.numberRevenue',
      label: '已有数字化转型投入',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      disabled: true,
      suffix: () =>
        h('span', { class: 'w-[35px]', style: 'display:block' }, '万元'),
    },
  ];
}

// 新增/编辑表单配置
export function useFormSchemaTwo(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'title',
      label: '企业名称',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Select',
      fieldName: 'type',
      label: '数字化水平等级',
      rules: 'required',
      componentProps: {
        placeholder: '请选择',
        options: testLevel,
      },
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '改造总花费',
      componentProps: {
        placeholder: '请输',
      },
      suffix: () =>
        h('span', { class: 'w-[35px]', style: 'display:block' }, '万元'),
      rules: 'required',
    },

    {
      component: 'Input',
      fieldName: 'content',
      label: '产品以及解决方案名称',
      componentProps: {
        placeholder: '请输入',
      },
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '关联服务商',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '关联服务商信用代码',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Textarea',
      fieldName: 'content',
      label: '数字化内容介绍',
      componentProps: {
        placeholder: '请输入',
        autoSize: { minRows: 4, maxRows: 4 },
        allowClear: true,
        maxlength: 500,
        showCount: true,
        count: {
          show: (info: {
            count: number;
            maxLength?: number;
            value: string;
          }) => {
            return `${info.count}/${info.maxLength}`;
          },
        },
      },
      rules: 'required',
    },

    {
      component: 'Select',
      fieldName: 'type',
      label: '云应用',
      componentProps: {
        placeholder: '请选择',
        options: cloudApplicationType,
      },
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '云应用情况描述',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '改造项目开始时间',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '改造项目结束时间',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '改造单项花费',
      componentProps: {
        placeholder: '请输入',
      },
      suffix: () =>
        h('span', { class: 'w-[35px]', style: 'display:block' }, '万元'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '对应的数字化改造需求',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    // {
    //   component: "Input",
    //   fieldName: "content",
    //   label: "场景描述",
    //   rules: "required",
    //   componentProps: {
    //     placeholder: "请输入",
    //   },
    // },
    {
      component: 'Textarea',
      fieldName: 'content1',
      label: '场景描述',
      componentProps: {
        placeholder: '请输入',
        autoSize: { minRows: 4, maxRows: 4 },
        allowClear: true,
        maxlength: 500,
        showCount: true,
        count: {
          show: (info: {
            count: number;
            maxLength?: number;
            value: string;
          }) => {
            return `${info.count}/${info.maxLength}`;
          },
        },
      },
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '评价星数',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '产品评价',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '服务商评价总星级',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '服务商评价内容信息',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '服务态度评价星级',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '服务态度评价内容信息',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '售后评价星级',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '售后评价内容信息',
      componentProps: {
        placeholder: '请输入',
      },
      rules: 'required',
    },

    {
      component: 'Input',
      fieldName: 'content',
      label: '创新维度',
      componentProps: {
        placeholder: '请输入',
      },
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '市场维度',
      componentProps: {
        placeholder: '请输入',
      },
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '提质维度',
      componentProps: {
        placeholder: '请输入',
      },
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '降本维度',
      componentProps: {
        placeholder: '请输入',
      },
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '增效维度',
      componentProps: {
        placeholder: '请输入',
      },
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '绿色维度',
      componentProps: {
        placeholder: '请输入',
      },
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '安全维度',
      componentProps: {
        placeholder: '请输入',
      },
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content',
      label: '其他维度',
      componentProps: {
        placeholder: '请输入',
      },
      rules: 'required',
    },
  ];
}

export function useFormSchemaThree(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'title',
      label: '企业名称',
      rules: 'required',
      componentProps: {
        placeholder: '请输入',
      },
    },
    {
      component: 'Select',
      fieldName: 'type',
      label: '数字化水平等级',
      rules: 'required',
      componentProps: {
        placeholder: '请选择',
        options: testLevel,
      },
    },

    {
      component: 'Textarea',
      fieldName: 'content',
      label: '创新维度',
      componentProps: {
        placeholder: '请输入',
        autoSize: { minRows: 4, maxRows: 4 },
        allowClear: true,
        maxlength: 500,
        showCount: true,
        count: {
          show: (info: {
            count: number;
            maxLength?: number;
            value: string;
          }) => {
            return `${info.count}/${info.maxLength}`;
          },
        },
      },
      rules: 'required',
    },
    {
      component: 'Textarea',
      fieldName: 'content',
      label: '市场维度',
      componentProps: {
        placeholder: '请输入',
        autoSize: { minRows: 4, maxRows: 4 },
        allowClear: true,
        maxlength: 500,
        showCount: true,
        count: {
          show: (info: {
            count: number;
            maxLength?: number;
            value: string;
          }) => {
            return `${info.count}/${info.maxLength}`;
          },
        },
      },
      rules: 'required',
    },
    {
      component: 'Textarea',
      fieldName: 'content',
      label: '提质维度',
      componentProps: {
        placeholder: '请输入',
        autoSize: { minRows: 4, maxRows: 4 },
        allowClear: true,
        maxlength: 500,
        showCount: true,
        count: {
          show: (info: {
            count: number;
            maxLength?: number;
            value: string;
          }) => {
            return `${info.count}/${info.maxLength}`;
          },
        },
      },
      rules: 'required',
    },
    {
      component: 'Textarea',
      fieldName: 'content',
      label: '降本维度',
      componentProps: {
        placeholder: '请输入',
        autoSize: { minRows: 4, maxRows: 4 },
        allowClear: true,
        maxlength: 500,
        showCount: true,
        count: {
          show: (info: {
            count: number;
            maxLength?: number;
            value: string;
          }) => {
            return `${info.count}/${info.maxLength}`;
          },
        },
      },
      rules: 'required',
    },
    {
      component: 'Textarea',
      fieldName: 'content',
      label: '增效维度',
      componentProps: {
        placeholder: '请输入',
        autoSize: { minRows: 4, maxRows: 4 },
        allowClear: true,
        maxlength: 500,
        showCount: true,
        count: {
          show: (info: {
            count: number;
            maxLength?: number;
            value: string;
          }) => {
            return `${info.count}/${info.maxLength}`;
          },
        },
      },
      rules: 'required',
    },
    {
      component: 'Textarea',
      fieldName: 'content',
      label: '绿色维度',
      componentProps: {
        placeholder: '请输入',
        autoSize: { minRows: 4, maxRows: 4 },
        allowClear: true,
        maxlength: 500,
        showCount: true,
        count: {
          show: (info: {
            count: number;
            maxLength?: number;
            value: string;
          }) => {
            return `${info.count}/${info.maxLength}`;
          },
        },
      },
      rules: 'required',
    },
    {
      component: 'Textarea',
      fieldName: 'content',
      label: '安全维度',
      componentProps: {
        placeholder: '请输入',
        autoSize: { minRows: 4, maxRows: 4 },
        allowClear: true,
        maxlength: 500,
        showCount: true,
        count: {
          show: (info: {
            count: number;
            maxLength?: number;
            value: string;
          }) => {
            return `${info.count}/${info.maxLength}`;
          },
        },
      },
      rules: 'required',
    },
    {
      component: 'Textarea',
      fieldName: 'content',
      label: '其他维度',
      componentProps: {
        placeholder: '请输入',
        autoSize: { minRows: 4, maxRows: 4 },
        allowClear: true,
        maxlength: 500,
        showCount: true,
        count: {
          show: (info: {
            count: number;
            maxLength?: number;
            value: string;
          }) => {
            return `${info.count}/${info.maxLength}`;
          },
        },
      },
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content1',
      label: '拟对该企业奖补资金总额',
      componentProps: {
        placeholder: '请输入',
      },
      suffix: () =>
        h('span', { class: 'w-[35px]', style: 'display:block' }, '万元'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content213',
      label: '已拨付资金',
      componentProps: {
        placeholder: '请输入',
      },
      suffix: () =>
        h('span', { class: 'w-[35px]', style: 'display:block' }, '万元'),
      rules: 'required',
    },
  ];
}

export function approvePayModelSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'approveStatus',
      label: '是否通过',
      component: 'RadioGroup',
      componentProps: {
        placeholder: '请选择',
        options: enterpriseSP,
      },
      defaultValue: 1,
      rules: 'required',
    },
    {
      component: 'Upload',
      dependencies: {
        if(values) {
          return values.approveStatus === 1;
        },
        triggerFields: ['approveStatus'],
      },
      labelWidth: 100,
      componentProps: {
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
        showUploadList: { showPreviewIcon: false, showDownloadIcon: true },
        listType: 'picture-card',
        name: 'file',
        onDownload: (file: any) => {
          if (file && file.response && file.response.data) {
            window.open(file.response.data);
          }
        },
      },
      fieldName: 'supervisionReviewProcess',
      label: '评测报告',
      renderComponentContent: () => {
        return {
          default: () =>
            h(
              h('div', [
                h(Plus, {
                  style: { margin: '5px auto', color: '#bdbbbb' },
                }),
                '上传附件',
              ]),
            ),
        };
      },
      rules: 'required',
    },
    {
      component: 'Upload',
      dependencies: {
        if(values) {
          return values.approveStatus === 1;
        },
        triggerFields: ['approveStatus'],
      },
      labelWidth: 100,
      componentProps: {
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
        showUploadList: { showPreviewIcon: false, showDownloadIcon: true },
        listType: 'picture-card',
        name: 'file',
        onDownload: (file: any) => {
          if (file && file.response && file.response.data) {
            window.open(file.response.data);
          }
        },
      },
      fieldName: 'approveContent',
      label: '验收报告',
      renderComponentContent: () => {
        return {
          default: () =>
            h(
              h('div', [
                h(Plus, {
                  style: { margin: '5px auto', color: '#bdbbbb' },
                }),
                '上传附件',
              ]),
            ),
        };
      },
      rules: 'required',
    },
    {
      component: 'Upload',
      dependencies: {
        if(values) {
          return values.approveStatus === 1;
        },
        triggerFields: ['approveStatus'],
      },
      labelWidth: 100,
      componentProps: {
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
        showUploadList: { showPreviewIcon: false, showDownloadIcon: true },
        listType: 'picture-card',
        name: 'file',
        onDownload: (file: any) => {
          if (file && file.response && file.response.data) {
            window.open(file.response.data);
          }
        },
      },
      fieldName: 'approveContent',
      label: '审核报告  ',
      renderComponentContent: () => {
        return {
          default: () =>
            h(
              h('div', [
                h(Plus, {
                  style: { margin: '5px auto', color: '#bdbbbb' },
                }),
                '上传附件',
              ]),
            ),
        };
      },
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content1',
      label: '拟对该企业奖补资金总额',
      dependencies: {
        if(values) {
          return values.approveStatus === 1;
        },
        triggerFields: ['approveStatus'],
      },
      componentProps: {
        placeholder: '请输入',
      },
      suffix: () =>
        h('span', { class: 'w-[35px]', style: 'display:block' }, '万元'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'content213',
      label: '已拨付资金',
      dependencies: {
        if(values) {
          return values.approveStatus === 1;
        },
        triggerFields: ['approveStatus'],
      },
      componentProps: {
        placeholder: '请输入',
      },
      suffix: () =>
        h('span', { class: 'w-[35px]', style: 'display:block' }, '万元'),
      rules: 'required',
    },
    {
      fieldName: 'approveRemark',
      dependencies: {
        required: (values) => {
          return values.approveStatus === 2;
        },
        triggerFields: ['approveStatus'],
      },
      label: '备注',
      component: 'Textarea',
      componentProps: {
        placeholder: '请输入',
      },
    },
  ];
}
// 预拨付
export function payModelSchema(): VbenFormSchema[] {
  return [
    // ...useFormModelSchema(),
    {
      labelWidth: 120,
      fieldName: 'preInvoice',
      component: 'Upload',
      label: '发票',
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
        listType: 'picture-card',
        name: 'file',
        onDownload: (file: any) => {
          if (file && file.response && file.response.data) {
            window.open(file.response.data);
          }
        },
      },
      rules: 'required',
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
      labelWidth: 120,
      rules: 'required',
      fieldName: 'prePayment',
      component: 'Upload',
      label: '付款信息',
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
        listType: 'picture-card',
        name: 'file',
        onDownload: (file: any) => {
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
      labelWidth: 120,
      rules: 'required',
      fieldName: 'prePaymentVoucher',
      component: 'Upload',
      label: '付款凭证',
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
        listType: 'picture-card',
        name: 'file',
        onDownload: (file: any) => {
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
  ];
}
// 预验收
export function checkModelSchema(): VbenFormSchema[] {
  return [
    {
      labelWidth: 120,
      rules: 'required',
      fieldName: 'invoice',
      component: 'Upload',
      label: '发票',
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
        listType: 'picture-card',
        name: 'file',
        onDownload: (file: any) => {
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
      labelWidth: 120,
      rules: 'required',
      fieldName: 'payment',
      component: 'Upload',
      label: '付款记录',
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
        listType: 'picture-card',
        name: 'file',
        onDownload: (file: any) => {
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
      labelWidth: 120,
      rules: 'required',
      fieldName: 'paymentVoucher',
      component: 'Upload',
      label: '付款凭证',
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
        listType: 'picture-card',
        name: 'file',
        onDownload: (file: any) => {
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
      labelWidth: 120,
      rules: 'required',
      fieldName: 'inspectionReport',
      component: 'Upload',
      label: '验收报告',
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
        listType: 'picture-card',
        name: 'file',
        onDownload: (file: any) => {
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
                '上传报告',
              ]),
            ),
        };
      },
    },
  ];
}
