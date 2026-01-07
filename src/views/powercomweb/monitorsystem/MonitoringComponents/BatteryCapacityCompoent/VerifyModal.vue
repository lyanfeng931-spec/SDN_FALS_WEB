<script setup lang="tsx">
import { CheckCircleFilled, CloseCircleFilled } from '@ant-design/icons-vue'
import { computed, ref } from 'vue'
import { BasicModal, useModalInner } from '@/components/Modal'
import { batteryUKeyStateMap, useBatteryStore } from './batteryStore'

const emit = defineEmits<{
  verified: []
}>()

const [registerModal, { closeModal }] = useModalInner()

const { uKeyState, batteryUKeyState } = useBatteryStore()

const userPassword = localStorage.getItem('UserPass') || ''
const password = ref('')
const passwordValid = computed(() => password.value === userPassword)

const ignore1 = ref(false)
const ignore2 = ref(false)
function reset() {
  ignore1.value = false
  ignore2.value = false
  password.value = ''
}

function onVisibleChange(visible: boolean) {
  reset()
}

const StateIcon = (props: { state: boolean }) => props.state ? <CheckCircleFilled class="y" /> : <CloseCircleFilled class="n" />

const okEnabled = computed(() => passwordValid.value && (ignore1.value || uKeyState.value) && (ignore2.value || batteryUKeyState.value === 1))

function onOk() {
  closeModal()
  setTimeout(() => {
    emit('verified')
  }, 100)
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="验证"
    wrap-class-name="DefaultModal"
    :height="400"
    :can-fullscreen="false"
    :ok-button-props="{ disabled: !okEnabled }"
    cancel-text="取消"
    ok-text="确定"
    @register="registerModal"
    @visible-change="onVisibleChange"
    @ok="onOk"
  >
    <div class="p-30px flex flex-col gap-4">
      <a-row align="middle" :gutter="10">
        <a-col :span="6">密码验证:</a-col>
        <a-col :span="12"><a-input-password v-model:value="password" /></a-col>
        <a-col :span="6" class="text-right"><StateIcon :state="passwordValid" /></a-col>
      </a-row>
      <a-row align="middle" :gutter="10">
        <a-col :span="6">主站加密介质:</a-col>
        <a-col :span="12">{{ uKeyState ? '匹配' : '未匹配' }}</a-col>
        <a-col :span="4"><a-checkbox v-model:checked="ignore1">忽略</a-checkbox></a-col>
        <a-col :span="2" class="text-right"><StateIcon :state="ignore1 || uKeyState" /></a-col>
      </a-row>
      <a-row align="middle" :gutter="10">
        <a-col :span="6">装置加密介质: </a-col>
        <a-col :span="12">{{ batteryUKeyStateMap[batteryUKeyState] }}</a-col>
        <a-col :span="4"><a-checkbox v-model:checked="ignore2">忽略</a-checkbox></a-col>
        <a-col :span="2" class="text-right"><StateIcon :state="ignore2 || batteryUKeyState === 1" /></a-col>
      </a-row>
    </div>
  </BasicModal>
</template>

<style scoped>
.y {
  color: lightgreen;
  font-size: 18px;
}

.n {
  color: red;
  font-size: 18px;
}
</style>
