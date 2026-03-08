<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';

// 导入富文本编辑器组件 - 使用 wangEditor
// @ts-ignore - 忽略类型检查，等待官方类型定义完善
// eslint-disable-next-line n/no-extraneous-import
import { Editor, Toolbar } from '@wangeditor/editor-for-vue';
import { notification } from 'ant-design-vue';

// @ts-ignore - 忽略类型检查
// eslint-disable-next-line n/no-extraneous-import
import '@wangeditor/editor/dist/css/style.css';
// 当前菜单排序和分组
// 定义组件名称
defineOptions({
  name: 'EdiTor',
});

// 默认值设置
const props = withDefaults(defineProps<Props>(), {
  /** 编辑器内容（v-model绑定值） */
  modelValue: '',
  /** 占位符文本 */
  placeholder: '请输入内容...',
  /** 编辑器高度 */
  height: '900px',
  /** 编辑器最小高度 */
  minHeight: '270px',
  /** 是否禁用编辑器（优先级高于readOnly） */
  disabled: false,
  /** 是否只读 */
  readOnly: false,
  /** 工具栏配置 */
  toolbarConfig: () => ({}),
  /** 编辑器配置 */
  editorConfig: () => ({}),
  /** 图片上传配置 */
  uploadConfig: undefined,
  /** 是否自动聚焦 */
  autoFocus: false,
  /** 是否显示链接功能 */
  showLink: true,
  /** 编辑器模式：default（完整模式）或 simple（简洁模式） */
  mode: 'default',
  /** 工具栏图标大小 */
  iconSize: '18px',
});

// Emits 定义
const emit = defineEmits<{
  /** 编辑器失焦事件 */
  blur: [editor: EditorInstance];
  /** 内容变化事件 */
  change: [value: string];
  /** 自定义粘贴事件 */
  customPaste: [editor: EditorInstance, event: ClipboardEvent];
  /** 错误事件 */
  error: [error: Error];
  /** 编辑器聚焦事件 */
  focus: [editor: EditorInstance];
  /** 全屏状态变化事件 */
  fullScreenChange: [isFullScreen: boolean];
  /** 图片上传失败事件 */
  imageUploadError: [file: File, error: Error];
  /** 图片上传成功事件 */
  imageUploadSuccess: [file: File, result: any];
  /** 编辑器就绪事件 */
  ready: [editor: EditorInstance];
  /** v-model更新事件 */
  'update:modelValue': [value: string];
}>();

interface UploadConfig {
  /** 文件上传字段名 */
  fieldName?: string;
  /** 上传请求头 */
  headers?: Record<string, string>;
  /** 最大文件大小（字节） */
  maxSize?: number;
  /** 上传服务器地址 */
  server: string;
  /** 是否携带Cookie */
  withCredentials?: boolean;
  /** 自定义上传函数 */
  customUpload?: (
    file: File,
  ) => Promise<{ alt?: string; href?: string; url: string }>;
}

// Props 定义
interface Props {
  modelValue?: string;
  placeholder?: string;
  height?: number | string;
  minHeight?: number | string;
  disabled?: boolean;
  readOnly?: boolean;
  toolbarConfig?: Record<string, any>;
  editorConfig?: Record<string, any>;
  uploadConfig?: UploadConfig;
  autoFocus?: boolean;
  showLink?: boolean;
  mode?: 'default' | 'simple';
  iconSize?: number | string; // 新增：支持自定义图标大小
}

// 编辑器实例类型 - 更精确的类型定义
type EditorInstance = {
  // 其他可能用到的方法
  [key: string]: any;
  blur: () => void;
  dangerouslyInsertHtml: (html: string) => void;
  destroy: () => void;
  focus: () => void;
  getHtml: () => string;
  getText: () => string;
  insertText: (text: string) => void;
  off: (event: string, handler: () => void) => void;
  on: (event: string, handler: () => void) => void;
  setHtml: (html: string) => void;
  setReadOnly: (readOnly: boolean) => void;
};

// 编辑器状态
const editorRef = shallowRef<EditorInstance | null>(null);
const isMounted = ref(false);
const loading = ref(false);
const isDestroyed = ref(false);
const contentUpdateLock = ref(false); // 防止循环更新的锁

// 计算属性
const editorStyle = computed(() => ({
  height: props.height,
  minHeight: props.minHeight,
  overflowY: 'hidden' as const,
}));

