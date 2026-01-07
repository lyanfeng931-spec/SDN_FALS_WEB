<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="通信状态确认"
    @visible-change="handleShow"
    wrapClassName="DefaultModal"
    :centered="true"
    :canFullscreen="false"
    @enter-confirm="SetAckstate"
  >
    <div style="width: 100%; height: 200px">
      <!-- <div style="margin-top: 8%;margin-left: 10%;">
           <div>运行断开确认时间</div>
           <div style="margin-top:50%">运行断开确认信息</div>
        </div>
        <div style="margin-top: 7%;margin-left: 15%;">
          <div>
              <a-date-picker
              v-model:value="RunDisconnectAckTime"
              format="YYYY-MM-DD HH:mm:ss"
              :disabled-date="disabledDate"
              :disabled-time="disabledDateTime"
              show-time
              disabled
            />
          </div>
          <div style="margin-top:20%">
            <a-textarea :autosize="true" v-model:value="RunDisconnectAckInfo"/>
          </div>
        </div> -->
      <div style="display: flex; justify-content: center; align-items: center">
        <div style="width: 130px; margin-top: 15%">运行断开确认信息</div>
        <div style="width: 300px; margin-top: 15%">
          <a-textarea :autosize="true" v-model:value="RunDisconnectAckInfo" />
        </div>
      </div>
    </div>
    <template #footer>
      <a-button type="primary" @click="SetAckstate">确定</a-button>
      <a-button type="error" @click="closeModal(OriginData, RunDisconnectAckInfo)">取消</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts" setup>
  import { ref } from 'vue'
  import { BasicModal, useModalInner } from '@/components/Modal'
  import { AmcfgStore } from '@/store/modules/amconfigStore'
  import dayjs, { Dayjs } from 'dayjs'
  import { message } from 'ant-design-vue'
  import { ErrorHandle } from '@/common/common'

  const props = defineProps(['AckCommStateInfo'])
  const emit = defineEmits(['UpdateTableAckState'])

  const [register, { closeModal }] = useModalInner()
  const amcfgStore = AmcfgStore()
  const RunDisconnectAckTime = ref<Dayjs>(dayjs()) as any
  const RunDisconnectAckInfo = ref('') as any
  const OriginData = RunDisconnectAckInfo.value

  function handleShow(visible: boolean) {
    if (visible) {
      RunDisconnectAckInfo.value = ''
    }
  }
  function SetAckstate() {
    let list = {}
    let CUIDs = [] as any
    // let DeviceIDs = [] as any
    const record = props.AckCommStateInfo[0]
    if (props.AckCommStateInfo[1] == 'root') {
      record.forEach((item) => {
        CUIDs.push({
          CUID: item.CUID,
          CUCommunicationStateUUID: item.CURunDisconnectUUID,
          CUCommunicationStateTime: item.CURunDisconnectTime,
        })
      })
      list = {
        CUIDs,
        RunDisconnectAckTime: RunDisconnectAckTime.value.format('YYYY-MM-DD HH:mm:ss'),
        RunDisconnectAckInfo: RunDisconnectAckInfo.value,
      }
    } else if (props.AckCommStateInfo[1] == 'unit') {
      list = {
        DeviceIDs: [
          {
            CUID: record.CUID,
            DeviceID: record.DeviceID,
            DeviceCommunicationStateUUID: record.DeviceRunDisconnectUUID,
            DeviceCommunicationStateTime: record.DeviceRunDisconnectTime,
          },
        ],
        RunDisconnectAckTime: RunDisconnectAckTime.value.format('YYYY-MM-DD HH:mm:ss'),
        RunDisconnectAckInfo: RunDisconnectAckInfo.value,
      }
    }
    amcfgStore
      .AckCommunicationState(list)
      .then(() => {
        message.success('通信状态确认成功')
        closeModal()
        emit('UpdateTableAckState', [
          RunDisconnectAckTime.value.format('YYYY-MM-DD HH:mm:ss'),
          RunDisconnectAckInfo.value,
        ])
      })
      .catch((err) => {
        ErrorHandle(err, '/ecu/ackCommunicationState')
      })
  }
</script>
<style scoped></style>
