<script setup lang="ts"></script>

<template>
  <Drawer append-to-main title="批复上报" tle-tooltip="标题提示内容">
    <template #prepend-footer style="position: relative">
      <Button
        type="primary"
        @click="open"
        style="position: absolute; bottom: 0.5rem; left: 1rem"
      >
        更换项目
      </Button>
    </template>
  </Drawer>
</template>

<style lang="scss" scoped></style>