// 合并工具栏配置
const mergedToolbarConfig = computed(() => {
  // 默认工具栏配置 - 明确指定需要的功能，确保标题选择可用
  const defaultToolbarConfig = {
    /**
   *   toolbarKeys: [
    "headerSelect",  // 标题选择
    'bold', // 加粗
    'italic', // 斜体
    'through', // 删除线
    'underline', // 下划线
    'justifyCenter', // 居中对齐
    'justifyJustify', // 两端对齐
    'justifyLeft', // 左对齐
    'justifyRight', // 右对齐
    'bulletedList', // 无序列表
    'numberedList', // 有序列表
    'color', // 文字颜色
    'insertLink', // 插入链接
    'fontSize', // 字体大小
    'lineHeight', // 行高
    'delIndent', // 缩进
    'indent', // 增进
    'divider', // 分割线
    'insertTable', // 插入表格
    'undo', // 撤销
    'redo', // 重做
    'clearStyle', // 清除格式
    'fullScreen', // 全屏
    "blockquote", // 引用
    "codeBlock", // 代码块
    "insertImage", // 插入图片
    "uploadImage", // 上传图片
    "insertVideo", // 插入视频
   */

    // const defaultExcludeKeys: string[] = ['group-video']; // 默认排除视频组

    // 如果不需要链接功能，则排除链接相关按钮
    // if (!props.showLink) {
    // defaultExcludeKeys.push(
    //   'insertLink',
    //   'unLink',
    //   'fullScreen',
    //   'undo',
    //   'redo',
    //   'emotion',
    //   'sub',
    //   'sup',
    //   'clearStyle',
    //   'code',
    // );
    // }
    // 显式指定工具栏按钮，确保包含标题选择功能
    toolbarKeys: [
      'headerSelect', // 标题选择（h1-h6）
      'bold', // 加粗
      'italic', // 斜体
      'through', // 删除线
      'underline', // 下划线
      'justifyCenter', // 居中对齐
      'justifyJustify', // 两端对齐
      'justifyLeft', // 左对齐
      'justifyRight', // 右对齐
      'bulletedList', // 无序列表
      'numberedList', // 有序列表
      'color', // 文字颜色
      'fontSize', // 字体大小
      'lineHeight', // 行高
      'delIndent', // 减少缩进
      'indent', // 增加缩进
      'divider', // 分割线
      'insertTable', // 插入表格
      'blockquote', // 引用
      'codeBlock', // 代码块
      'insertImage', // 插入图片
      'uploadImage', // 上传图片
      'undo', // 撤销
      'redo', // 重做
      'clearStyle', // 清除格式
      'fullScreen', // 全屏
    ],
    iconSize: props.iconSize, // 添加图标大小配置
  };

  return { ...defaultToolbarConfig, ...props.toolbarConfig };
});

