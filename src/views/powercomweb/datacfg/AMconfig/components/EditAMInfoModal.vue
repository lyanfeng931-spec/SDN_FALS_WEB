<script lang="ts" setup>
import { ErrorHandle, TabKeyKZ } from '@/common/common'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import { BasicModal, useModalInner } from '@/components/Modal'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { message, Modal } from 'ant-design-vue'
import { cloneDeep } from 'es-toolkit'
import { computed, ref, watch } from 'vue'

const props = defineProps(['IsEdit'])
const IpRefs = ref([]) as any
const IpRefsStandby = ref([]) as any
const IpRefs1 = ref([]) as any
const ModalTitle = ref('编辑采集单元信息')
const FirstInput = ref(null) as any
const IsEdit = ref(false) as any
const loading = ref(true)
const [register, { setModalProps, closeModal }] = useModalInner()
const amcfgStore = AmcfgStore()
const SjKeysl = SjKey()

const CUIDvalue = ref()
const CUNamevalue = ref()
const CUIPvalue = ref()
const CUIP2value = ref()
const CUPortvalue = ref()
const CUPort2value = ref()
const CUEnablevalue = ref()
const CUDescvalue = ref()
const CUTypevalue = ref()
const CUTypeCopy = ref()
const CURunStatevalue = ref()
const callbackIPAddr = ref([{ value: '' }, { value: '' }, { value: '' }, { value: '' }])
const cuRunDisconnectAckInfo = ref('') as any
const isStandbyEnable = ref(false)
const isSignVerification = ref(false)
const lhx_Addllx = ref({
  margin: '12px 0 12px 30px !important',
})
const lhx_Addlnr = ref({
  margin: '12px 0 !important',
})
const lhx_Addllx3 = ref({
  margin: '12px 0 12px 30px !important',
})
const lhx_Addlnr3 = ref({
  margin: '12px 0 !important',
})
const lhx_Addlnr4 = ref({
  margin: '12px 0 !important',
})

const ThriftParamvalue = ref({
  UserName: '',
  Password: '',
  CallbackIPAddr: '',
  ReConnectTime: '',
  ReRealDataTime: '',
  ConnTimeout: '',
  SendTimeout: '',
  RecvTimeout: '',
})
const ThriftParamvalueDefaule = ref({
  UserName: 'Admin',
  Password: 'Admin',
  CallbackIPAddr: '',
  ReConnectTime: 5,
  ReRealDataTime: 5,
  ConnTimeout: '5000',
  SendTimeout: '5000',
  RecvTimeout: '5000',
})

const SUUrl1 = ref('')
const SUID1 = ref('')
const SUUrl2 = ref('')
const SUID2 = ref('')
const bInterfaceParam = ref({
  ConnTimeout: 2,
  SendTimeout: 2,
  RecvTimeout: 2,
  TransferTimeout: 5,
  ReConnectTime: 5,
  ReRealDataTime: 20,
})
const bInterfaceParams = computed(() => {
  const converted = Object.fromEntries(
    Object.entries(bInterfaceParam.value).filter(([key]) => !key.startsWith('SU')).map(([key, val]) => [key, Number(val)]),
  )
  const m = {
    SUUrl: SUUrl1.value,
    SUID: SUID1.value,
    ...converted,
  }
  const n = {
    SUUrl: SUUrl2.value,
    SUID: SUID2.value,
    ...converted,
  }
  return !isStandbyEnable.value ? [m] : [m, n]
})

