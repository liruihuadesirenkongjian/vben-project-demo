<script setup lang="ts">
import { defineEmits } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';

import { approvePage } from '../config/api';
import { approvePayModelSchema } from '../config/data';

const emit = defineEmits(['success']);

const [Form, FormApi] = useVbenForm({
  commonConfig: {
    labelWidth: 100,
  },
  schema: approvePayModelSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1',
});

const [Modal, ModalApi] = useVbenModal({
  footer: true,
  async onOpenChange(isOpen) {
    if (!isOpen) {
      FormApi.resetForm();
      return;
    }
    const data = ModalApi.getData();
    FormApi.setValues(data, false);
  },
  async onConfirm() {
    const values = await FormApi.validate();
    if (!values.valid) return;
    const data = await FormApi.getValues();
    Object.keys(data).forEach((key) => {
      if (
        (key == 'approveContent' || key == 'supervisionReviewProcess') &&
        data[key] &&
        data[key].length > 0
      ) {
        data[key].forEach((item: any) => {
          item.thumbUrl = item.response.data;
        });
      }
    });
    await approvePage(data);
    message.success('审核成功');
    emit('success');
    ModalApi.close();
  },
  onCancel() {
    emit('success');
    ModalApi.close();
  },
});
</script>

<template>
  <Modal class="w-[800px]">
    <Form />
  </Modal>
</template>