// 合并编辑器配置
const mergedEditorConfig = computed(() => {
  // 计算禁用状态：disabled 优先级高于 readOnly
  const isDisabled = props.disabled || props.readOnly;

  const defaultEditorConfig: any = {
    placeholder: props.placeholder,
    readOnly: isDisabled,
    // 自定义粘贴处理
    pasteFilterStyle: false, // 允许粘贴样式
    pasteIgnoreImg: false, // 允许粘贴图片
    // 自定义字体大小列表
    fontSizeList: [
      '12px',
      '14px',
      '16px',
      '18px',
      '20px',
      '24px',
      '28px',
      '32px',
    ],
    // 自动聚焦配置
    autoFocus: props.autoFocus && !isDisabled, // 禁用状态下不自动聚焦
    // 自定义编辑器内容样式 - 使用wangEditor提供的styleWithCSS配置
    styleWithCSS: true,
    // 注入自定义样式到编辑器内容区域
    customStyle: `
      h1 { margin: 24px 0 12px !important; font-size: 32px !important; font-weight: 700 !important; color: rgba(0, 0, 0, 0.88) !important; }
      h2 { margin: 20px 0 10px !important; font-size: 28px !important; font-weight: 600 !important; color: rgba(0, 0, 0, 0.88) !important; }
      h3 { margin: 18px 0 8px !important; font-size: 24px !important; font-weight: 600 !important; color: rgba(0, 0, 0, 0.88) !important; }
      h4 { margin: 16px 0 8px !important; font-size: 20px !important; font-weight: 600 !important; color: rgba(0, 0, 0, 0.88) !important; }
      h5 { margin: 16px 0 8px !important; font-size: 18px !important; font-weight: 500 !important; color: rgba(0, 0, 0, 0.88) !important; }
      h6 { margin: 16px 0 8px !important; font-size: 16px !important; font-weight: 500 !important; color: rgba(0, 0, 0, 0.88) !important; }
      p { margin: 8px 0 !important; font-size: 14px !important; font-weight: 400 !important; }
    `,
  };

  // 如果配置了上传功能
  if (props.uploadConfig) {
    const uploadImageConfig: Record<string, any> = {};

    // 自定义上传逻辑
    if (props.uploadConfig.customUpload) {
      uploadImageConfig.customUpload = async (
        file: File,
        insertFn: Function,
      ) => {
        try {
          loading.value = true;
          const result = await props.uploadConfig!.customUpload!(file);
          insertFn(result.url, result.alt || file.name, result.href || '');
          emit('imageUploadSuccess', file, result);
        } catch (error) {
          const err = error as Error;
          notification.error({
            message: '上传失败',
            description: err.message || '图片上传失败，请重试',
          });
          emit('imageUploadError', file, err);
        } finally {
          loading.value = false;
        }
      };
    } else {
      // 默认上传配置
      uploadImageConfig.server = props.uploadConfig.server;
      uploadImageConfig.fieldName = props.uploadConfig.fieldName || 'file';
      uploadImageConfig.headers = props.uploadConfig.headers || {};
      uploadImageConfig.maxFileSize =
        props.uploadConfig.maxSize || 5 * 1024 * 1024; // 默认5MB
      uploadImageConfig.withCredentials =
        props.uploadConfig.withCredentials || false;

      // 自定义上传成功处理
      uploadImageConfig.onSuccess = (file: File, res: any) => {
        if (res.code === 0 || res.code === 200 || res.success) {
          emit('imageUploadSuccess', file, res);
          return {
            url: res.data?.url || res.url || res.data,
            alt: file.name,
            href: '',
          };
        } else {
          const error = new Error(res.message || '上传失败');
          emit('imageUploadError', file, error);
          throw error;
        }
      };

      // 上传失败处理
      uploadImageConfig.onError = (file: File, err: Error) => {
        notification.error({
          message: '上传失败',
          description: err.message || '图片上传失败，请重试',
        });
        emit('imageUploadError', file, err);
      };
    }

    defaultEditorConfig.MENU_CONF = {
      uploadImage: uploadImageConfig,
    };
  }

  return { ...defaultEditorConfig, ...props.editorConfig };
});

// 监听内容变化，同步到父组件
const handleChange = () => {
  // const toolbar = DomEditor.getToolbar(editor);
  // const curToolbarConfig = toolbar.getConfig();
  // console.log(curToolbarConfig.toolbarKeys);
  const editor = editorRef.value;
  if (!editor || contentUpdateLock.value || isDestroyed.value) return;

  try {
    const content = editor.getHtml();
    contentUpdateLock.value = true; // 设置内容更新锁，防止循环更新
    emit('update:modelValue', content);
    emit('change', content);
  } catch (error) {
    console.error('处理编辑器内容变化时出错:', error);
    emit('error', error as Error);
  } finally {
    // 在下一个事件循环中释放锁
    // 这是为了防止：编辑器内容变化 -> 更新modelValue -> modelValue变化 -> 更新编辑器内容 -> 再次触发change事件
    setTimeout(() => {
      contentUpdateLock.value = false; // 释放锁，允许下一次内容更新
    }, 0);
  }
};

// 监听禁用状态变化 - 优化版本
watch(
  () => [props.disabled, props.readOnly],
  ([disabled, readOnly]) => {
    const editor = editorRef.value;
    if (!editor || isDestroyed.value) return;

    try {
      // 更新编辑器只读状态，disabled 优先级高于 readOnly
      const isDisabled = disabled || readOnly;

      isDisabled ? editor.disable() : editor.enable();

      // 禁用状态下移除焦点
      if (isDisabled) {
        editor.blur();
      }
    } catch (error) {
      console.error('设置编辑器只读状态时出错:', error);
      emit('error', error as Error);
    }
  },
  { immediate: true }, // 立即执行
);

