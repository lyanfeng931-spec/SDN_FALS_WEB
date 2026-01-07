<script lang="ts">
import { message } from 'ant-design-vue'
import { cloneDeep } from 'es-toolkit'
import { defineComponent, nextTick, ref } from 'vue'
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { isArray } from '@/utils/is'

export default defineComponent({
  components: { BasicModal },
  props: ['AckInfo'],
  setup(props, context) {
    const Htitle = ref('告警确认')
    let CurrentInfo = null as any
    // let CurrentType = null as any
    // const ACKInfo = ref('')
    // const valueconfirm = ref<string>('检修引起')
    // const alarmreason = ref<string>('用户侧原因')
    const [register, { closeModal }] = useModalInner()

    const data = ref({
      ACKInfo: '',
      valueconfirm: '检修引起',
      alarmreason: '用户侧原因',
    })

    const originData = ref<any>(undefined)
    // watch(
    //   ()=>props.AckInfo,
    //   (newData)=>{
    //     CurrentInfo = newData;
    //     if(isArray(newData) && newData.length > 1){
    //       Htitle.value = '告警确认'
    //     }else{
    //       if(isArray(newData)){
    //         Htitle.value = newData[0].QuantityName + '------告警确认'
    //       }else{
    //         Htitle.value = newData.QuantityName + '------告警确认'
    //         CurrentInfo = [newData]
    //       }

    //     }
    //     console.log(CurrentInfo)
    //   }
    // )
    function handleShow(visible: boolean) {
      if (visible) {
        nextTick(() => {
          CurrentInfo = props.AckInfo
          if (isArray(props.AckInfo) && props.AckInfo.length > 1) {
            Htitle.value = '告警确认'
          } else {
            if (isArray(props.AckInfo)) {
              Htitle.value = `${props.AckInfo[0].QuantityName}------告警确认`
            } else {
              Htitle.value = `${props.AckInfo.QuantityName}------告警确认`
              CurrentInfo = [props.AckInfo]
            }
          }
        })
        data.value.valueconfirm = '检修引起'
        data.value.alarmreason = '用户侧原因'
        data.value.ACKInfo = ''
        originData.value = cloneDeep(data.value)
        // window.addEventListener('keydown', handleKeydown)
        context.emit('ModaolState', 'open') // wk
      } else {
        // window.removeEventListener('keydown', handleKeydown)
        context.emit('ModaolState', 'close') // wk
      }
    }
    // function handleKeydown(event) {
    //   if (event.key == 'Enter') {
    //     qdclick()
    //   }
    // }
    function getTime(time: string) {
      return time.length == 23 ? time : `${time}.000`
    }

    function qdclick() {
      let CurrentUserInfo = JSON.parse(localStorage.getItem('LoginUserInfo'))
      if (CurrentUserInfo[0].GroupInfo.GroupFunctionTypeInfos) {
        let GroupFunctionTypeInfos = CurrentUserInfo[0].GroupInfo.GroupFunctionTypeInfos.map(
          item => item.FunctionType,
        )
        if (!GroupFunctionTypeInfos.includes('O')) {
          message.error({ content: '该用户没有[O]遥控遥调确认告警等操作权限', key: '1' })
          return
        }
      }
      const now = new Date()
      const dateTimeString = now.toLocaleString()
      if (data.value.ACKInfo == '') {
        message.error('请填写确认信息！')
      } else {
        let acknowledgeinfo = `[${data.value.valueconfirm}]${data.value.ACKInfo}`
        if (data.value.valueconfirm == '缺陷引起') {
          acknowledgeinfo
            = `[${data.value.valueconfirm}][${data.value.alarmreason}]${data.value.ACKInfo}`
        }
        const ACKstore = AmcfgStore()
        let ACkInfo = {}
        let QIDS = [] as any

        if (isArray(CurrentInfo) && CurrentInfo.length > 1) {
          // 确认多个
          for (let i = 0; i < CurrentInfo.length; i++) {
            let { CUID, DeviceID, QuantityID, QuantityAlarmUUID, QuantityAlarmTime }
              = CurrentInfo[i]
            if (QuantityAlarmUUID == undefined) {
              QuantityAlarmUUID = ''
            }
            QIDS.push({
              CUID,
              DeviceID,
              QuantityID,
              QuantityAlarmUUID,
              QuantityAlarmTime: getTime(QuantityAlarmTime),
            })
            if (i == CurrentInfo.length - 1) {
              ACkInfo = {
                QuantityIDs: QIDS,
                QuantityAlarmAckTime: dateTimeString.replace(/\//g, '-'),
                QuantityAlarmAckInfo: acknowledgeinfo,
              }
            }
          }
        } else {
          let { CUID, DeviceID, QuantityID, QuantityAlarmUUID, QuantityAlarmTime }
            = CurrentInfo[0]
          if (QuantityAlarmUUID == undefined) {
            QuantityAlarmUUID = ''
          }
          ACkInfo = {
            QuantityIDs: [
              {
                CUID,
                DeviceID,
                QuantityID,
                QuantityAlarmUUID,
                QuantityAlarmTime: getTime(QuantityAlarmTime),
              },
            ],
            QuantityAlarmAckTime: dateTimeString.replace(/\//g, '-'),
            QuantityAlarmAckInfo: acknowledgeinfo,
          }
        }
        ACKstore.AckQuantityAlarms(ACkInfo)
          .then((result) => {
            message.success({ content: '告警确认成功', key: '1' })
            closeModal()
            context.emit('UpdateTable', [dateTimeString.replace(/\//g, '-'), acknowledgeinfo])
          })
          .catch((err) => {
            closeModal()
            ErrorHandle(err)
          })
      }
    }
    return {
      register,
      handleShow,
      closeModal,
      qdclick,
      Htitle,
      originData,
      data,
    }
  },
})
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    :title="Htitle"
    wrap-class-name="DefaultModal"
    :can-fullscreen="false"
    :centered="true"
    @register="register"
    @visible-change="handleShow"
    @enter-confirm="qdclick"
  >
    <template v-if="!loading">
      <div class="lhx_ConfirmModal" style="padding: 16px">
        <div style="display: flex">
          <div style="margin-top: 1.5%">告警定性：</div>
          <!-- <input class="lhx_ConfirmModallxc" type="text" value="告警定性：" onfocus="this.blur()" /> -->
          <a-select v-model:value="data.valueconfirm">
            <a-select-option value="检修引起" />
            <a-select-option value="缺陷引起" />
            <a-select-option value="工程引起" />
            <a-select-option value="方式引起" />
            <a-select-option value="其他" />
          </a-select>
          <!-- <input
            v-if="valueconfirm == '缺陷引起'"
            class="lhx_ConfirmModallxc2"
            type="text"
            value="告警原因："
            onfocus="this.blur()"
          /> -->
          <div v-if="data.valueconfirm == '缺陷引起'" style="margin-top: 1.5%; margin-left: 5%">
            告警原因：
          </div>
          <a-select v-if="data.valueconfirm == '缺陷引起'" v-model:value="data.alarmreason">
            <a-select-option value="用户侧原因" />
            <a-select-option value="误告警" />
            <a-select-option value="设备缺陷" />
            <a-select-option value="其他" />
          </a-select>
        </div>
        <div>
          <a-textarea
            v-model:value="data.ACKInfo"
            :bordered="false"
            class="lhx_ConfirmModalqrxx"
            cols="55"
            rows="12"
          />
        </div>
      </div>
    </template>
    <template #footer>
      <a-button type="primary" @click="qdclick()">确定</a-button>
      <a-button @click="closeModal(originData, data)">取消</a-button>
    </template>
  </BasicModal>
</template>

<style scoped></style>
