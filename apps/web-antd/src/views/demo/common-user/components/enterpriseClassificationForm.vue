<script lang="ts" setup>
import { ref } from 'vue';

// @ts-ignore
import { useVbenModal } from '@vben/common-ui';
// @ts-ignore
import { useUserStore } from '@vben/stores';

import { message, TabPane, Tabs } from 'ant-design-vue';

// @ts-ignore
import { useVbenForm } from '#/adapter/form';

import { useFormModelSchemaOne } from '../config/data';
import { api } from '../config/mock';

// @ts-ignore
const emits = defineEmits(['success']);

const DiagnoseDetailsRef = ref<any>();

const formData = ref();
const isView = ref(false);
const activeKey = ref<any>('1');

const tabsChange = (key: any) => {};

const [FormOne, oneFormApi] = useVbenForm({
  schema: useFormModelSchemaOne(),
  showDefaultActions: false,
  commonConfig: {
    labelWidth: 150,
  },
  wrapperClass: 'grid-cols-2',
});
// const [FormTwo, twoFormApi] = useVbenForm({
//   schema: useFormSchemaTwo(),
//   showDefaultActions: false,
//   commonConfig: {
//     componentProps: {
//       class: 'w-full',
//       allowClear: true,
//     },
//     labelWidth: 160,
//   },
//   wrapperClass: 'grid-cols-2',
// });
// const [FormThree, threeFormApi] = useVbenForm({
//   schema: useFormSchemaThree(),
//   showDefaultActions: false,
//   commonConfig: {
//     componentProps: {
//       class: 'w-full',
//       allowClear: true,
//     },
//     labelWidth: 180,
//   },
//   wrapperClass: 'grid-cols-1',
// });

const id = ref();
const userStore: any = useUserStore();
const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await oneFormApi.validate();
    if (!valid) return;
    const values = await oneFormApi.getValues();
    const datas = await modalApi.getData();
    modalApi.lock();
    const params: any = {
      ...values,
      userId: userStore.userInfo.id,
      createBy: userStore.userInfo.userInfo?.realName,
    };
    if (params.relateFile) {
      const imageFiles = Array.isArray(params.relateFile)
        ? params.relateFile
        : JSON.parse(params.relateFile || '[]');

      imageFiles.forEach((_item: any) => {
        _item.thumbUrl = _item?.response?.data || _item?.response;
      });
      params.relateFile = imageFiles;
    }
    try {
      if (datas.id) {
        // 修改
        await api.projectUpdate(datas.id, params);
        message.success('修改成功！');
      } else {
        // 新增
        await api.projectSave(params);
        message.success('新增成功！');
      }
      emits('success');
      modalApi.close();
    } catch (error) {
      modalApi.unlock();
      console.error(error);
      message.error('操作失败！');
    }
  },
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData<Record<string, any>>();

      data.relateFile =
        typeof data.relateFile === 'string'
          ? JSON.parse(data.relateFile || '[]')
          : (data.relateFile
            ? data.relateFile
            : []);
      oneFormApi.resetForm();
      if (Object.keys(data).length > 0) {
        formData.value = data;
        id.value = data.id;
        isView.value = data.isView || false;
        oneFormApi.setValues({ ...data });
      } else {
        id.value = undefined;
        isView.value = false;
      }
      oneFormApi.setState({
        commonConfig: {
          disabled: data.isView,
        },
      });
      modalApi.setState({
        showConfirmButton: !data.isView,
      });
    }
  },
});
</script>

<template>
  <Modal class="w-[80%]">
    <Tabs v-model="activeKey" @change="tabsChange">
      <TabPane key="4" tab="诊断数据" />
      <TabPane key="5" tab="改造数据" />
      <TabPane key="1" tab="企业基本信息" />
      <TabPane key="2" tab="改造情况" />
      <TabPane key="3" tab="改造成效" />
    </Tabs>
    <FormOne v-if="activeKey === '1'" />
    <!-- <FormTwo v-if="activeKey == 2" />
    <FormThree v-if="activeKey == 3" />
    <DiagnoseDetails v-if="activeKey == 4" ref="DiagnoseDetailsRef" /> -->
  </Modal>
</template>

<style lang="scss" scoped></style>
