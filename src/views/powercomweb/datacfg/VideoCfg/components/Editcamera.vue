<script lang="ts">
import { message } from 'ant-design-vue'
import { cloneDeep } from 'es-toolkit'
import { computed, defineComponent, ref } from 'vue'
// import { Modal } from 'ant-design-vue'
import { TabKeyKZ } from '@/common/common'
import { ErrorHandle, VideoType1 } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'

export default defineComponent({
  components: { BasicModal },
  props: ['VideoData'],
  setup(props, { emit }) {
    const [register, { closeModal }] = useModalInner()
    const FirstInput = ref(null) as any
    const cameraStore = useEcameraStore()
    const v_DeviceEnable = ref('') as any // 是否启用视频设备 下拉框
    const v_DeviceType = ref('') as any // 视频设备类型 下拉框
    const v_DeviceName = ref('') as any // 设备名称
    const v_DeviceIPAddress = ref('') as any // 设备IP
    const v_DevicePort = ref('') as any // 设备端口
    const v_DeviceUsername = ref('') as any // 用户名
    const v_DevicePassword = ref('') as any // 密码
    const v_DeviceDescribe = ref('') as any // 描述
    let CheckName = [] as any
    let CheckIP = [] as any

    const originVData = ref<any>(undefined)
    const VData = computed(() => ({
      v_DeviceName: v_DeviceName.value,
      v_DeviceType: v_DeviceType.value,
      v_DeviceIPAddress: v_DeviceIPAddress.value,
      v_DevicePort: v_DevicePort.value,
      v_DeviceUsername: v_DeviceUsername.value,
      v_DevicePassword: v_DevicePassword.value,
      v_DeviceDescribe: v_DeviceDescribe.value,
      v_DeviceEnable: v_DeviceEnable.value,
    }))

    function handleShow(visible: boolean) {
      if (visible) {
        InitData()
        setTimeout(() => {
          originVData.value = cloneDeep(VData.value)
        }, 100)
      }
      TabKeyKZ(visible, FirstInput)
    }
    function InitData() {
      if (props.VideoData[1] == 'Edit') {
        v_DeviceEnable.value = props.VideoData[0].DeviceEnable == '是' ? 'true' : 'false'
        v_DeviceType.value = VideoType1[props.VideoData[0].DeviceType]
        v_DeviceName.value = props.VideoData[0].DeviceName
        v_DeviceIPAddress.value = props.VideoData[0].DeviceIPAddress
        v_DevicePort.value = props.VideoData[0].DevicePort
        v_DeviceUsername.value = props.VideoData[0].DeviceUsername
        v_DevicePassword.value = props.VideoData[0].DevicePassword
        v_DeviceDescribe.value = props.VideoData[0].DeviceDescribe
        CheckName = props.VideoData[2]
          .map(item => item.DeviceName)
          .filter(item => item !== v_DeviceName.value)
        CheckIP = props.VideoData[2]
          .map(item => item.DeviceIPAddress)
          .filter(item => item !== v_DeviceIPAddress.value)
      }
      else {
        v_DeviceEnable.value = 'true'
        v_DeviceType.value = ''
        v_DeviceName.value = ''
        v_DeviceIPAddress.value = ''
        v_DevicePort.value = ''
        v_DeviceUsername.value = ''
        v_DevicePassword.value = ''
        v_DeviceDescribe.value = ''
        CheckName = props.VideoData[2].map(item => item.DeviceName)
        CheckIP = props.VideoData[2].map(item => item.DeviceIPAddress)
      }
    }

    function qdclick() {
      let SPparpm = {
        DeviceEnable: v_DeviceEnable.value == 'true',
        DeviceType: v_DeviceType.value,
        DeviceName: v_DeviceName.value,
        DeviceIPAddress: v_DeviceIPAddress.value,
        DevicePort: Number.parseInt(v_DevicePort.value),
        DeviceUsername: v_DeviceUsername.value,
        DevicePassword: v_DevicePassword.value,
        DeviceDescribe: v_DeviceDescribe.value,
      } as any
      if (v_DeviceIPAddress.value == '') {
        message.error({ content: '添加失败,视频设备IP不允许为空' })
        return
      }
      if (v_DevicePort.value == '') {
        message.error({ content: '添加失败,端口不允许为空' })
        return
      }
      if (v_DeviceUsername.value == '') {
        message.error({ content: '添加失败,用户名不允许为空' })
        return
      }
      if (v_DevicePassword.value == '') {
        message.error({ content: '添加失败,密码不允许为空' })
        return
      }
      if (v_DeviceName.value == '') {
        message.error({ content: '添加失败,设备名称不允许为空' })
        return
      }
      if (!CheckDeviceName()) {
        message.error({ content: '添加失败,设备名称重复' })
        return
      }
      if (!CheckDeviceIP()) {
        message.error({ content: '添加失败,视频设备IP重复' })
        return
      }
      if (props.VideoData[1] == 'Add') {
        cameraStore
          .addCameraDevice(SPparpm)
          .then((res) => {
            cameraStore
              .getCameraDeviceInfos()
              .then((res) => {
                cameraStore.setCameraDeviceInfos(res?.result)
                message.success('保存成功')
                closeModal()
              })
              .catch((err) => {
                ErrorHandle(err)
              })
            closeModal()
          })
          .catch((err) => {
            ErrorHandle(err)
          })
      }
      else {
        SPparpm.DeviceID = props.VideoData[0].DeviceID
        cameraStore
          .editCameraDevice(SPparpm)
          .then((res) => {
            message.success('保存成功')
            cameraStore.UpdateLocalCameraDeviceInfos(SPparpm, 'Edit')
            closeModal()
          })
          .catch((err) => {
            ErrorHandle(err)
          })
      }
    }
    function CheckDeviceName() {
      let flag = true
      if (CheckName.includes(v_DeviceName.value)) {
        flag = false
      }
      return flag
    }
    function CheckDeviceIP() {
      let flag = true
      if (CheckIP.includes(v_DeviceIPAddress.value)) {
        flag = false
      }
      return flag
    }
    return {
      v_DeviceEnable,
      v_DeviceType,
      v_DeviceName,
      v_DeviceIPAddress,
      v_DevicePort,
      v_DeviceUsername,
      v_DevicePassword,
      v_DeviceDescribe,
      qdclick,
      register,
      closeModal,
      handleShow,
      FirstInput,
      originVData,
      VData,
    }
  },
})
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="设备信息"
    :use-wrapper="true"
    :can-fullscreen="false"
    width="26%"
    :min-height="300"
    wrap-class-name="DefaultModal"
    :centered="true"
    @register="register"
    @visible-change="handleShow"
    @enter-confirm="qdclick"
  >
    <div
      style="
        display: flex;
        width: 100%;
        flex-direction: column;
        margin-top: 5%;
        justify-content: center;
        align-items: center;
      "
    >
      <div style="display: flex; width: 100%; justify-content: center; align-items: center">
        <div style="width: 25%">
          视频设备名称
        </div>
        <a-input
          v-model:value="v_DeviceName"
          style="width: 40%; border: 1px solid #e5e7eb"
          tabindex="2"
        />
      </div>
      <div
        style="
          display: flex;
          width: 100%;
          justify-content: center;
          align-items: center;
          margin-top: 1%;
        "
      >
        <div style="width: 25%">
          视频设备类型
        </div>
        <a-select
          v-model:value="v_DeviceType"
          style="width: 40%; height: 31px; border: 1px solid #e5e7eb"
          tabindex="3"
        >
          <a-select-option value="HikVisionDevice" tabindex="3">
            海康设备
          </a-select-option>
        </a-select>
      </div>
      <div
        style="
          display: flex;
          width: 100%;
          justify-content: center;
          align-items: center;
          margin-top: 1%;
        "
      >
        <div style="width: 25%">
          视频设备IP
        </div>
        <a-input
          v-model:value="v_DeviceIPAddress"
          style="width: 40%; height: 31px; border: 1px solid #e5e7eb"
          tabindex="4"
        />
      </div>
      <div
        style="
          display: flex;
          width: 100%;
          justify-content: center;
          align-items: center;
          margin-top: 1%;
        "
      >
        <div style="width: 25%">
          视频设备端口
        </div>
        <a-input
          v-model:value="v_DevicePort"
          style="width: 40%; height: 31px; border: 1px solid #e5e7eb"
          tabindex="5"
        />
      </div>
      <div
        style="
          display: flex;
          width: 100%;
          justify-content: center;
          align-items: center;
          margin-top: 1%;
        "
      >
        <div style="width: 25%">
          视频设备用户名
        </div>
        <a-input
          v-model:value="v_DeviceUsername"
          style="width: 40%; height: 31px; border: 1px solid #e5e7eb"
          tabindex="6"
        />
      </div>
      <div
        style="
          display: flex;
          width: 100%;
          justify-content: center;
          align-items: center;
          margin-top: 1%;
        "
      >
        <div style="width: 25%">
          视频设备密码
        </div>
        <a-input
          v-model:value="v_DevicePassword"
          style="width: 40%; height: 31px; border: 1px solid #e5e7eb"
          tabindex="7"
        />
      </div>
      <div
        style="
          display: flex;
          width: 100%;
          justify-content: center;
          align-items: center;
          margin-top: 1%;
        "
      >
        <div style="width: 25%">
          视频设备描述
        </div>
        <a-input
          v-model:value="v_DeviceDescribe"
          style="width: 40%; height: 31px; border: 1px solid #e5e7eb"
          tabindex="8"
        />
      </div>
      <div
        style="
          display: flex;
          width: 100%;
          justify-content: center;
          align-items: center;
          margin-top: 1%;
        "
      >
        <div style="width: 25%">
          是否启用
        </div>
        <a-select
          v-model:value="v_DeviceEnable"
          style="width: 40%; height: 31px; border: 1px solid #e5e7eb"
          tabindex="9"
        >
          <a-select-option value="true">
            启用
          </a-select-option>
          <a-select-option value="false">
            不启用
          </a-select-option>
        </a-select>
      </div>
    </div>

    <template #footer>
      <a-button type="primary" tabindex="93" @click="qdclick()">
        保存
      </a-button>
      <a-button type="error" tabindex="94" @click="closeModal(originVData, VData)">
        取消
      </a-button>
    </template>
  </BasicModal>
</template>

<style scoped></style>