interface IIec61850Param {
  Password: string
  ReConnectSecond: number
  ConnectTimeoutMs: number
  RequestTimeoutMs: number
  ReGeneralInterrogationSecond: number
  NeedSigned: boolean
  HeartbeatReference: string
  PinCode: string
  UKeyID: string
  DeviceSN: string
  SignValue: string
  SignReturn: string
}
const iec61850param = ref<IIec61850Param>({
  Password: '',
  ReConnectSecond: 0,
  ConnectTimeoutMs: 0,
  RequestTimeoutMs: 0,
  ReGeneralInterrogationSecond: 0,
  NeedSigned: false,
  HeartbeatReference: '',
  PinCode: '',
  UKeyID: '',
  DeviceSN: '',
  SignValue: '',
  SignReturn: '',
})
const iec61850paramDeafult = ref<IIec61850Param>({
  Password: 'Admin',
  ReConnectSecond: 5,
  ConnectTimeoutMs: 5000,
  RequestTimeoutMs: 10000,
  ReGeneralInterrogationSecond: 30,
  NeedSigned: false,
  HeartbeatReference: 'LLN0.Health[ST]',
  PinCode: '12345678',
  UKeyID: 'EAGLEBTSE/btgGGIO1.ukeyID.d[DC]',
  DeviceSN: 'EAGLEBTSE/btgGGIO1.Bts_ID.d[DC]',
  SignValue: 'EAGLEBTSE/btgGGIO1.sign.setVal[SP]',
  SignReturn: 'EAGLEBTSE/btgGGIO1.signOpRes.mag.f[MX]',
})
const iec61850copy = ref({} as IIec61850Param)
let CUIPbackup
let CUPortbackup
let CUIDbackup
let cuName = [] as any
function handleShow(visible: boolean) {
  if (visible) {
    cuName = amcfgStore.getCollectUnitInfo.map(item => item.CUName)

    IsEdit.value = props.IsEdit
    if (IsEdit.value) {
      ModalTitle.value = '采集单元信息'
    } else {
      ModalTitle.value = '编辑采集单元信息'
    }
    loading.value = true
    setModalProps({ loading: true, confirmLoading: true })
    const cuid = SjKeysl.getCUID
    const CUinfo = JSON.parse(JSON.stringify(amcfgStore.getCollectUnitInfo))

    // 编辑验签按钮初始值
    isSignVerification.value = false
    for (let i = 0; i < CUinfo.length; i++) {
      if (CUinfo[i].CUID == cuid) {
        let cuipaddr = CUinfo[i].CUType !== 'BINTERFACE' && (CUinfo[i].CUType == 'RTDB' ? CUinfo[i].ThriftParams[0].RTDBIPAddr.split('.') : CUinfo[i].IEC61850Params[0].IPAddr.split('.'))
        cuName.splice(cuName.indexOf(CUinfo[i].CUName), 1)
        CUIPvalue.value = [
          { value: cuipaddr[0] },
          { value: cuipaddr[1] },
          { value: cuipaddr[2] },
          { value: cuipaddr[3] },
        ]
        // ThriftParams是一个数组,如果没有备用的话就置空
        // let cuipaddr2 = CUinfo[i].ThriftParams[1] ? CUinfo[i].ThriftParams[1].RTDBIPAddr.split('.') : ['', '', '', ''];
        let cuipaddr2
        if (CUinfo[i].ThriftParams?.[1] || CUinfo[i].IEC61850Params?.[1] || CUinfo[i].BInterfaceParams?.[1]) {
          // 如果有备用ip则按钮显示为设置状态,然后赋值ip和端口
          isStandbyEnable.value = true
          if (CUinfo[i].CUType !== 'BINTERFACE') {
            cuipaddr2 = CUinfo[i].CUType == 'RTDB' ? CUinfo[i].ThriftParams[1].RTDBIPAddr.split('.') : CUinfo[i].IEC61850Params[1].IPAddr.split('.')
            CUPort2value.value = CUinfo[i].CUType == 'RTDB' ? CUinfo[i].ThriftParams[1].RTDBPort : CUinfo[i].IEC61850Params[1].Port
            CUIP2value.value = [
              { value: cuipaddr2[0] },
              { value: cuipaddr2[1] },
              { value: cuipaddr2[2] },
              { value: cuipaddr2[3] },
            ]
          }
          CUinfo[i].CUType === 'BINTERFACE' && (SUUrl2.value = CUinfo[i].BInterfaceParams[1].SUUrl)
          CUinfo[i].CUType === 'BINTERFACE' && (SUID2.value = CUinfo[i].BInterfaceParams[1].SUID)
        } else {
          isStandbyEnable.value = false
          cuipaddr2 = ['', '', '', '']
          CUPort2value.value = '9091'
          CUIP2value.value = [
            {value: 127},
            {value: 0},
            {value: 0},
            {value: 1},
          ]
        }
        // IEC61850没有回调地址
        let callbackipaddr = CUinfo[i].CUType == 'RTDB' ? CUinfo[i].ThriftParams[0].CallbackIPAddr.split('.') : ['', '', '', '']
        callbackIPAddr.value = [
          { value: callbackipaddr[0] },
          { value: callbackipaddr[1] },
          { value: callbackipaddr[2] },
          { value: callbackipaddr[3] },
        ]
        CUIDvalue.value = CUinfo[i].CUID
        CUNamevalue.value = CUinfo[i].CUName
        CUTypevalue.value = CUinfo[i].CUType
        // 这里深拷贝类型,在后面进行类型切换时进行判断
        CUTypeCopy.value = JSON.parse(JSON.stringify(CUTypevalue.value))
        // CUIPvalue.value = CUinfo[i].CUIPAddr;
        if (CUinfo[i].CUType !== 'BINTERFACE') {
          CUPortvalue.value = CUinfo[i].CUType == 'RTDB' ? CUinfo[i].ThriftParams[0].RTDBPort : CUinfo[i].IEC61850Params[0].Port
        }
        // CUPort2value.value = CUinfo[i].ThriftParams[1] ? CUinfo[i].ThriftParams[1].RTDBPort : "";
        // if(CUinfo[i].ThriftParams?.[1] || CUinfo[i].IEC61850Params?.[1]){ 端口这里与上面ip有重复的判断,挪到上面了
        //   CUPort2value.value = CUinfo[i].CUType == "RTDB" ? CUinfo[i].ThriftParams[1].RTDBPort : CUinfo[i].IEC61850Params[1].Port
        // }else{
        //   CUPort2value.value = "";
        // }
        CUEnablevalue.value = (CUinfo[i].CUEnable == true) ? 'true' : 'false'
        CUDescvalue.value = CUinfo[i].CUDescription
        CURunStatevalue.value = CUinfo[i].CURunState
        ThriftParamvalue.value = CUinfo[i].CUType == 'RTDB' ? CUinfo[i].ThriftParams[0] : ThriftParamvalueDefaule.value
        bInterfaceParam.value = CUinfo[i].CUType == 'BINTERFACE' ? CUinfo[i].BInterfaceParams[0] : bInterfaceParam.value

        CUinfo[i].CUType == 'BINTERFACE' && (SUUrl1.value = CUinfo[i].BInterfaceParams[0].SUUrl)
        CUinfo[i].CUType == 'BINTERFACE' && (SUID1.value = CUinfo[i].BInterfaceParams[0].SUID)
        iec61850param.value = CUinfo[i].CUType == 'IEC61850' ? CUinfo[i].IEC61850Params[0] : iec61850paramDeafult.value
        iec61850copy.value = cloneDeep(iec61850param.value)
        CUIPbackup = CUinfo[i].CUIPAddr
        CUPortbackup = CUinfo[i].CUPort
        CUIDbackup = CUinfo[i].CUID
        cuRunDisconnectAckInfo.value = CUinfo[i].CURunDisconnectAckInfo
        // 61850属性部分初始大小
        if (iec61850param.value.NeedSigned) {
          lhx_Addllx3.value.margin = '0 0 2px 30px !important'
          lhx_Addlnr3.value.margin = '0 !important'
          lhx_Addlnr4.value.margin = '1px 0 0 0 !important'
        } else {
          lhx_Addllx3.value.margin = '12px 0 12px 30px !important'
          lhx_Addlnr3.value.margin = '12px 0 !important'
          lhx_Addlnr4.value.margin = '12px 0 !important'
        }
      }
    }
    // 设置左半部分(ip等)初始间距
    if (isStandbyEnable.value) {
      lhx_Addllx.value.margin = '12px 0 0 30px !important'
      lhx_Addlnr.value.margin = '12px 0 0 0 !important'
    } else {
      lhx_Addllx.value.margin = '12px 0 12px 30px !important'
      lhx_Addlnr.value.margin = '12px 0 !important'
    }
    loading.value = false
    setModalProps({ loading: false, confirmLoading: false })
  }
  TabKeyKZ(visible, FirstInput)
}
// 检查ip输入为0-255
function onInput(index) {
  // 确保每个值都处于0-255
  let val = CUIPvalue.value[index].value as any
  // 处理非数字
  val = val.toString().replace(/\D/g, '')
  val = Number.parseInt(val, 10)
  if (isNaN(val)) {
    val = ''
  } else {
    val = val < 0 ? 0 : val
    val = val > 255 ? 255 : val
    val = val.toString().replace(/\D/g, '')
    if (val.length === 3 && index < 3) {
      IpRefs.value[index + 1]?.focus()
      setTimeout(() => {
        IpRefs.value[index + 1]?.select()
      })
    }
  }
  CUIPvalue.value[index].value = val
}
function onKeydown(event, index) {
  if (event.key === 'Tab') {

  } else if (event.key === 'Backspace') {
    if (CUIPvalue.value[index].value === '' && index > 0) {
      IpRefs.value[index - 1]?.focus() // 切换到上一个输入框
    }
  } else if (event.key === '.') {
    if (index < 3) {
      IpRefs.value[index + 1]?.focus() // 切换到下一个输入框
      setTimeout(() => {
        IpRefs.value[index + 1]?.select()
      }, 200)
    }
  } else if (event.key === 'ArrowLeft') {
    // 按左箭头时，切换到上一个输入框（如果有）
    if (index > 0) {
      IpRefs.value[index - 1]?.focus()
    }
  } else if (event.key === 'ArrowRight') {
    // 按右箭头时，切换到下一个输入框（如果有）
    if (index < 3) {
      IpRefs.value[index + 1]?.focus()
    }
  }
}
function onInput1(index) {
  // 确保每个值都处于0-255
  let val = callbackIPAddr.value[index].value as any
  val = val.toString().replace(/\D/g, '')
  val = Number.parseInt(val, 10)
  if (isNaN(val)) {
    val = ''
  } else {
    val = val < 0 ? 0 : val
    val = val > 255 ? 255 : val
    val = val.toString().replace(/\D/g, '')
    if (val.length === 3 && index < 3) {
      IpRefs1.value[index + 1]?.focus()
      setTimeout(() => {
        IpRefs1.value[index + 1]?.select()
      })
    }
  }
  callbackIPAddr.value[index].value = val
}
function onKeydown1(event, index) {
  if (event.key === 'Tab') {

  } else if (event.key === 'Backspace') {
    if (callbackIPAddr.value[index].value === '' && index > 0) {
      IpRefs1.value[index - 1]?.focus() // 切换到上一个输入框
    }
  } else if (event.key === '.') {
    if (index < 3) {
      IpRefs1.value[index + 1]?.focus() // 切换到下一个输入框
      setTimeout(() => {
        IpRefs1.value[index + 1]?.select()
      }, 200)
    }
  } else if (event.key === 'ArrowLeft') {
    // 按左箭头时，切换到上一个输入框（如果有）
    if (index > 0) {
      IpRefs1.value[index - 1]?.focus()
    }
  } else if (event.key === 'ArrowRight') {
    // 按右箭头时，切换到下一个输入框（如果有）
    if (index < 3) {
      IpRefs1.value[index + 1]?.focus()
    }
  }
}
function onInputStandby(index) {
  // 确保每个值都处于0-255
  let val = CUIP2value.value[index].value as any
  // 处理非数字
  val = val.toString().replace(/\D/g, '')
  val = Number.parseInt(val, 10)
  if (isNaN(val)) {
    val = ''
  } else {
    val = val < 0 ? 0 : val
    val = val > 255 ? 255 : val
    val = val.toString().replace(/\D/g, '')
    if (val.length === 3 && index < 3) {
      IpRefsStandby.value[index + 1]?.focus()
      setTimeout(() => {
        IpRefsStandby.value[index + 1]?.select()
      })
    }
  }
  CUIP2value.value[index].value = val
}
function onKeydownStandby(event, index) {
  if (event.key === 'Tab') {

  } else if (event.key === 'Backspace') {
    if (CUIP2value.value[index].value === '' && index > 0) {
      IpRefsStandby.value[index - 1]?.focus() // 切换到上一个输入框
    }
  } else if (event.key === '.') {
    if (index < 3) {
      IpRefsStandby.value[index + 1]?.focus() // 切换到下一个输入框
      setTimeout(() => {
        IpRefsStandby.value[index + 1]?.select()
      }, 200)
    }
  } else if (event.key === 'ArrowLeft') {
    // 按左箭头时，切换到上一个输入框（如果有）
    if (index > 0) {
      IpRefsStandby.value[index - 1]?.focus()
    }
  } else if (event.key === 'ArrowRight') {
    // 按右箭头时，切换到下一个输入框（如果有）
    if (index < 3) {
      IpRefsStandby.value[index + 1]?.focus()
    }
  }
}
// 设置备用ip按钮
function handleStandbyChange(checked, event) {
  if (checked) {
    lhx_Addllx.value.margin = '12px 0 0 30px !important'
    lhx_Addlnr.value.margin = '12px 0 0 0 !important'
  } else {
    lhx_Addllx.value.margin = '12px 0 12px 30px !important'
    lhx_Addlnr.value.margin = '12px 0 !important'
  }
}
// 是否验签下拉框改变
function isSignVerChange(value, option) {
  if (value) {
    lhx_Addllx3.value.margin = '0 0 2px 30px !important'
    lhx_Addlnr3.value.margin = '0 !important'
    lhx_Addlnr4.value.margin = '1px 0 0 0 !important'
  } else {
    // 否验签时将编辑验签值改为关闭,然后恢复原验签值
    isSignVerification.value = false

    lhx_Addllx3.value.margin = '12px 0 12px 30px !important'
    lhx_Addlnr3.value.margin = '12px 0 !important'
    lhx_Addlnr4.value.margin = '12px 0 !important'
  }
}
// 启用编辑验签时提示信息
watch(
  () => isSignVerification.value,
  (newdata) => {
    if (newdata) {
      // if(iec61850param.value.NeedSigned == false){
      //   isSignVerification.value = false;
      //   message.info("请先验签");
      // }else{
      if (iec61850param.value.NeedSigned) {
        Modal.confirm({
          title: '以下为固定格式,请慎重修改!',
          onOk() {},
          onCancel() {
            isSignVerification.value = false
          },
          class: 'DefaultConfirm',
        })
      }
    } else {
      // 在取消编辑验签时,需要把验签恢复原值
      iec61850param.value = {
        ...iec61850param.value,
        HeartbeatReference: iec61850copy.value.HeartbeatReference,
        PinCode: iec61850copy.value.PinCode,
        UKeyID: iec61850copy.value.UKeyID,
        DeviceSN: iec61850copy.value.DeviceSN,
        SignValue: iec61850copy.value.SignValue,
        SignReturn: iec61850copy.value.SignReturn,
      }
    }
  },
)