// 监听外部传入的内容变化
watch(
  () => props.modelValue,
  (newValue) => {
    const editor = editorRef.value;
    if (
      !editor ||
      !isMounted.value ||
      newValue === undefined ||
      contentUpdateLock.value ||
      isDestroyed.value
    )
      return;

    try {
      // 避免循环更新和不必要的更新
      const currentValue = editor.getHtml();
      if (newValue !== currentValue) {
        contentUpdateLock.value = true; // 设置内容更新锁，防止循环更新
        editor.setHtml(newValue || '');
        // 在下一个事件循环中释放锁
        setTimeout(() => {
          contentUpdateLock.value = false; // 释放锁，允许下一次内容更新
        }, 0);
      }
    } catch (error) {
      console.error('更新编辑器内容时出错:', error);
      emit('error', error as Error);
    }
  },
  { immediate: false },
);

// 编辑器创建完成处理
const handleCreated = (editor: EditorInstance) => {
  if (isDestroyed.value) return;

  editorRef.value = editor; // 记录 editor 实例，重要！

  try {
    // 监听内容变化
    editor.on('change', handleChange);

    // 监听焦点和失焦事件
    editor.on('focus', () => {
      if (isDestroyed.value) return;
      emit('focus', editor);
    });

    editor.on('blur', () => {
      if (isDestroyed.value) return;
      emit('blur', editor);
    });

    // 监听全屏状态变化
    editor.on('fullScreen', () => {
      if (isDestroyed.value) return;
      emit('fullScreenChange', true);
    });

    editor.on('unFullScreen', () => {
      if (isDestroyed.value) return;
      emit('fullScreenChange', false);
    });

    // 初始设置内容
    if (props.modelValue) {
      editor.setHtml(props.modelValue);
    }

    // 设置禁用状态
    if (props.disabled || props.readOnly) {
      editor.disable();
    }

    // 添加点击编辑器区域的聚焦支持
    const editorContainer = editor.getEditableContainer();
    if (editorContainer) {
      editorContainer.addEventListener('click', () => {
        if (!props.disabled && !props.readOnly) {
          editor.focus();
        }
      });
    }

    isMounted.value = true;
    emit('ready', editor);
  } catch (error) {
    console.error('初始化编辑器时出错:', error);
    emit('error', error as Error);
  }
};

// 清除编辑器内容
const clearContent = () => {
  const editor = editorRef.value;
  if (!editor || isDestroyed.value) return;

  try {
    editor.setHtml('');
    handleChange();
  } catch (error) {
    console.error('清除编辑器内容时出错:', error);
    emit('error', error as Error);
  }
};

// 获取纯文本内容
const getText = () => {
  const editor = editorRef.value;
  if (!editor || isDestroyed.value) return '';

  try {
    return editor.getText();
  } catch (error) {
    console.error('获取纯文本内容时出错:', error);
    emit('error', error as Error);
    return '';
  }
};

// 设置内容
const setContent = (content: string) => {
  const editor = editorRef.value;
  if (!editor || isDestroyed.value) return;

  try {
    editor.setHtml(content || '');
    handleChange();
  } catch (error) {
    console.error('设置编辑器内容时出错:', error);
    emit('error', error as Error);
  }
};

// 获取内容长度（字符数）
const getContentLength = () => {
  const editor = editorRef.value;
  if (!editor || isDestroyed.value) return 0;

  try {
    return editor.getText().length;
  } catch (error) {
    console.error('获取内容长度时出错:', error);
    emit('error', error as Error);
    return 0;
  }
};

// 插入文本
const insertText = (text: string) => {
  const editor = editorRef.value;
  if (!editor || isDestroyed.value) return;

  try {
    editor.insertText(text);
    handleChange();
  } catch (error) {
    console.error('插入文本时出错:', error);
    emit('error', error as Error);
  }
};

// 插入HTML
const insertHtml = (html: string) => {
  const editor = editorRef.value;
  if (!editor || isDestroyed.value) return;

  try {
    editor.dangerouslyInsertHtml(html);
    handleChange();
  } catch (error) {
    console.error('插入HTML时出错:', error);
    emit('error', error as Error);
  }
};

// 聚焦编辑器
const focus = () => {
  const editor = editorRef.value;
  if (!editor || isDestroyed.value || props.disabled || props.readOnly) return;

  try {
    editor.focus();
  } catch (error) {
    console.error('聚焦编辑器时出错:', error);
    emit('error', error as Error);
  }
};

