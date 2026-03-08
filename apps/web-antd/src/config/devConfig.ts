import { updatePreferences } from '@vben/preferences';

// 异步加载路由(动态路由)，true:开启，false:不开启
export const asyncRoutes = true;
// 系统名称，使用updatePreferences更新配置项
const systemName = '晋中市数字化转型综合服务平台';
updatePreferences({
  app: {
    name: systemName,
  },
});
// 技术支持
const copyright = '';
// 请求的headers参数
export const projectCode = 'jinzhong-digital-trans';
// 环境位置
export const location = '#';
export const homeLocation = '/portal/#/portal/home';
// export const location = 'http://192.168.4.244:15000/portal/#';
// export const homeLocation = 'http://192.168.4.244:15000/portal/#/portal/home'

// 云时代使用三方登录标识
export const ysdLoginFlag = false;
// export const ysdLoginFlag = true;

// 微服务列表
export const serveList: any = [
  {
    code: 'adminServe', // 服务唯一标识码

    name: '晋中市数字化转型综合服务平台', // 服务名称

    // url: 'http://192.168.27.176:23000',  		// 服务地址
    // url: 'http://192.168.137.1:23000',  		// bendi
    // url: "http://192.168.4.243:23000", // bendi
    url: 'http://127.0.0.1:23000', // bendi
    // url: "http://172.81.12.3:23000", // bendi
    proxyNginx: '/api', // 代理路径前缀
    proxyGateway: '/api', // 网关路径前缀
    path: '', // 服务路径前缀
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
      'enterprise',
    ], // 服务模块标识码
  },
  {
    code: 'basicServe',
    name: '统一基础服务',
    // url: 'http://192.168.137.1:23000',
    // url: "http://192.168.4.243:23000", // bendi
    url: 'http://127.0.0.1:23000', // bendi
    // url: "http://172.81.12.3:23000", // bendi
    proxyNginx: '/api',
    proxyGateway: '/api',
    path: '',
    isChangeOrigin: true,
    menuCode: ['file', 'basic'],
  },
];
// 通过菜单code获取服务地址，如果临时需要测试问题可以修改此方法返回值本地调试，一般不建议这样做，如本地调试完切记复原代码
export const getServe = (code: string) => {
  const serve = serveList.find((i: any) => i.menuCode.includes(code));
  // return serve ? serve.url + serve.proxyNginx + serve.path : undefined;
  return serve.url;
};