function validateBInterfaceParam() {
  const urlRegex = /^((ht|f)tps?:\/\/)?[\w-]+(\.[\w-]+)+(?::\d{1,5})?(?:\/\S*)?$/

  const check = (value: string, validateUrl = false): boolean => {
    if (!value) {
      return false
    }
    if (validateUrl && !urlRegex.test(value)) {
      return false
    }
    return true
  }

  if (!check(SUUrl1.value, true) || !check(SUID1.value)) {
    return false
  }

  if (isStandbyEnable.value) {
    if (
      !check(SUUrl2.value, true)
      || !check(SUID2.value)
    ) {
      return false
    }
  }

  for (const value of Object.values(bInterfaceParam.value)) {
    if (!value) {
      return false
    }
  }

  return true
}

function qdclick() {
  let cuip = ''
  let cuip2 = ''

  if (CUTypevalue.value !== 'BINTERFACE') {
    cuip = `${CUIPvalue.value[0].value}.${CUIPvalue.value[1].value}.${CUIPvalue.value[2].value}.${CUIPvalue.value[3].value}`
    CUIP2value?.value?.length && (cuip2 = `${CUIP2value?.value[0]?.value}.${CUIP2value?.value[1]?.value}.${CUIP2value?.value[2]?.value}.${CUIP2value?.value[3]?.value}`)
    ThriftParamvalue.value.CallbackIPAddr
      = `${callbackIPAddr?.value[0]?.value}.${callbackIPAddr?.value[1]?.value}.${callbackIPAddr?.value[2]?.value}.${callbackIPAddr?.value[3]?.value}`
  }
  const addjudgment = ref(true)
  const CUinfo = JSON.parse(JSON.stringify(amcfgStore.getCollectUnitInfo))
  for (let i = 0; i < CUinfo.length; i++) {
    if (// 同添加一样备用端口未做限制
      (CUinfo[i].CUIPAddr == cuip
        && CUinfo[i].CUPort == CUPortvalue.value
        && (CUIPbackup != cuip || CUPortbackup != CUPortvalue.value))
      || (CUinfo[i].CUID == CUIDvalue.value && CUIDbackup != CUIDvalue.value)
    ) {
      addjudgment.value = false
    }
  }
  if (addjudgment.value) {
    if (
      CUIDvalue.value == ''
      || CUNamevalue.value == ''
      || CUEnablevalue.value == ''
      || (CUTypevalue.value !== 'BINTERFACE'
        && (CUPortvalue.value == ''
          || cuip == '...'
          || (isStandbyEnable.value && cuip2 === '...') // //启用备用ip时 该项不能为空
          || (isStandbyEnable.value && CUPort2value.value === ''))
      )
      // CUDescvalue.value == '' ||

      || CUTypevalue.value == ''
      || (CUTypevalue.value == 'RTDB' && (
      // ThriftParamvalue.value.UserName == '' ||
      // ThriftParamvalue.value.Password == '' ||
        ThriftParamvalue.value.CallbackIPAddr == '...'
        || ThriftParamvalue.value.ReConnectTime == ''
        || ThriftParamvalue.value.ReRealDataTime == ''
        || ThriftParamvalue.value.ConnTimeout == ''
        || ThriftParamvalue.value.SendTimeout == ''
        || ThriftParamvalue.value.RecvTimeout == ''))
      || (CUTypevalue.value == 'IEC61850' // 当CUTypevalue是IEC61850时判断ThriftParamvalue的内容是否为空
        && (
      // iec61850param.value.Password == '' ||
          iec61850param.value.ReConnectSecond == 0
          || iec61850param.value.ConnectTimeoutMs == 0
          || iec61850param.value.RequestTimeoutMs == 0
          || iec61850param.value.ReGeneralInterrogationSecond == 0
          || iec61850param.value.NeedSigned == undefined
          || iec61850param.value.HeartbeatReference == ''
          || iec61850param.value.PinCode == ''
          || iec61850param.value.UKeyID == ''
          || iec61850param.value.DeviceSN == ''
          || iec61850param.value.SignValue == ''
          || iec61850param.value.SignReturn == ''))

        || (CUTypevalue.value === 'BINTERFACE' && !validateBInterfaceParam())
    ) {
      message.error('请填好各项内容，当前内容不完整')
    } else {
      let cuport = Number(CUPortvalue.value)
      let cuport2 = Number(CUPort2value.value)
      let cuenable = true
      if (CUEnablevalue.value == 'true') {
        cuenable = true
      } else {
        cuenable = false
      }
      let thriftparamvalueAll = [{
        RTDBIPAddr: cuip,
        RTDBPort: cuport,
        UserName: ThriftParamvalue.value.UserName,
        Password: ThriftParamvalue.value.Password,
        CallbackIPAddr: ThriftParamvalue.value.CallbackIPAddr,
        ReConnectTime: Number(ThriftParamvalue.value.ReConnectTime),
        ReRealDataTime: Number(ThriftParamvalue.value.ReRealDataTime),
        ConnTimeout: Number(ThriftParamvalue.value.ConnTimeout),
        SendTimeout: Number(ThriftParamvalue.value.SendTimeout),
        RecvTimeout: Number(ThriftParamvalue.value.RecvTimeout),
      }]
      // 增加备用ip和端口
      if (isStandbyEnable.value) {
        thriftparamvalueAll.push({
          RTDBIPAddr: cuip2,
          RTDBPort: cuport2,
          UserName: ThriftParamvalue.value.UserName,
          Password: ThriftParamvalue.value.Password,
          CallbackIPAddr: ThriftParamvalue.value.CallbackIPAddr,
          ReConnectTime: Number(ThriftParamvalue.value.ReConnectTime),
          ReRealDataTime: Number(ThriftParamvalue.value.ReRealDataTime),
          ConnTimeout: Number(ThriftParamvalue.value.ConnTimeout),
          SendTimeout: Number(ThriftParamvalue.value.SendTimeout),
          RecvTimeout: Number(ThriftParamvalue.value.RecvTimeout),
        })
      }
      let iec61850paramvalue = [{
        IPAddr: cuip,
        Port: cuport,
        Password: iec61850param.value.Password,
        ReConnectSecond: Number(iec61850param.value.ReConnectSecond),
        ConnectTimeoutMs: Number(iec61850param.value.ConnectTimeoutMs),
        RequestTimeoutMs: Number(iec61850param.value.RequestTimeoutMs),
        ReGeneralInterrogationSecond: Number(iec61850param.value.ReGeneralInterrogationSecond),
        NeedSigned: iec61850param.value.NeedSigned,
        HeartbeatReference: iec61850param.value.HeartbeatReference,
        PinCode: iec61850param.value.PinCode,
        UKeyID: iec61850param.value.UKeyID,
        DeviceSN: iec61850param.value.DeviceSN,
        SignValue: iec61850param.value.SignValue,
        SignReturn: iec61850param.value.SignReturn,
      }]
      if (isStandbyEnable.value) {
        iec61850paramvalue.push({
          IPAddr: cuip2,
          Port: cuport2,
          Password: iec61850param.value.Password,
          ReConnectSecond: Number(iec61850param.value.ReConnectSecond),
          ConnectTimeoutMs: Number(iec61850param.value.ConnectTimeoutMs),
          RequestTimeoutMs: Number(iec61850param.value.RequestTimeoutMs),
          ReGeneralInterrogationSecond: Number(iec61850param.value.ReGeneralInterrogationSecond),
          NeedSigned: iec61850param.value.NeedSigned,
          HeartbeatReference: iec61850param.value.HeartbeatReference,
          PinCode: iec61850param.value.PinCode,
          UKeyID: iec61850param.value.UKeyID,
          DeviceSN: iec61850param.value.DeviceSN,
          SignValue: iec61850param.value.SignValue,
          SignReturn: iec61850param.value.SignReturn,
        })
      }
      if (isStandbyEnable.value && cuip === cuip2 && cuport === cuport2) {
        message.error('编辑失败,主备ip/端口重复')
        return
      }
      if (cuName.includes(CUNamevalue.value) == true) {
        message.error('编辑失败,采集单元名称重复')
        return
      }
      let data = {
        ModifyState: 'Edit',
        ECUCollectUnitInfo: {
          CUID: CUIDvalue.value,
          CUName: CUNamevalue.value,
          CUType: CUTypevalue.value,
          // CUIPAddr: cuip,
          // CUPort: cuport,
          CUEnable: cuenable,
          CUDescription: CUDescvalue.value,
          CUAddressInfo: CUTypevalue.value !== 'BINTERFACE' ? `${cuip}:${cuport}` : SUUrl1.value,
          ThriftParams: thriftparamvalueAll,
          BInterfaceParams: bInterfaceParams.value,
          IEC61850Params: iec61850paramvalue,
        },
      }
      amcfgStore.EditCollectUnitInfo(data).then((res: any) => {
        if (res.code === 200) {
          amcfgStore.EditLocalCollectUnitInfo(data)
          amcfgStore.RClickEditRouteMenu(
            {
              title: CUNamevalue.value,
              CUID: CUIDvalue.value,
            },
            'Edit',
          )
          closeModal()
          message.success('编辑操作执行成功')
        } else {
          ErrorHandle(res)
        }
      }).catch((err) => {
        ErrorHandle(err)
      })
    }
  } else {
    message.error('ID不可重复，同IP下端口不可重复，请正确编辑！')
  }
}
</script>

