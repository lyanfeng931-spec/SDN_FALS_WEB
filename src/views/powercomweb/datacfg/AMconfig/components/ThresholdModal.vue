<script lang="tsx" setup>
import type { FormSchema } from '@/components/Form'
import { message, Modal } from 'ant-design-vue'
import { ref } from 'vue'
import { ErrorHandle, TabKeyKZ } from '@/common/common'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import { BasicForm, useForm } from '@/components/Form'
import { BasicModal, useModalInner } from '@/components/Modal'
import { AmcfgStore } from '@/store/modules/amconfigStore'

const props = defineProps(['AckInfo', 'ISManage'])
const emit = defineEmits(['Upadtedata3', 'register'])
const showCalculateBtn = ref(false)
const formSchemas: FormSchema[] = [
  {
    field: 'standardValue',
    label: '标准值',
    component: 'InputNumber',
    show: ({ values }) => values.enableStatus,
    colProps: { span: 24 },
  },
  {
    field: 'rangeLimitPercentage',
    label: '上下限浮动百分比%',
    component: 'InputNumber',
    show: ({ values }) => values.enableStatus,
    colProps: { span: 24 },
  },
  {
    field: 'dualRangeLimitPercentage',
    label: '上上下下限浮动百分比%',
    component: 'InputNumber',
    show: ({ values }) => values.enableStatus,
    colProps: { span: 24 },
  },
  {
    field: 'enableStatus',
    label: '根据标准值计算',
    component: 'Switch',
    colProps: { span: 24 },
    componentProps: {
      onChange(checked: boolean) {
        showCalculateBtn.value = checked
      },
    },
  },
]

const [registerForm, { getFieldsValue, setFieldsValue }] = useForm({ schemas: formSchemas })
function calculateLimits(standardValue: number, limitPercent: number, extremeLimitPercent: number) {
  const truncate = (num: number) => Math.floor(num * 1000) / 1000

  const upperLimit = truncate(standardValue * (1 + limitPercent / 100))
  const lowerLimit = truncate(standardValue * (1 - limitPercent / 100))
  const upperExtreme = truncate(standardValue * (1 + extremeLimitPercent / 100))
  const lowerExtreme = truncate(standardValue * (1 - extremeLimitPercent / 100))

  return {
    upperLimit,
    lowerLimit,
    upperExtreme,
    lowerExtreme,
  }
}

const calculate = () => {
  const { standardValue, rangeLimitPercentage, dualRangeLimitPercentage } = getFieldsValue()
  if (standardValue === undefined) {
    message.error('标准值未填')
    return
  }
  if (rangeLimitPercentage === undefined) {
    message.error('上下限浮动百分比未填')
    return
  }
  if (dualRangeLimitPercentage === undefined) {
    message.error('上上下下限浮动百分比未填')
    return
  }

  const { upperLimit, lowerLimit, upperExtreme, lowerExtreme } = calculateLimits(
    standardValue,
    rangeLimitPercentage,
    dualRangeLimitPercentage,
  )
  if (judgmentid.value) {
    thresholdvaluebatch.value[4] = thresholdvaluebatch.value[5] = upperExtreme
    thresholdvaluebatch.value[13] = thresholdvaluebatch.value[14] = lowerExtreme
    thresholdvaluebatch.value[7] = thresholdvaluebatch.value[8] = upperLimit
    thresholdvaluebatch.value[10] = thresholdvaluebatch.value[11] = lowerLimit
  } else {
    thresholdvalue.value[7] = thresholdvalue.value[8] = upperExtreme
    thresholdvalue.value[16] = thresholdvalue.value[17] = lowerExtreme
    thresholdvalue.value[10] = thresholdvalue.value[11] = upperLimit
    thresholdvalue.value[13] = thresholdvalue.value[14] = lowerLimit
  }
}

const FirstInput = ref(null) as any
const minHeight = ref(680) as any
const amcfgStore = AmcfgStore()
const loading = ref(true)
const SjKeysl = SjKey()

const thresholdname = ref()
const thresholdvalue = ref()
const judgmentid = ref()
const thresholdvaluebatch = ref()

const [register, { setModalProps, closeModal }] = useModalInner()

