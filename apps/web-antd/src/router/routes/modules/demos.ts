import type { RouteRecordRaw } from 'vue-router';

// import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '演示页面',
    },
    name: 'Demo',
    path: '/demo',
    children: [
      {
        name: 'DemoCommonUser',
        path: '/demo/common-user',
        component: () => import('#/views/demo/common-user/common-user.vue'),
        meta: {
          affixTab: true,
          icon: 'lucide:area-chart',
          title: '快速搭建常用页面',
        },
      },
      {
        name: 'DemoCommonUserDoc',
        path: '/demo/common-user-doc',
        component: () => import('#/views/demo/common-user-doc/index.vue'),
        meta: {
          icon: 'lucide:file-text',
          title: '常用页面使用文档',
        },
      },
      {
        name: 'DemoForm',
        path: '/demo/form-demo',
        component: () => import('#/views/demo/form_demo/form_demo.vue'),
        meta: {
          affixTab: true,
          icon: 'lucide:area-chart',
          title: '表单演示',
        },
      },
      {
        name: 'DemoTable',
        path: '/demo/table-demo',
        component: () => import('#/views/demo/table_demo/table-demo.vue'),
        meta: {
          icon: 'carbon:workspace',
          title: '表格演示',
        },
      },
    ],
  },
];

export default routes;
