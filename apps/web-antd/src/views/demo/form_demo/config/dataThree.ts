import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import dayjs from 'dayjs';

import { z } from '#/adapter/form';
// import { getCity } from '#/api/common/api';
// import { getEntInfoType } from '#/api/common/dict';
import { enterpriseZD, enterTypeSH } from '#/utils/dictionary';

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

export function useFormModelSchemaThree(): VbenFormSchema[] {
  return [
    {
      fieldName: 'zwjy',
      label: '中文校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入中文')
        .regex(/^[\u4E00-\u9FA5]+$/, '只能输入中文'),
    },
    {
      fieldName: 'yxjy',
      label: '邮箱校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z.string().min(1, '请输入邮箱').email('请输入正确的邮箱格式'),
    },
    {
      fieldName: 'xydmjy',
      label: '社会信用代码校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入统一社会信用代码')
        .length(18, '统一社会信用代码必须为18位')
        .regex(
          /^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/,
          '请输入正确的统一社会信用代码格式',
        ),
    },
    {
      fieldName: 'sfzhjy',
      label: '身份证号校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入身份证号')
        .length(18, '身份证号必须为18位')
        .regex(
          /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[0-9X]$/i,
          '请输入正确的身份证号格式',
        ),
    },
    {
      fieldName: 'sjhjy',
      label: '手机号校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入手机号')
        .length(11, '手机号必须为11位')
        .regex(/^1[3-9]\d{9}$/, '请输入正确的手机号格式'),
    },
    {
      fieldName: 'cszjy',
      label: '纯数字校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z.string().min(1, '请输入数字').regex(/^\d+$/, '只能输入纯数字'),
    },
    {
      fieldName: 'xswsjy',
      label: '纯数字和保留小数位数校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入正确内容')
        .regex(
          /^(?!0\d)(?!.*\.$)(?:[1-9]\d*|0)(?:\.\d{1,2})?$/,
          '请输入正确的金额格式（最多两位小数）',
        ),
    },
    {
      fieldName: 'zwymjy',
      label: '中文英文校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入内容')
        .regex(/^[\u4E00-\u9FA5a-z]+$/i, '只能输入中文和英文'),
    },
    {
      fieldName: 'yhmjy',
      label: '用户名校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(3, '用户名长度不能少于3位')
        .max(20, '用户名长度不能超过20位')
        .regex(/^\w+$/, '用户名只能包含字母、数字和下划线'),
    },
    {
      fieldName: 'mmjy',
      label: '密码强度校验',
      component: 'InputPassword',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(6, '密码长度不能少于6位')
        .max(20, '密码长度不能超过20位')
        .regex(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{6,20}$/,
          '密码必须包含大小写字母和数字',
        ),
    },
    {
      fieldName: 'yzmjy',
      label: '验证码校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .length(6, '验证码必须为6位')
        .regex(/^\d+$/, '验证码只能输入数字'),
    },
    {
      fieldName: 'lxdhjy',
      label: '联系电话校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入联系电话')
        .regex(/^(0\d{2,3}-?\d{7,8}|1[3-9]\d{9})$/, '请输入正确的联系电话格式'),
    },
    {
      fieldName: 'dzyzjyy',
      label: '电子邮箱校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入电子邮箱')
        .email('请输入正确的电子邮箱格式'),
    },
    {
      fieldName: 'ipjy',
      label: 'IP地址校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入IP地址')
        .regex(
          /^((25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(25[0-5]|2[0-4]\d|[01]?\d\d?)$/,
          '请输入正确的IP地址格式',
        ),
    },
    {
      fieldName: 'urljy',
      label: 'URL地址校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入URL地址')
        .regex(
          /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*$/,
          '请输入正确的URL地址格式',
        ),
    },
    {
      fieldName: 'yhkhy',
      label: '银行卡号校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入银行卡号')
        .length(16, '银行卡号必须为16位')
        .regex(/^\d{16}$/, '银行卡号只能输入数字'),
    },
    {
      fieldName: 'yzbmjy',
      label: '邮政编码校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入邮政编码')
        .length(6, '邮政编码必须为6位')
        .regex(/^\d{6}$/, '邮政编码只能输入数字'),
    },
    {
      fieldName: 'hzjy',
      label: '护照号校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入护照号')
        .regex(/^[A-Z0-9]{6,9}$/i, '请输入正确的护照号格式'),
    },
    {
      fieldName: 'jgzjy',
      label: '军官证校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入军官证号')
        .regex(/^[A-Z0-9]{7,10}$/i, '请输入正确的军官证格式'),
    },
    {
      fieldName: 'cphjy',
      label: '车牌号校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入车牌号')
        .regex(
          /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领A-Z][A-Z][A-Z0-9]{4}[A-Z0-9挂学警港澳]$/,
          '请输入正确的车牌号格式',
        ),
    },
    {
      fieldName: 'macjy',
      label: 'MAC地址校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入MAC地址')
        .regex(
          /^([0-9A-F]{2}[:-]){5}([0-9A-F]{2})$/i,
          '请输入正确的MAC地址格式',
        ),
    },
    {
      fieldName: 'rqjy',
      label: '日期格式校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入日期')
        .regex(/^\d{4}-\d{2}-\d{2}$/, '请输入正确的日期格式（YYYY-MM-DD）'),
    },
    {
      fieldName: 'sjjy',
      label: '时间格式校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入时间')
        .regex(
          /^([01]?\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/,
          '请输入正确的时间格式（HH:MM 或 HH:MM:SS）',
        ),
    },
    {
      fieldName: 'bfbjy',
      label: '百分比校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入百分比')
        .regex(/^\d+(\.\d+)?%$/, '请输入正确的百分比格式（如：50%）'),
    },
    {
      fieldName: 'zsfwjy',
      label: '整数范围校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入整数')
        .regex(/^\d+$/, '只能输入整数')
        .refine(
          (val) => Number.parseInt(val) >= 1 && Number.parseInt(val) <= 100,
          '请输入1-100之间的整数',
        ),
    },
    {
      fieldName: 'xsfwjy',
      label: '小数范围校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入小数')
        .regex(/^\d+(\.\d+)?$/, '只能输入数字')
        .refine(
          (val) => Number.parseFloat(val) >= 0 && Number.parseFloat(val) <= 100,
          '请输入0-100之间的数字',
        ),
    },
    {
      fieldName: 'zfcclwjy',
      label: '字符串长度范围校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(5, '字符串长度不能少于5位')
        .max(50, '字符串长度不能超过50位'),
    },
    {
      fieldName: 'tszfjy',
      label: '特殊字符校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入内容')
        .regex(/^[\u4E00-\u9FA5\w]+$/, '不能包含特殊字符'),
    },
    {
      fieldName: 'zdyjy',
      label: '自定义正则校验',
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
        allowClear: true,
      },
      rules: z
        .string()
        .min(1, '请输入内容')
        .regex(/^[A-Z0-9]{8,12}$/i, '请输入8-12位字母和数字的组合'),
    },

    {
      component: 'RangePicker',
      fieldName: 'dayRange',
      label: '日期范围',
      componentProps: {
        placeholder: ['开始日期', '结束日期'],
        valueFormat: 'YYYY-MM-DD',
        disabledDate: (current: any) => {
          return current && current < dayjs().subtract(1, 'day').endOf('day');
        },
      },
      rules: z
        .array(z.string())
        .min(2, '请选择日期范围')
        .refine((val) => {
          if (val && val.length === 2) {
            return (
              dayjs(val[1]).isAfter(val[0]) || dayjs(val[1]).isSame(val[0])
            );
          }
          return true;
        }, '结束日期不能早于开始日期'),
    },
    // {
    //   component: 'RangePicker',
    //   fieldName: 'monthRange',
    //   label: '月份范围',
    //   componentProps: {
    //     picker: 'month',
    //     placeholder: ['开始月份', '结束月份'],
    //     valueFormat: 'YYYY-MM',
    //     disabledDate: (current: any) => {
    //       return current && current > dayjs().endOf('month');
    //     },
    //   },
    //   rules: z
    //     .array()
    //     .min(2, '请选择月份范围')
    //     .refine((val) => {
    //       if (val && val.length === 2) {
    //         return (
    //           dayjs(val[1]).isAfter(val[0]) || dayjs(val[1]).isSame(val[0])
    //         );
    //       }
    //       return true;
    //     }, '结束月份不能早于开始月份'),
    // },
    // {
    //   component: 'RangePicker',
    //   fieldName: 'quarterRange',
    //   label: '季度范围',
    //   componentProps: {
    //     picker: 'quarter',
    //     placeholder: ['开始季度', '结束季度'],
    //     format: 'YYYY年第Q季度',
    //     valueFormat: 'YYYY年第Q季度',
    //     disabledDate: (current: any) => {
    //       const currentQuarter = Math.floor((current.month() + 3) / 3);
    //       const now = dayjs();
    //       const nowQuarter = Math.floor((now.month() + 3) / 3);
    //       return (
    //         (current && current.year() > now.year()) ||
    //         (current.year() === now.year() && currentQuarter > nowQuarter)
    //       );
    //     },
    //   },
    //   rules: z
    //     .array()
    //     .min(2, '请选择季度范围')
    //     .refine((val) => {
    //       if (val && val.length === 2) {
    //         // 转换季度格式为日期进行比较
    //         const start = val[0].replace(/年第(\d)季度/, '-$1-01');
    //         const end = val[1].replace(/年第(\d)季度/, '-$1-01');
    //         return dayjs(end).isAfter(start) || dayjs(end).isSame(start);
    //       }
    //       return true;
    //     }, '结束季度不能早于开始季度'),
    // },
    // {
    //   component: 'RangePicker',
    //   fieldName: 'yearRange',
    //   label: '年份范围',
    //   componentProps: {
    //     picker: 'year',
    //     placeholder: ['开始年份', '结束年份'],
    //     format: 'YYYY',
    //     valueFormat: 'YYYY',
    //     disabledDate: (current: any) => {
    //       return current && current > dayjs();
    //     },
    //   },
    //   rules: z
    //     .array()
    //     .min(2, '请选择年份范围')
    //     .refine((val) => {
    //       if (val && val.length === 2) {
    //         return Number.parseInt(val[1]) >= Number.parseInt(val[0]);
    //       }
    //       return true;
    //     }, '结束年份不能早于开始年份'),
    // },
    // {
    //   component: 'TimePicker',
    //   fieldName: 'timeRange',
    //   label: '时间范围选择器',
    //   componentProps: {
    //     range: true,
    //     placeholder: ['开始时间', '结束时间'],
    //     valueFormat: 'HH:mm:ss',
    //   },
    //   rules: z
    //     .array()
    //     .min(2, '请选择时间范围')
    //     .refine((val) => {
    //       if (val && val.length === 2) {
    //         return (
    //           dayjs(`2000-01-01 ${val[1]}`).isAfter(`2000-01-01 ${val[0]}`) ||
    //           dayjs(`2000-01-01 ${val[1]}`).isSame(`2000-01-01 ${val[0]}`)
    //         );
    //       }
    //       return true;
    //     }, '结束时间不能早于开始时间'),
    // },
  ];
}
