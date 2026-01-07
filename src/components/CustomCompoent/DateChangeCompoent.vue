<!-- eslint-disable vue/prop-name-casing -->
<!-- eslint-disable vue/custom-event-name-casing -->
<script lang="ts" setup>
import { message } from 'ant-design-vue'
import { onMounted, ref, watch } from 'vue'
import { dayjsfun } from '@/common/common'

defineProps(['IShowCX'])
const emit = defineEmits(['GetHisdate', 'GetHisdateSerch'])
const timeValue = ref() as any

const activeBtn = ref<null | number>(3)
function DateChange(e) {
  if (e.length > 1) {
    timeValue.value = e
    activeBtn.value = null
    if (timeValue.value) {
      emit('GetHisdate', timeValue.value)
    }
  }
}
watch(
  () => timeValue.value,
  (data) => {
    if (data) {
      emit('GetHisdate', timeValue.value)
    }
  },
  { deep: true },
)
function SerchResult() {
  if (timeValue.value) {
    emit('GetHisdateSerch', timeValue.value)
  } else {
    message.error('请选择正确的时间范围！！！')
  }
}
function GetCxTime() {
  timeValue.value = dayjsfun(activeBtn.value)
}

onMounted(() => {
  GetCxTime()
})
</script>

<template>
  <div style="display:flex;align-items: center;">
    <div>起止时间:</div>
    <a-range-picker
      :value="timeValue"
      :show-time="{ format: 'YYYY-MM-DD HH:mm:ss' }"
      format="YYYY-MM-DD HH:mm:ss"
      :placeholder="['开始时间', '结束时间']"
      style="width:350px;height:30px;margin-left:1%;margin-right: 2%;"
      @ok="DateChange"
    />
    <a-radio-group v-model:value="activeBtn" button-style="solid" @change="GetCxTime">
      <a-radio :value="3">当天</a-radio>
      <a-radio :value="4">三天</a-radio>
      <a-radio :value="5">一周</a-radio>
      <a-radio :value="6">一月</a-radio>
    </a-radio-group>

    <a-button v-if="IShowCX" type="primary" style="height:30px;margin-left:2%" @click="SerchResult">查询</a-button>
  </div>
</template>

<style>
[data-theme="dark"] .ant-radio-group-solid .ant-radio-button-wrapper-checked:not(.ant-radio-button-wrapper-disabled):focus-within {
  box-shadow: none;
}
</style>
