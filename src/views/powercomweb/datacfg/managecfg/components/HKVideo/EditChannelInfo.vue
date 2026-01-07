<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="通道信息编辑"
    @visible-change="handleShow"
    :closable="false"
    wrapClassName="DefaultModal"
    :centered="true"
    @enter-confirm="tjclick"
  >
    <div>
      <a-input class="lhx_AddTreeNodeModallx" value="视频设备ID" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="channelData.DeviceID" disabled />
      <a-input class="lhx_AddTreeNodeModallx" value="设备通道号" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="channelData.DeviceChannel" disabled />
      <a-input class="lhx_AddTreeNodeModallx" value="通道名称" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="channelData.ChannelName" />
      <a-input class="lhx_AddTreeNodeModallx" value="通道描述" onfocus="this.blur()" />
      <a-input class="lhx_AddTreeNodeModalnr" v-model:value="channelData.ChannelDescribe" />
    </div>
    <template #footer>
      <a-button type="primary" @click="tjclick()">确定</a-button>
      <a-button @click="closeModal(originData, channelData)">关闭</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref, watch } from 'vue'
  import { BasicModal, useModalInner } from '@/components/Modal'
  import { message } from 'ant-design-vue'
  import { useEcameraStore } from '@/store/modules/VideoCfgStore'
  import { ErrorHandle } from '@/common/common'
  import { cloneDeep } from 'es-toolkit'
  export default defineComponent({
    components: { BasicModal },
    props: ['RecordTableDeviceChannelData', 'TableDeviceChannelData'],
    setup(props, context) {
      let RecordChannel = [] as any
      const cameraStore = useEcameraStore()
      //数据定义
      const [register, { closeModal }] = useModalInner()

      const channelData = ref({
        DeviceID: '',
        DeviceChannel: '',
        ChannelName: '',
        ChannelDescribe: '',
      })

      const originData = ref<any>(undefined)

      function handleShow(visible: boolean) {
        if (visible) {
          channelData.value.DeviceID = props.RecordTableDeviceChannelData?.DeviceID
          channelData.value.DeviceChannel = props.RecordTableDeviceChannelData?.DeviceChannel
          channelData.value.ChannelName = props.RecordTableDeviceChannelData?.ChannelName
          channelData.value.ChannelDescribe = props.RecordTableDeviceChannelData?.ChannelDescribe
          RecordChannel = props.RecordTableDeviceChannelData.TableDeviceChannelData?.filter(
            (item) => item.DeviceChannel !== props.RecordTableDeviceChannelData.DeviceChannel
          )
          originData.value = cloneDeep(channelData.value)
        }
      }
      // watch(
      //   () => props.RecordTableDeviceChannelData,
      //   (data) => {
      //     channelData.value.DeviceID = data.DeviceID
      //     channelData.value.DeviceChannel = data.DeviceChannel
      //     channelData.value.ChannelName = data.ChannelName
      //     channelData.value.ChannelDescribe = data.ChannelDescribe
      //     RecordChannel = data.TableDeviceChannelData?.filter(
      //       (item) => item.DeviceChannel !== data.DeviceChannel
      //     )
      //   },
      //   { deep: true }
      // )
      function tjclick() {
        let RecordChannelName = RecordChannel?.map((item) => item.ChannelName)
        if (channelData.value.ChannelName == '') {
          message.error('修改失败，通道名称不允许为空')
          return
        }
        if (RecordChannelName?.includes(channelData.value.ChannelName)) {
          message.error('修改失败，通道名称重复')
          return
        }
        let param = {
          DeviceID: channelData.value.DeviceID,
          DeviceChannel: channelData.value.DeviceChannel,
          ChannelName: channelData.value.ChannelName,
          ChannelDescribe: channelData.value.ChannelDescribe,
        }
        cameraStore
          .editChannel(param)
          .then((res) => {
            message.success({ content: '通道修改成功', key: '1' })
            closeModal()
            //通知父页面更新表格 和 设备信息
            let TableIndex = props.RecordTableDeviceChannelData.key

            context.emit('UpdateChannel', {
              DeviceChannel: channelData.value.DeviceChannel,
              ChannelName: channelData.value.ChannelName,
              ChannelDescribe: channelData.value.ChannelDescribe,
              TableIndex,
            })
          })
          .catch((err) => {
            //message.error({content:err.response.data.message,key:'1'})
            ErrorHandle(err, '/ecamera/editDeviceChannelInfo')
          })
      }
      return {
        register,
        handleShow,
        closeModal,
        tjclick,
        channelData,
        originData,
      }
    },
  })
</script>
<style scoped></style>
