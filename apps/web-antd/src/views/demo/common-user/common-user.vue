<script lang="ts" setup>
// import type { DropdownButton } from 'ant-design-vue';

import type { Recordable } from '@vben/types';

import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { nextTick, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

// @ts-ignore
import { confirm, Page, useVbenModal } from '@vben/common-ui';
import { DownOutlined } from '@vben/icons';

// @ts-ignore
import {
  Button,
  Dropdown,
  Menu,
  MenuItem,
  message,
  Space,
} from 'ant-design-vue';
import dayjs from 'dayjs';

// @ts-ignore
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import ImportExcel from '#/components/import/index.vue';

// @ts-ignore
import approvePay from './components/approvePay.vue';
// @ts-ignore
import Form from './components/enterpriseClassificationForm.vue';
import { useColumns, useGridFormSchema } from './config/data';
import { api } from './config/mock';

const [FormModal, formDrawerApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

const callBack = reactive<any>({
  title: ceshiLinkBtn,
  switch: ceshiSwitch,
});

function normalizeQueryParams(values: Recordable<any>) {
  const {
    // eslint-disable-next-line unused-imports/no-unused-vars
    time,
    month,
    year,
    range,
    quarter,
    createTime,
    startTime: s,
    endTime: e,
    ...rest
  } = (values || {}) as Recordable<any>;

  let startTime = s;
  let endTime = e;

  if (
    (!startTime || !endTime) &&
    Array.isArray(createTime) &&
    createTime.length === 2
  ) {
    [startTime, endTime] = createTime;
  }

  if ((!startTime || !endTime) && range) {
    const d = dayjs(range).format('YYYY-MM-DD');
    startTime = d;
    endTime = d;
  }
  if ((!startTime || !endTime) && month) {
    startTime = dayjs(month).startOf('month').format('YYYY-MM-DD');
    endTime = dayjs(month).endOf('month').format('YYYY-MM-DD');
  }
  if ((!startTime || !endTime) && year) {
    const y = String(year).slice(0, 4);
    startTime = dayjs(`${y}-01-01`).format('YYYY-MM-DD');
    endTime = dayjs(`${y}-12-31`).format('YYYY-MM-DD');
  }
  if ((!startTime || !endTime) && quarter) {
    const m = String(quarter).match(/(\d{4})年第(\d)季度/);
    if (m) {
      const y = Number(m[1]);
      const q = Number(m[2]);
      // eslint-disable-next-line unicorn/no-nested-ternary
      const startMonth = q === 1 ? 1 : q === 2 ? 4 : q === 3 ? 7 : 10;
      const endMonth = startMonth + 2;
      const sDate = dayjs(
        `${y}-${String(startMonth).padStart(2, '0')}-01`,
      ).startOf('month');
      const eDate = dayjs(`${y}-${String(endMonth).padStart(2, '0')}-01`).endOf(
        'month',
      );
      startTime = sDate.format('YYYY-MM-DD');
      endTime = eDate.format('YYYY-MM-DD');
    }
  }

  return {
    ...rest,
    ...(startTime ? { startTime } : {}),
    ...(endTime ? { endTime } : {}),
  } as Recordable<any>;
}

function getTimeLabel(values?: Recordable<any>) {
  const latest =
    values ||
    ((gridApi?.formApi?.getLatestSubmissionValues?.() ||
      {}) as Recordable<any>);
  const { time, range, month, year, quarter } = latest as Recordable<any>;
  let label = '';
  if (time === 3 && quarter) {
    label = String(quarter);
  } else if (time === 2 && month) {
    label = dayjs(month).format('YYYY年MM月');
  } else if (time === 4 && year) {
    label = `${String(year).slice(0, 4)}年`;
  } else if (time === 1 && range) {
    label = dayjs(range).format('YYYY-MM-DD');
  } else {
    const params = normalizeQueryParams(latest as Recordable<any>);
    const s = (params as any).startTime;
    const e = (params as any).endTime;
    if (s && e) {
      label = s === e ? s : `${s} - ${e}`;
    }
  }
  return label;
}

const router = useRouter();

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
    submitOnChange: true,
    submitButtonOptions: {
      content: '查询',
    },
  },
  gridOptions: {
    columns: useColumns(callBack),
    height: '800px',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }: any, formValues: any) => {
          const label = getTimeLabel(formValues);
          // 保存初始表头文字
          const initialTitle = '企业定级评测';

          // 根据label更新表头文字
          if (label) {
            // 确保只添加一次时间标签，避免重复添加
            // eslint-disable-next-line unicorn/prefer-ternary
            if (table_title.value.includes('—')) {
              // 如果已经有时间标签，只更新标签部分
              table_title.value = `${initialTitle}—${label}`;
            } else {
              table_title.value = `${initialTitle}—${label}`;
            }
          } else {
            // 当重置筛选条件时，回到初始文字
            table_title.value = initialTitle;
          }

          // 更新表头
          handlerTableHeaderEdit(gridApi);

          const resolve: any = await api.projectPage({
            current: page.currentPage,
            size: page.pageSize,
            ...formValues,
          });
          console.warn('🚀 ~ resolve:', resolve);

          return {
            records: resolve.records,
            total: resolve.total,
          };
        },
      },
    },
    rowConfig: {
      keyField: 'id',
    },
    exportConfig: {
      types: ['xlsx', 'csv', 'pdf'],
    },
    pagerConfig: {
      enabled: true,
    },
    treeConfig: {
      parentField: 'parentCode',
      childrenField: 'children',
      rowField: 'id',
      transform: false,
      padding: true,
      reserve: true,
    },
    toolbarConfig: {
      custom: true,
      export: true,
      refresh: { code: 'query' },
      search: true,
      zoom: false,
    },
  } as VxeTableGridOptions,
});