// 失焦编辑器
const blur = () => {
  const editor = editorRef.value;
  if (!editor || isDestroyed.value) return;

  try {
    editor.blur();
  } catch (error) {
    console.error('编辑器失焦时出错:', error);
    emit('error', error as Error);
  }
};

// 自定义粘贴事件处理
const handleCustomPaste = (editor: EditorInstance, event: ClipboardEvent) => {
  emit('customPaste', editor, event);
  // 返回 false 表示保留默认粘贴行为
  return false;
};

// 组件销毁时，也及时销毁编辑器
onBeforeUnmount(() => {
  isDestroyed.value = true;

  const editor = editorRef.value;
  if (editor === null) return;

  try {
    // 移除事件监听
    editor.off('change', handleChange);
    // 销毁编辑器
    editor.destroy();
  } catch (error) {
    console.error('销毁编辑器时出错:', error);
  } finally {
    editorRef.value = null;
    isMounted.value = false;
    loading.value = false;
  }
});

// 暴露方法给父组件
defineExpose({
  /** 编辑器实例 */
  editor: editorRef,
  /** 清除编辑器内容 */
  clearContent,
  /** 获取纯文本内容 */
  getText,
  /** 设置编辑器内容 */
  setContent,
  /** 获取HTML内容 */
  getContent: () => {
    try {
      return editorRef.value?.getHtml() || '';
    } catch (error) {
      console.error('获取编辑器内容时出错:', error);
      emit('error', error as Error);
      return '';
    }
  },
  /** 获取内容长度（字符数） */
  getContentLength,
  /** 插入文本 */
  insertText,
  /** 插入HTML */
  insertHtml,
  /** 聚焦编辑器 */
  focus,
  /** 失焦编辑器 */
  blur,
  /** 编辑器是否准备就绪 */
  isReady: isMounted,
  /** 编辑器是否正在加载 */
  isLoading: loading,
});
</script>

<template>
  <div class="rich-text-editor-container">
    <div
      class="rich-text-wrapper"
      :class="{
        'rich-text-disabled': disabled || readOnly,
        'rich-text-loading': loading,
      }"
    >
      <Toolbar
        class="rich-text-toolbar"
        :editor="editorRef"
        :default-config="mergedToolbarConfig"
        :mode="props.mode"
      />
      <div class="editor-container">
        <Editor
          class="rich-text-editor"
          :style="editorStyle"
          :default-config="mergedEditorConfig"
          :mode="props.mode"
          @on-created="handleCreated"
          @error="(error: any) => emit('error', error)"
          @custom-paste="handleCustomPaste"
        />
        <!-- 加载状态遮罩 -->
        <div v-if="loading" class="loading-overlay">
          <div class="loading-spinner">加载中...</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.rich-text-editor-container {
  width: 100%;

  .rich-text-wrapper {
    border: 1px solid #d9d9d9;
    border-radius: 6px;
    overflow: hidden;
    transition: all 0.3s;

    &:hover:not(.rich-text-disabled) {
      border-color: #4096ff;
    }

    &.rich-text-disabled {
      background-color: #f5f5f5;
      cursor: not-allowed;
      border-color: #e8e8e8;

      .rich-text-toolbar {
        background-color: #f5f5f5;
        // 禁用状态下工具栏图标样式
        :deep(.w-e-toolbar-item) {
          opacity: 0.5;
          cursor: not-allowed;
        }
      }

      .rich-text-editor {
        // 禁用状态下编辑器内容样式
        :deep(.w-e-text-container) {
          cursor: not-allowed;
        }
      }
    }
  }

  .rich-text-toolbar {
    border-bottom: 1px solid #f0f0f0;
    padding: 8px 12px;
    background-color: #fff;

    // 自定义图标大小
    :deep(.w-e-icon) {
      font-size: v-bind('props.iconSize');
    }
  }

  .editor-container {
    position: relative;
  }

  .rich-text-editor {
    padding: 12px;
    background-color: #fff;

    // 自定义编辑器内容样式 - 使用更具体的选择器确保样式生效
    :deep(.w-e-text-container) {
      // :deep(.w-e-content) {
      padding: 0;
      line-height: 1.8;
      min-height: inherit;

      // 自定义标题样式 - 添加明显的字体大小区分
      h1 {
        margin: 24px 0 12px !important;
        font-size: 32px !important;
        font-weight: 700 !important;
        color: rgba(0, 0, 0, 0.88) !important;
      }
      h2 {
        margin: 20px 0 10px !important;
        font-size: 28px !important;
        font-weight: 600 !important;
        color: rgba(0, 0, 0, 0.88) !important;
      }
      h3 {
        margin: 18px 0 8px !important;
        font-size: 24px !important;
        font-weight: 600 !important;
        color: rgba(0, 0, 0, 0.88) !important;
      }
      h4 {
        margin: 16px 0 8px !important;
        font-size: 20px !important;
        font-weight: 600 !important;
        color: rgba(0, 0, 0, 0.88) !important;
      }
      h5 {
        margin: 16px 0 8px !important;
        font-size: 18px !important;
        font-weight: 500 !important;
        color: rgba(0, 0, 0, 0.88) !important;
      }
      h6 {
        margin: 16px 0 8px !important;
        font-size: 16px !important;
        font-weight: 500 !important;
        color: rgba(0, 0, 0, 0.88) !important;
      }

      // 自定义段落样式
      p {
        margin: 8px 0 !important;
        font-size: 14px !important;
        font-weight: 400 !important;
      }

      // 自定义列表样式
      ul,
      ol {
        padding-left: 24px !important;
        margin: 8px 0 !important;
      }

      // 自定义图片样式
      img {
        max-width: 100% !important;
        height: auto !important;
        margin: 8px 0 !important;
        transition: all 0.3s ease !important;

        &:hover {
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15) !important;
        }
      }

      // 自定义表格样式
      table {
        width: 100% !important;
        border-collapse: collapse !important;
        margin: 16px 0 !important;

        th,
        td {
          border: 1px solid #e8e8e8 !important;
          padding: 4px 12px !important;
          text-align: left !important;
        }

        th {
          background-color: #fafafa !important;
          font-weight: 500 !important;
        }
      }
      // }
    }
  }

  // 加载状态遮罩
  .loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(255, 255, 255, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
  }

  .loading-spinner {
    padding: 8px 16px;
    background-color: #fff;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    color: #4096ff;
  }

  // 加载中的编辑器样式
  &.rich-text-loading {
    opacity: 0.8;
  }
}
</style>
<style>
.w-e-bar-item {
  font-size: 12px; /* 调整所有菜单图标的大小 */
  line-height: 1;
  padding: 0;
}
</style>

