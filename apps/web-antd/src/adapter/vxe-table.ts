import type { VxeTableGridOptions } from '@vben/plugins/vxe-table';

import { h, nextTick } from 'vue';

import { SvgEdit, SvgExcel, SvgPDF, SvgWeiZhi, SvgWord } from '@vben/icons';
import { setupVbenVxeTable, useVbenVxeGrid } from '@vben/plugins/vxe-table';
import { get } from '@vben/utils';

import { objectOmit } from '@vueuse/core';
import { Badge, Button, Image, Modal, Switch, Tag } from 'ant-design-vue';
import ExcelJS from 'exceljs';
import { jsPDF } from 'jspdf';
import VxeUIPluginExportPDF from 'vxe-table-plugin-export-pdf';
import VxeTablePluginExportXLSX from 'vxe-table-plugin-export-xlsx';

import { $t } from '#/locales';

import { useVbenForm } from './form';

setupVbenVxeTable({
  configVxeTable: (vxeUI) => {
    vxeUI.setConfig({
      grid: {
        align: 'center',
        border: false,
        columnConfig: {
          resizable: true,
        },
        minHeight: 180,
        formConfig: {
          // 全局禁用vxe-table的表单配置，使用formOptions
          enabled: false,
        },
        proxyConfig: {
          autoLoad: true,
          response: {
            result: 'records',
            total: 'total',
            list: 'records',
          },
          showActiveMsg: true,
          showResponseMsg: false,
        },
        round: true,
        showOverflow: true,
        size: 'small',
      } as VxeTableGridOptions,
    });
    vxeUI.use(VxeTablePluginExportXLSX, { ExcelJS });
    vxeUI.use(VxeUIPluginExportPDF, { jsPDF });
    // 表格配置项可以用 cellRender: { name: 'Cell' },
    vxeUI.renderer.add('Cell', {
      renderTableDefault({ options }, { column, row }) {
        const value = get(row, column.field);
        const tagOptions = options ?? [
          { color: 'success', label: $t('common.enabled'), value: 1 },
          { color: 'error', label: $t('common.disabled'), value: 0 },
        ];
        const tagItem = tagOptions.find(
          (item) => String(item.value) === String(value),
        );
        return h('span', tagItem?.label);
      },
    });

    // 表格配置项可以用 cellRender: { name: 'CellTag' },
    vxeUI.renderer.add('CellTag', {
      renderTableDefault({ options, props }, { column, row }) {
        const value = get(row, column.field);
        const tagOptions = options ?? [
          { color: 'success', label: $t('common.enabled'), value: 1 },
          { color: 'error', label: $t('common.disabled'), value: 0 },
        ];
        const tagItem = tagOptions.find(
          (item) => String(item.value) === String(value),
        );
        const color = tagItem?.color || 'default';
        return h(
          Tag,
          {
            color,
            ...props,
            ...objectOmit(tagItem ?? {}, ['label']),
          },
          { default: () => tagItem?.label ?? value },
        );
      },
    });

    // 表格配置项可以用 cellRender: { name: 'CellBadge' },
    vxeUI.renderer.add('CellBadge', {
      renderTableDefault({ options, props }, { column, row }) {
        const value = get(row, column.field);
        const badgeOptions = options || [
          { value: '1', status: 'processing', label: $t('common.enabled') },
          { value: '2', status: 'default', label: $t('common.disabled') },
          { value: '3', status: 'warning', label: $t('common.pending') },
          { value: '4', status: 'success', label: $t('common.pending') },
          { value: '5', status: 'error', label: $t('common.pending') },
          { value: '6', status: 'error', label: $t('common.pending') },
        ];
        const currentConfig = badgeOptions.find(
          (item) => String(item.value) === String(value),
        );
        const status = currentConfig?.status || 'default';
        const color = currentConfig?.color || 'default';
        const text = currentConfig?.label || value;
        return h(Badge, {
          ...props,
          status,
          text,
          color,
        });
      },
    });

    // 表格配置项可以用 cellRender: { name: 'CellImage' },
    vxeUI.renderer.add('CellImage', {
      renderTableDefault(_renderOpts, params) {
        const { column, row } = params;
        return h(Image, { src: row[column.field] });
      },
    });

    // 表格配置项可以用 cellRender: { name: 'CellButtonAttachment' },
    vxeUI.renderer.add('CellButtonAttachment', {
      renderTableDefault(_renderOpts, params) {
        const { column, row } = params;
        const { props } = _renderOpts;

        // 将任意输入规范化为 URL 列表
        const toUrlList = (input: any): string[] => {
          if (!input) return [];
          if (Array.isArray(input))
            return input
              .map((v) => {
                if (typeof v === 'string') return v;
                return (
                  (v &&
                    (v.url ||
                      v.href ||
                      v.link ||
                      v.path ||
                      v.filePath ||
                      v.downloadUrl)) ||
                  ''
                );
              })
              .filter(Boolean);
          if (typeof input === 'string') {
            try {
              const parsed = JSON.parse(input);
              if (Array.isArray(parsed))
                return parsed
                  .map((v: any) =>
                    typeof v === 'string'
                      ? v
                      : (v &&
                          (v.url ||
                            v.href ||
                            v.link ||
                            v.path ||
                            v.filePath ||
                            v.downloadUrl)) ||
                        '',
                  )
                  .filter(Boolean);
            } catch {}
            if (input.includes(','))
              return input
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
            return [input];
          }
          if (typeof input === 'object') {
            const u =
              (input as any).url ||
              (input as any).href ||
              (input as any).link ||
              (input as any).path ||
              (input as any).filePath ||
              (input as any).downloadUrl ||
              '';
            return u ? [u] : [];
          }
          return [];
        };

        // 获取文件扩展名
        const getExt = (url: any | string): string => {
          try {
            const clean = url?.split('?')[0]?.split('#')[0];
            const idx = clean?.lastIndexOf('.');
            return idx === -1 ? '' : clean.slice(idx + 1).toLowerCase();
          } catch {
            return '';
          }
        };

        // 判断文件是否可预览
        const isPreviewable = (ext: string): boolean => {
          return [
            'doc',
            'docx',
            'gif',
            'jpeg',
            'jpg',
            'pdf',
            'png',
            'svg',
            'webp',
            'xls',
            'xlsx',
          ].includes(ext);
        };

        // 从URL获取文件名
        const getFilenameFromUrl = (url: string): string => {
          try {
            return url.split('/').pop()?.split('?')[0] || 'attachment';
          } catch {
            return 'attachment';
          }
        };

        // 创建下载链接
        const triggerDownload = (url: string, filename?: string) => {
          const a = document.createElement('a');
          a.href = url;
          a.download = filename || getFilenameFromUrl(url);
          a.target = '_blank';
          document.body.append(a);
          a.click();
          a.remove();
        };

        // 下载文件
        const downloadAsBlob = async (url: string, filename?: string) => {
          try {
            const resp = await fetch(url, { credentials: 'include' });
            if (!resp.ok) throw new Error(String(resp.status));
            const blob = await resp.blob();
            const objectUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = objectUrl;
            a.download = filename || getFilenameFromUrl(url);
            document.body.append(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(objectUrl);
          } catch {
            triggerDownload(url, filename);
          }
        };

        // 在新标签页中打开文件
        const openInNewTab = (url: string) => {
          window.open(url, '_blank');
        };

        // 处理附件查看和下载
        const handleAttachment = async (url: string) => {
          const ext = getExt(url);
          if (isPreviewable(ext)) {
            // 对于可预览的文件，显示预览模态框
            Modal.info({
              title: '预览',
              content: () => {
                // 根据文件类型渲染不同内容
                const renderPreviewContent = () => {
                  if (
                    ['gif', 'jpeg', 'jpg', 'png', 'svg', 'webp'].includes(ext)
                  ) {
                    // 图片类型使用Image组件
                    return h(Image, {
                      src: url,
                      style: {
                        maxWidth: '80%',
                        maxHeight: '250px',
                        objectFit: 'contain',
                        display: 'block',
                        margin: '0 auto',
                      },
                      preview: false,
                    });
                  } else if (['pdf'].includes(ext)) {
                    // PDF类型使用PDF图标
                    return h(
                      'div',
                      {
                        style: {
                          fontSize: '80px',
                          color: '#1890ff',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          height: '250px',
                        },
                      },
                      [h(SvgPDF)],
                    );
                  } else if (['doc', 'docx'].includes(ext)) {
                    // Word类型使用Word图标
                    return h(
                      'div',
                      {
                        style: {
                          fontSize: '80px',
                          color: '#217346',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          height: '250px',
                        },
                      },
                      [h(SvgWord)],
                    );
                  } else if (['xls', 'xlsx'].includes(ext)) {
                    // Excel类型使用Excel图标
                    return h(
                      'div',
                      {
                        style: {
                          fontSize: '80px',
                          color: '#18a058',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          height: '250px',
                        },
                      },
                      [h(SvgExcel)],
                    );
                  } else {
                    // 其他类型使用文件图标
                    return h(
                      'div',
                      {
                        style: {
                          fontSize: '80px',
                          color: '#666',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          height: '250px',
                        },
                      },
                      [h(SvgWeiZhi)],
                    );
                  }
                };

                return h(
                  'div',
                  { style: { textAlign: 'center', padding: '20px 0' } },
                  [
                    renderPreviewContent(),
                    h(
                      'div',
                      {
                        style: {
                          marginTop: '16px',
                          fontSize: '14px',
                          color: '#666',
                        },
                      },
                      getFilenameFromUrl(url),
                    ),
                  ],
                );
              },
              footer: () =>
                h('div', { class: 'text-right' }, [
                  h(
                    Button,
                    {
                      size: 'small',
                      onClick: () => {
                        // 查看：在新标签页中打开
                        openInNewTab(url);
                        Modal.destroyAll();
                      },
                      style: { marginRight: '8px' },
                    },
                    { default: () => '查看' },
                  ),
                  h(
                    Button,
                    {
                      size: 'small',
                      type: 'primary',
                      onClick: async () => {
                        // 下载：直接下载，不需要打开标签
                        await downloadAsBlob(url);
                        Modal.destroyAll();
                      },
                    },
                    { default: () => '下载' },
                  ),
                ]),
              centered: true,
              width: 600,
              // 关闭按钮配置
              closable: true,
              // 禁止点击遮罩关闭
              maskClosable: false,
              // 关闭时不触发下载
              onCancel: () => {
                Modal.destroyAll();
              },
            });
          } else {
            // 对于不可预览的文件，直接下载
            await downloadAsBlob(url);
          }
        };

        // 获取附件URL列表
        const urls = toUrlList(row[column.field]);

        // 如果没有附件，显示 --
        if (urls.length === 0) {
          return h('span', '--');
        }

        // 渲染附件按钮列表
        return h(
          'div',
          { class: 'flex-wrap gap-2' },
          urls.map((url, index) =>
            h(
              Button,
              {
                key: index,
                size: 'small',
                type: 'link',
                onClick: () => handleAttachment(url),
              },
              { default: () => props?.text || '查看附件' },
            ),
          ),
        );
      },
    });

    // 表格配置项可以用 cellRender: { name: 'CellLink' },
    vxeUI.renderer.add('CellLink', {
      renderTableDefault(renderOpts, params) {
        const { props } = renderOpts;
        const { row, column } = params;
        return h(
          Button,
          {
            size: 'small',
            type: 'link',
            onClick: () => {
              // 如果传入了 onClick 回调，则调用它，并传递 row 和 column 信息
              const funClick = props?.onClick?.[column?.field];
              if (funClick) {
                funClick(row, column);
              }
            },
          },
          { default: () => row[column?.field] || '--' },
        );
      },
    });

    // 表格配置项可以用 headerRender: { name: 'TableHeaderEdit' },
    // 实现表头可编辑功能，点击表头文字可直接编辑表格配置项的表头
    // 配置示例: headerRender: { name: 'TableHeaderEdit', title: '自定义表头' }
    vxeUI.renderer.add('TableHeaderEdit', {
      /**
       * 渲染可编辑表头
       * @param renderOpts 渲染选项，可包含title属性
       * @param params 包含column和$table的参数
       * @returns 渲染后的表头内容
       */
      renderTableHeader(renderOpts, params) {
        const { column, $table }: any = params;
        const { title } = renderOpts as any;

        // 为列添加__headerEditing属性，用于跟踪编辑状态，默认值为false
        column.__headerEditing = column.__headerEditing ?? false;

        // 使用传入的title或默认标题
        const headerTitle = title || column.title || '项目信息';

        /**
         * 开始编辑表头
         */
        const startHeaderEdit = () => {
          column.__headerEditing = true;
          // 更新列配置，触发重新渲染
          $table?.updateColumn?.(column);
          nextTick(() => {
            // 查找当前列的输入框并聚焦
            const inputId = `#header-input-${column.field}`;
            setTimeout(() => {
              const input = document.querySelector(inputId) as HTMLInputElement;
              if (input) {
                input.focus();
                input.select(); // 选中所有文字
              }
            }, 50);
          });
        };

        /**
         * 停止编辑表头
         */
        const stopHeaderEdit = () => {
          column.__headerEditing = false;
          // 更新列配置，触发重新渲染
          // $table.updateColumn(column);
        };

        // 渲染可编辑提示
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const renderEditableHint = () => {
          return h(
            'span',
            {
              style: {
                display: 'inline-flex',
                alignItems: 'center',
                fontSize: '12px',
                color: '#1890ff',
                marginRight: '8px',
              },
            },
            [
              // 提示图标
              h(
                'div',
                {
                  style: {
                    display: 'inline-block',
                    marginRight: '4px',
                    fontSize: '14px',
                  },
                },
                [h(SvgEdit)],
              ),
              // 提示文字
              h('span', '表头可编辑'),
            ],
          );
        };

        // 使用三元表达式替换if-else，修复ESLint错误
        return column.__headerEditing
          ? h('div', { style: { padding: '8px', textAlign: 'center' } }, [
              h('input', {
                id: `header-input-${column.field}`,
                class: 'header-input',
                attrs: {
                  'header-field': column.field,
                },
                value: column.title as any,
                style: {
                  border: '1px solid #1890ff',
                  borderRadius: '4px',
                  padding: '4px 8px',
                  outline: 'none',
                  width: '100%',
                  background: 'white',
                  boxShadow: '0 0 0 2px rgba(24, 144, 255, 0.2)',
                },
                // 输入时实时更新列标题
                onInput: (e: Event) => {
                  const target = e.target as HTMLInputElement;
                  column.title = target.value;
                },
                // 失去焦点时停止编辑
                onBlur: stopHeaderEdit,
                // 回车键或ESC键停止编辑
                onKeyup: (e: KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === 'Escape') {
                    stopHeaderEdit();
                  }
                },
              }),
            ])
          : h(
              'div',
              {
                style: {
                  width: '100%',
                  textAlign: 'center',
                  cursor: 'pointer',
                  padding: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                onClick: startHeaderEdit,
              },
              h(
                'span',
                {
                  style: {
                    fontWeight: 'bold',
                    fontSize: '18px',
                    lineHeight: '2',
                  },
                },
                headerTitle,
              ),
              // [renderEditableHint(), h(
              //       'span',
              //       {
              //         style: {
              //           fontWeight: 'bold',
              //           fontSize: '18px',
              //           lineHeight: '2',
              //         },
              //       },
              //       headerTitle,
              // )
              // ],
            );
      },
    });

    // 表格配置项可以用 cellRender: { name: 'VxeSwitch' },
    // 实现开关功能，使用 Ant Design 的 Switch 组件
    vxeUI.renderer.add('VxeSwitch', {
      /**
       * 渲染开关
       * @param renderOpts 渲染选项，可包含onChange回调
       * @param params 包含column和row的参数
       * @returns 渲染后的开关组件
       */
      renderTableDefault(renderOpts, params) {
        const { props } = renderOpts;
        const { row, column } = params;
        const value = get(row, column.field);

        return h(Switch, {
          checked: value,
          onChange: (checked: any, e: Event) => {
            // 更新行数据时使用 Boolean() 进行类型转换
            row[column.field] = Boolean(checked);
            // 支持传入回调方法，优先使用字段对应的回调
            const onChangeFun =
              props?.onChange?.[column?.field] || props?.onChange;
            if (onChangeFun) {
              onChangeFun(row, column, Boolean(checked), e);
            }
          },
        });
      },
    });

    // 这里可以自行扩展 vxe-table 的全局配置，比如自定义格式化
    // vxeUI.formats.add
  },
  useVbenForm,
});
export { useVbenVxeGrid };

export type * from '@vben/plugins/vxe-table';