<template>
  <div ref="EditCUModal">
    <BasicModal
      v-bind="$attrs"
      :title="ModalTitle"
      width="56%"
      :can-fullscreen="false"
      :get-container="() => $refs.EditCUModal"
      wrap-class-name="DefaultModal"
      :centered="true"
      @register="register"
      @visible-change="handleShow"
    >
      <!-- 宽度为56%是1920*1080分辨率中完整显示的最小宽度, 否则会出现滚动条 -->
      <div style="overflow:auto">
        <div style="display:flex;min-width:960px;" class="DefaultCard">
          <div class="lhx_AddAMInfoModaldiv" style="height:330px;overflow:hidden">
            <!-- <div class="lhx_AddAMInfoModaldiv" :style="{height: CUTypevalue == 'IEC61850' && iec61850param.NeedSigned ? '410px' : '330px',overflow:'hidden'}"> -->
            <a-card>
              <a-input class="lhx_AddAMInfoModallx" value="单元ID" onfocus="this.blur()" :style="lhx_Addllx" />
              <a-input v-model:value="CUIDvalue" class="lhx_AddAMInfoModalnr" type="text" disabled :style="lhx_Addlnr" />
              <a-input class="lhx_AddAMInfoModallx" value="单元名称" onfocus="this.blur()" :style="lhx_Addllx" />
              <a-input ref="FirstInput" v-model:value="CUNamevalue" class="lhx_AddAMInfoModalnr" type="text" :disabled="IsEdit" tabindex="1" :style="lhx_Addlnr" />
              <div v-show="CUTypevalue !== 'BINTERFACE'">
                <div style="display:flex;">
                  <a-input class="lhx_AddAMInfoModallx" value="单元主用IP" onfocus="this.blur()" :style="lhx_Addllx" />
                  <ul class="ipAdress ipAdress2">
                    <li v-for="(item, index) in CUIPvalue" :key="index">
                      <input
                        :ref="el => IpRefs[index] = el"
                        v-model="item.value"
                        type="text"
                        class="ipInputClass"
                        :disabled="IsEdit"
                        tabindex="2"
                        @input="onInput(index)"
                        @keydown="onKeydown($event, index)"
                      >
                      <div />
                    </li>
                  </ul>
                </div>
                <a-input class="lhx_AddAMInfoModallx" value="单元主用端口" onfocus="this.blur()" :style="lhx_Addllx" />
                <a-input v-model:value="CUPortvalue" class="lhx_AddAMInfoModalnr" type="number" placeholder="9091" :disabled="IsEdit" tabindex="3" :style="lhx_Addlnr" />
                <div>
                  <a-input class="lhx_AddAMInfoModallx" value="是否设置备用IP" onfocus="this.blur()" :style="lhx_Addllx" />
                  <a-switch v-model:checked="isStandbyEnable" :disabled="IsEdit" @change="handleStandbyChange" />
                </div>
                <div v-show="isStandbyEnable" style="display:flex;">
                  <a-input class="lhx_AddAMInfoModallx" value="单元备用IP" onfocus="this.blur()" :style="lhx_Addllx" />
                  <ul class="ipAdress ipAdress2">
                    <li v-for="(item, index) in CUIP2value" :key="index">
                      <!-- 这里的tabindex应该按顺序排,后面的跳转层级全都要改(目前未加) -->
                      <input
                        :ref="el => IpRefsStandby[index] = el"
                        v-model="item.value"
                        type="text"
                        class="ipInputClass"
                        :disabled="IsEdit"
                        tabindex="4"
                        @input="onInputStandby(index)"
                        @keydown="onKeydownStandby($event, index)"
                      >
                      <div />
                    </li>
                  </ul>
                </div>
                <a-input v-show="isStandbyEnable" class="lhx_AddAMInfoModallx" value="单元备用端口" onfocus="this.blur()" :style="lhx_Addllx" />
                <a-input v-show="isStandbyEnable" v-model:value="CUPort2value" class="lhx_AddAMInfoModalnr" type="number" :disabled="IsEdit" tabindex="4" :style="lhx_Addlnr" />
              </div>
              <div v-show="CUTypevalue === 'BINTERFACE'">
                <div>
                  <a-input class="lhx_AddAMInfoModallx" value="单元主用SUURL" onfocus="this.blur()" :style="lhx_Addllx" />
                  <a-input v-model:value="SUUrl1" class="lhx_AddAMInfoModalnr" tabindex="4" :style="lhx_Addlnr" />
                </div>
                <div>
                  <a-input class="lhx_AddAMInfoModallx" value="单元主用SUID" onfocus="this.blur()" :style="lhx_Addllx" />
                  <a-input v-model:value="SUID1" class="lhx_AddAMInfoModalnr" tabindex="4" :style="lhx_Addlnr" />
                </div>

                <div>
                  <a-input class="lhx_AddAMInfoModallx" value="是否设置备用SUURL" onfocus="this.blur()" :style="lhx_Addllx" />
                  <a-switch v-model:checked="isStandbyEnable" @change="handleStandbyChange" />
                </div>

                <div>
                  <a-input v-show="isStandbyEnable" class="lhx_AddAMInfoModallx" value="单元备用SUURL" onfocus="this.blur()" :style="lhx_Addllx" />
                  <a-input v-show="isStandbyEnable" v-model:value="SUUrl2" class="lhx_AddAMInfoModalnr" tabindex="4" :style="lhx_Addlnr" />
                </div>
                <div>
                  <a-input v-show="isStandbyEnable" class="lhx_AddAMInfoModallx" value="单元备用SUID" onfocus="this.blur()" :style="lhx_Addllx" />
                  <a-input v-show="isStandbyEnable" v-model:value="SUID2" class="lhx_AddAMInfoModalnr" tabindex="4" :style="lhx_Addlnr" />
                </div>
              </div>
              <a-input class="lhx_AddAMInfoModallx" value="是否启用" onfocus="this.blur()" :style="lhx_Addllx" />
              <a-select
                v-model:value="CUEnablevalue"
                class="lhx_AddAMInfoModalnr2"
                :style="lhx_Addlnr"
                :options="[
                  { value: 'true', label: '是' },
                  { value: 'false', label: '否' },

                ]"
                :disabled="IsEdit"
                tabindex="4"
              />
              <!-- <a-input class="lhx_AddAMInfoModallx" value="采集单元状态" onfocus="this.blur()" />
      <a-input class="lhx_AddAMInfoModalnr" type="text" v-model:value="CURunStatevalue" /> -->
              <a-input class="lhx_AddAMInfoModallx" value="描述" onfocus="this.blur()" :style="lhx_Addllx" />
              <a-input v-model:value="CUDescvalue" class="lhx_AddAMInfoModalnr" type="text" :disabled="IsEdit" tabindex="5" :style="lhx_Addlnr" />
              <!-- <a-input class="lhx_AddAMInfoModallx" value="运行断开连接确认信息" onfocus="this.blur()" />
          <a-input class="lhx_AddAMInfoModalnr" type="text" v-model:value="cuRunDisconnectAckInfo" disabled/> -->
            </a-card>
          </div>
          <div class="lhx_AddAMInfoModaldiv">
            <a-card>
              <a-input class="lhx_AddAMInfoModallx2" value="单元类型" onfocus="this.blur()" />
              <a-select
                v-model:value="CUTypevalue"
                class="lhx_AddAMInfoModalnr2"
                :options="[
                  { value: 'RTDB', label: 'RTDB' },
                  { value: 'BINTERFACE', label: 'BINTERFACE' },
                  { value: 'IEC61850', label: 'IEC61850' },
                ]"
                disabled
                tabindex="6"
              />
              <div v-show="CUTypevalue == 'RTDB'">
                <a-input class="lhx_AddAMInfoModallx3" value="单元用户名" onfocus="this.blur()" />
                <a-input
                  v-model:value="ThriftParamvalue.UserName"
                  class="lhx_AddAMInfoModalnr3"
                  type="text"
                  :disabled="IsEdit"
                  tabindex="7"
                />
                <a-input class="lhx_AddAMInfoModallx3" value="单元密码" onfocus="this.blur()" />
                <a-input
                  v-model:value="ThriftParamvalue.Password"
                  class="lhx_AddAMInfoModalnr3"
                  type="text"
                  :disabled="IsEdit"
                  tabindex="8"
                />
                <div style="display:flex">
                  <a-input class="lhx_AddAMInfoModallx3" value="回调IP地址" onfocus="this.blur()" />
                  <a-tooltip title="采集管理微服务运行地址">
                    <ul class="ipAdress ipAdress3">
                      <li v-for="(item, index) in callbackIPAddr" :key="index">
                        <input
                          :ref="el => IpRefs1[index] = el"
                          v-model="item.value"
                          type="text"
                          class="ipInputClass"
                          :disabled="IsEdit"
                          tabindex="9"
                          @input="onInput1(index)"
                          @keydown="onKeydown1($event, index)"
                        >
                        <div />
                      </li>
                    </ul>
                  </a-tooltip>
                </div>

                <a-input class="lhx_AddAMInfoModallx3" value="重连时间(s)" onfocus="this.blur()" />
                <a-tooltip title="重连RTDBThrift时间">
                  <a-input v-model:value="ThriftParamvalue.ReConnectTime" class="lhx_AddAMInfoModalnr3" type="number" :disabled="IsEdit" tabindex="10" />
                </a-tooltip>
                <a-input class="lhx_AddAMInfoModallx3" value="刷新时间(s)" onfocus="this.blur()" />
                <a-tooltip title="定时获取实时数据间隔时间">
                  <a-input
                    v-model:value="ThriftParamvalue.ReRealDataTime"
                    class="lhx_AddAMInfoModalnr3"
                    type="number"
                    :disabled="IsEdit"
                    tabindex="11"
                  />
                </a-tooltip>
                <a-input class="lhx_AddAMInfoModallx3" value="连接超时(ms)" onfocus="this.blur()" />
                <a-input v-model:value="ThriftParamvalue.ConnTimeout" class="lhx_AddAMInfoModalnr3" type="number" :disabled="IsEdit" tabindex="12" />
                <a-input class="lhx_AddAMInfoModallx3" value="发送超时(ms)" onfocus="this.blur()" />
                <a-input v-model:value="ThriftParamvalue.SendTimeout" class="lhx_AddAMInfoModalnr3" type="number" :disabled="IsEdit" tabindex="13" />
                <a-input class="lhx_AddAMInfoModallx3" value="接收超时(ms)" onfocus="this.blur()" />
                <a-input v-model:value="ThriftParamvalue.RecvTimeout" class="lhx_AddAMInfoModalnr3" type="number" :disabled="IsEdit" tabindex="14" />
              </div>
              <div v-show="CUTypevalue === 'BINTERFACE'">
                <a-input class="lhx_AddAMInfoModallx3" value="连接超时(s)" onfocus="this.blur()" :style="lhx_Addllx3" />
                <a-input v-model:value="bInterfaceParam.ConnTimeout" class="lhx_AddAMInfoModalnr3" type="number" tabindex="17" :style="lhx_Addlnr3" />
                <a-input class="lhx_AddAMInfoModallx3" value="发送超时(s)" onfocus="this.blur()" :style="lhx_Addllx3" />
                <a-input v-model:value="bInterfaceParam.SendTimeout" class="lhx_AddAMInfoModalnr3" type="number" tabindex="18" :style="lhx_Addlnr3" />
                <a-input class="lhx_AddAMInfoModallx3" value="接收超时(s)" onfocus="this.blur()" :style="lhx_Addllx3" />
                <a-input v-model:value="bInterfaceParam.RecvTimeout" class="lhx_AddAMInfoModalnr3" type="number" tabindex="19" :style="lhx_Addlnr3" />
                <a-input class="lhx_AddAMInfoModallx3" value="传输超时(s)" onfocus="this.blur()" :style="lhx_Addllx3" />
                <a-input v-model:value="bInterfaceParam.TransferTimeout" class="lhx_AddAMInfoModalnr3" type="number" tabindex="20" :style="lhx_Addlnr3" />
                <a-input class="lhx_AddAMInfoModallx3" value="重连时间(s)" onfocus="this.blur()" :style="lhx_Addllx3" />
                <a-input v-model:value="bInterfaceParam.ReConnectTime" class="lhx_AddAMInfoModalnr3" type="number" tabindex="20" :style="lhx_Addlnr3" />
                <a-input class="lhx_AddAMInfoModallx3" value="重新获取实时数据时间(s)" onfocus="this.blur()" :style="lhx_Addllx3" />
                <a-input v-model:value="bInterfaceParam.ReRealDataTime" class="lhx_AddAMInfoModalnr3" type="number" tabindex="20" :style="lhx_Addlnr3" />
              </div>
              <div v-show="CUTypevalue == 'IEC61850'" style="height:363px;overflow:hidden">
                <a-input class="lhx_AddAMInfoModallx3" value="单元密码" onfocus="this.blur()" :style="lhx_Addllx3" />
                <a-input v-model:value="iec61850param.Password" class="lhx_AddAMInfoModalnr3" type="text" :disabled="IsEdit" tabindex="16" :style="lhx_Addlnr3" />
                <a-input class="lhx_AddAMInfoModallx3" value="重连时间(s)" onfocus="this.blur()" :style="lhx_Addllx3" />
                <a-input v-model:value="iec61850param.ReConnectSecond" class="lhx_AddAMInfoModalnr3" type="number" :disabled="IsEdit" tabindex="17" :style="lhx_Addlnr3" />
                <a-input class="lhx_AddAMInfoModallx3" value="连接超时(ms)" onfocus="this.blur()" :style="lhx_Addllx3" />
                <a-input v-model:value="iec61850param.ConnectTimeoutMs" class="lhx_AddAMInfoModalnr3" type="number" :disabled="IsEdit" tabindex="18" :style="lhx_Addlnr3" />
                <a-input class="lhx_AddAMInfoModallx3" value="请求超时(ms)" onfocus="this.blur()" :style="lhx_Addllx3" />
                <a-input v-model:value="iec61850param.RequestTimeoutMs" class="lhx_AddAMInfoModalnr3" type="number" :disabled="IsEdit" tabindex="19" :style="lhx_Addlnr3" />
                <a-input class="lhx_AddAMInfoModallx3" value="总招时间(s)" onfocus="this.blur()" :style="lhx_Addllx3" />
                <a-input v-model:value="iec61850param.ReGeneralInterrogationSecond" class="lhx_AddAMInfoModalnr3" type="number" :disabled="IsEdit" tabindex="20" :style="lhx_Addlnr3" />
                <a-input class="lhx_AddAMInfoModallx3" value="是否验签" onfocus="this.blur()" :style="lhx_Addllx3" />
                <a-select
                  v-model:value="iec61850param.NeedSigned" class="lhx_AddAMInfoModalnr2" type="text" :disabled="IsEdit" tabindex="21"
                  :style="lhx_Addlnr4"
                  :options="[
                    { value: true, label: '是' },
                    { value: false, label: '否' },
                  ]"
                  @change="isSignVerChange"
                />
                <div>
                  <a-input v-show="iec61850param.NeedSigned" class="lhx_AddAMInfoModallx3" value="编辑验签值" onfocus="this.blur()" :style="lhx_Addllx3" />
                  <a-switch v-show="iec61850param.NeedSigned" v-model:checked="isSignVerification" :disabled="IsEdit" />
                </div>
                <a-input v-show="iec61850param.NeedSigned" class="lhx_AddAMInfoModallx3" value="心跳节点" onfocus="this.blur()" />
                <a-input v-show="iec61850param.NeedSigned" v-model:value="iec61850param.HeartbeatReference" class="lhx_AddAMInfoModalnr3" type="text" :disabled="IsEdit || !isSignVerification" tabindex="22" />
                <a-input v-show="iec61850param.NeedSigned" class="lhx_AddAMInfoModallx3" value="U盘密码" onfocus="this.blur()" />
                <a-input v-show="iec61850param.NeedSigned" v-model:value="iec61850param.PinCode" class="lhx_AddAMInfoModalnr3" type="text" :disabled="IsEdit || !isSignVerification" tabindex="23" />
                <a-input v-show="iec61850param.NeedSigned" class="lhx_AddAMInfoModallx3" value="核容装置端UkeyID" onfocus="this.blur()" />
                <a-input v-show="iec61850param.NeedSigned" v-model:value="iec61850param.UKeyID" class="lhx_AddAMInfoModalnr3" type="text" :disabled="IsEdit || !isSignVerification" tabindex="24" />
                <a-input v-show="iec61850param.NeedSigned" class="lhx_AddAMInfoModallx3" value="核容装置的唯一序列号" onfocus="this.blur()" />
                <a-input v-show="iec61850param.NeedSigned" v-model:value="iec61850param.DeviceSN" class="lhx_AddAMInfoModalnr3" type="text" :disabled="IsEdit || !isSignVerification" tabindex="25" />
                <a-input v-show="iec61850param.NeedSigned" class="lhx_AddAMInfoModallx3" value="设置签名值" onfocus="this.blur()" />
                <a-input v-show="iec61850param.NeedSigned" v-model:value="iec61850param.SignValue" class="lhx_AddAMInfoModalnr3" type="text" :disabled="IsEdit || !isSignVerification" tabindex="26" />
                <a-input v-show="iec61850param.NeedSigned" class="lhx_AddAMInfoModallx3" value="核容装置验签返回值" onfocus="this.blur()" />
                <a-input v-show="iec61850param.NeedSigned" v-model:value="iec61850param.SignReturn" class="lhx_AddAMInfoModalnr3" type="text" :disabled="IsEdit || !isSignVerification" tabindex="27" />
              </div>
            </a-card>
          </div>
        </div>
      </div>
      <template #footer>
        <a-button v-if="!IsEdit" type="primary" tabindex="90" @click="qdclick()">
          确定
        </a-button>
        <a-button v-if="!IsEdit" tabindex="91" @click="closeModal()">
          取消
        </a-button>
        <a-button v-if="IsEdit" type="primary" tabindex="92" @click="closeModal()">
          关闭
        </a-button>
      </template>
    </BasicModal>
  </div>
</template>

<style scoped>
:deep(input[type="number"]) {
  -moz-appearance: textfield; /* Firefox */

  &::-webkit-outer-spin-button,
  &::-webkit-inner-spin-button {
    -webkit-appearance: none; /* Chrome, Safari, Edge, Opera */
    margin: 0;
  }
}
</style>
