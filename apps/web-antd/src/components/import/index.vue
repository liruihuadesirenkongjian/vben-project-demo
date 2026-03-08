<script lang="ts" setup>
import { computed, reactive } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { RequestClient } from '@vben/request';

import { message, Spin, UploadDragger } from 'ant-design-vue';

import { getAuthorization } from '#/utils/utils';

// 定义组件接口类型
interface ImportComponentProps {
  title?: string;
  uploadMsg?: string;
  uploadAction: string;
  projectCode?: string;
  iconSize?: number;
  showDownload?: boolean;
  downloadText?: string;
  onRefresh?: () => Promise<void> | void;
}

interface ImportComponentEmits {
  importTemplate: [];
  success: [data?: any];
  close: [];
}

interface UploadFile {
  uid: string;
  name: string;
  status: 'done' | 'error' | 'fail' | 'success' | 'uploading';
  percent: number;
  file?: File;
}

interface UploadState {
  open: boolean;
  uploadStatus: string;
  fileList: UploadFile[];
  isUploading: boolean;
  updateSupport: number;
  headers: Record<string, string>;
  url: string;
}

// 定义Props
const props = withDefaults(defineProps<ImportComponentProps>(), {
  title: 'Excel导入',
  uploadMsg: '是否更新已经存在的数据',
  projectCode: 'digital-trans-workbance',
  iconSize: 48,
  showDownload: true,
  downloadText: '下载模板',
  onRefresh: undefined,
});

// 定义Emits
const emits = defineEmits<ImportComponentEmits>();

// 创建Modal实例
const [Modal, ModalApi] = useVbenModal({
  title: props.title,
  destroyOnClose: true,
  showCancelButton: false,
  showConfirmButton: false,
  onOpenChange: (open) => {
    if (!open) {
      handleModalClose();
    }
  },
});

// 计算属性
const iconSize = computed(() => props.iconSize || 48);

// 初始化上传状态
const upload = reactive<UploadState>({
  open: false,
  uploadStatus: '',
  fileList: [],
  isUploading: false,
  updateSupport: 0,
  headers: {
    Authorization: getAuthorization(),
    projectCode: props.projectCode,
  },
  url: props.uploadAction,
});

/**
 * 下载模板操作
 */
const importTemplate = () => {
  emits('importTemplate');
};

/**
 * 自定义上传请求
 */
const customRequest = async (options: any) => {
  const { file } = options;
  const formData = new FormData();
  formData.append('file', file);

  // 添加更新支持状态到表单数据
  if (props.uploadMsg) {
    formData.append('updateSupport', upload.updateSupport.toString());
  }

  const uploadData: UploadFile = {
    uid: file.uid,
    name: file.name,
    status: 'uploading',
    percent: 0,
    file,
  };

  upload.uploadStatus = uploadData.status;
  upload.fileList = [uploadData];

  try {
    // 验证上传地址
    if (!upload.url) {
      throw new Error('上传地址未配置');
    }

    // 显示上传中状态
    upload.isUploading = true;

    // 创建请求客户端实例
    const client = new RequestClient();

    const response: any = await client.request(upload.url, {
      method: 'POST',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...upload.headers,
      },
      timeout: 60_000, // 设置1分钟超时
    });

    upload.uploadStatus = 'success';
    upload.fileList = [];
    upload.isUploading = false;

    // 显示成功提示，优先使用响应中的消息
    const successMessage = response?.message || response?.msg || '上传成功';
    message.success(successMessage);

    // 延迟关闭弹窗，让用户有时间看到成功提示
    setTimeout(async () => {
      // 回传完整结果给父组件
      const resultData = {
        success: true,
        data: response?.data || {},
        message: successMessage,
        response,
      };
      emits('success', resultData);

      // 如果提供了刷新函数，调用它重新获取数据
      if (props.onRefresh) {
        try {
          // 显示加载提示
          message.loading('正在刷新数据...', 0);

          // 执行刷新操作
          await props.onRefresh();

          // 隐藏加载提示
          message.destroy();
        } catch (refreshError) {
          message.destroy();
          message.error('数据刷新失败，请手动刷新');
          console.error('数据刷新失败:', refreshError);
        }
      }

      // 关闭弹窗
      ModalApi.close();

      // 触发关闭事件
      emits('close');
    }, 500);
  } catch (error: any) {
    upload.uploadStatus = 'fail';
    upload.isUploading = false;

    // 错误处理和提示
    const errorMessage = error?.message || error?.msg || '上传失败，请重试';
    message.error(errorMessage);

    // 错误时也可以通知父组件
    emits('success', {
      success: false,
      error,
      message: errorMessage,
    });
  }
};

/**
 * 重置上传状态
 */
const resetUploadState = () => {
  upload.fileList = [];
  upload.uploadStatus = '';
};

/**
 * 处理模态框关闭
 */
const handleModalClose = () => {
  resetUploadState();
  emits('close');
};

// 暴露方法给父组件
defineExpose({
  open: () => {
    ModalApi.open();
  },
  close: () => {
    ModalApi.close();
  },
  reset: resetUploadState,
});
</script>

<template>
  <Modal :title="props.title">
    <Spin tip="上传中..." :spinning="upload.uploadStatus === 'uploading'">
      <div class="import-container">
        <UploadDragger
          name="file"
          accept=".xlsx, .xls"
          :file-list:any="upload.fileList"
          :multiple="false"
          :custom-request="customRequest"
        >
          <div class="upload-icon-container">
            <p
              class="ant-upload-drag-icon"
              :style="{ fontSize: `${iconSize}px` }"
            >
              <span class="icon-placeholder">📁</span>
              <!-- <i class="iconfront icon-placeholder"></i> -->
            </p>
            <p class="ant-upload-text">请将文件拖拽到此处上传</p>
            <p class="ant-upload-hint">
              支持单个上传，也可以点击后选择文件上传
            </p>
          </div>
        </UploadDragger>

        <!-- 动态显示下载模板按钮 -->
        <div v-if="props.showDownload" class="download-container">
          <a @click="importTemplate" class="download-link">
            {{ props.downloadText }}
          </a>
        </div>
      </div>
    </Spin>
  </Modal>
</template>

<style scoped>
.upload-icon-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.ant-upload-drag-icon {
  color: #1890ff;
  margin-bottom: 16px;
}

.icon-placeholder {
  display: inline-block;
  font-size: inherit;
}

.ant-upload-text {
  margin-top: 16px;
  color: rgba(0, 0, 0, 0.85);
  font-size: 16px;
  margin-bottom: 8px;
}

.ant-upload-hint {
  color: rgba(0, 0, 0, 0.45);
  font-size: 14px;
  text-align: center;
  max-width: 400px;
}

.download-container {
  margin-top: 20px;
}

.download-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #1890ff;
  text-decoration: none;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 4px;
  transition: all 0.3s;
}

.download-link:hover {
  background-color: rgba(24, 144, 255, 0.1);
  text-decoration: underline;
}

.download-link .icon {
  font-size: 16px;
}

.update-hint {
  margin-top: 16px;
  padding: 12px;
  background-color: #fff7e6;
  border-left: 4px solid #fa8c16;
  color: #fa8c16;
  border-radius: 4px;
  font-size: 14px;
}
</style>