// eslint-disable-next-line unused-imports/no-unused-vars
async function ceshiLinkBtn(row: any, clos: any) {
  if (!row.title) return message.warning('数据为空,无法查看信息');
  formDrawerApi
    .setState({ title: '测试是否正常打开弹窗' })
    .setData({ ...row })
    .open();
}

async function ceshiSwitch(row: any, column: any, checked: any, event: Event) {
  // 在这里处理回调逻辑
  console.warn('开关状态变化:', row, column.field, checked, event);
  // 可以添加符合条件时的逻辑
  if (checked) {
    // 符合条件的回调
    console.warn('开关已开启');
  }
}

// 新增
function onCreate() {
  formDrawerApi.setState({ title: '新增' }).setData({}).open();
}

// 编辑
function onEdit(row: any) {
  formDrawerApi.setState({ title: '编辑' }).setData(row).open();
}

// 查看
function onView(row: any) {
  formDrawerApi
    .setState({ title: '查看' })
    .setData({ ...row, isView: true })
    .open();
}

// 审核
const [approvePayModal, approvePayModalApi] = useVbenModal({
  connectedComponent: approvePay,
  destroyOnClose: true,
});

function onAudit(record: any) {
  approvePayModalApi
    .setState({ title: '审核' })
    .setData({ id: record.id })
    .open();
}

// 确认
function onAffirm(row: any) {
  confirm({
    icon: 'warning',
    title: '确认',
    content: `请确认“${
      row.projectName
    }”是否通过，点击确认后，您的诊断服务券将转移至诊断商账户。`,
  })
    .then(() => {
      // confirmPage({id:row.id,enterpriseStatus: row.enterpriseStatus || 1,enterpriseRemark: row.enterpriseRemark || ''}).then(() => {
      //   message.success('操作成功');
      //   refreshGrid();
      // }).catch(() => {
      //    message.error('操作失败');
      // });
    })
    .catch(() => {
      // 用户取消
    });
}

// 删除
function onDelete(row: any) {
  confirm({
    icon: 'warning',
    title: '确认删除',
    content: `确定要删除这条记录吗？`,
  })
    .then(async () => {
      const hideLoading = message.loading({
        content: `正在删除${row.title}`,
        duration: 0,
        key: 'action_process_msg',
      });
      await api.projectRemove(row.id);
      hideLoading();
      message.success('删除成功！');
      onRefresh();
    })
    .catch(() => {
      // 用户取消
    });
}

// 刷新
function onRefresh() {
  gridApi.query();
}

// 下载模版
const importTemplate = async () => {
  try {
    // const param: any = gridApi.formApi.getValues();
    // const res = await downloadPostExcel({ name: param.name });
    // downloadExcel(res, '岗位信息模板');
    message.success('下载成功');
  } catch (error) {
    console.warn(error);
  }
};

// 下载模版
const downloadTemplate = async () => {
  try {
    // const param: any = gridApi.formApi.getValues();
    // const res = await downloadPostExcel({ name: param.name });
    // downloadExcel(res, '岗位信息模板');
    message.success('下载成功');
  } catch (error) {
    console.warn(error);
  }
};

// 导入
const importExcelRef = ref<any>();
const onTolead = async () => {
  importExcelRef.value.open();
};

// 导入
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

