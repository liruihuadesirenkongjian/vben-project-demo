import { updatePreferences } from '@vben/preferences';

// 异步加载路由(动态路由)，true:开启，false:不开启
export const asyncRoutes = true;
// 系统名称，使用updatePreferences更新配置项
const systemName = '晋中市数字化转型平台';
updatePreferences({
  app: {
    name: systemName,
  },
});
// 技术支持
const copyright = '';
// 请求的headers参数
export const projectCode = 'ec-portal';
// 环境位置
export const location = 'http://22.168.90.231:18080/portal/#';
export const homeLocation = 'http://22.168.90.231:18080/portal/#/portal/home';

// 云时代使用三方登录标识
export const ysdLoginFlag = true;

// 微服务列表
// 微服务列表
export const serveList: any = [
  {
    code: 'adminServe', // 服务唯一标识码
    name: '晋中市数字化转型平台', // 服务名称
    // url: 'http://192.168.4.244:15000',  		// 服务地址
    url: 'http://22.168.90.231:18080', // 服务地址
    proxyNginx: '/api', // 代理路径前缀
    proxyGateway: '/ec-api', // 网关路径前缀
    path: '/ec-portal', // 服务路径前缀
    isChangeOrigin: true, // 是否跨域
    menuCode: [
      'account',
      'system',
      'dict',
      'log',
      'dept',
      'post',
      'role',
      'user',
      'databaseManage',
      'databaseTableManage',
      'databaseTableColumnManage',
      'portal',
    ], // 服务模块标识码
  },
  {
    code: 'basicServe',
    name: '统一基础服务',
    // url: 'http://192.168.4.244:15000',
    url: 'http://22.168.90.231:18080', // 服务地址
    proxyNginx: '/api',
    proxyGateway: '/ec-api',
    path: '/ec-basic',
    isChangeOrigin: true,
    menuCode: ['file', 'basic'],
  },
];
// 通过菜单code获取服务地址，如果临时需要测试问题可以修改此方法返回值本地调试，一般不建议这样做，如本地调试完切记复原代码
export const getServe = (code: string) => {
  const serve = serveList.find((i: any) => i.menuCode.includes(code));
  return serve ? serve.url + serve.proxyNginx + serve.path : undefined;
};
