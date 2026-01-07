<script lang="ts" setup>
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import { cloneDeep } from 'es-toolkit'
import { ref } from 'vue'
import { CUDeviceType, ErrorHandle, TabKeyKZ } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { AmcfgStore } from '@/store/modules/amconfigStore'

const props = defineProps(['Record_data2', 'XiangxiInfo'])
const emit = defineEmits(['UpdateTable2'])
const FirstInput = ref(null) as any
const minHeight = ref(310) as any
const [register, { closeModal }] = useModalInner()
const amcfgStore = AmcfgStore()

let originData = ref<any>(undefined)

// 数据定义
// const DeviceName = ref('') as any
// const DeviceType = ref('') as any //下拉框
// const DeviceSiteName = ref('') as any
// const DeviceRoomName = ref('') as any
// const DeviceModel = ref('') as any
// const DeviceRatedCapacity = ref('') as any
const DeviceBeginRunTime = ref('') as any // 日期
// const DeviceExtraParams = ref('') as any
// const DeviceManageState = ref('') as any //下拉框
// const DeviceAlarmEnable = ref('') as any //下拉框
// const Description = ref('') as any //下拉框
const SelectRow = ref(1) as any
const LableName = ref([
  '设备ID',
  '设备名称',
  '设备类型',
  '站点名称',
  '机房名称',
  '设备型号',
  '额定容量',
  '启用时间',
  '额外参数',
  '管理状态',
  '通信告警',
  '描述',
]) as any
const LableNames = ref([
  '设备名称',
  '设备类型',
  '站点名称',
  '机房名称',
  '设备型号',
  '额定容量',
  '启用时间',
  '额外参数',
  '管理状态',
  '通信告警',
  '描述',
]) as any
const LableData = ref([]) as any
const LableDatas = ref([]) as any
const ModalTitle = ref('') as any
const InfoLable = ref([
  '设备ID', // 0
  '设备型号', // 1
  '设备类型', // 2
  '设备名称', // 3
  '站点名称', // 4
  '机房名称', // 5
  '额定容量', // 6
  '启用时间', // 7
  '状态', // 8
  '额外参数', // 9
  '管理状态', // 10
  '通信告警', // 11
  '运行连接时间', // 12
  '运行断开连接时间', // 13
  '是否通信状态确认', // 14
  '运行断开连接确认时间', // 15
  '运行断开连接确认信息', // 16
  '运行状态原因', // 17
  '描述', // 18
]) as any
const InfoValue = ref([]) as any
function handleShow(visible: boolean) {
  if (visible) {
    InfoValue.value = []
    if (props.XiangxiInfo == '') {
      ModalTitle.value = '设置设备信息'
      minHeight.value = 310
      LableData.value = []
      if (props.Record_data2.length < 2 && props.Record_data2.length !== 0) {
        // 填充变量
        SelectRow.value = 1
        if (dayjs(props.Record_data2[0].DeviceBeginRunTime).$d == 'Invalid Date') {
          DeviceBeginRunTime.value = undefined
        } else {
          DeviceBeginRunTime.value = dayjs(props.Record_data2[0].DeviceBeginRunTime)
        }
        LableData.value.push(
          props.Record_data2[0].DeviceID,
          props.Record_data2[0].DeviceName,
          CUDeviceType[props.Record_data2[0].DeviceType],
          props.Record_data2[0].DeviceSiteName,
          props.Record_data2[0].DeviceRoomName,
          props.Record_data2[0].DeviceModel,
          props.Record_data2[0].DeviceRatedCapacity,
          DeviceBeginRunTime.value,
          props.Record_data2[0].DeviceExtraParams,
          props.Record_data2[0].DeviceManageState,
          props.Record_data2[0].DeviceAlarmEnable,
          props.Record_data2[0].Description,
        )
        originData.value = cloneDeep(LableData.value)
      } else {
        SelectRow.value = 2
        LableDatas.value = ['', '', '', '', '', '', '', '', '', '', '']
        originData.value = cloneDeep(LableDatas.value)
      }
    } else {
      minHeight.value = 550
      ModalTitle.value = props.XiangxiInfo
      if (dayjs(props.Record_data2[0].DeviceBeginRunTime).$d == 'Invalid Date') {
        DeviceBeginRunTime.value = undefined
      } else {
        DeviceBeginRunTime.value = dayjs(props.Record_data2[0].DeviceBeginRunTime)
      }
      let DeviceRunDisconnectAckFlag = ''
      if (props.Record_data2[0].DeviceRunDisconnectTime == '') {
        DeviceRunDisconnectAckFlag = ''
      } else {
        DeviceRunDisconnectAckFlag
          = props.Record_data2[0].DeviceRunDisconnectAckFlag == false ? '未确认' : '已确认'
      }
      InfoValue.value.push(
        props.Record_data2[0].DeviceID,
        props.Record_data2[0].DeviceModel,
        CUDeviceType[props.Record_data2[0].DeviceType],
        props.Record_data2[0].DeviceName,
        props.Record_data2[0].DeviceSiteName,
        props.Record_data2[0].DeviceRoomName,
        props.Record_data2[0].DeviceRatedCapacity,
        DeviceBeginRunTime.value,
        props.Record_data2[0].DeviceRunState,
        props.Record_data2[0].DeviceExtraParams,
        props.Record_data2[0].DeviceManageState,
        props.Record_data2[0].DeviceAlarmEnable,
        props.Record_data2[0].DeviceRunConnectedTime,
        props.Record_data2[0].DeviceRunDisconnectTime,
        DeviceRunDisconnectAckFlag, // (props.Record_data2[0].DeviceRunDisconnectAckFlag)==false?'未确认':'已确认',
        props.Record_data2[0].DeviceRunDisconnectAckTime,
        props.Record_data2[0].DeviceRunDisconnectAckInfo,
        props.Record_data2[0].DeviceRunDisconnectReason,
        props.Record_data2[0].Description,
      )
      originData.value = cloneDeep(InfoValue.value)
    }
  } else {
    // 清空变量
    LableData.value = []
    LableDatas.value = []
  }
  TabKeyKZ(visible, FirstInput)
}