// 导出数据
const exportFiles = async () => {
  try {
    // const param: any = gridApi.formApi.getValues();
    // const res = await exportPosition({ name: param.name });
    message.success('导出成功');
    // downloadExcel(res, table_title.value);
  } catch (error) {
    console.warn(error);
  }
};

// 批量删除
async function allRemove() {
  const selectRows = gridApi.grid.getCheckboxRecords();
  if (selectRows.length === 0) return message.error('请先选中需要删除的行');
  const titles = selectRows.map((item: any) => item.title);
  const ids = selectRows.map((item: any) => item.id);
  confirm({
    icon: 'warning',
    title: '确认删除',
    content: `确定要删除这条记录吗？`,
  })
    .then(async () => {
      const hideLoading = message.loading({
        content: `正在删除${titles}`,
        duration: 0,
        key: 'action_process_msg',
      });
      await api.projectBatchRemove(ids);
      hideLoading();
      message.success('删除成功！');
      onRefresh();

      // 清空选中数据
      gridApi.grid.clearCheckboxRow();
    })
    .catch(() => {
      // 用户取消
    });
}

function handlerTableHeaderEdit(gridApi: any) {
  if (!gridApi) return message.warning('表格配置没有加载完成');
  const tableColumns = useColumns(callBack);
  const { column, action } = tableColumns?.reduce(
    (acc, col) => {
      // 检查是否为操作列
      const isActionColumn =
        (col.field === 'action' || col.field === 'operation') &&
        col.title === '操作';

      if (isActionColumn) {
        acc.action = col;
      } else {
        acc.column.push(col);
      }
      return acc;
    },
    {
      column: [] as any[],
      action: null as any,
    },
  ) || { column: [], action: null }; // 添加默认值处理

  const headerColumn = {
    title: table_title.value,
    align: 'center',
    headerAlign: 'center',
    field: 'editInput',
    headerRender: { name: 'TableHeaderEdit' },
    children: [...column],
  };
  gridApi.setGridOptions({
    columns: [headerColumn, action],
  });
}

nextTick(() => {
  handlerTableHeaderEdit(gridApi);
});

const table_title = ref<string>('企业定级评测');
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="onRefresh" />

    <approvePayModal @success="onRefresh" />

    <Grid table-title="生产经营信息列表">
      <template #toolbar-tools>
        <Space>
          <Button type="primary" @click="downloadTemplate"> 下11载模版 </Button>
          <Button type="primary" @click="onTolead"> 导入数据(弹窗式) </Button>
          <Button type="primary" @click="importFiles">
            导入数据(按钮式)
          </Button>
          <Button type="primary" @click="exportFiles"> 导出数据 </Button>
          <Button type="primary" @click="onCreate"> 新增企业定级评测 </Button>
          <Button type="primary" @click="allRemove"> 批量删除 </Button>
          <Button type="primary" @click="router.push('/demo/common-user-doc')">
            使用文档
          </Button>
        </Space>
      </template>

      <template #action="{ row }">
        <Space>
          <!-- 高频按钮：正常显示 -->
          <Button type="primary" size="small" @click="onView(row)">查看</Button>
          <Button type="primary" size="small" @click="onEdit(row)">编辑</Button>

          <!-- 其他按钮：放入更多菜单 -->
          <Dropdown :arrow="true" placement="bottom">
            <Button type="link" size="small">
              更多
              <DownOutlined class="mb-[4px] ml-[8px]" />
            </Button>

            <template #overlay>
              <Menu style="min-width: 100px; padding: 8px 4px">
                <!-- 审核按钮（有权限控制） -->
                <MenuItem
                  v-access="[
                    'ratingEvaluation:enterpriseClassification:approve',
                  ]"
                  @click="onAudit(row)"
                >
                  审核
                </MenuItem>

                <!-- 确认按钮（有权限控制） -->
                <MenuItem
                  v-access="['ratingEvaluation:enterpriseClassification:sure']"
                  @click="onAffirm(row)"
                >
                  确认
                </MenuItem>

                <!-- 删除按钮 -->
                <MenuItem danger @click="onDelete(row)"> 删除 </MenuItem>
              </Menu>
            </template>

            <!-- <template #icon><DownOutlined /></template> -->
          </Dropdown>
        </Space>
      </template>
    </Grid>

    <!-- 导入弹窗 -->
    <ImportExcel
      upload-action="/api/digital-trans-admin/admin/position/import/excel"
      upload-msg="是否更新已经存在的岗1位数据"
      @success="onRefresh"
      @import-template="importTemplate"
      ref="importExcelRef"
    />
  </Page>
</template>