function onClose() {
  Modal.confirm({
    title: '确认关闭吗？',
    class: 'tips-modal',
    onOk: () => {
      closeModal()
    },
  })
}
const QuantityAlarmEnableMap = {
  否: true,
  是: false,
}
// const versionjudgment = ref()
const Qtype = ref('') as any // 量类型
const ISManage = ref() as any
function handleShow(visible: boolean) {
  if (visible) {
    let thresholddata = SjKeysl.getthresholddata as any
    ISManage.value = props.ISManage
    judgmentid.value = thresholddata[0] // 判断多选还是多选 true 为多选
    thresholdvalue.value = thresholddata[1]
    setFieldsValue({ standardValue: null, rangeLimitPercentage: null, dualRangeLimitPercentage: null })
    if (!judgmentid.value) {
      Qtype.value = thresholddata[1][2]
      if (Qtype.value == '遥测' || Qtype.value == '遥调') {
        minHeight.value = 550
      } else {
        minHeight.value = 300
        showCalculateBtn.value = false
      }
      thresholdname.value = [
        '量ID',
        '量名称',
        '量类型',
        '是否屏蔽',
        '描述',
        '单位',
        '告警级别',
        '上上限阈值',
        '上上限恢复值',
        '越上上限告警等级',
        '上限阈值',
        '上限恢复值',
        '越上限告警等级',
        '下限恢复值',
        '下限阈值',
        '越下限告警等级',
        '下下限恢复值',
        '下下限阈值',
        '越下下限告警等级',
        '告警触发',
        '告警显示0',
        '告警显示1',
      ]
    } else {
      // 多选情况 另说

      Qtype.value = thresholddata[1][2]
      if (Qtype.value == '遥测' || Qtype.value == '遥调') {
        minHeight.value = 500
      } else {
        minHeight.value = 205
      }
      thresholdname.value = [
        '是否屏蔽',
        '描述',
        '单位',
        '告警级别',
        '上上限阈值',
        '上上限恢复值',
        '越上上限告警等级',
        '上限阈值',
        '上限恢复值',
        '越上限告警等级',

        '下限恢复值',
        '下限阈值',
        '越下限告警等级',

        '下下限恢复值', // 13
        '下下限阈值',
        '越下下限告警等级',

        '告警触发',
        '告警显示0',
        '告警显示1',
      ]
      thresholdvaluebatch.value = ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '']
      FillDefaultext()
    }
    loading.value = false
    setModalProps({ loading: false, confirmLoading: false })
  }
  TabKeyKZ(visible, FirstInput)
}
function FillDefaultext() {
  let Arr1 = [] as any
  let Arr2 = [] as any
  let Arr3 = [] as any
  let Arr4 = [] as any
  let Arr5 = [] as any
  let Arr6 = [] as any
  let Arr7 = [] as any
  let Arr8 = [] as any
  let Arr9 = [] as any
  let Arr10 = [] as any
  let Arr11 = [] as any
  let Arr12 = [] as any
  let Arr13 = [] as any
  let Arr14 = [] as any
  let Arr15 = [] as any

  let Arr16 = [] as any
  let Arr17 = [] as any
  let Arr18 = [] as any
  let Arr19 = [] as any
  for (let i = 0; i < props.AckInfo.length; i++) {
    let item = props.AckInfo[i]
    Arr1.push(item.QuantityAlarmEnable)
    Arr2.push(item.QuantityUnit)
    Arr3.push(item.Up2Value)
    Arr4.push(item.Up2ReconverValue)
    Arr5.push(item.Up2AlarmLevel)
    Arr6.push(item.UpValue)
    Arr7.push(item.UpReconverValue)
    Arr8.push(item.UpAlarmLevel)
    Arr9.push(item.LowReconverValue)
    Arr10.push(item.LowValue)
    Arr11.push(item.LowAlarmLevel)
    Arr12.push(item.Low2ReconverValue)
    Arr13.push(item.Low2Value)
    Arr14.push(item.Low2AlarmLevel)
    Arr15.push(item.QuantityDescription)

    Arr16.push(item.AlertLevel)
    Arr17.push(item.AlertTriger)
    Arr18.push(item.Alert0Show)
    Arr19.push(item.Alert1Show)

    if (i == props.AckInfo.length - 1) {
      Arr1 = Arr1.filter(item => item == Arr1[0])
      Arr2 = Arr2.filter(item => item == Arr2[0])
      Arr3 = Arr3.filter(item => item == Arr3[0])
      Arr4 = Arr4.filter(item => item == Arr4[0])
      Arr5 = Arr5.filter(item => item == Arr5[0])
      Arr6 = Arr6.filter(item => item == Arr6[0])
      Arr7 = Arr7.filter(item => item == Arr7[0])
      Arr8 = Arr8.filter(item => item == Arr8[0])
      Arr9 = Arr9.filter(item => item == Arr9[0])
      Arr10 = Arr10.filter(item => item == Arr10[0])
      Arr11 = Arr11.filter(item => item == Arr11[0])
      Arr12 = Arr12.filter(item => item == Arr12[0])
      Arr13 = Arr13.filter(item => item == Arr13[0])
      Arr14 = Arr14.filter(item => item == Arr14[0])
      Arr15 = Arr15.filter(item => item == Arr15[0])

      Arr16 = Arr16.filter(item => item == Arr16[0])
      Arr17 = Arr17.filter(item => item == Arr17[0])
      Arr18 = Arr18.filter(item => item == Arr18[0])
      Arr19 = Arr19.filter(item => item == Arr19[0])
      if (Arr1.length == props.AckInfo.length) thresholdvaluebatch.value[0] = Arr1[0] == '否' ? 'true' : 'false'
      if (Arr2.length == props.AckInfo.length) thresholdvaluebatch.value[2] = Arr2[0] || ''
      if (Arr3.length == props.AckInfo.length) thresholdvaluebatch.value[4] = Arr3[0] || ''
      if (Arr4.length == props.AckInfo.length) thresholdvaluebatch.value[5] = Arr4[0] || ''
      if (Arr5.length == props.AckInfo.length) thresholdvaluebatch.value[6] = Arr5[0] || ''
      if (Arr6.length == props.AckInfo.length) thresholdvaluebatch.value[7] = Arr6[0] || ''
      if (Arr7.length == props.AckInfo.length) thresholdvaluebatch.value[8] = Arr7[0] || ''
      if (Arr8.length == props.AckInfo.length) thresholdvaluebatch.value[9] = Arr8[0] || ''
      if (Arr9.length == props.AckInfo.length) thresholdvaluebatch.value[10] = Arr9[0] || ''
      if (Arr10.length == props.AckInfo.length) thresholdvaluebatch.value[11] = Arr10[0] || ''
      if (Arr11.length == props.AckInfo.length) thresholdvaluebatch.value[12] = Arr11[0] || ''

      if (Arr12.length == props.AckInfo.length) thresholdvaluebatch.value[13] = Arr12[0] || ''
      if (Arr13.length == props.AckInfo.length) thresholdvaluebatch.value[14] = Arr13[0] || ''

      if (Arr14.length == props.AckInfo.length) thresholdvaluebatch.value[15] = Arr14[0] || ''
      if (Arr15.length == props.AckInfo.length) thresholdvaluebatch.value[1] = Arr15[0] || ''
      if (Arr16.length == props.AckInfo.length) thresholdvaluebatch.value[3] = Arr16[0] || ''
      if (Arr17.length == props.AckInfo.length) thresholdvaluebatch.value[16] = Arr17[0] || ''
      if (Arr18.length == props.AckInfo.length) thresholdvaluebatch.value[17] = Arr18[0] || ''
      if (Arr19.length == props.AckInfo.length) thresholdvaluebatch.value[18] = Arr19[0] || ''
    }
  }
}
const QuantityTypeMap = {
  遥控: 'DO',
  遥调: 'AO',
  遥测: 'AI',
  遥信: 'DI',
}
function onOk() {
  if (props.AckInfo.length === 0) {
    return
  }
  let QuantityInfos = [] as any
  if (props.AckInfo.length == 1) {
    // 单选
    if (Qtype.value == '遥测' || Qtype.value == '遥调') {
      QuantityInfos.push({
        CUID: props.AckInfo[0].CUID,
        DeviceID: props.AckInfo[0].DeviceID,
        QuantityID: props.AckInfo[0].QuantityID,
        QuantityName: thresholdvalue.value[1],
        QuantityType: QuantityTypeMap[thresholdvalue.value[2]],
        QuantityTypeString: thresholdvalue.value[2],
        QuantityUnit: thresholdvalue.value[5],

        UpValue: Number(thresholdvalue.value[10]),
        UpReconverValue: Number(thresholdvalue.value[11]),
        UpAlarmLevel: thresholdvalue.value[12],

        Up2Value: Number(thresholdvalue.value[7]),
        Up2ReconverValue: Number(thresholdvalue.value[8]),
        Up2AlarmLevel: thresholdvalue.value[9],

        LowValue: Number(thresholdvalue.value[14]),
        LowReconverValue: Number(thresholdvalue.value[13]),
        LowAlarmLevel: thresholdvalue.value[15],

        Low2Value: Number(thresholdvalue.value[17]),
        Low2ReconverValue: Number(thresholdvalue.value[16]),
        Low2AlarmLevel: thresholdvalue.value[18],
        // "AlertTrigger": Number(thresholdvalue.value[19])===0?0:1,
        // "AlertLevel": thresholdvalue.value[6],
        // "Alert0Show": thresholdvalue.value[20],
        // "Alert1Show": thresholdvalue.value[21],
        QuantityAlarmEnable: thresholdvalue.value[3] == 'true',
        QuantityDescription: thresholdvalue.value[4],
      })
    } else {
      QuantityInfos.push({
        CUID: props.AckInfo[0].CUID,
        DeviceID: props.AckInfo[0].DeviceID,
        QuantityID: props.AckInfo[0].QuantityID,
        QuantityName: thresholdvalue.value[1],
        QuantityType: QuantityTypeMap[thresholdvalue.value[2]],
        // "QuantityTypeString": thresholdvalue.value[2],
        // "QuantityUnit":thresholdvalue.value[5],
        // "UpValue": Number(thresholdvalue.value[7]),
        // "UpReconverValue":  Number(thresholdvalue.value[8]),
        // "UpAlarmLevel": thresholdvalue.value[9],
        // "Up2Value": Number(thresholdvalue.value[10]),
        // "Up2ReconverValue":Number(thresholdvalue.value[11]),
        // "Up2AlarmLevel": thresholdvalue.value[12],
        // "LowValue": Number(thresholdvalue.value[13]),
        // "LowReconverValue":Number(thresholdvalue.value[14]),
        // "LowAlarmLevel": thresholdvalue.value[15],
        // "Low2Value": Number(thresholdvalue.value[16]),
        // "Low2ReconverValue": Number(thresholdvalue.value[17]),
        // "Low2AlarmLevel": thresholdvalue.value[18],
        AlertTrigger: Number(thresholdvalue.value[19]) === 0 ? 0 : 1,
        AlertLevel: thresholdvalue.value[6],
        Alert0Show: thresholdvalue.value[20],
        Alert1Show: thresholdvalue.value[21],
        QuantityAlarmEnable: thresholdvalue.value[3] == 'true',
        QuantityDescription: thresholdvalue.value[4],
      })
    }
  } else {
    // 多选
    for (let i = 0; i < props.AckInfo.length; i++) {
      if (Qtype.value == '遥测' || Qtype.value == '遥调') {
        QuantityInfos.push({
          CUID: props.AckInfo[i].CUID,
          DeviceID: props.AckInfo[i].DeviceID,
          QuantityID: props.AckInfo[i].QuantityID,
          QuantityName: props.AckInfo[i].QuantityName,
          QuantityType: QuantityTypeMap[props.AckInfo[i].QuantityType],
          QuantityTypeString: props.AckInfo[i].QuantityType,
          QuantityUnit:
            thresholdvaluebatch.value[2] === '' ? props.AckInfo[i].QuantityUnit : thresholdvaluebatch.value[2],
          UpValue:
            thresholdvaluebatch.value[7] === '' ? props.AckInfo[i].UpValue : Number(thresholdvaluebatch.value[7]),
          UpReconverValue:
            thresholdvaluebatch.value[8] === ''
              ? props.AckInfo[i].UpReconverValue
              : Number(thresholdvaluebatch.value[8]),
          UpAlarmLevel:
            thresholdvaluebatch.value[9] === '' ? props.AckInfo[i].UpAlarmLevel : thresholdvaluebatch.value[9],

          Up2Value:
            thresholdvaluebatch.value[4] === '' ? props.AckInfo[i].Up2Value : Number(thresholdvaluebatch.value[4]),
          Up2ReconverValue:
            thresholdvaluebatch.value[5] === ''
              ? props.AckInfo[i].Up2ReconverValue
              : Number(thresholdvaluebatch.value[5]),
          Up2AlarmLevel:
            thresholdvaluebatch.value[6] == '' ? props.AckInfo[i].Up2AlarmLevel : thresholdvaluebatch.value[6],

          LowValue:
            thresholdvaluebatch.value[11] == '' ? props.AckInfo[i].LowValue : Number(thresholdvaluebatch.value[11]),
          LowReconverValue:
            thresholdvaluebatch.value[10] == ''
              ? props.AckInfo[i].LowReconverValue
              : Number(thresholdvaluebatch.value[10]),
          LowAlarmLevel:
            thresholdvaluebatch.value[12] == '' ? props.AckInfo[i].LowAlarmLevel : thresholdvaluebatch.value[12],

          Low2Value:
            thresholdvaluebatch.value[14] == '' ? props.AckInfo[i].Low2Value : Number(thresholdvaluebatch.value[14]),
          Low2ReconverValue:
            thresholdvaluebatch.value[13] == ''
              ? props.AckInfo[i].Low2ReconverValue
              : Number(thresholdvaluebatch.value[13]),
          Low2AlarmLevel:
            thresholdvaluebatch.value[15] == '' ? props.AckInfo[i].Low2AlarmLevel : thresholdvaluebatch.value[15],
          // "AlertTrigger": Number(thresholdvaluebatch.value[16]) || '',
          // "AlertLevel": thresholdvaluebatch.value[3],
          // "Alert0Show": thresholdvaluebatch.value[17],
          // "Alert1Show": thresholdvaluebatch.value[18],
          QuantityAlarmEnable:
            thresholdvaluebatch.value[0] === ''
              ? QuantityAlarmEnableMap[props.AckInfo[i].QuantityAlarmEnable]
              : thresholdvaluebatch.value[0] == 'true',
          QuantityDescription:
            thresholdvaluebatch.value[1] == '' ? props.AckInfo[i].QuantityDescription : thresholdvaluebatch.value[1],
        })
      } else {
        QuantityInfos.push({
          CUID: props.AckInfo[i].CUID,
          DeviceID: props.AckInfo[i].DeviceID,
          QuantityID: props.AckInfo[i].QuantityID,
          QuantityName: props.AckInfo[i].QuantityName,
          QuantityType: QuantityTypeMap[props.AckInfo[i].QuantityType],
          // "QuantityTypeString": props.AckInfo[i].QuantityType,
          // "QuantityUnit":(thresholdvaluebatch.value[2] === '')?props.AckInfo[i].QuantityUnit:thresholdvaluebatch.value[2],
          // "UpValue": Number(thresholdvaluebatch.value[7]),
          // "UpReconverValue":  Number(thresholdvaluebatch.value[8]),
          // "UpAlarmLevel": thresholdvaluebatch.value[9],
          // "Up2Value": Number(thresholdvaluebatch.value[4]),
          // "Up2ReconverValue":thresholdvaluebatch.value[5],
          // "Up2AlarmLevel": thresholdvaluebatch.value[6],
          // "LowValue": thresholdvaluebatch.value[11],
          // "LowReconverValue":thresholdvaluebatch.value[10],
          // "LowAlarmLevel": thresholdvaluebatch.value[12],
          // "Low2Value": thresholdvaluebatch.value[14],
          // "Low2ReconverValue":thresholdvaluebatch.value[13],
          // "Low2AlarmLevel": thresholdvaluebatch.value[15],
          AlertTrigger: Number(thresholdvaluebatch.value[16]) === 0 ? 0 : 1,
          AlertLevel: thresholdvaluebatch.value[3] === '' ? props.AckInfo[i].AlertLevel : thresholdvaluebatch.value[3],
          Alert0Show:
            thresholdvaluebatch.value[17] === '' ? props.AckInfo[i].Alert0Show : thresholdvaluebatch.value[17],
          Alert1Show:
            thresholdvaluebatch.value[18] === '' ? props.AckInfo[i].Alert1Show : thresholdvaluebatch.value[18],
          QuantityAlarmEnable: thresholdvaluebatch.value[0] == 'true',
          QuantityDescription:
            thresholdvaluebatch.value[1] === '' ? props.AckInfo[i].QuantityDescription : thresholdvaluebatch.value[1],
        })
      }
    }
  }
  let parmps = {
    CUID: props.AckInfo[0].CUID,
    QuantityInfos,
  }
  if (Qtype.value !== '遥测' && Qtype.value !== '遥调') {
    let flag = ChecYXYKData(parmps)
    if (!flag) {
      return
    }
  }
  if (Qtype.value === '遥测' || Qtype.value === '遥调') {
    // 判断参数是否合理
    let flag = CheckData(parmps)
    if (!flag) {
      return
    }
  }
  message.loading({ content: '数据修改中。。。', duration: 0, key: '1' })
  amcfgStore
    .SetQuantityInfos(parmps)
    .then((res) => {
      closeModal()
      emit('Upadtedata3')
      message.success('量信息修改成功')
      DestroyMessage()
    })
    .catch((err) => {
      closeModal()
      ErrorHandle(err, '/ecu/setQuantityInfos')
      DestroyMessage()
    })
}
// function onCancel() {
//   closeModal()
// }
// 判断遥测和遥调设置的值是否合理
function CheckData(data) {
  let flag = true
  if (props.AckInfo.length == 1) {
    if (Number(thresholdvalue.value[7]) < Number(thresholdvalue.value[8])) {
      message.error('量信息修改失败,上上限阈值需要大于等于上上限恢复值')
      flag = false
    } else if (Number(thresholdvalue.value[10]) < Number(thresholdvalue.value[14])) {
      message.error('量信息修改失败,上限阈值需要大于等于下限阈值')
      flag = false
    } else if (Number(thresholdvalue.value[10]) < Number(thresholdvalue.value[11])) {
      message.error('量信息修改失败,上限阈值需要大于等于上限恢复值')
      flag = false
    } else if (
      Number(thresholdvalue.value[8]) < Number(thresholdvalue.value[10])
      || Number(thresholdvalue.value[8]) < Number(thresholdvalue.value[11])
    ) {
      message.error('量信息修改失败,上上限恢复值需要大于等于上限阈值和上限恢复值')
      flag = false
    } else if (
      Number(thresholdvalue.value[7]) < Number(thresholdvalue.value[10])
      || Number(thresholdvalue.value[7]) < Number(thresholdvalue.value[11])
    ) {
      message.error('量信息修改失败,上上限阈值需要大于等于上限阈值和上限恢复值')
      flag = false
    } else if (Number(thresholdvalue.value[13]) < Number(thresholdvalue.value[14])) {
      message.error('量信息修改失败,下限恢复值需要大于等于下限阈值')
      flag = false
    } else if (Number(thresholdvalue.value[16]) < Number(thresholdvalue.value[17])) {
      message.error('量信息修改失败,下下限恢复值需要大于等于下下限阈值')
      flag = false
    } else if (
      Number(thresholdvalue.value[14]) < Number(thresholdvalue.value[16])
      || Number(thresholdvalue.value[14]) < Number(thresholdvalue.value[17])
    ) {
      message.error('量信息修改失败,下限阈值需要大于等于下下限阈值和下下限恢复值')
      flag = false
    } else if (
      Number(thresholdvalue.value[13]) < Number(thresholdvalue.value[16])
      || Number(thresholdvalue.value[14]) < Number(thresholdvalue.value[17])
    ) {
      message.error('量信息修改失败,下限恢复值需要大于等于下下限阈值和下下限恢复值')
      flag = false
    }
    // if(data.QuantityInfos[0].UpAlarmLevel == "" || data.QuantityInfos[0].Up2AlarmLevel == "" || data.QuantityInfos[0].LowAlarmLevel == "" || data.QuantityInfos[0].Low2AlarmLevel == ""){
    //     flag = false
    //     message.error('告警级别不能为空')
    // }
    if (data.QuantityInfos[0].UpAlarmLevel == '') {
      flag = false
      message.error('越上限告警等级不能为空')
    }
    if (data.QuantityInfos[0].Up2AlarmLevel == '') {
      flag = false
      message.error('越上上限告警等级不能为空')
    }
    if (data.QuantityInfos[0].LowAlarmLevel == '') {
      flag = false
      message.error('越下限告警等级不能为空')
    }
    if (data.QuantityInfos[0].Low2AlarmLevel == '') {
      flag = false
      message.error('越下下限告警等级不能为空')
    }
  } else {
    for (let i = 0; i < data.QuantityInfos.length; i++) {
      let info = data.QuantityInfos[i]
      if (info.Up2Value < info.Up2ReconverValue) {
        message.error('量信息修改失败,上上限阈值需要大于等于上上限恢复值')
        flag = false
      } else if (info.Up2ReconverValue < info.UpValue || info.Up2ReconverValue < info.UpReconverValue) {
        message.error('量信息修改失败,上上限恢复值需要大于等于上限阈值和上限恢复值')
        flag = false
      } else if (info.UpValue < info.UpReconverValue) {
        message.error('量信息修改失败,上限阈值需要大于等于上限恢复值')
        flag = false
      } else if (info.LowValue > info.UpValue) {
        message.error('量信息修改失败,上限阈值需要大于等于下限阈值')
        flag = false
      } else if (info.Up2Value < info.UpValue || info.Up2Value < info.UpReconverValue) {
        message.error('量信息修改失败,上上限阈值需要大于等于上限阈值和上限恢复值')
        flag = false
      } else if (info.LowReconverValue < info.LowValue) {
        message.error('量信息修改失败,下限恢复值需要大于等于下限阈值')
        flag = false
      } else if (info.Low2ReconverValue < info.Low2Value) {
        message.error('量信息修改失败,下下限恢复值需要大于等于下下限阈值')
        flag = false
      } else if (info.LowValue < info.Low2Value || info.LowValue < info.Low2ReconverValue) {
        message.error('量信息修改失败,下限阈值需要大于等于下下限阈值和下下限恢复值')
        flag = false
      } else if (info.LowReconverValue < info.Low2Value || info.LowReconverValue < info.Low2ReconverValue) {
        message.error('量信息修改失败,下限恢复值需要大于等于下下限阈值和下下限恢复值')
        flag = false
      }
      // if(info.UpAlarmLevel == "" || info.Up2AlarmLevel == ""
      //   || info.LowAlarmLevel == "" || info.Low2AlarmLevel == ""){
      //     flag = false
      //     message.error('告警级别不能为空')
      // }
      if (info.UpAlarmLevel == '') {
        flag = false
        message.error('越上限告警等级不能为空')
      }
      if (info.Up2AlarmLevel == '') {
        flag = false
        message.error('越上上限告警等级不能为空')
      }
      if (info.LowAlarmLevel == '') {
        flag = false
        message.error('越下限告警等级不能为空')
      }
      if (info.Low2AlarmLevel == '') {
        flag = false
        message.error('越下下限告警等级不能为空')
      }
    }
  }
  return flag
}
// 判断遥信和遥控的值是否合理
function ChecYXYKData(data) {
  let flag = true
  if (props.AckInfo.length == 1) {
    if (data.QuantityInfos.AlertTrigger === '') {
      flag = false
      message.error('告警触发值不能为空')
    }
    if (data.QuantityInfos[0].AlertLevel === '') {
      flag = false
      message.error('告警级别不能为空')
    }
  } else {
    for (let i = 0; i < data.QuantityInfos.length; i++) {
      let info = data.QuantityInfos[i]
      if (info.AlertTrigger === '') {
        flag = false
        message.error('告警触发值不能为空')
        break
      }
      if (info.AlertLevel === '') {
        flag = false
        message.error('告警级别不能为空')
        break
      }
    }
  }
  return flag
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
    title="监测点门限数据"
    :min-height="minHeight"
    :can-fullscreen="false"
    :footer="undefined"
    wrap-class-name="DefaultModal"
    :centered="true"
    @register="register"
    @visible-change="handleShow"
    @enter-confirm="onOk"
  >
    <template v-if="!loading">
      <!-- 单选 -->
      <div v-if="judgmentid == false && (Qtype == '遥测' || Qtype == '遥调')" style="padding: 5px">
        <div v-for="(name, i) in thresholdname" :key="i">
          <div v-if="i != 4 && i != 1" style="display: flex">
            <a-input
              v-if="i != 6 && i != 20 && i != 21 && i !== 19 && i != 4"
              class="lhx_ThresholdModaltitle"
              :value="name"
              onfocus="this.blur()"
              style="border: none"
            />
            <a-input
              v-if="
                i != 3
                  && i != 9
                  && i != 12
                  && i != 15
                  && i != 18
                  && i != 19
                  && i != 6
                  && i != 20
                  && i != 21
                  && i !== 19
                  && i != 4
              "
              v-model:value="thresholdvalue[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              :disabled="i == 0 || i == 2"
              :tabindex="i"
            />
            <a-select
              v-if="i == 3"
              v-model:value="thresholdvalue[i]"
              class="lhx_ThresholdModalSelect"
              :tabindex="i"
            >
              <a-select-option value="true">否</a-select-option>
              <a-select-option value="false">是</a-select-option>
            </a-select>

            <a-select
              v-if="i == 9 || i == 12 || i == 15 || i == 18"
              v-model:value="thresholdvalue[i]"
              class="lhx_ThresholdModalSelect"
              :tabindex="i"
            >
              <a-select-option value="CRITICAL">紧急告警</a-select-option>
              <a-select-option value="MAJOR">主要告警</a-select-option>
              <a-select-option value="MINOR">次要告警</a-select-option>
              <a-select-option value="HINT">提示告警</a-select-option>
              <!-- <a-select-option value="UNKNOWN">未知</a-select-option>
              <a-select-option value="CLEAR">正常</a-select-option> -->
            </a-select>
            <!-- <a-select
              v-model:value="thresholdvalue[i]"
              class="lhx_ThresholdModalSelect"
              v-if="i ==19"
              disabled
            >
              <a-select-option value="0">0</a-select-option>
              <a-select-option value="1">1</a-select-option>
            </a-select> -->
          </div>
          <div v-else-if="i === 1" style="display: flex">
            <a-input :value="name" onfocus="this.blur()" class="lhx_ThresholdModaltitle" />
            <a-input
              ref="FirstInput"
              v-model:value="thresholdvalue[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              :tabindex="i"
            />
          </div>
          <div v-else>
            <a-input :value="name" onfocus="this.blur()" class="lhx_ThresholdModaltitle" />
            <a-input
              v-model:value="thresholdvalue[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              tabindex="80"
              style="width: 255px"
            />
          </div>
          <!-- 描述 -->
        </div>
      </div>
      <div v-if="judgmentid == false && (Qtype == '遥信' || Qtype == '遥控')" style="padding: 5px">
        <div v-for="(name, i) in thresholdname" :key="i">
          <div v-if="i != 4 && i !== 1">
            <a-input
              v-if="(i < 7 || i > 18) && i != 5"
              class="lhx_ThresholdModaltitle"
              :value="name"
              onfocus="this.blur()"
              style="border: none"
            />
            <a-input
              v-if="(i < 7 || i > 18) && i !== 3 && i !== 19 && i !== 6 && i != 5"
              v-model:value="thresholdvalue[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              :disabled="i == 0 || i == 2"
              :tabindex="i"
            />
            <a-select v-if="i == 3" v-model:value="thresholdvalue[i]" class="lhx_ThresholdModalSelect" :tabindex="i">
              <a-select-option value="true">否</a-select-option>
              <a-select-option value="false">是</a-select-option>
            </a-select>
            <a-select v-if="i == 6" v-model:value="thresholdvalue[i]" class="lhx_ThresholdModalSelect" :tabindex="i">
              <a-select-option value="CRITICAL">紧急告警</a-select-option>
              <a-select-option value="MAJOR">主要告警</a-select-option>
              <a-select-option value="MINOR">次要告警</a-select-option>
              <a-select-option value="HINT">提示告警</a-select-option>
              <!-- <a-select-option value="UNKNOWN">未知</a-select-option>
              <a-select-option value="CLEAR">正常</a-select-option> -->
            </a-select>
            <a-select v-if="i == 19" v-model:value="thresholdvalue[i]" class="lhx_ThresholdModalSelect" :tabindex="i">
              <a-select-option value="0">0</a-select-option>
              <a-select-option value="1">1</a-select-option>
            </a-select>
          </div>
          <div v-else-if="i === 1">
            <a-input class="lhx_ThresholdModaltitle" :value="name" onfocus="this.blur()" style="border: none" />
            <a-input
              ref="FirstInput"
              v-model:value="thresholdvalue[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              :tabindex="i"
            />
          </div>
          <div v-else>
            <a-input :value="name" onfocus="this.blur()" class="lhx_ThresholdModaltitle" />
            <a-input
              v-model:value="thresholdvalue[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              tabindex="80"
              style="width: 255px"
            />
          </div>
        </div>
      </div>

      <!-- 多选 -->
      <div v-if="judgmentid == true && (Qtype == '遥测' || Qtype == '遥调')" style="padding: 5px">
        <div v-for="(name, i) in thresholdname" :key="i">
          <div v-if="i != 1">
            <a-input
              v-if="i < 16 && i !== 3"
              class="lhx_ThresholdModaltitle"
              :value="name"
              onfocus="this.blur()"
              style="border: none"
            />
            <a-input
              v-if="i != 3 && i != 6 && i != 9 && i != 12 && i != 15 && i != 0 && i < 16"
              v-model:value="thresholdvaluebatch[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              :tabindex="i + 1"
            />
            <a-select
              v-if="i == 6 || i == 9 || i == 12 || i == 15"
              v-model:value="thresholdvaluebatch[i]"
              class="lhx_ThresholdModalSelect"
              :tabindex="i + 1"
            >
              <a-select-option value="CRITICAL">紧急告警</a-select-option>
              <a-select-option value="MAJOR">主要告警</a-select-option>
              <a-select-option value="MINOR">次要告警</a-select-option>
              <a-select-option value="HINT">提示告警</a-select-option>
              <!-- <a-select-option value="UNKNOWN">未知</a-select-option>
              <a-select-option value="CLEAR">正常</a-select-option> -->
            </a-select>
            <!-- <a-select
              v-model:value="thresholdvaluebatch[i]"
              class="lhx_ThresholdModalSelect"
              v-if="i == 16"
              disabled
            >
              <a-select-option value="0">0</a-select-option>
              <a-select-option value="1">1</a-select-option>
            </a-select> -->
            <a-select
              v-if="i == 0"
              ref="FirstInput"
              v-model:value="thresholdvaluebatch[i]"
              class="lhx_ThresholdModalSelect"
              :tabindex="i + 1"
            >
              <a-select-option value="true">否</a-select-option>
              <a-select-option value="false">是</a-select-option>
            </a-select>
          </div>
          <div v-else>
            <a-input :value="name" onfocus="this.blur()" class="lhx_ThresholdModaltitle" />
            <a-input
              v-model:value="thresholdvaluebatch[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              style="width: 255px"
              tabindex="80"
            />
          </div>
        </div>
      </div>

      <div v-if="judgmentid == true && (Qtype == '遥信' || Qtype == '遥控')" style="padding: 5px">
        <div v-for="(name, i) in thresholdname" :key="i">
          <div v-if="i != 1">
            <a-input
              v-if="(i < 4 || i > 15) && i != 2"
              class="lhx_ThresholdModaltitle"
              :value="name"
              onfocus="this.blur()"
              style="border: none"
            />
            <a-input
              v-if="i != 3 && i != 0 && (i < 4 || i > 15) && i != 16 && i != 2"
              v-model:value="thresholdvaluebatch[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              :disabled="(i != 1 && i != 17 && i != 18) || i == 2"
              :tabindex="i + 1"
            />
            <a-select
              v-if="i == 3"
              v-model:value="thresholdvaluebatch[i]"
              class="lhx_ThresholdModalSelect"
              :disabled="i != 3"
              :tabindex="i + 1"
            >
              <a-select-option value="CRITICAL">紧急告警</a-select-option>
              <a-select-option value="MAJOR">主要告警</a-select-option>
              <a-select-option value="MINOR">次要告警</a-select-option>
              <a-select-option value="HINT">提示告警</a-select-option>
              <!-- <a-select-option value="UNKNOWN">未知</a-select-option>
              <a-select-option value="CLEAR">正常</a-select-option> -->
            </a-select>
            <a-select
              v-if="i == 16"
              v-model:value="thresholdvaluebatch[i]"
              class="lhx_ThresholdModalSelect"
              :tabindex="i + 1"
            >
              <a-select-option value="0">0</a-select-option>
              <a-select-option value="1">1</a-select-option>
            </a-select>
            <a-select
              v-if="i == 0"
              ref="FirstInput"
              v-model:value="thresholdvaluebatch[i]"
              class="lhx_ThresholdModalSelect"
              :tabindex="i + 1"
            >
              <a-select-option value="true">否</a-select-option>
              <a-select-option value="false">是</a-select-option>
            </a-select>
          </div>
          <div v-else>
            <a-input :value="name" onfocus="this.blur()" class="lhx_ThresholdModaltitle" />
            <a-input
              v-model:value="thresholdvaluebatch[i]"
              :bordered="false"
              class="lhx_ThresholdModalcontent"
              tabindex="80"
              style="width: 255px"
            />
          </div>
        </div>
      </div>

      <div v-if="(Qtype == '遥测' || Qtype == '遥调')" class="form-box">
        <BasicForm
          style="width: 70%; padding-left: 15px"
          label-align="left"
          :show-action-button-group="false"
          :label-width="190"
          @register="registerForm"
        />
        <a-button v-show="showCalculateBtn" type="primary" style="margin-left: 4px;" @click="calculate">计算</a-button>
      </div>
    </template>
    <!-- <template v-slot:footer v-if="!ISManage">
      <a-button type="primary" @click="onOk()" tabindex="90">设置</a-button>
      <a-button @click="onCancel()" tabindex="91">取消</a-button>
    </template> -->
    <template #footer>
      <a-button type="primary" tabindex="90" @click="onOk()">保存</a-button>
      <a-button type="error" tabindex="91" @click="onClose()">取消</a-button>
    </template>
  </BasicModal>
</template>

<style lang="less">
.vben-basic-form .ant-form-item:not(.ant-form-item-with-help) {
  margin-bottom: 0;
}
</style>

<style lang="less" scoped>
.form-box {
  display: flex;
  align-items: flex-end;
}
</style>
