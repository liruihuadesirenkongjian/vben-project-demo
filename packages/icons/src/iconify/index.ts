import { createIconifyIcon } from '@vben-core/icons';

// 导出所有来自@vben-core/icons的内容，包括lucide组件
export * from '@vben-core/icons';

// 导出mdi图标组件
export const MdiKeyboardEsc = createIconifyIcon('mdi:keyboard-esc');
export const MdiKeyboardcircle = createIconifyIcon('mdi:alert-circle');
export const MdiKeyboardAdd = createIconifyIcon('gridicons:add');
export const DownOutlined = createIconifyIcon('icons8:angle-down');

// 确保Plus组件可以被正确访问
export { Plus } from '@vben-core/icons';