const getNewVal = () => {
  if (ModalTitle.value === '设置设备信息') {
    if (SelectRow === 1) {
      return LableData
    } else {
      return LableDatas
    }
  } else {
    return InfoValue.value
  }
}
// watch(
//   () => props.Record_data2,
//   (data) => {},
//   { deep: true }
// )
function qdclick() {
  if (props.Record_data2.length === 0) {
    return
  }
  let DeviceInfos = [] as any
  // //closeModal()

  // if(LableData.value[7] != undefined){
  //   // Time = LableData.value[7].format('YYYY-MM-DD HH:mm:ss');
  //   Time = LableData.value[7].format('YYYY-MM-DD');
  // }
  // if(props.Record_data2.length == 1){
  //   DeviceInfos.push(
  //     {
  //       DeviceID: props.Record_data2[0].DeviceID,
  //       DeviceName: LableData.value[1],
  //       DeviceType: LableData.value[2],
  //       DeviceSiteName: LableData.value[3],
  //       DeviceRoomName: LableData.value[4],
  //       DeviceModel: LableData.value[5],
  //       DeviceRatedCapacity:LableData.value[6],
  //       DeviceBeginRunTime:Time,
  //       DeviceExtraParams:LableData.value[8],
  //       DeviceManageState: (LableData.value[9] == '在线')?true:false,
  //       DeviceAlarmEnable: (LableData.value[10] == '允许')?true:false,
  //       Description: LableData.value[11],
  //     }
  //   )
  // }else if(props.Record_data2.length > 1){
  //   if(LableDatas.value[6] != undefined && LableDatas.value[6] != ''){
  //     Time = LableDatas.value[6].format('YYYY-MM-DD HH:mm:ss');
  //   }else{
  //     Time = ''
  //   }
  //   for(let i=0;i<props.Record_data2.length;i++){
  //     DeviceInfos.push(
  //       {
  //         DeviceID: props.Record_data2[i].DeviceID,
  //         DeviceName: LableDatas.value[0],
  //         DeviceType: LableDatas.value[1],
  //         DeviceSiteName: LableDatas.value[2],
  //         DeviceRoomName: LableDatas.value[3],
  //         DeviceModel: LableDatas.value[4],
  //         DeviceRatedCapacity:LableDatas.value[5],
  //         DeviceBeginRunTime:Time,
  //         DeviceExtraParams:LableDatas.value[7],
  //         DeviceManageState: (LableDatas.value[8] == '在线')?true:false,
  //         DeviceAlarmEnable: (LableDatas.value[9] == '允许')?true:false,
  //         Description: LableDatas.value[10],
  //       }
  //     )
  //   }
  // }

  // message.loading({ content: '设备信息修改中。。。',duration:0, key: '1' });
  let Time = '' as any
  if (InfoValue.value[7] != undefined) {
    Time = InfoValue.value[7].format('YYYY-MM-DD')
  }
  if (props.Record_data2[0].CUType === 'RTDB' && Time == '') {
    message.error({ content: '设置失败,启用时间不允许为空', key: '1' })
    return
  }
  DeviceInfos.push({
    DeviceID: props.Record_data2[0].DeviceID,
    DeviceName: InfoValue.value[3],
    DeviceType: InfoValue.value[2],
    DeviceSiteName: InfoValue.value[4],
    DeviceRoomName: InfoValue.value[5],
    DeviceModel: InfoValue.value[1],
    DeviceRatedCapacity: InfoValue.value[6],
    DeviceBeginRunTime: Time,
    DeviceExtraParams: InfoValue.value[9],
    DeviceManageState: InfoValue.value[10] == '在线',
    DeviceAlarmEnable: InfoValue.value[11] == '允许',
    Description: InfoValue.value[18],
  })
  let parpms = {
    CUID: props.Record_data2[0].CUID,
    DeviceInfos,
  }
  message.loading({ content: '数据修改中。。。', duration: 0, key: '1' })
  amcfgStore
    .SetDeviceInfos(parpms)
    .then(() => {
      closeModal()
      emit('UpdateTable2', parpms)
      message.success('设备信息设置成功')
      DestroyMessage()
    })
    .catch((err) => {
      closeModal()
      ErrorHandle(err, '/ecu/setDeviceInfos')
    })
}
// 销毁消息提示
function DestroyMessage() {
  setTimeout(() => {
    message.destroy()
  }, 500)
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    :title="ModalTitle"
    width="25%"
    :can-fullscreen="false"
    :min-height="minHeight"
    wrap-class-name="DefaultModal"
    :centered="true"
    @register="register"
    @visible-change="handleShow"
    @enter-confirm="qdclick"
  >
    <div style="overflow: auto">
      <div style="min-width: 480px">
        <div v-if="ModalTitle === '设置设备信息'">
          <div v-if="SelectRow == 1">
            <div v-for="(name, i) in LableName" :key="i">
              <a-input
                class="lhx_ThresholdModaltitle"
                :value="name"
                onfocus="this.blur()"
                style="border: none"
              />
              <a-input
                v-if="i !== 2 && i !== 9 && i !== 10 && i !== 7 && i !== 1"
                v-model:value="LableData[i]"
                :bordered="false"
                class="lhx_ThresholdModalcontent"
                :disabled="i == 0"
                :tabindex="i"
              />
              <a-input
                v-if="i === 1"
                ref="FirstInput"
                v-model:value="LableData[i]"
                :bordered="false"
                class="lhx_ThresholdModalcontent"
                :tabindex="i"
              />
              <a-select
                v-if="i == 2"
                v-model:value="LableData[i]"
                class="lhx_ThresholdModalSelect"
                :tabindex="i"
              >
                <a-select-option value="116">蓄电池</a-select-option>
                <a-select-option value="117">UPS</a-select-option>
                <a-select-option value="119">烟感</a-select-option>
                <a-select-option value="120">温湿度传感器</a-select-option>
                <a-select-option value="136">空调</a-select-option>
                <a-select-option value="151">通信电源</a-select-option>
                <a-select-option value="154">水浸</a-select-option>
                <a-select-option value="171">列头柜</a-select-option>
                <a-select-option value="0">其他</a-select-option>
              </a-select>
              <a-select
                v-if="i === 9"
                v-model:value="LableData[i]"
                class="lhx_ThresholdModalSelect"
                :tabindex="i"
              >
                <a-select-option value="离线">离线</a-select-option>
                <a-select-option value="在线">在线</a-select-option>
              </a-select>
              <a-select
                v-if="i === 10"
                v-model:value="LableData[i]"
                class="lhx_ThresholdModalSelect"
                :tabindex="i"
              >
                <a-select-option value="禁止">禁止</a-select-option>
                <a-select-option value="允许">允许</a-select-option>
              </a-select>
              <!-- <a-date-picker v-if="i === 7" class="lhx_LedgerModalnr" v-model:value="LableData[i]" show-time/> -->
              <a-date-picker
                v-if="i === 7"
                v-model:value="LableData[i]"
                class="lhx_LedgerModalnr"
                :tabindex="i"
              />
            </div>
          </div>
          <div v-if="SelectRow == 2">
            <div v-for="(name, i) in LableNames" :key="i">
              <a-input
                class="lhx_ThresholdModaltitle"
                :value="name"
                onfocus="this.blur()"
                style="border: none"
              />
              <a-input
                v-if="i !== 1 && i !== 8 && i !== 9 && i !== 6"
                v-model:value="LableDatas[i]"
                :bordered="false"
                class="lhx_ThresholdModalcontent"
                :tabindex="i"
              />
              <a-select
                v-if="i == 1"
                v-model:value="LableDatas[i]"
                class="lhx_ThresholdModalSelect"
                :tabindex="i"
              >
                <a-select-option value="116">蓄电池</a-select-option>
                <a-select-option value="117">UPS</a-select-option>
                <a-select-option value="119">烟感</a-select-option>
                <a-select-option value="120">温湿度传感器</a-select-option>
                <a-select-option value="136">空调</a-select-option>
                <a-select-option value="151">通信电源</a-select-option>
                <a-select-option value="154">水浸</a-select-option>
                <a-select-option value="171">列头柜</a-select-option>
              </a-select>
              <a-select
                v-if="i === 8"
                v-model:value="LableDatas[i]"
                class="lhx_ThresholdModalSelect"
                :tabindex="i"
              >
                <a-select-option value="离线">离线</a-select-option>
                <a-select-option value="在线">在线</a-select-option>
              </a-select>
              <a-select
                v-if="i === 9"
                v-model:value="LableDatas[i]"
                class="lhx_ThresholdModalSelect"
                :tabindex="i"
              >
                <a-select-option value="禁止">禁止</a-select-option>
                <a-select-option value="允许">允许</a-select-option>
              </a-select>
              <a-date-picker
                v-if="i === 6"
                v-model:value="LableDatas[i]"
                class="lhx_LedgerModalnr"
                show-time
                :tabindex="i"
              />
            </div>
          </div>
        </div>
        <div v-else>
          <div v-for="(name, i) in InfoLable" :key="i">
            <a-input
              class="lhx_ThresholdModaltitle"
              :value="name"
              onfocus="this.blur()"
              style="border: none"
            />
            <a-input
              v-if="i == 0"
              ref="FirstInput"
              v-model:value="InfoValue[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              :tabindex="i + 1"
              disabled
            />
            <a-date-picker
              v-else-if="i === 7"
              v-model:value="InfoValue[i]"
              class="lhx_LedgerModalnr"
              :tabindex="i"
            />
            <a-input
              v-else-if="
                i === 8 || i === 12 || i === 13 || i === 14 || i === 15 || i === 16 || i === 17
              "
              v-model:value="InfoValue[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              :tabindex="i + 1"
              disabled
            />
            <a-select
              v-if="i === 10"
              v-model:value="InfoValue[i]"
              class="lhx_ThresholdModalSelect"
              :tabindex="i"
              disabled
            >
              <a-select-option value="离线">离线</a-select-option>
              <a-select-option value="在线">在线</a-select-option>
            </a-select>
            <a-select
              v-if="i === 11"
              v-model:value="InfoValue[i]"
              class="lhx_ThresholdModalSelect"
              :tabindex="i"
            >
              <a-select-option value="禁止">禁止</a-select-option>
              <a-select-option value="允许">允许</a-select-option>
            </a-select>
            <a-select
              v-if="i == 2"
              v-model:value="InfoValue[i]"
              class="lhx_ThresholdModalSelect"
              :tabindex="i"
            >
              <a-select-option value="116">蓄电池</a-select-option>
              <a-select-option value="117">UPS</a-select-option>
              <a-select-option value="119">烟感</a-select-option>
              <a-select-option value="120">温湿度传感器</a-select-option>
              <a-select-option value="136">空调</a-select-option>
              <a-select-option value="151">通信电源</a-select-option>
              <a-select-option value="154">水浸</a-select-option>
              <a-select-option value="171">列头柜</a-select-option>
              <a-select-option value="其他">其他</a-select-option>
            </a-select>
            <a-input
              v-else-if="
                i !== 2
                  && i !== 10
                  && i !== 11
                  && i !== 7
                  && i !== 0
                  && i !== 8
                  && i !== 12
                  && i !== 13
                  && i !== 14
                  && i !== 15
                  && i !== 16
                  && i !== 17
              "
              v-model:value="InfoValue[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              :tabindex="i + 1"
            />
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <a-button type="primary" tabindex="90" @click="qdclick()">设置</a-button>
      <a-button tabindex="91" @click="closeModal(originData, getNewVal())">取消</a-button>
    </template>
  </BasicModal>
</template>

<style scoped></style>
