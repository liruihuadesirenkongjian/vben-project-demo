// import { planTypeOptions } from "#/utils/dictionary";
import type { Recordable } from '@vben/types';

const planTypeOptions = [
  { label: '突发事件总体应急预案', value: 1 },
  { label: '专项预案', value: 2 },
  { label: '主要应急联动部门预案', value: 3 },
  { label: '市应急预案', value: 4 },
];
export const projectStatusList = [
  // {value: 0, label: '待开始'},
  { value: 1, label: '改造中' },
  { value: 2, label: '预拨付待审批' },
  { value: 3, label: '预验收待审批' },
  { value: 4, label: '已完成' },
  { value: 5, label: '预拨付已拒绝' },
  { value: 6, label: '预验收已拒绝' },
];
// // 预案类型枚举
// const PLAN_TYPES = {
//   OVERALL: 1, // 突发事件总体应急预案
//   SPECIAL: 2, // 专项预案
//   DEPARTMENT: 3, // 主要应急联动部门预案
//   CITY: 4, // 市应急预案
// };

// // 预案类型选项
// const PLAN_TYPE_OPTIONS = [
//   { label: "突发事件总体应急预案", value: PLAN_TYPES.OVERALL },
//   { label: "专项预案", value: PLAN_TYPES.SPECIAL },
//   { label: "主要应急联动部门预案", value: PLAN_TYPES.DEPARTMENT },
//   { label: "市应急预案", value: PLAN_TYPES.CITY },
// ];

// 生成随机数据
const generateRandomData = () => {
  const titles = [
    '2025年电力系统突发事件应急预案',
    '城市燃气泄漏应急处置预案',
    '重大交通事故应急救援方案',
    '自然灾害救援总体预案',
    '公共卫生事件应急响应机制',
    '消防救援专项预案',
    '危化品泄漏应急处置方案',
    '大面积停电恢复预案',
    '地震灾害应急救援预案',
    '防汛抗旱应急处置方案',
    '突发环境事件应急预案',
    '食品安全事件应急处理预案',
    '群体事件应急处置方案',
    '重大设备故障应急抢修预案',
    '传染病防控应急预案',
  ];

  const data = [];
  for (let i = 1; i <= 14; i++) {
    const type = Math.floor(Math.random() * 4) + 1;
    data.push({
      id: `plan_${i}`,
      status: Math.floor(Math.random() * 5) + 1,
      title: i === 3 ? null : titles[i - 1],
      type,
      files: [
        'http://192.168.4.240:9000/ec-project/2026-01-22/2014260127705907202-udiqiu3333.jpg',
        'http://192.168.4.240:9000/ec-project/2025-12-05/1996876374243328002-1951126231146405889.png',
        'http://192.168.4.240:9000/ec-project/2025-12-21/2002747179888066561-1993263711269699586-2024年23号.pdf',
        'http://192.168.4.240:9000/jinzhong-digital-trans/2005945030628175873.docx',
        'http://192.168.4.240:9000/jinzhong-digital-trans/2005945030565261314.xlsx',
      ],
      images:
        'http://192.168.4.240:9000/ec-project/2025-12-05/1996876374243328002-1951126231146405889.png',

      switch: Math.floor(Math.random() * 2) === 0,
      typeName: planTypeOptions.find((opt) => opt.value === type)?.label,
      content: `这是${planTypeOptions.find((opt) => opt.value === type)?.label}的详细内容，包含应急响应流程、责任分工、处置措施等。`,
      createTime: new Date(
        Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      updateTime: new Date(
        Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      createBy: `user_${Math.floor(Math.random() * 100)}`,
      updateBy: `user_${Math.floor(Math.random() * 100)}`,
      children: [
        {
          id: `plan_${i}_child`,
          status: Math.floor(Math.random() * 5) + 1,
          title: `${titles[i - 1]}-子预案`,
          type,
          files: [],
          children: [
            {
              id: `plan_${i}_child_child`,
              status: Math.floor(Math.random() * 5) + 1,
              title: `${titles[i - 1]}-子预案-子子预案`,
              type,
              files: [],
            },
          ],
        },
      ],
    });
  }
  return data;
};

// 模拟数据存储
const mockData: any = generateRandomData();

// 模拟API方法
const api = {
  // 分页查询
  projectPage: async (params: Recordable<any>) => {
    return new Promise((resolve) => {
      const { current, size, title, type } = params;
      let filtered = [...mockData];

      // 筛选
      filtered = filtered.filter((item: any) => {
        const matchTitle = !title || item.title.includes(title);
        const matchType = !type || item.type === type;
        return matchTitle && matchType;
      });
      // 分页
      const start = (current - 1) * size;
      const end = start + size;
      const list = filtered.slice(start, end);

      resolve({
        records: list,
        total: filtered.length,
      });
    });
  },

  // 新增
  projectSave: async (data: Recordable<any>) => {
    return new Promise((resolve) => {
      const newId = `plan_${Date.now()}`;
      const newPlan = {
        id: newId,
        ...data,
        typeName: planTypeOptions.find((opt) => opt.value === data.type)?.label,
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString(),
      };
      mockData.unshift(newPlan);
      resolve({ success: true, data: newPlan });
    });
  },

  // 修改
  projectUpdate: async (id: string, data: Recordable<any>) => {
    return new Promise((resolve) => {
      const index = mockData.findIndex((item: any) => item.id === id);
      if (index === -1) {
        resolve({ success: false, message: '数据不存在' });
      } else {
        mockData[index] = {
          ...mockData[index],
          ...data,
          typeName: planTypeOptions.find((opt) => opt.value === data.type)
            ?.label,
          updateTime: new Date().toISOString(),
        };
        resolve({ success: true, data: mockData[index] });
      }
    });
  },

  // 删除
  projectRemove: async (id: any) => {
    return new Promise((resolve) => {
      const index = mockData.findIndex((item: any) => item.id === id);
      if (index === -1) {
        resolve({ success: false, message: '数据不存在' });
      } else {
        mockData.splice(index, 1);
        resolve({ success: true });
      }
    });
  },

  // 批量删除
  projectBatchRemove: async (ids: string[]) => {
    return new Promise((resolve) => {
      if (!ids || ids.length === 0) {
        resolve({ success: false, message: '请选择要删除的数据' });
        return;
      }

      // 过滤掉不存在的数据
      const validIds = ids.filter((id: any) => {
        return mockData.some((item: any) => item.id === id);
      });

      if (validIds.length === 0) {
        resolve({ success: false, message: '选中的数据不存在' });
        return;
      }

      // 执行批量删除
      const newData = mockData.filter((item: any) => {
        return !validIds.includes(item.id);
      });

      // 更新模拟数据
      mockData.length = 0;
      mockData.push(...newData);

      resolve({
        success: true,
        message: `成功删除 ${validIds.length} 条数据`,
      });
    });
  },

  // 详情
  projectDetail: async (id: string) => {
    return new Promise((resolve) => {
      const item = mockData.find((item: any) => item.id === id);
      if (item) {
        resolve({ success: true, data: item });
      } else {
        resolve({ success: false, message: '数据不存在' });
      }
    });
  },
};

export { api };
