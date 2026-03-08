import type { Recordable } from '@vben/types';

// const serve = configs.getServe("system");
import { requestClient } from '#/api/request';

// import { configs } from "#/config/index";
const serve = 'system';
const API = {
  projectPage: `${serve}/material/info/page`,
  projectList: `${serve}/material/info/list`,
  projectSave: `${serve}/material/info/save`,
  projectUpdate: `${serve}/material/info/update`,
  projectRemove: `${serve}/material/info/remove`,
  projectExport: `${serve}/material/info/excel/export`,
  projectImport: `${serve}/material/info/excel/import`,
  projectTemplate: `${serve}/material/info/excel/template`,
  approvePage: `${serve}/enterprise/project/approve`,
};

export namespace SystemRoleApi {
  export interface SystemRole {
    [key: string]: any;
    id: string;
    name: string;
    code: string;
    sort: number;
    menus: string[];
    status: 0 | 1;
    remark?: string;
  }
}

/**
 * 分页查询
 */
async function projectPage(params: Recordable<any>) {
  return requestClient.get<Array<SystemRoleApi.SystemRole>>(API.projectPage, {
    params,
  });
}
// 查询全部
async function projectList(params: Recordable<any>) {
  return requestClient.get<Array<SystemRoleApi.SystemRole>>(API.projectList, {
    params,
  });
}
/**
 * 新增数据
 */
async function projectSave(data: Omit<SystemRoleApi.SystemRole, 'id'>) {
  return requestClient.post(API.projectSave, data);
}
/**
 * 修改数据
 *
 */
async function projectUpdate(
  id: string,
  data: Omit<SystemRoleApi.SystemRole, 'id'>,
) {
  return requestClient.post(API.projectUpdate, { id, ...data });
}
// 删除
async function projectRemove(id: any) {
  return requestClient.post(`${API.projectRemove}?id=${id}`);
}

// 导出
async function projectExport(data: any) {
  return requestClient.download<Blob>(API.projectExport, {
    data,
    responseType: 'blob',
  });
}
async function projectImport(file: any) {
  return requestClient.upload<Blob>(API.projectImport, { file });
}
// 模板
async function projectTemplate() {
  return requestClient.download<Blob>(API.projectTemplate, {
    responseType: 'blob',
  });
}
export async function approvePage(data: any) {
  return requestClient.post(API.approvePage, data);
}
export {
  projectExport,
  projectImport,
  projectList,
  projectPage,
  projectRemove,
  projectSave,
  projectTemplate,
  projectUpdate,
};
