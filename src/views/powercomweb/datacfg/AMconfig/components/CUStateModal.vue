<script lang="ts" setup>
import { BasicModal, useModalInner } from '@/components/Modal'

defineProps(['CUqdState'])
const [register, { closeModal }] = useModalInner()
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="信息"
    wrap-class-name="DefaultModal"
    :centered="true"
    :can-fullscreen="false"
    @register="register"
  >
    <div style="width:100%;height:400px;max-height: 380px;overflow-y: auto;">
      <div style="display:flex;flex-direction: column;align-items:center;width: 100%;" class="p-2">
        <div v-for="(item, index) in CUqdState[0]" :key="index" style="display:flex;height:25px;width:100%;gap: 24px;">
          <div class="text-[lightgreen]">采集单元：{{ item.CUID }}</div>
          <div v-if="item.Success && CUqdState[1] === '启动'" class="text-[lightgreen]">启动成功</div>
          <div v-if="item.Success && CUqdState[1] === '停止'" class="text-[lightgreen]">停止成功</div>
          <div v-if="!item.Success" class="text-[red]">{{ item.ErrorInfo }}</div>
        </div>
      </div>
    </div>
    <template #footer>
      <a-button type="primary" @click="closeModal()">确定</a-button>
    </template>
  </BasicModal>
</template>
