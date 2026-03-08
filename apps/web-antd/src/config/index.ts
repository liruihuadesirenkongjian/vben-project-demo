// 动态引入对应配置文件, MODE为文件env后面的名称
const envFlag = 'dev';
// 获取文件
const modules: any = import.meta.glob('./*.ts', { eager: true });
function mapComponent(flag: string) {
  const key = `./${flag}Config.ts`;
  return modules[key] ?? null;
}
// 定义
const configs: any = mapComponent(envFlag);
// 提示，想要使用环境定义，需要配置env下的NODE_ENV，引用为import.meta.env.VITE_USER_NODE_ENV
export { configs };
