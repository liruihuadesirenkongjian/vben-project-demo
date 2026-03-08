const options = [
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
];

// 模拟级联数据
const cascaderOptions = [
  {
    id: 1,
    name: '浙江省',
    children: [
      {
        id: 11,
        name: '杭州市',
        children: [
          { id: 111, name: '西湖区' },
          { id: 112, name: '余杭区' },
          { id: 113, name: '江干区' },
        ],
      },
      {
        id: 12,
        name: '宁波市',
        children: [
          { id: 121, name: '海曙区' },
          { id: 122, name: '江北区' },
        ],
      },
    ],
  },
  {
    id: 2,
    name: '江苏省',
    children: [
      {
        id: 21,
        name: '南京市',
        children: [
          { id: 211, name: '玄武区' },
          { id: 212, name: '秦淮区' },
        ],
      },
      {
        id: 22,
        name: '苏州市',
        children: [
          { id: 221, name: '姑苏区' },
          { id: 222, name: '吴中区' },
        ],
      },
    ],
  },
];

// 模拟树数据
const treeOptions = [
  {
    id: 1,
    name: '公司管理',
    children: [
      {
        id: 11,
        name: '部门管理',
        children: [
          { id: 111, name: '技术部' },
          { id: 112, name: '市场部' },
          { id: 113, name: '财务部' },
        ],
      },
      {
        id: 12,
        name: '员工管理',
      },
    ],
  },
  {
    id: 2,
    name: '系统设置',
    children: [
      {
        id: 21,
        name: '权限管理',
      },
      {
        id: 22,
        name: '菜单管理',
      },
    ],
  },
];

export const dataList = () => {
  return new Promise((resolve, reject) => {
    resolve(options);
  });
};

export const cascaderDataList = () => {
  return new Promise((resolve, reject) => {
    resolve(cascaderOptions);
  });
};

export const treeDataList = () => {
  return new Promise((resolve, reject) => {
    resolve(treeOptions);
  });
};
