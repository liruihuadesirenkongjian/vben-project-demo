import { nextTick } from 'vue';

interface DownloadOptions {
  /** 文件名，包含扩展名 */
  fileName?: string;
  /** 文件类型 */
  type?: string;
  /** 是否在新标签页打开 */
  openInNewTab?: boolean;
}

interface FileResponse {
  /** 文件数据 */
  data: ArrayBuffer | Blob;
  /** 文件名 */
  fileName?: string;
  /** 文件类型 */
  contentType?: string;
}

/**
 * 下载文件
 * @param response 文件响应数据
 * @param options 下载选项
 */
export function downloadFile(
  response: FileResponse,
  options: DownloadOptions = {},
) {
  try {
    // 参数校验
    if (!response?.data) {
      throw new Error('文件数据不能为空');
    }

    // 处理文件数据
    const blob =
      response.data instanceof Blob
        ? response.data
        : new Blob([response.data], {
            type: options.type || response.contentType,
          });

    // 生成下载链接
    const url = window.URL.createObjectURL(blob);

    // 创建下载链接元素
    const link = document.createElement('a');
    link.style.display = 'none';
    link.href = url;

    // 设置文件名
    const fileName = options.fileName || response.fileName || 'download';
    link.setAttribute('download', fileName);

    // 添加到页面并触发下载
    document.body.append(link);

    if (options.openInNewTab) {
      window.open(url, '_blank');
    } else {
      link.click();
    }

    // 清理资源
    nextTick(() => {
      link.remove();
      window.URL.revokeObjectURL(url);
    });
  } catch (error) {
    console.error('文件下载失败:', error);
    throw error;
  }
}

/**
 * 下载Excel文件
 * @param data 文件数据
 * @param fileName 文件名，不包含扩展名
 */
export function downloadExcel(data: ArrayBuffer | Blob, fileName?: string) {
  return downloadFile(
    { data },
    {
      fileName: `${fileName || 'export'}.xlsx`,
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
  );
}

/**
 * 下载CSV文件
 * @param data 文件数据
 * @param fileName 文件名，不包含扩展名
 */
export function downloadCsv(data: ArrayBuffer | Blob, fileName?: string) {
  return downloadFile(
    { data },
    {
      fileName: `${fileName || 'export'}.csv`,
      type: 'text/csv',
    },
  );
}

/**
 * 下载图片文件
 * @param data 文件数据
 * @param fileName 文件名，不包含扩展名
 * @param type 图片类型
 */
export function downloadImage(
  data: ArrayBuffer | Blob,
  fileName?: string,
  type: 'gif' | 'jpg' | 'png' | 'webp' = 'png',
) {
  const mimeType = {
    png: 'image/png',
    jpg: 'image/jpeg',
    gif: 'image/gif',
    webp: 'image/webp',
  }[type];

  return downloadFile(
    { data },
    {
      fileName: `${fileName || 'image'}.${type}`,
      type: mimeType,
    },
  );
}
