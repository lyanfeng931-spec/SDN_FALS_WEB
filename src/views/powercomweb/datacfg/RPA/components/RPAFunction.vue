<script setup lang="ts">
import type { PIFunInfo, PIFunRelationInfo } from '@/api/sys/RPAcfg/type'
import { cloneDeep } from 'es-toolkit'
import { onMounted, ref, watch } from 'vue'
import { getAvailablePatrolInspectionFunctionInfos } from '@/api/sys/RPAcfg/Rpacfg'
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModal } from '@/components/Modal'
import RelationQuantity from './RelationQuantity.vue'

const props = defineProps<{
  funRelationInfos: PIFunRelationInfo[]
}>()

const infos = ref<PIFunRelationInfo[]>([])
let originFunInfos: PIFunInfo[] = [] // 功能列表,只需要获取一次
async function getFunctionInfos() {
  try {
    const { result } = await getAvailablePatrolInspectionFunctionInfos()

    originFunInfos = result
    infos.value = merge(cloneDeep(props.funRelationInfos))
  }
  catch (err) {
    ErrorHandle(err)
  }
}

onMounted(() => {
  getFunctionInfos()
})

function merge(data: PIFunRelationInfo[]): PIFunRelationInfo[] {
  const map = new Map(data.map(item => [item.PatrolInspectionFunID, { PatrolInspectionFunExParams: { Hour: '' }, ...item, enabled: true }]))
  return originFunInfos.map(item =>
    map.get(item.PatrolInspectionFunID) ?? ({ ...item, PatrolInspectionFunExParams: { Hour: '' }, enabled: false } as any),
  )
}

watch(() => props.funRelationInfos, (newVal) => {
  if (!originFunInfos.length) return
  infos.value = merge(cloneDeep(newVal ?? []))
}, { immediate: true })

const disabled = item => !item.enabled || item.PatrolInspectionFunParamType === 'Follow'
const [register, { openModal, closeModal }] = useModal()
const modalTitle = ref('设置')
const selectedInfo = ref<PIFunRelationInfo>()
function onSetting(item: PIFunRelationInfo) {
  modalTitle.value = `${item.PatrolInspectionFunName}设置`
  selectedInfo.value = item
  openModal()
}

const relationRef = ref<InstanceType<typeof RelationQuantity>>()

function onOk() {
  selectedInfo.value!.PatrolInspectionFunRelationIDInfos = relationRef.value?.getData() ?? []
  closeModal()
}

function getData() {
  return infos.value.filter(item => item.enabled)
}

defineExpose({
  getData,
})
</script>

<template>
  <div class="flex flex-col gap-20px p-3">
    <div v-for="item in infos" :key="item.PatrolInspectionFunID" class="flex items-center gap-20px">
      <div class="w-100px">
        <a-checkbox v-model:checked="item.enabled" />
        <span class="ml-2">{{ item.PatrolInspectionFunName }}</span>
      </div>
      <a-radio-group v-model:value="item.PatrolInspectionFunParamType" :disabled="!item.enabled">
        <a-radio value="Follow">跟随</a-radio>
        <a-radio value="Custom">自定义</a-radio>
      </a-radio-group>

      <a-button type="primary" :disabled="disabled(item)" @click="onSetting(item)">设置</a-button>

      <div v-if="['0002', '0004', '0005'].includes(item.PatrolInspectionFunID)" class="flex items-center gap-2">
        <a-input v-model:value="item.PatrolInspectionFunExParams!.Hour" :disabled="!item.enabled" />
        <span class="flex-shrink-0">小时</span>
      </div>
    </div>

    <BasicModal
      v-bind="$attrs"
      width="820px"
      wrap-class-name="DefaultModal"
      destroy-on-close
      :can-fullscreen="false"
      :height="600"
      :title="modalTitle"
      ok-text="确定"
      cancel-text="取消"
      @register="register"
      @ok="onOk"
    >
      <div class="p-10px h-600px">
        <RelationQuantity ref="relationRef" :relation-infos="selectedInfo?.PatrolInspectionFunRelationIDInfos" />
      </div>
    </BasicModal>
  </div>
</template>
