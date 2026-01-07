<script setup lang="tsx">
import { CheckCircleFilled, CloseCircleFilled } from '@ant-design/icons-vue'
import { computed, ref } from 'vue'
import { validateFace } from '@/api/sys/user'
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { useFace } from '@/hooks/web/useFace'
import { batteryUKeyStateMap, useBatteryStore } from './batteryStore'

const emit = defineEmits<{
  verified: []
}>()

const [registerModal, { closeModal }] = useModalInner()

const { uKeyState, batteryUKeyState } = useBatteryStore()

const userPassword = localStorage.getItem('UserPass') || ''
const password = ref('')
const passwordValid = computed(() => password.value === userPassword)

async function validate(file: File | Blob): Promise<boolean> {
  try {
    await validateFace({ file })
    return true
  } catch (err) {
    ErrorHandle(err)
    return false
  }
}

const { startAll, stopAll, videoRef, canvasRef, faceValid, resetFaceValid } = useFace(validate)

const ignore1 = ref(false)
const ignore2 = ref(false)
function reset() {
  ignore1.value = false
  ignore2.value = false
  password.value = ''
  resetFaceValid()
}

async function onVisibleChange(visible: boolean) {
  reset()
  if (visible) {
    await startAll()
  } else {
    stopAll()
  }
}

const StateIcon = (props: { state: boolean }) => props.state ? <CheckCircleFilled class="y" /> : <CloseCircleFilled class="n" />

const okEnabled = computed(() => (faceValid.value || passwordValid.value) && (ignore1.value || uKeyState.value) && (ignore2.value || batteryUKeyState.value === 1))

function onOk() {
  closeModal()
  // 添加一个小延迟, 看起来不那么别扭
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
    :height="600"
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
        <a-col :span="6">人脸验证:</a-col>
        <a-col :span="12">
          <video id="video" ref="videoRef" autoplay muted playsinline />
          <canvas id="canvas" ref="canvasRef" />
        </a-col>
        <a-col :span="6" class="text-right"><StateIcon :state="faceValid" /></a-col>
      </a-row>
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
#video {
  width: 100%;
  max-height: 200px;
  border: 1px solid;
  border-image: linear-gradient(to right,#000,#000) 1;
}

#canvas {
  display: none;
}

.y {
  color: lightgreen;
  font-size: 18px;
}

.n {
  color: red;
  font-size: 18px;
}
</style>