/* 直接在全局添加wangEditor标题样式，确保样式能够穿透到编辑器内容区域 */
<style>
/* wangEditor标题样式 - 全局样式，确保能够穿透到编辑器内容区域 */
.w-e-text-container .w-e-content h1 {
  margin: 24px 0 12px !important;
  font-size: 32px !important;
  font-weight: 700 !important;
  color: rgba(0, 0, 0, 0.88) !important;
  line-height: 1.2 !important;
}

.w-e-text-container .w-e-content h2 {
  margin: 20px 0 10px !important;
  font-size: 28px !important;
  font-weight: 600 !important;
  color: rgba(0, 0, 0, 0.88) !important;
  line-height: 1.2 !important;
}

.w-e-text-container .w-e-content h3 {
  margin: 18px 0 8px !important;
  font-size: 24px !important;
  font-weight: 600 !important;
  color: rgba(0, 0, 0, 0.88) !important;
  line-height: 1.2 !important;
}

.w-e-text-container .w-e-content h4 {
  margin: 16px 0 8px !important;
  font-size: 20px !important;
  font-weight: 600 !important;
  color: rgba(0, 0, 0, 0.88) !important;
  line-height: 1.2 !important;
}

.w-e-text-container .w-e-content h5 {
  margin: 16px 0 8px !important;
  font-size: 18px !important;
  font-weight: 500 !important;
  color: rgba(0, 0, 0, 0.88) !important;
  line-height: 1.2 !important;
}

.w-e-text-container .w-e-content h6 {
  margin: 16px 0 8px !important;
  font-size: 16px !important;
  font-weight: 500 !important;
  color: rgba(0, 0, 0, 0.88) !important;
  line-height: 1.2 !important;
}

.w-e-text-container .w-e-content p {
  margin: 8px 0 !important;
  font-size: 14px !important;
  font-weight: 400 !important;
  color: rgba(0, 0, 0, 0.88) !important;
  line-height: 1.8 !important;
}
</style>
