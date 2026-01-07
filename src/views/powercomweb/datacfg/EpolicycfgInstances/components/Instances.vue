<script lang="ts">
import { defineComponent, ref, computed, reactive, watch, nextTick } from 'vue'
import { BasicModal, useModalInner, useModal } from '@/components/Modal'
import { message, Modal } from 'ant-design-vue'
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'
import { ErrorHandle } from '@/common/common'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import TestExecution from './TestExecution.vue'
import ExecutionResult from './ExecutionResult.vue'
import InsCalculatedamount from './InsCalculatedamount.vue'
import { router } from '@/router'
import { v4 as uuidv4 } from 'uuid'
import {cloneDeep, isEqual} from 'es-toolkit'
import { flattenTree } from '@/store/modules/handlemanagecfgdata'
import { Icon } from '@/components/Icon'
import dayjs from 'dayjs'
import { CloseOutlined } from '@ant-design/icons-vue'
import TriggerFormulaModal from './TriggerFormulaModal.vue'
type Key = string | number
export default defineComponent({
  components: {
    TriggerFormulaModal,
    CloseOutlined,
    Icon,
    BasicModal,
    TestExecution,
    ExecutionResult,
    InsCalculatedamount,
  },
  props: ['C_insInfo'],
  setup(props, context) {
    let WeekoptionMap = {
      '0': '周日',
      '1': '周一',
      '2': '周二',
      '3': '周三',
      '4': '周四',
      '5': '周五',
      '6': '周六',
    }
    let WeekoptionMap1 = {
      周日: '0',
      周一: '1',
      周二: '2',
      周三: '3',
      周四: '4',
      周五: '5',
      周六: '6',
    }
    const CZ_type = ref('Add')
    const InEnable = {
      true: 'true',
      false: 'false',
    }
    const epolicyStore = EpolicyStore()
    epolicyStore.$onAction(({ name, args }) => {
      if (name == 'SetDefPythonScript' && args.length == 1) {
        setTimeout(() => {
          InsExpression.value = epolicyStore.GetDefPythonScript.replace(/\\n/g, '\n')
        }, 10)
      } else if (name == 'SetHadleInsData') {
        setTimeout(() => {
          TableData.value = []
          InsName.value = epolicyStore.GetHadleInsData[1]
          InsDes.value = epolicyStore.GetHadleInsData[2]
          IsInstancesEnable.value = epolicyStore.GetHadleInsData[3]
          TableData.value = epolicyStore.GetHadleInsData[0]
        }, 500)
      }
    })
    const [register, { closeModal }] = useModalInner()
    const [registerTestExecution, { openModal: openModalTestExecution }] = useModal()
    const [registerExecutionResult, { openModal: openModalExecutionResult }] = useModal()
    const [registerInsCalculatedamount, { openModal: openModalInsCalculatedamount }] = useModal()
    const [registerTriggerFormulaModal, { openModal: openTriggerFormulaModal }] = useModal()
    const CalcuType = ref('') as any

    const Ex_result = ref('') as any //诊断结果
    const TemID = ref('') as any
    const TemName = ref('') as any
    const InsID = ref('') as any
    const InsName = ref('') as any
    const IsInstancesEnable = ref('') as any
    const InsExpression = ref('') as any
    const InsDes = ref('') as any
    const InsType = ref('') as any

    //触发条件 变量
    const TriggerType = ref() as any
    //---告警触发
    const DefaultTriggerFormula = ref([]) as any
    const SelectTriggerAlarm = ref([]) as any
    const SelectTriggeroptionsAlarm = ref([]) as any
    const SelectTriggerAlarm1 = ref([]) as any
    const SelectTriggeroptionsAlarm1 = ref([]) as any
    const SelectTriggeroptions = ref([]) as any
    const TriggerDelaySecond = ref('') as any
    function HandleTriggerFormula() {
      openTriggerFormulaModal(true)
    }
    let TriggerFormulastr = '' as any
    function TriggerFormulaSuccess(data) {
      TriggerFormulastr = ''
      if (data.length == 1) {
        TriggerFormulastr = `[${data[0].ID}]`
      } else {
        for (let i = 0; i < data.length; i++) {
          if (i != data.length - 1) {
            TriggerFormulastr += `[${data[i].ID}]${data[i].C3}`
          } else {
            TriggerFormulastr += `[${data[i].ID}]`
          }
        }
      }
    }
    function TriggerAlarmChange(value) {
      value.forEach((item) => {
        if (SelectTriggerAlarm1.value.includes(item)) {
          message.info({ content: '此量已在量选择(| |)存在', key: '1' })
          let index = SelectTriggerAlarm.value.indexOf(value)
          SelectTriggerAlarm.value.splice(index, 1)
        }
      })
    }
    function TriggerAlarmChange1(value) {
      value.forEach((item) => {
        if (SelectTriggerAlarm.value.includes(item)) {
          message.info({ content: '此量已在量选择(&&)存在', key: '1' })
          let index = SelectTriggerAlarm1.value.indexOf(item)
          SelectTriggerAlarm1.value.splice(index, 1)
        }
      })
    }
    // watch(
    //   ()=>SelectTriggeroptions.value,
    //   (data)=>{
    //     if(data.length > 0){
    //       SelectTriggeroptionsAlarm.value = data
    //       SelectTriggeroptionsAlarm1.value = data
    //     }else{
    //       SelectTriggeroptionsAlarm.value = []
    //       SelectTriggeroptionsAlarm1.value = []
    //     }
    //   },
    //   {deep:true}
    // )
    watch(
      () => SelectTriggerAlarm.value,
      (data) => {
        if (data.length > 0) {
          DefaultTriggerFormula.value = []
          if (SplitArr.length > 0) {
            for (let j = 0; j < data.length; j++) {
              for (let i = 0; i < SplitArr.length; i++) {
                if (data[j] == SplitArr[i]) {
                  DefaultTriggerFormula.value.push({
                    ID: SplitArr[i],
                    C1: SplitArr[i + 1] == '&&' ? true : false,
                    C2: SplitArr[i + 1] == '||' ? true : false,
                    C3: SplitArr[i + 1] || '&&',
                  })
                }
              }
            }
            SplitArr = []
          } else {
            TriggerFormulastr = ''
            for (let i = 0; i < data.length; i++) {
              DefaultTriggerFormula.value.push({
                ID: data[i],
                C1: true,
                C2: false,
                C3: '&&',
              })
              if (i == data.length - 1) {
                TriggerFormulastr += `[${data[i]}]`
              } else {
                TriggerFormulastr += `[${data[i]}]&&`
              }
            }
          }
        } else {
          SplitArr = []
        }
      },
      { deep: true }
    )
    //  watch(
    //   ()=>SelectTriggerAlarm1.value,
    //   (data)=>{
    //     if(data.length > 0){
    //       let YTJArr = [...SelectTriggerAlarm1.value]
    //       SelectTriggeroptionsAlarm.value = SelectTriggeroptions.value.filter((item)=>!YTJArr.includes(item.value))
    //     }else{
    //       SelectTriggeroptionsAlarm.value = SelectTriggeroptions.value
    //     }
    //   },
    //   {deep:true}
    // )

    //---时间间隔
    const TriggerInterval = ref('') as any
    //---定时触发
    const SelectTriggerTimed = ref() as any
    //选择月
    const SelectMonth = ref() as any
    const MonthSoption = ref([
      { value: '1', label: '1' },
      { value: '2', label: '2' },
      { value: '3', label: '3' },
      { value: '4', label: '4' },
      { value: '5', label: '5' },
      { value: '6', label: '6' },
      { value: '7', label: '7' },
      { value: '8', label: '8' },
      { value: '9', label: '9' },
      { value: '10', label: '10' },
      { value: '11', label: '11' },
      { value: '12', label: '12' },
    ])
    //选择日
    const Selectdaydata = ref() as any
    const DaySoption = ref([
      { value: '1', label: '1' },
      { value: '2', label: '2' },
      { value: '3', label: '3' },
      { value: '4', label: '4' },
      { value: '5', label: '5' },
      { value: '6', label: '6' },
      { value: '7', label: '7' },
      { value: '8', label: '8' },
      { value: '9', label: '9' },
      { value: '10', label: '10' },
      { value: '11', label: '11' },
      { value: '12', label: '12' },
      { value: '13', label: '13' },
      { value: '14', label: '14' },
      { value: '15', label: '15' },
      { value: '16', label: '16' },
      { value: '17', label: '17' },
      { value: '18', label: '18' },
      { value: '19', label: '19' },
      { value: '20', label: '21' },
      { value: '22', label: '22' },
      { value: '23', label: '24' },
      { value: '25', label: '25' },
      { value: '26', label: '26' },
      { value: '27', label: '27' },
      { value: '28', label: '28' },
      { value: '29', label: '29' },
      { value: '30', label: '30' },
      { value: '31', label: '31' },
    ])
    //选择时间
    const Timevalue = ref() as any
    //选择周
    const SelectWeek = ref() as any
    const Weekoption = ref([
      { value: '0', label: '周日' },
      { value: '1', label: '周一' },
      { value: '2', label: '周二' },
      { value: '3', label: '周三' },
      { value: '4', label: '周四' },
      { value: '5', label: '周五' },
      { value: '6', label: '周六' },
    ])

    //触发条件Table 需要定义4个tablecolum
    let TriggerColumnYear = [
      {
        title: '月',
        dataIndex: 'TriggerTimedMonth',
        ellipsis: true,
        align: 'center',
        resizable: true,
        width: 120,
      },
      {
        title: '日',
        dataIndex: 'TriggerTimedDay',
        ellipsis: true,
        align: 'center',
        resizable: true,
      },
      {
        title: '时间',
        dataIndex: 'TriggerTime',
        ellipsis: true,
        align: 'center',
        resizable: true,
      },
    ]
    let TriggerColumnMonth = [
      {
        title: '日',
        dataIndex: 'TriggerTimedDay',
        ellipsis: true,
        align: 'center',
        resizable: true,
      },
      {
        title: '时间',
        dataIndex: 'TriggerTime',
        ellipsis: true,
        align: 'center',
        resizable: true,
      },
    ]
    let TriggerColumnWeek = [
      {
        title: '周',
        dataIndex: 'TriggerTimedWeek',
        ellipsis: true,
        align: 'center',
        resizable: true,
      },
      {
        title: '时间',
        dataIndex: 'TriggerTime',
        ellipsis: true,
        align: 'center',
        resizable: true,
      },
    ]
    let TriggerColumnDay = [
      {
        title: '时间',
        dataIndex: 'TriggerTime',
        ellipsis: true,
        align: 'center',
        resizable: true,
      },
    ]
    let Record_TriggerdataYear = ref([]) as any
    let Record_TriggerdataMonth = ref([]) as any
    let Record_TriggerWeek = ref([]) as any
    let Record_TriggerDay = ref([]) as any

    const Table_TriggerData = ref([]) as any
    const Table_TriggerColumn = ref([]) as any
    const RecordTrigger = ref(null) as any
    watch(
      () => SelectTriggerTimed.value,
      (data) => {
        //更改表头
        SelectMonth.value = ''
        Selectdaydata.value = ''
        Timevalue.value = ''
        SelectWeek.value = ''
        Selectdaydata.value = ''
        if (data == 'TriggerTimedYearInfos') {
          Table_TriggerColumn.value = TriggerColumnYear
          Table_TriggerData.value = Record_TriggerdataYear.value
        } else if (data == 'TriggerTimedMonthInfos') {
          Table_TriggerColumn.value = TriggerColumnMonth
          Table_TriggerData.value = Record_TriggerdataMonth.value
        } else if (data == 'TriggerTimedWeekInfos') {
          Table_TriggerColumn.value = TriggerColumnWeek
          //Table_TriggerData.value = Record_TriggerWeek.value
          Table_TriggerData.value = []
          for (let i = 0; i < Record_TriggerWeek.value.length; i++) {
            Table_TriggerData.value.push({
              key: Record_TriggerWeek.value[i].key,
              TriggerTimedWeek: WeekoptionMap[Record_TriggerWeek.value[i].TriggerTimedWeek],
              TriggerTime: Record_TriggerWeek.value[i].TriggerTime,
            })
          }
        } else if (data == 'TriggerTimedDayInfos') {
          Table_TriggerColumn.value = TriggerColumnDay
          Table_TriggerData.value = Record_TriggerDay.value
        }
      },
      { deep: true }
    )
    const Table_TriggerTableClick = computed(() => (record) => {
      return {
        onContextmenu: (event) => {
          event.preventDefault()
          RecordTrigger.value = record
        },
      }
    })
    const IsAddTriggerType = ref('Add') as any
    function HandleTrigger(type) {
      if (type == 'Del') {
        if (SelectTriggerTimed.value == 'TriggerTimedYearInfos') {
          for (let i = 0; i < Record_TriggerdataYear.value.length; i++) {
            const { key } = Record_TriggerdataYear.value[i]
            if (key == RecordTrigger.value.key) {
              Record_TriggerdataYear.value.splice(i, 1)
              Table_TriggerData.value = Record_TriggerdataYear.value
              break
            }
          }
        } else if (SelectTriggerTimed.value == 'TriggerTimedMonthInfos') {
          for (let i = 0; i < Record_TriggerdataMonth.value.length; i++) {
            const { key } = Record_TriggerdataMonth.value[i]
            if (key == RecordTrigger.value.key) {
              Record_TriggerdataMonth.value.splice(i, 1)
              Table_TriggerData.value = Record_TriggerdataMonth.value
              break
            }
          }
        } else if (SelectTriggerTimed.value == 'TriggerTimedWeekInfos') {
          for (let i = 0; i < Record_TriggerWeek.value.length; i++) {
            const { key } = Record_TriggerWeek.value[i]
            if (key == RecordTrigger.value.key) {
              Record_TriggerWeek.value.splice(i, 1)
              Table_TriggerData.value = []
              for (let j = 0; j < Record_TriggerWeek.value.length; j++) {
                let item = Record_TriggerWeek.value[j]
                Table_TriggerData.value.push({
                  key: item.key,
                  TriggerTimedWeek: WeekoptionMap[item.TriggerTimedWeek],
                  TriggerTime: item.TriggerTime,
                })
              }
              break
            }
          }
        } else if (SelectTriggerTimed.value == 'TriggerTimedDayInfos') {
          for (let i = 0; i < Record_TriggerDay.value.length; i++) {
            const { key } = Record_TriggerDay.value[i]
            if (key == RecordTrigger.value.key) {
              Record_TriggerDay.value.splice(i, 1)
              Table_TriggerData.value = Record_TriggerDay.value
              break
            }
          }
        }
      } else {
        IsAddTriggerType.value = type
        if (SelectTriggerTimed.value == 'TriggerTimedYearInfos') {
          SelectMonth.value = RecordTrigger.value.TriggerTimedMonth
          Selectdaydata.value = RecordTrigger.value.TriggerTimedDay
          Timevalue.value = dayjs(RecordTrigger.value.TriggerTime, 'HH:mm')
        } else if (SelectTriggerTimed.value == 'TriggerTimedMonthInfos') {
          Selectdaydata.value = RecordTrigger.value.TriggerTimedDay
          Timevalue.value = dayjs(RecordTrigger.value.TriggerTime, 'HH:mm')
        } else if (SelectTriggerTimed.value == 'TriggerTimedWeekInfos') {
          SelectWeek.value = WeekoptionMap1[RecordTrigger.value.TriggerTimedWeek]
          Timevalue.value = dayjs(RecordTrigger.value.TriggerTime, 'HH:mm')
        } else if (SelectTriggerTimed.value == 'TriggerTimedDayInfos') {
          Timevalue.value = dayjs(RecordTrigger.value.TriggerTime, 'HH:mm')
        }
      }
    }
    //模板参数配置
    const IsShowParmModal = ref(false)
    const M_parmName = ref('') as any //变量名称
    const M_parmType = ref('ParamRealValue') as any //参数类型
    const M_parpmSelect = ref('') as any //参数选择
    const M_parmShuom = ref('') as any //参数说明  不显示
    const M_parmDes = ref('') as any //类型名称 不显示
    //记录模板参数个数  以及类型
    let Record_TemplateParamInfos = [] as any
    //记录根据模板参数已配置的参数

    //量配置
    const IsShowQcfg = ref(false) as any
    let resizeObserver = null as any
    const scrollY = ref(145)
    const RefTable = ref(null) as any
    const TableData = ref([]) as any
    const TableColumn = ref([
      {
        title: '变量名称',
        dataIndex: 'ParamName',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.ParamName.localeCompare(b.ParamName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '变量类型',
        dataIndex: 'ParamType',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.ParamType.localeCompare(b.ParamType),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '实例ID',
        dataIndex: 'CUQuantityID',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.CUQuantityID.join(',').localeCompare(b.CUQuantityID.join(',')),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
        customRender({ text }) {
          return text.join(',')
        }
      },
      {
        title: '实例名称',
        dataIndex: 'CUQuantityName',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.CUQuantityName.join(',').localeCompare(b.CUQuantityName.join(',')),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
        customRender({ text }) {
          return text.join(',')
        }
      },
      {
        title: '参数描述',
        dataIndex: 'Description',
        ellipsis: true,
        align: 'center',
        width: 1,
        resizable: true,
        sorter: {
          compare: (a, b) => a.Description.localeCompare(b.Description),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
    ])
    const Record_tableData = ref(null) as any
    const rightTableClick = computed(() => (record) => {
      return {
        onContextmenu: (event) => {
          event.preventDefault()
          Record_tableData.value = record
        },
        onClick: () => {
          Record_tableData.value = record
        },
      }
    })
    const isRowRelated = ref(true) as any
    const handleTableContextmenu = (event) => {
      const target = event.target
      if (target.closest('td')) {
        isRowRelated.value = true
      } else {
        isRowRelated.value = false
      }
      event.preventDefault()
      event.stopPropagation()
    }
    const ParamMap = {
      ParamRealValue: '采集量值',
      ParamRealValueArray: '采集量数组',
      ParamResData: '资源量值',
      ParamResDataArray: '资源量数组',
    } as any
    const ParamMap1 = {
      采集量值: 'ParamRealValue',
      采集量数组: 'ParamRealValueArray',
      资源量值: 'ParamResData',
      资源量数组: 'ParamResDataArray',
    } as any
    //逻辑表达式右侧参数table数据定义
    const R_ExpressionTableData = ref([]) as any
    const R_ExpressionTableColumn = ref([
      {
        title: '变量名称',
        dataIndex: 'ParamName',
        ellipsis: true,
        align: 'center',
        resizable: true,
        width: 120,
        sorter: {
          compare: (a, b) => a.ParamName.localeCompare(b.ParamName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '实例量ID',
        dataIndex: 'QID',
        ellipsis: true,
        align: 'center',
        resizable: true,

        sorter: {
          compare: (a, b) => a.QID.localeCompare(b.QID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '实例量名称',
        dataIndex: 'QName',
        ellipsis: true,
        align: 'center',
        resizable: true,
        width: 120,
        sorter: {
          compare: (a, b) => a.QName.localeCompare(b.QName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
    ])
    let R_ExpressionTableDataID = [] as any
    let RecordExdata = null as any
    const TablecustomRow = computed(() => (record) => {
      return {
        style: {
          color: 'white',
        },
        onContextmenu: (event) => {
          event.preventDefault()
          RecordExdata = record
        },
        onClick: () => {
          RecordExdata = record
        },
      }
    })
    function GoAmPage() {
      let IDs = {
        QuantityIDs: [RecordExdata.QID],
      }
      AMcfgStore.GetCameraQuantityInfosFormIDs(IDs)
        .then((resInfo) => {
          if (resInfo?.result.length == 0) {
            return
          }
          let Qingfo = resInfo?.result[0]
          let INFO = {
            QuantityLocationDescription: Qingfo.QuantityLocationDescription,
            QuantityID: Qingfo.QuantityID,
          }
          localStorage.setItem('QINFO', JSON.stringify(INFO))
          let path = '/aMconfig/' + encodeURIComponent(Qingfo.CUID) + '/' + encodeURIComponent(Qingfo.DeviceID)
          router.push(path)
        })
        .catch((err) => {
          ErrorHandle(err, '/ecu/getQuantityInfosFormIDs')
        })
    }
    function DeleteQuantity() {
      for (let i = 0; i < TableData.value.length; i++) {
        if (TableData.value[i].ParamName == RecordExdata.ParamName) {
          if (TableData.value[i].CUQuantityID.length == 1) {
            //如果该类型只有一个值则去掉整个子集
            TableData.value.splice(i, 1);
            break;
          } else {
            //如果不只有一个,则只移除该id和name等
            for (let k = 0; k < TableData.value[i].CUQuantityID.length; k++) {
              if (TableData.value[i].CUQuantityID[k] == RecordExdata.QID) {
                TableData.value[i].CUQuantityID.splice(k, 1);
                TableData.value[i].CUQuantityName.splice(k, 1);
                TableData.value[i].Qdata.splice(k, 1);
                TableData.value[i].TreeNodeIDs.splice(k, 1);
                break;
              }
            }
            break;
          }
        }
      }
      message.info("删除后需要保存!")
    }
    watch(
      () => TableData.value,
      (data) => {
        SelectTriggeroptions.value = []
        R_ExpressionTableData.value = []
        for (let i = 0; i < data.length; i++) {
          //|| data[i].ParamType == '资源量值'  // || data[i].ParamType == '资源量数组'
          if (data[i].ParamType == '采集量值' && data[i].CUQuantityID) {
            if (data[i].CUQuantityID[0]) {
              SelectTriggeroptions.value.push({
                value: data[i].CUQuantityID[0],
                label: `[${data[i].CUQuantityID[0]}${data[i].CUQuantityName[0]}]`,
              })
              R_ExpressionTableData.value.push({
                ParamName: data[i].ParamName,
                QID: data[i].CUQuantityID[0],
                QName: data[i].CUQuantityName[0],
              })
            }
          } else if (data[i].ParamType == '采集量数组' && data[i].CUQuantityID) {
            const arrCUQuantityID = data[i].CUQuantityID
            const arrCUQuantityName = data[i].CUQuantityName
            for (let j = 0; j < arrCUQuantityID.length; j++) {
              if (arrCUQuantityID[j]) {
                SelectTriggeroptions.value.push({
                  value: arrCUQuantityID[j],
                  label: `[${arrCUQuantityID[j]}${arrCUQuantityName[j]}]`,
                })
                R_ExpressionTableData.value.push({
                  ParamName: data[i].ParamName,
                  QID: arrCUQuantityID[j],
                  QName: arrCUQuantityName[j],
                })
              }
            }
          }
        }
      },
      { deep: true }
    )
    let InsNameArr = [] as any
    function handleShow(visible) {
      if (visible) {
        InsNameArr = []
        ClearVariable()
        if (props.C_insInfo[0] == 'Add') {
          CZ_type.value = 'Add'
          InitInsID()
        } else if (props.C_insInfo[0] == 'Edit') {
          CZ_type.value = 'Edit'
        }
        InitInfo(props.C_insInfo[0])
        nextTick(() => {
          resizeObserver = new ResizeObserver((entries) => {
            const { width, height } = entries[0].contentRect
            scrollY.value = height
          })
          resizeObserver.observe(RefTable.value)
        })
        CountInsName()
      } else {
        resizeObserver.disconnect()
        // 如果点击了将模版存为实例 没有点击保存就 把实例计算量重新设置回去
        if (ISQRTemToIn && !Istjclick) {
          epolicyStore.SetInsCalculData(RecordOldInsCalculData)
        }
      }
    }
    function CountInsName() {
      if (props.C_insInfo[0] == 'Add') {
        InsNameArr = epolicyStore.GetInstancesInfos.map((item) => item.InstancesName)
      } else {
        InsNameArr = epolicyStore.GetInstancesInfos.map((item) => item.InstancesName).filter(
          (item) => item !== InsName.value
        )
      }
    }
    //清空变量
    function ClearVariable() {
      TriggerFormulastr = ''
      Ex_result.value = ''
      InsDes.value = ''
      //清空以及复原页面所有变量
      R_ExpressionTableData.value = []
      R_ExpressionTableDataID = []
      InsExpression.value = ''
      TableData.value = []
      IsShowParmModal.value = false
      IsShowQcfg.value = false
      //清空触发条件的变量
      TriggerType.value = ''
      IsAddTriggerType.value = 'Add'
      SelectTriggerAlarm.value = []
      SelectTriggerAlarm1.value = []
      TriggerDelaySecond.value = ''
      TriggerInterval.value = ''
      SelectTriggerTimed.value = ''
      SelectMonth.value = ''
      Selectdaydata.value = ''
      Timevalue.value = ''
      SelectWeek.value = ''
      Selectdaydata.value = ''
      Record_TriggerdataYear.value = []
      Record_TriggerdataMonth.value = []
      Record_TriggerWeek.value = []
      Record_TriggerDay.value = []
      Table_TriggerData.value = []
      stateQfgTable.selectedRowKeys = []
    }
    function InitInsID() {
      let ID = [] as any
      for (let i = 0; i < 1000; i++) {
        if (i < 10) {
          ID.push('000' + i)
        } else if (i < 100) {
          ID.push('00' + i)
        } else {
          ID.push('0' + i)
        }
        if (i == 999) {
          let InsInfos = epolicyStore.GetInstancesInfos
          let InstancesID = InsInfos.map((item) => item.InstancesID)
          InsID.value = findFirstMissing(ID, InstancesID)
        }
      }
    }

    function InitInfo(type) {
      /**
       * 添加传过来的是模板ID 实例参数使用模板参数
       * 表达式使用模板表达式 计算量使用模板计算量
       */
      if (type == 'Add') {
        InsName.value = ''
        TriggerType.value = 'TriggerAlarm' //默认值
        TriggerInterval.value = '1' //默认值
        IsInstancesEnable.value = 'true'
        SelectTriggerAlarm.value = []
        SelectTriggerAlarm1.value = []
        let temInfos = epolicyStore.GetTemInfos.filter(
          (item) => item.TemplateID == props.C_insInfo[1]
        )
        TemID.value = temInfos[0].TemplateID
        TemName.value = temInfos[0].TemplateName
        InsType.value = temInfos[0].TemplateType
        if (InsType.value == 'COMPUTED') {
          TriggerType.value = 'TriggerInterval'
        }
        InsExpression.value = temInfos[0].Expression
        // InsName.value = TemName.value + "实例";
        // InsDes.value = temInfos[0].Description;
        Record_TemplateParamInfos = temInfos[0].TemplateParamInfos
        CalcuType.value = ['Add', TemID.value, InsID.value]
      } else if (type == 'Edit') {
        //传过来的是实例ID  编辑需要 模板ID和实例ID
        let InsInfo = epolicyStore.GetInstancesInfos.filter(
          (item) => item.InstancesID == props.C_insInfo[1]
        )
        InsID.value = InsInfo[0].InstancesID
        InsName.value = InsInfo[0].InstancesName
        IsInstancesEnable.value = InEnable[InsInfo[0].InstancesEnable]
        InsExpression.value = InsInfo[0].Expression
        InsDes.value = InsInfo[0].Description
        InsType.value = InsInfo[0].InstancesType
        FillTriggerInfo(InsInfo[0])
        FillTableData(InsInfo[0])
        let temInfos = epolicyStore.GetTemInfos.filter(
          (item) => item.TemplateID == InsInfo[0].TemplateID
        )
        TemID.value = temInfos[0].TemplateID
        TemName.value = temInfos[0].TemplateName
        CalcuType.value = ['edit', TemID.value, InsID.value]
      }
    }
    watch(
      () => TriggerType.value,
      (data) => {
        if (data == 'TriggerTimed') {
          !SelectTriggerTimed.value && (SelectTriggerTimed.value = 'TriggerTimedDayInfos')
        }
      },
      { deep: true }
    )
    //填充触发条件数据
    let SplitArr = [] as any
    function FillTriggerInfo(data) {
      TriggerType.value = data.TriggerConditionInfo.TriggerType
      if (TriggerType.value == 'TriggerInterval') {
        TriggerInterval.value =
          parseInt(data.TriggerConditionInfo.TriggerIntervalInfo.IntervalSeconds / 60) || ''
      } else if (TriggerType.value == 'TriggerAlarm') {
        SelectTriggerAlarm.value = data.TriggerConditionInfo.TriggerAlarmInfo.CUQuantityIDs
        TriggerDelaySecond.value = data.TriggerConditionInfo.TriggerAlarmInfo.TriggerDelaySecond
        if (data.TriggerConditionInfo.TriggerAlarmInfo.TriggerFormula == '') {
          SplitArr = []
        } else {
          TriggerFormulastr = data.TriggerConditionInfo.TriggerAlarmInfo.TriggerFormula
          SplitArr = data.TriggerConditionInfo.TriggerAlarmInfo.TriggerFormula.split(
            /(?=[&|]{2})|(?<=[&|]{2})/
          ).map((part) => part.replace(/[\[\]]/g, ''))
        }
      } else if (TriggerType.value == 'TriggerTimed') {
        //定时触发
        //SelectTriggerTimed.value =  data.TriggerConditionInfo.TriggerTimedInfo
        FillTriggerInfoTriggerTimed(data.TriggerConditionInfo.TriggerTimedInfo)
      } else if (TriggerType.value == 'TriggerManual') {
        //手动触发不用填充
      }
    }
    //填充触发条件里面的 定时触发条件
    let ISselectTriggerTimed = true
    function FillTriggerInfoTriggerTimed(TriggerTimedInfo) {
      //默认填充年触发
      ISselectTriggerTimed = true
      Record_TriggerdataYear.value = []
      Record_TriggerdataMonth.value = []
      Record_TriggerWeek.value = []
      Record_TriggerDay.value = []
      if (
        TriggerTimedInfo.TriggerTimedYearInfos != undefined &&
        TriggerTimedInfo.TriggerTimedYearInfos.length > 0
      ) {
        let TriggerTimedYearInfos = TriggerTimedInfo.TriggerTimedYearInfos
        for (let i = 0; i < TriggerTimedYearInfos.length; i++) {
          const { TriggerTimedMonth, TriggerTimedDay, TriggerTime } = TriggerTimedYearInfos[i]
          Record_TriggerdataYear.value.push({
            TriggerTimedMonth,
            TriggerTimedDay,
            TriggerTime,
            key: uuidv4(),
          })
        }
        SelectTriggerTimed.value = 'TriggerTimedYearInfos'
        ISselectTriggerTimed = false
      }
      if (
        TriggerTimedInfo.TriggerTimedMonthInfos != undefined &&
        TriggerTimedInfo.TriggerTimedMonthInfos.length > 0
      ) {
        let TriggerTimedMonthInfos = TriggerTimedInfo.TriggerTimedMonthInfos
        for (let i = 0; i < TriggerTimedMonthInfos.length; i++) {
          const { TriggerTimedDay, TriggerTime } = TriggerTimedMonthInfos[i]
          Record_TriggerdataMonth.value.push({ TriggerTimedDay, TriggerTime, key: uuidv4() })
        }
        if (ISselectTriggerTimed) {
          //等于false
          ISselectTriggerTimed = false
          SelectTriggerTimed.value = 'TriggerTimedMonthInfos'
        }
      }
      if (
        TriggerTimedInfo.TriggerTimedDayInfos != undefined &&
        TriggerTimedInfo.TriggerTimedDayInfos.length > 0
      ) {
        //TriggerTimedDayInfos
        let TriggerTimedDayInfos = TriggerTimedInfo.TriggerTimedDayInfos
        for (let i = 0; i < TriggerTimedDayInfos.length; i++) {
          const { TriggerTime } = TriggerTimedDayInfos[i]
          Record_TriggerDay.value.push({ TriggerTime, key: uuidv4() })
        }
        if (ISselectTriggerTimed) {
          //等于false
          ISselectTriggerTimed = false
          SelectTriggerTimed.value = 'TriggerTimedDayInfos'
        }
      }
      if (
        TriggerTimedInfo.TriggerTimedWeekInfos != undefined &&
        TriggerTimedInfo.TriggerTimedWeekInfos.length > 0
      ) {
        let TriggerTimedWeekInfos = TriggerTimedInfo.TriggerTimedWeekInfos
        for (let i = 0; i < TriggerTimedWeekInfos.length; i++) {
          const { TriggerTimedWeek, TriggerTime } = TriggerTimedWeekInfos[i]
          Record_TriggerWeek.value.push({ TriggerTimedWeek, TriggerTime, key: uuidv4() })
        }
        if (ISselectTriggerTimed) {
          //等于false
          ISselectTriggerTimed = false
          SelectTriggerTimed.value = 'TriggerTimedWeekInfos'
        }
      }
      //默认先 填充年触发
      // Table_TriggerColumn.value = TriggerColumnYear
      // Table_TriggerData.value = Record_TriggerdataYear.value
    }
    function findFirstMissing(arr1, arr2) {
      for (let i = 0; i < arr1.length; i++) {
        if (!arr2.includes(arr1[i])) {
          return arr1[i]
        }
      }
      return null // 如果没有找到缺失的元素，则返回 null
    }
    //编辑的时候填充变量列表
    function FillTableData(data) {
      let InstancesParamInfos = data.InstancesParamInfos
      for (let i = 0; i < InstancesParamInfos.length; i++) {
        if (InstancesParamInfos[i].ParamType == 'ParamRealValue') {
          TableData.value.push({
            key: uuidv4(),
            ParamName: InstancesParamInfos[i].ParamName,
            ParamType: ParamMap[InstancesParamInfos[i].ParamType],
            CUQuantityID: [InstancesParamInfos[i].ParamValue.RealData.CUQuantityID],
            CUQuantityName: [InstancesParamInfos[i].ParamValue.RealData.CUQuantityName],
            TreeNodeIDs: [InstancesParamInfos[i].ParamValue.RealData.TreeNodeID],
            DataSetID:
              InstancesParamInfos[i].ParamValue.RealData.DataSetID ||
              localStorage.getItem('DataSetID'),
            Description: InstancesParamInfos[i].Description, //[InstancesParamInfos[i].Description],
            Qdata: [
              {
                DataSetID:
                  InstancesParamInfos[i].ParamValue.RealData.DataSetID ||
                  localStorage.getItem('DataSetID'),
                QID: InstancesParamInfos[i].ParamValue.RealData.CUQuantityID,
                TreeNodeID: InstancesParamInfos[i].ParamValue.RealData.TreeNodeID,
                SelectTreeName: InstancesParamInfos[i].ParamValue.RealData.CUQuantityName,
              },
            ],
          })
        } else if (InstancesParamInfos[i].ParamType == 'ParamRealValueArray') {
          let CUQuantityIDS = [] as any
          let CUQuantityNameS = [] as any
          let TreeNodeIDs = [] as any
          let Qdata = [] as any
          if (InstancesParamInfos[i].ParamValue?.RealDataArray?.length > 0) {
            for (let j = 0; j < InstancesParamInfos[i].ParamValue.RealDataArray.length; j++) {
              CUQuantityIDS.push(InstancesParamInfos[i].ParamValue.RealDataArray[j].CUQuantityID)
              CUQuantityNameS.push(
                InstancesParamInfos[i].ParamValue.RealDataArray[j].CUQuantityName
              )
              TreeNodeIDs.push(InstancesParamInfos[i].ParamValue.RealDataArray[j].TreeNodeID)
              Qdata.push({
                DataSetID:
                  InstancesParamInfos[i].ParamValue.RealDataArray[j].DataSetID ||
                  localStorage.getItem('DataSetID'),
                QID: InstancesParamInfos[i].ParamValue.RealDataArray[j].CUQuantityID,
                TreeNodeID: InstancesParamInfos[i].ParamValue.RealDataArray[j].TreeNodeID,
                SelectTreeName: InstancesParamInfos[i].ParamValue.RealDataArray[j].CUQuantityName,
              })
            }
            TableData.value.push({
              key: uuidv4(),
              ParamName: InstancesParamInfos[i].ParamName,
              ParamType: ParamMap[InstancesParamInfos[i].ParamType],
              CUQuantityID: CUQuantityIDS,
              CUQuantityName: CUQuantityNameS,
              TreeNodeIDs: TreeNodeIDs,
              DataSetID:
                InstancesParamInfos[i].ParamValue.RealDataArray[0].DataSetID ||
                localStorage.getItem('DataSetID'),
              Description: InstancesParamInfos[i].Description,
              Qdata,
            })
          } else {
            Qdata.push({
              DataSetID: localStorage.getItem('DataSetID'),
              QID: '',
              TreeNodeID: '',
              SelectTreeName: '',
            })
            TableData.value.push({
              key: uuidv4(),
              ParamName: InstancesParamInfos[i].ParamName,
              ParamType: ParamMap[InstancesParamInfos[i].ParamType],
              CUQuantityID: [],
              CUQuantityName: [],
              TreeNodeIDs: [],
              DataSetID: localStorage.getItem('DataSetID'),
              Description: InstancesParamInfos[i].Description,
              Qdata,
            })
          }
        } else if (InstancesParamInfos[i].ParamType == 'ParamResData') {
          let CUQuantityIDS = [] as any
          let str = '' as any
          if (InstancesParamInfos[i].ParamValue?.TreeNodeResData?.TreeNodeResName !== '') {
            str += `[${InstancesParamInfos[i].ParamValue?.TreeNodeResData?.TreeNodeResName}]`
          }
          if (InstancesParamInfos[i].ParamValue?.TreeNodeResData?.TreeNodeResPath !== '') {
            str += `[${[InstancesParamInfos[i].ParamValue?.TreeNodeResData?.TreeNodeResPath]}]`
          }
          CUQuantityIDS = [str]
          TableData.value.push({
            key: uuidv4(),
            ParamName: InstancesParamInfos[i].ParamName,
            ParamType: ParamMap[InstancesParamInfos[i].ParamType],
            Description: InstancesParamInfos[i].Description,
            //`${InstancesParamInfos[i].ParamValue.TreeNodeResData.DataSetID}${InstancesParamInfos[i].ParamValue.TreeNodeResData.TreeNodeID}${InstancesParamInfos[i].ParamValue.TreeNodeResData.TreeNodeResPath}`
            CUQuantityID: CUQuantityIDS,
            CUQuantityName: CUQuantityIDS || [],
            DataSetID:
              InstancesParamInfos[i].ParamValue?.TreeNodeResData?.DataSetID ||
              localStorage.getItem('DataSetID'),
            TreeNodeIDs: [InstancesParamInfos[i].ParamValue?.TreeNodeResData?.TreeNodeID] || [],
            TreeNodeResName:
              [InstancesParamInfos[i].ParamValue?.TreeNodeResData?.TreeNodeResName] || [],
            TreeNodeResPath:
              [InstancesParamInfos[i].ParamValue?.TreeNodeResData?.TreeNodeResPath] || [],
            Qdata: [
              {
                DataSetID:
                  InstancesParamInfos[i].ParamValue?.TreeNodeResData?.DataSetID ||
                  localStorage.getItem('DataSetID'),
                QID: CUQuantityIDS,
                TreeNodeID: InstancesParamInfos[i].ParamValue?.TreeNodeResData?.TreeNodeID,
                SelectTreeName: CUQuantityIDS,
              },
            ],
          })
        } else if (InstancesParamInfos[i].ParamType == 'ParamResDataArray') {
          let DataSetID = '' as any
          let TreeNodeIDs = [] as any
          let TreeNodeResName = [] as any
          let TreeNodeResPath = [] as any
          let CUQuantityIDS = [] as any
          let Qdata = [] as any
          if (InstancesParamInfos[i].ParamValue?.TreeNodeResDataArray?.length > 0) {
            for (
              let j = 0;
              j < InstancesParamInfos[i].ParamValue.TreeNodeResDataArray.length;
              j++
            ) {
              if (
                InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].DataSetID != undefined
              ) {
                DataSetID =
                  InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].DataSetID ||
                  localStorage.getItem('DataSetID')
              }
              if (
                InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].TreeNodeID != undefined
              ) {
                TreeNodeIDs.push(
                  InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].TreeNodeID
                )
              }
              CUQuantityIDS.push(
                `[${[
                  InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].TreeNodeResName,
                ]}][${[
                  InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].TreeNodeResPath,
                ]}]`
              )
              TreeNodeResName.push(
                InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].TreeNodeResName
              )
              TreeNodeResPath.push(
                InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].TreeNodeResPath
              )
              Qdata.push({
                DataSetID:
                  InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].DataSetID ||
                  localStorage.getItem('DataSetID'),
                QID: `[${[
                  InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].TreeNodeResName,
                ]}][${[
                  InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].TreeNodeResPath,
                ]}]`,
                TreeNodeID: InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].TreeNodeID,
                SelectTreeName: `[${[
                  InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].TreeNodeResName,
                ]}][${[
                  InstancesParamInfos[i].ParamValue.TreeNodeResDataArray[j].TreeNodeResPath,
                ]}]`,
              })
            }
            TableData.value.push({
              key: uuidv4(),
              ParamName: InstancesParamInfos[i].ParamName,
              ParamType: ParamMap[InstancesParamInfos[i].ParamType],
              Description: InstancesParamInfos[i].Description,
              CUQuantityID: CUQuantityIDS || [],
              CUQuantityName: CUQuantityIDS || [],
              DataSetID: DataSetID || localStorage.getItem('DataSetID'),
              TreeNodeIDs: TreeNodeIDs || [],
              TreeNodeResName: TreeNodeResName || [],
              TreeNodeResPath: TreeNodeResPath || [],
              Qdata,
            })
          } else {
            Qdata.push({
              DataSetID: localStorage.getItem('DataSetID'),
              QID: '',
              TreeNodeID: '',
              SelectTreeName: '',
            })
            TableData.value.push({
              key: uuidv4(),
              ParamName: InstancesParamInfos[i].ParamName,
              ParamType: ParamMap[InstancesParamInfos[i].ParamType],
              Description: InstancesParamInfos[i].Description,
              CUQuantityID: CUQuantityIDS || [],
              CUQuantityName: CUQuantityIDS || [],
              DataSetID: localStorage.getItem('DataSetID'),
              TreeNodeIDs: TreeNodeIDs || [],
              TreeNodeResName: TreeNodeResName || [],
              TreeNodeResPath: TreeNodeResPath || [],
              Qdata,
            })
          }
        }
      }
    }
    //添加参数
    const O_type = ref('Add') // 操作类型
    function AddParam() {
      RecordQfg_tableData = []
      if (Record_TemplateParamInfos.length > 0) {
        M_parmName.value = Record_TemplateParamInfos[0].ParamName
        M_parmType.value = Record_TemplateParamInfos[0].ParamType
        M_parmShuom.value = Record_TemplateParamInfos[0].Description
        M_parmDes.value = ''
        M_parpmSelect.value = ''
      } else {
        M_parmName.value = ''
        M_parmType.value = 'ParamRealValue'
        M_parmDes.value = ''
        M_parpmSelect.value = ''
        M_parmShuom.value = ''
      }

      O_type.value = 'Add'
      IsShowParmModal.value = true
    }
    let SelectQID = [] as any
    let SelectZYQID = [] as any
    let SelectTID = [] as any
    function EditParam() {
      SelectQID = []
      SelectZYQID = []
      SelectTID = []

      RecordQfg_tableData = []
      stateQfgTable.selectedRowKeys = []

      RecordQfgZY_tableData = []
      stateQfgZYTable.selectedRowKeys = []

      M_parmName.value = Record_tableData.value.ParamName
      M_parmType.value = ParamMap1[Record_tableData.value.ParamType]
      M_parpmSelect.value = Record_tableData.value.CUQuantityName
      M_parmDes.value = Record_tableData.value.CUQuantityName //不显示
      M_parmShuom.value = Record_tableData.value.Description //不显示

      O_type.value = 'Edit'
      IsShowParmModal.value = true
      if (Record_tableData.value.ParamType == '采集量值') {
        SelectQID = Record_tableData.value.CUQuantityID
        SelectTID = Record_tableData.value.TreeNodeIDs
      } else if (Record_tableData.value.ParamType == '采集量数组') {
        SelectQID = Record_tableData.value.CUQuantityID
        SelectTID = Record_tableData.value.TreeNodeIDs
      } else if (Record_tableData.value.ParamType == '资源量值') {
        SelectZYQID = Record_tableData.value.CUQuantityID
        SelectTID = Record_tableData.value.TreeNodeIDs
      } else if (Record_tableData.value.ParamType == '资源量数组') {
        SelectZYQID = Record_tableData.value.CUQuantityID
        SelectTID = Record_tableData.value.TreeNodeIDs
      }
    }
    function DelParam() {
      for (let i = 0; i < TableData.value.length; i++) {
        if (TableData.value[i].key == Record_tableData.value.key) {
          TableData.value.splice(i, 1)
          break
        }
      }
    }
    //CUQuantityName == Record_tableData.value.Description === M_parpmSelect.value ===  SelectTreeName
    //实例参数配置
    function cleanVariable() {
      M_parpmSelect.value = ''
      RecordQfgZY_tableData = []
      RecordQfg_tableData = []
      if (M_parmType.value == 'ParamRealValue') {
        Record_tableData.value.CUQuantityID = []
        Record_tableData.value.CUQuantityName = []
        Record_tableData.value.TreeNodeIDs = []
        Record_tableData.value.Qdata = []
      } else if (M_parmType.value == 'ParamRealValueArray') {
        Record_tableData.value.CUQuantityID = []
        Record_tableData.value.CUQuantityName = []
        Record_tableData.value.TreeNodeIDs = []
        Record_tableData.value.Qdata = []
      } else if (M_parmType.value == 'ParamResData') {
        Record_tableData.value.CUQuantityID = []
        Record_tableData.value.CUQuantityName = []
        Record_tableData.value.TreeNodeIDs = []
        Record_tableData.value.TreeNodeResName = []
        Record_tableData.value.TreeNodeResPath = []
        Record_tableData.value.Qdata = RecordQfgZY_tableData
      } else if (M_parmType.value == 'ParamResDataArray') {
        Record_tableData.value.CUQuantityID = []
        Record_tableData.value.CUQuantityName = []
        //Record_tableData.value.DataSetID = DataSetIDS
        Record_tableData.value.TreeNodeIDs = []
        Record_tableData.value.TreeNodeResName = []
        Record_tableData.value.TreeNodeResPath = []
        Record_tableData.value.Qdata = []
      }
    }
    function ParmModal(type) {
      if (type == 'ok') {
        if (O_type.value == 'Edit') {
          if (M_parmType.value == 'ParamRealValue') {
            if (RecordQfg_tableData.length != 0) {
              Record_tableData.value.CUQuantityID = [RecordQfg_tableData[0].QID]
              Record_tableData.value.CUQuantityName = [RecordQfg_tableData[0].SelectTreeName]
              Record_tableData.value.TreeNodeIDs = [RecordQfg_tableData[0].TreeNodeID]
              Record_tableData.value.Qdata = RecordQfg_tableData
            }
            IsShowParmModal.value = false
          } else if (M_parmType.value == 'ParamRealValueArray') {
            let CUQuantityIDS = [] as any
            let CUQuantityNameS = [] as any
            let TreeNodeIDs = [] as any
            RecordQfg_tableData = RecordQfg_tableData.filter((item) => item.QID !== '')
            for (let i = 0; i < RecordQfg_tableData.length; i++) {
              CUQuantityIDS.push(RecordQfg_tableData[i].QID)
              CUQuantityNameS.push(RecordQfg_tableData[i].SelectTreeName)
              TreeNodeIDs.push(RecordQfg_tableData[i].TreeNodeID)
            }
            if (RecordQfg_tableData.length != 0) {
              Record_tableData.value.CUQuantityID = CUQuantityIDS
              Record_tableData.value.CUQuantityName = CUQuantityNameS
              Record_tableData.value.TreeNodeIDs = TreeNodeIDs
              Record_tableData.value.Qdata = RecordQfg_tableData
            }
            IsShowParmModal.value = false
          } else if (M_parmType.value == 'ParamResData') {
            if (RecordQfgZY_tableData.length != 0) {
              Record_tableData.value.CUQuantityID = [RecordQfgZY_tableData[0].SelectTreeName]
              Record_tableData.value.CUQuantityName = [RecordQfgZY_tableData[0].SelectTreeName]
              Record_tableData.value.TreeNodeIDs = [RecordQfgZY_tableData[0].TreeNodeID]
              Record_tableData.value.TreeNodeResName = [RecordQfgZY_tableData[0].TreeNodeResName]
              Record_tableData.value.TreeNodeResPath = [RecordQfgZY_tableData[0].TreeNodeResPath]
              Record_tableData.value.Qdata = RecordQfgZY_tableData
            }
            IsShowParmModal.value = false
          } else if (M_parmType.value == 'ParamResDataArray') {
            let CUQuantityIDS = [] as any
            let CUQuantityNameS = [] as any
            let DataSetIDS = [] as any
            let TreeNodeIDS = [] as any
            let TreeNodeResNameS = [] as any
            let TreeNodeResPathS = [] as any
            RecordQfgZY_tableData = RecordQfgZY_tableData.filter((item) => item.QID !== '')
            for (let i = 0; i < RecordQfgZY_tableData.length; i++) {
              CUQuantityIDS.push(RecordQfgZY_tableData[i].SelectTreeName)
              CUQuantityNameS.push(RecordQfgZY_tableData[i].SelectTreeName)
              DataSetIDS.push(RecordQfgZY_tableData[i].DataSetID)
              TreeNodeIDS.push(RecordQfgZY_tableData[i].TreeNodeID)
              TreeNodeResNameS.push(RecordQfgZY_tableData[i].TreeNodeResName)
              TreeNodeResPathS.push(RecordQfgZY_tableData[i].TreeNodeResPath)
            }
            if (RecordQfgZY_tableData.length != 0) {
              Record_tableData.value.CUQuantityID = CUQuantityIDS
              Record_tableData.value.CUQuantityName = CUQuantityNameS
              //Record_tableData.value.DataSetID = DataSetIDS
              Record_tableData.value.TreeNodeIDs = TreeNodeIDS
              Record_tableData.value.TreeNodeResName = TreeNodeResNameS
              Record_tableData.value.TreeNodeResPath = TreeNodeResPathS
              Record_tableData.value.Qdata = RecordQfgZY_tableData
            }
            IsShowParmModal.value = false
          }
        }
      } else if (type == 'canl') {
        Modal.confirm({
          title: '确认取消吗？',
          class: 'tips-modal',
          onOk() {
            IsShowParmModal.value = false
          },
        })
      }
    }
    //量配置
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    const AMcfgStore = AmcfgStore()
    const QcgTreedata = ref([]) as any
    const selectedKeys = ref([]) as any
    const expandedKeys = ref([]) as any
    let RecordQfgTreenode = null as any
    //量值table数据定义
    const stateQfgTable = reactive<{
      selectedRowKeys: Key[]
    }>({
      selectedRowKeys: [],
    })
    let RecordAllQfgTableData = [] as any
    const Shaixaun = ref('') as any
    const QfgTableData = ref([]) as any
    const QfgTableColumn = ref([
      {
        title: '量信息',
        dataIndex: 'QInfo',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QInfo.localeCompare(b.QInfo),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
    ])
    let RecordQfg_tableData = [] as any
    const rightQfgTableClick = computed(() => (record) => {
      return {
        style: {
          color: 'white',
        },
        // onContextmenu: (event) => {
        //   event.preventDefault();
        //   Record_tableData.value = record
        //   selectQfgRow(record,2)
        // },
        onClick: () => {
          //RecordQfg_tableData = record
          selectQfgRow(record, 1)
        },
      }
    })
    function selectQfgRow(record, e) {
      //单选
      if (M_parmType.value == 'ParamRealValue') {
        if (stateQfgTable.selectedRowKeys[0] == record.key) {
          stateQfgTable.selectedRowKeys = []
          RecordQfg_tableData = []
        } else {
          stateQfgTable.selectedRowKeys = [record.key]
          RecordQfg_tableData = [record]
        }
      }
    }
    const rowQfgSelectionTable = computed(() => {
      return {
        hideSelectAll: true,
        columnWidth: 80,
        selectedRowKeys: stateQfgTable.selectedRowKeys,
        onChange: (selectedRowKeys, record) => {
          if (M_parmType.value == 'ParamRealValue') {
            if (record.length > 0) {
              RecordQfg_tableData = [record[record.length - 1]]
              stateQfgTable.selectedRowKeys = [record[record.length - 1].key]
            } else {
              RecordQfg_tableData = []
              stateQfgTable.selectedRowKeys = []
            }
          } else if (M_parmType.value == 'ParamRealValueArray') {
            //不能直接为空  会导致上一次选的丢失RecordQfg_tableData = []
            if (RecordQfg_tableData.length > 0) {
              //删除和record里面不存在的量 必须是同一个树节点下面的才可以删除
              let QID = record.map((item) => item.QID)
              for (let i = 0; i < RecordQfg_tableData.length; i++) {
                if (
                  !QID.includes(RecordQfg_tableData[i].QID) &&
                  RecordQfg_tableData[i].TreeNodeID == RecordQfgTreenode.key
                ) {
                  RecordQfg_tableData.splice(i, 1)
                  i--
                }
              }
            }
            for (let i = 0; i < record.length; i++) {
              RecordQfg_tableData.push(record[i])
            }
            //对象去重
            const map = new Map()
            RecordQfg_tableData = RecordQfg_tableData.filter(
              (v) => !map.has(v.QID) && map.set(v.QID, v)
            )
            stateQfgTable.selectedRowKeys = selectedRowKeys
          }
        },
      }
    })
    function ShaixaunQfgTable() {
      if (Shaixaun.value == '') {
        QfgTableData.value = RecordAllQfgTableData
      } else {
        QfgTableData.value = RecordAllQfgTableData.filter(
          (item) => item.QInfo.indexOf(Shaixaun.value) !== -1
        )
      }
    }
    //台账资源数据定义
    const stateQfgZYTable = reactive<{
      selectedRowKeys: Key[]
    }>({
      selectedRowKeys: [],
    })
    let RecordAllQfgZYTableData = [] as any //资源台账数据
    const QfgZYTableData = ref([]) as any
    const QfgZYTableColumn = ref([
      {
        title: '资源信息',
        dataIndex: 'ZYInfo',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.ZYInfo.localeCompare(b.ZYInfo),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '资源信息',
        dataIndex: 'ZYvalue',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.ZYvalue.localeCompare(b.ZYvalue),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
    ])
    let RecordQfgZY_tableData = [] as any
    const rightQfgZYTableClick = computed(() => (record) => {
      return {
        style: {
          color: 'white',
        },
        onClick: () => {
          selectQfgZYRow(record, 1)
        },
      }
    })
    function selectQfgZYRow(record, e) {
      //单选
      if (M_parmType.value == 'ParamResData') {
        //当数据类型为资源量值的时候
        if (stateQfgZYTable.selectedRowKeys[0] == record.key) {
          stateQfgZYTable.selectedRowKeys = []
          RecordQfgZY_tableData = []
        } else {
          stateQfgZYTable.selectedRowKeys = [record.key]
          RecordQfgZY_tableData = [record]
        }
      }
      //多选只能通过前面的勾来选中
    }
    const rowQfgZYSelectionTable = computed(() => {
      return {
        hideSelectAll: true,
        columnWidth: 80,
        selectedRowKeys: stateQfgZYTable.selectedRowKeys,
        onChange: (selectedRowKeys, record) => {
          if (M_parmType.value == 'ParamResData') {
            if (record.length > 0) {
              RecordQfgZY_tableData = [record[record.length - 1]]
              stateQfgZYTable.selectedRowKeys = [record[record.length - 1].key]
            } else {
              RecordQfgZY_tableData = []
              stateQfgZYTable.selectedRowKeys = []
            }
          } else if (M_parmType.value == 'ParamResDataArray') {
            if (RecordQfgZY_tableData.length > 0) {
              //删除和record里面不存在的量（取消选中） 必须是同一个树节点下面的才可以删除
              let QID = record.map((item) => item.QID)
              for (let i = 0; i < RecordQfgZY_tableData.length; i++) {
                if (
                  !QID.includes(RecordQfgZY_tableData[i].QID) &&
                  RecordQfgZY_tableData[i].TreeNodeID == RecordQfgTreenode.key
                ) {
                  RecordQfgZY_tableData.splice(i, 1)
                  i--
                }
              }
            }
            for (let i = 0; i < record.length; i++) {
              RecordQfgZY_tableData.push(record[i])
            }
            //对象去重
            const map = new Map()
            RecordQfgZY_tableData = RecordQfgZY_tableData.filter(
              (v) => !map.has(v.QID) && map.set(v.QID, v)
            )
            stateQfgZYTable.selectedRowKeys = selectedRowKeys
          }
        },
      }
    })
    watch(
      () => Shaixaun.value,
      (data) => {
        if (data == '') {
          QfgTableData.value = RecordAllQfgTableData
        }
      },
      { deep: true }
    )
    watch(
      //如果是跨节点  不点的话会出问题丢失数据
      () => QfgTableData.value,
      (data) => {
        if (data.length > 0) {
          const Pagedata = Record_tableData.value
          if (!Pagedata) return
          RecordQfg_tableData = Pagedata.Qdata
          stateQfgTable.selectedRowKeys = []
          for (let i = 0; i < data.length; i++) {
            let Qindex = SelectQID.indexOf(data[i].QID)
            if (Qindex !== -1 && RecordQfgTreenode.key == SelectTID[Qindex]) {
              //量存在并且属于当前树节点
              stateQfgTable.selectedRowKeys.push(data[i].key)
            }
          }
        }
        const map = new Map()
        RecordQfg_tableData = RecordQfg_tableData.filter(
          (v) => !map.has(v.QID) && map.set(v.QID, v)
        )
      },
      { deep: true }
    )
    watch(
      () => QfgZYTableData.value,
      (data) => {
        if (data.length > 0) {
          stateQfgZYTable.selectedRowKeys = []
          const Pagedata = Record_tableData.value
          if (!Pagedata) return
          RecordQfgZY_tableData = Pagedata.Qdata
          stateQfgZYTable.selectedRowKeys = []
          for (let i = 0; i < data.length; i++) {
            let Qindex = SelectZYQID.indexOf(data[i].QID)
            if (Qindex !== -1 && RecordQfgTreenode.key == SelectTID[Qindex]) {
              //量存在并且属于当前树节点
              stateQfgZYTable.selectedRowKeys.push(data[i].key)
            }
          }
          const map = new Map()
          RecordQfgZY_tableData = RecordQfgZY_tableData.filter(
            (v) => !map.has(v.QID) && map.set(v.QID, v)
          )
        }
      },
      { deep: true }
    )
    function ParmModalSet() {
      IsShowQcfg.value = true //打开量配置框
      //填充左侧目录树
      QcgTreedata.value = TreeMenuRouteStore.getMengageTreeNodeInfos
      expandedKeys.value = [QcgTreedata.value[0].key]

      Shaixaun.value == '' //清空筛选条件

      RecordAllQfgTableData = []
      QfgTableData.value = []
      stateQfgTable.selectedRowKeys = []

      RecordAllQfgZYTableData = []
      QfgZYTableData.value = []
      stateQfgZYTable.selectedRowKeys = []

      if (M_parpmSelect.value === '') {
        //参数选择为空
        //CZ_type = "Add"
        RecordQfg_tableData = []
        RecordQfgZY_tableData = []
      } else {
        //CZ_type = 'Edit'
        SelectTreeQinfo()
      }
    }
    function SelectTreeQinfo() {
      let data = Record_tableData.value
      let TreeInfo = flattenTree(cloneDeep(QcgTreedata.value)).filter(
        (item) => item.TreeNodeID == data.TreeNodeIDs[0]
      )
      RecordQfgTreenode = TreeInfo[0]
      if (!RecordQfgTreenode) return
      if (
        Record_tableData.value.ParamType == '采集量值' ||
        Record_tableData.value.ParamType == '采集量数组'
      ) {
        expandedKeys.value = data.TreeNodeIDs
        selectedKeys.value = data.TreeNodeIDs
        if (TreeInfo) {
          GetQinfo(data.TreeNodeIDs[0])
        }
      } else {
        expandedKeys.value = data.TreeNodeIDs
        selectedKeys.value = data.TreeNodeIDs
        if (TreeInfo) {
          GetZYinfo(TreeInfo[0])
        }
      }
    }
    function onSelect(selectedKeys, info) {
      //填充关联量信息 和 资源信息
      RecordQfgTreenode = info.node
      Shaixaun.value = ''

      RecordAllQfgTableData = []
      QfgTableData.value = []
      stateQfgTable.selectedRowKeys = [] //清空table的选中状态

      RecordAllQfgZYTableData = []
      QfgZYTableData.value = []
      stateQfgZYTable.selectedRowKeys = [] //清空table的选中状态

      GetQinfo(info.node.key)
      GetZYinfo(info.node)
      expandedKeysfun()
    }
    //根节点常开
    function expandedKeysfun() {
      expandedKeys.value = [...expandedKeys.value, QcgTreedata.value[0].key]
    }
    //关联量信息获取
    function GetQinfo(TreeNodeID) {
      // const DataSetID = TreeMenuRouteStore.getMengageTreeNodeInfos[0].DataSetID
      const DataSetID = TreeMenuRouteStore.getMengageTreeNodeInfos[0].DataSetID
      TreeMenuRouteStore.GetRelateQuantitys(DataSetID, TreeNodeID)
        .then((res) => {
          if (res.result.CUQuantityIDs.length > 0) {
            const IDs = {
              QuantityIDs: res.result.CUQuantityIDs.map((item) => item.QuantityID),
            }
            AMcfgStore.GetRealDataInfo(IDs)
              .then((resR) => {
                let RealDataInfo = resR?.result
                AMcfgStore.GetQuantityInfosFormIDs(IDs)
                  .then((resQ) => {
                    for (let i = 0; i < resQ?.result.length; i++) {
                      let Q = resQ?.result[i]
                      let SelectTreeName = ''
                      SelectTreeName = `[${RecordQfgTreenode.TreeNodeName}][${Q.QuantityName}]` //量名称
                      // if(RecordQfgTreenode.parent == undefined){
                      //   SelectTreeName = `[${RecordQfgTreenode.TreeNodeName}][${Q.QuantityName}]`//量名称
                      // }else{
                      //   SelectTreeName = `[${RecordQfgTreenode.parent.node.TreeNodeName}][${RecordQfgTreenode.TreeNodeName}][${Q.QuantityName}]`//量名称
                      // }
                      RecordAllQfgTableData.push({
                        key: uuidv4(),
                        QInfo: `${Q.QuantityID}[${Q.QuantityTypeString}量:${Q.QuantityLocationDescription}${Q.QuantityName}]`,
                        QID: Q.QuantityID,
                        QuantityLocationDescription: Q.QuantityLocationDescription,
                        QuantityTypeString: Q.QuantityTypeString,
                        SelectTreeName: SelectTreeName, //量名称
                        QuantityValue: RealDataInfo[i].QuantityValue,
                        QuantityValid: RealDataInfo[i].QuantityValid == false ? '无效' : '有效',
                        TreeNodeID: RecordQfgTreenode.key,
                        DataSetID: RecordQfgTreenode.DataSetID,
                      })
                    }
                    QfgTableData.value = RecordAllQfgTableData
                  })
                  .catch((err) => {
                    ErrorHandle(err, '量信息获取失败')
                  })
              })
              .catch((err) => {
                ErrorHandle(err, '量实时数据获取失败')
              })
          }
        })
        .catch((err) => {
          ErrorHandle(err, '量信息获取失败')
        })
    }
    //资源信息获取
    function GetZYinfo(node) {
      let ZYresult = generatePaths(node.TreeNodeResData)
      for (let i = 0; i < ZYresult.length; i++) {
        let SelectTreeName = ''
        SelectTreeName = `[${RecordQfgTreenode.TreeNodeName}][${ZYresult[i].path}]`
        RecordAllQfgZYTableData.push({
          DataSetID: RecordQfgTreenode.DataSetID,
          TreeNodeID: RecordQfgTreenode.key,
          ZYInfo: ZYresult[i].path,
          ZYvalue: ZYresult[i].ZYvalue,
          TreeNodeResPath: ZYresult[i].path,
          TreeNodeResName: RecordQfgTreenode.TreeNodeName,
          key: uuidv4(),
          SelectTreeName: SelectTreeName, //量名称
          QID: SelectTreeName,
        })
        if (i == ZYresult.length - 1) {
          QfgZYTableData.value = RecordAllQfgZYTableData
        }
      }
    }
    function generatePaths(obj, parentKey = '') {
      let paths = [] as any
      for (let key in obj) {
        if (obj.hasOwnProperty(key)) {
          let path = parentKey ? `${parentKey}/${key}` : `/${key}`
          if (typeof obj[key] === 'string') {
            try {
              let parsedValue = JSON.parse(obj[key])
              if (typeof parsedValue === 'object' && parsedValue !== null) {
                paths = paths.concat(generatePaths(parsedValue, path))
              } else {
                paths.push({ path, ZYvalue: obj[key] })
              }
            } catch (e) {
              paths.push({ path, ZYvalue: obj[key] }) // 处理解析失败的情况
            }
          } else if (typeof obj[key] === 'object' && obj[key] !== null) {
            paths = paths.concat(generatePaths(obj[key], path))
          } else {
            paths.push({ path, ZYvalue: obj[key] })
          }
        }
      }
      return paths
    }
    function ParmcfgModal(Otype) {
      //必须是
      if (Otype == 'ok') {
        if (M_parmType.value == 'ParamRealValue' || M_parmType.value == 'ParamRealValueArray') {
          if (RecordQfg_tableData.length > 0) {
            IsShowQcfg.value = false
            let Select = RecordQfg_tableData.map((item) => item.SelectTreeName)
            M_parpmSelect.value = Select
          } else {
            message.error('保存失败，请最少选择一项')
            return
          }
        } else {
          if (RecordQfgZY_tableData.length > 0) {
            IsShowQcfg.value = false
            let Select = RecordQfgZY_tableData.map((item) => item.SelectTreeName)
            M_parpmSelect.value = Select
          } else {
            message.error('保存失败，请最少选择一项')
            return
          }
        }
      } else {
        Modal.confirm({
          title: '确认取消吗？',
          class: 'tips-modal',
          onOk() {
            IsShowQcfg.value = false
          }
        })
      }
    }
    //添加触发条件
    function AddTriggerConditionInfo(type) {
      //!isEqual(data,olData)
      if (type == 'TriggerTimedYearInfos') {
        handleTriggerTimedYearInfos()
      } else if (type == 'TriggerTimedMonthInfos') {
        handleTriggerTimedMonthInfos()
      } else if (type == 'TriggerTimedWeekInfos') {
        handleTriggerTimedWeekInfos()
      } else if (type == 'TriggerTimedDayInfos') {
        handleTriggerTimedDayInfos()
      }
    }
    function handleTriggerTimedYearInfos() {
      if (!SelectMonth.value || !Selectdaydata.value || !Timevalue.value) {
        message.error('添加失败，当前类型下触发条件不能为空')
        return
      }
      if (IsAddTriggerType.value == 'Add') {
        let newitem = {
          TriggerTimedMonth: parseInt(SelectMonth.value),
          TriggerTimedDay: parseInt(Selectdaydata.value),
          TriggerTime: Timevalue.value.format('HH:mm'),
        } as any
        if (Record_TriggerdataYear.value.length > 0) {
          for (let i = 0; i < Record_TriggerdataYear.value.length; i++) {
            const { TriggerTimedMonth, TriggerTimedDay, TriggerTime } =
              Record_TriggerdataYear.value[i]
            let OldItem = {
              TriggerTimedMonth,
              TriggerTimedDay,
              TriggerTime,
            }
            if (isEqual(OldItem, newitem)) {
              message.error({ content: '当前条件已添加', key: '1' })
              return
            }
          }
        }
        newitem.key = uuidv4()
        Record_TriggerdataYear.value.push(newitem)
        Table_TriggerData.value = Record_TriggerdataYear.value
      } else {
        //RecordTrigger.value
        for (let i = 0; i < Record_TriggerdataYear.value.length; i++) {
          let item = Record_TriggerdataYear.value[i]
          if (RecordTrigger.value.key == item.key) {
            Record_TriggerdataYear.value[i].TriggerTimedMonth = parseInt(SelectMonth.value)
            Record_TriggerdataYear.value[i].TriggerTimedDay = parseInt(Selectdaydata.value)
            Record_TriggerdataYear.value[i].TriggerTime = Timevalue.value.format('HH:mm')
            Table_TriggerData.value = Record_TriggerdataYear.value
            break
          }
        }
        IsAddTriggerType.value = 'Add'
        SelectMonth.value = ''
        Selectdaydata.value = ''
        Timevalue.value = ''
      }
    }
    function handleTriggerTimedMonthInfos() {
      if (!Selectdaydata.value || !Timevalue.value) {
        message.error('添加失败，当前类型下触发条件不能为空')
        return
      }
      if (IsAddTriggerType.value == 'Add') {
        let newitem = {
          //key:uuidv4(),
          TriggerTimedDay: parseInt(Selectdaydata.value),
          TriggerTime: Timevalue.value.format('HH:mm'),
        } as any
        if (Record_TriggerdataMonth.value.length > 0) {
          for (let i = 0; i < Record_TriggerdataMonth.value.length; i++) {
            const { TriggerTimedDay, TriggerTime } = Record_TriggerdataMonth.value[i]
            let OldItem = {
              TriggerTimedDay,
              TriggerTime,
            }
            if (isEqual(OldItem, newitem)) {
              message.error({ content: '当前条件已添加', key: '1' })
              return
            }
          }
        }
        newitem.key = uuidv4()
        Record_TriggerdataMonth.value.push(newitem)
        Table_TriggerData.value = Record_TriggerdataMonth.value
      } else {
        for (let i = 0; i < Record_TriggerdataMonth.value.length; i++) {
          let item = Record_TriggerdataMonth.value[i]
          if (RecordTrigger.value.key == item.key) {
            Record_TriggerdataMonth.value[i].TriggerTimedDay = parseInt(Selectdaydata.value)
            Record_TriggerdataMonth.value[i].TriggerTime = Timevalue.value.format('HH:mm')
            Table_TriggerData.value = Record_TriggerdataMonth.value
            break
          }
        }
        IsAddTriggerType.value = 'Add'
        Selectdaydata.value = ''
        Timevalue.value = ''
      }
    }
    function handleTriggerTimedWeekInfos() {
      if (!SelectWeek.value || !Timevalue.value) {
        message.error('添加失败，当前类型下触发条件不能为空')
        return
      }
      if (IsAddTriggerType.value == 'Add') {
        let newitem = {
          //key:uuidv4(),
          TriggerTimedWeek: parseInt(SelectWeek.value),
          TriggerTime: Timevalue.value.format('HH:mm'),
        } as any
        if (Record_TriggerWeek.value.length > 0) {
          for (let i = 0; i < Record_TriggerWeek.value.length; i++) {
            const { TriggerTimedWeek, TriggerTime } = Record_TriggerWeek.value[i]
            let OldItem = {
              TriggerTimedWeek,
              TriggerTime,
            }
            if (isEqual(OldItem, newitem)) {
              message.error({ content: '当前条件已添加', key: '1' })
              return
            }
          }
        }
        ; (newitem.key = uuidv4()), Record_TriggerWeek.value.push(newitem)
        Table_TriggerData.value = []
        for (let i = 0; i < Record_TriggerWeek.value.length; i++) {
          let item = Record_TriggerWeek.value[i]
          Table_TriggerData.value.push({
            key: item.key,
            TriggerTimedWeek: WeekoptionMap[item.TriggerTimedWeek],
            TriggerTime: item.TriggerTime,
          })
        }
      } else {
        for (let i = 0; i < Record_TriggerWeek.value.length; i++) {
          let item = Record_TriggerWeek.value[i]
          if (RecordTrigger.value.key == item.key) {
            Record_TriggerWeek.value[i].TriggerTimedWeek = parseInt(SelectWeek.value)
            Record_TriggerWeek.value[i].TriggerTime = Timevalue.value.format('HH:mm')
            Table_TriggerData.value = []
            for (let j = 0; j < Record_TriggerWeek.value.length; j++) {
              let item1 = Record_TriggerWeek.value[j]
              Table_TriggerData.value.push({
                key: item1.key,
                TriggerTimedWeek: WeekoptionMap[item1.TriggerTimedWeek],
                TriggerTime: item1.TriggerTime,
              })
            }
            break
          }
        }
        IsAddTriggerType.value = 'Add'
        SelectWeek.value = ''
        Timevalue.value = ''
      }
    }
    function handleTriggerTimedDayInfos() {
      if (Timevalue.value == '') {
        message.error('添加失败，当前类型下触发条件不能为空')
        return
      }
      if (IsAddTriggerType.value == 'Add') {
        let newitem = {
          //key:uuidv4(),
          TriggerTime: Timevalue.value.format('HH:mm'),
        } as any
        if (Record_TriggerDay.value.length > 0) {
          for (let i = 0; i < Record_TriggerDay.value.length; i++) {
            const { TriggerTime } = Record_TriggerDay.value[i]
            let OldItem = {
              TriggerTime,
            }
            if (isEqual(OldItem, newitem)) {
              message.error({ content: '当前条件已添加', key: '1' })
              return
            }
          }
        }
        newitem.key = uuidv4()
        Record_TriggerDay.value.push(newitem)
        Table_TriggerData.value = Record_TriggerDay.value
      } else {
        for (let i = 0; i < Record_TriggerDay.value.length; i++) {
          let item = Record_TriggerDay.value[i]
          if (RecordTrigger.value.key == item.key) {
            Record_TriggerDay.value[i].TriggerTime = Timevalue.value.format('HH:mm')
            Table_TriggerData.value = Record_TriggerDay.value
            break
          }
        }
        IsAddTriggerType.value = 'Add'
        Timevalue.value = ''
      }
    }
    //最后的添加和编辑
    let Record_parm = null as any
    let Istjclick = false
    function CloseInsModal() {
      Modal.confirm({
        title: '确认取消吗？',
        onOk() {
          closeModal()
        },
        class: 'tips-modal',
      })
    }
    let tjclickTimer = null as any
    function tjclick() {
      let flag = PDVariable()
      if (flag) {
        return
      }
      //TemID InsID
      if (tjclickTimer) clearTimeout(tjclickTimer)
      tjclickTimer = setTimeout(() => {
        let parm = OrganizationParam(props.C_insInfo[0])
        if (parm != null && parm != '') {
          Record_parm = parm
          if (props.C_insInfo[0] == 'Add') {
            //1.判断 实例信息里面是否已经添加了 如果已经添加就调用编辑接口
            let InsInfo = epolicyStore.GetInstancesInfos
            let IsAdd = false //判断是否已经添加
            for (let i = 0; i < InsInfo.length; i++) {
              if (InsInfo[i].InstancesID == InsID.value) {
                IsAdd = true
                break
              }
            }
            if (IsAdd) {
              //true 代表已添加 走保存
              parm.InstancesID = InsID.value
              epolicyStore
                .EditInstancesInfo(parm)
                .then((res) => {
                  //更新本地实例树
                  message.success('实例保存成功')
                  closeModal()
                  epolicyStore.UpdateInstancesInfos('Edit', parm)
                })
                .catch((err) => {
                  ErrorHandle(err)
                })
            } else {
              epolicyStore
                .AddInstancesInfo(parm)
                .then((res) => {
                  //更新本地实例树
                  message.success('实例保存成功')
                  closeModal()
                  parm.InstancesID = InsID.value
                  epolicyStore.UpdateInstancesInfos('Add', parm)
                  //InsNameArr.push(InsName.value)
                  //InitInsID()
                })
                .catch((err) => {
                  ErrorHandle(err)
                })
            }

            // epolicyStore.AddInstancesInfo(parm).then((res)=>{//只能添加
            //   message.success('实例保存成功')
            //   parm.InstancesID = InsID.value
            //   epolicyStore.UpdateInstancesInfos('Add',parm)
            //   InsNameArr.push(InsName.value)
            //   InitInsID()
            //   //closeModal()
            // }).catch((err)=>{
            //   ErrorHandle(err,'实例添加失败')
            // })
          } else if (props.C_insInfo[0] == 'Edit') {
            //编辑
            epolicyStore
              .EditInstancesInfo(parm)
              .then((res) => {
                //更新本地实例树
                message.success('实例保存成功')
                closeModal()
                parm.InstancesID = InsID.value
                epolicyStore.UpdateInstancesInfos('Edit', parm)
                //closeModal()
              })
              .catch((err) => {
                ErrorHandle(err, '实例编辑失败')
              })
          }
          Istjclick = true
        } else {
          // if(parm != ''){
          //   message.error('保存失败,请确认参数是否配置正确')
          // }
        }
      }, 500)
    }
    //组织变量参数
    function OrganizationParam(type) {
      const QuantityTypeMap = {
        遥控: 'DO',
        遥调: 'AO',
        遥测: 'AI',
        遥信: 'DI',
      }
      let parm = null as any
      let TriggerConditionInfo = null as any
      let InstancesParamInfos = [] as any //变量列表
      let InstancesQuantityInfos = [] as any
      if (InsType.value == 'COMPUTED') {
        let CalculData = epolicyStore.GetInsCalculData
        let SerchNum = 0
        if (CalculData.length > 0) {
          //在实例计算量里面找到对应的上传
          for (let i = 0; i < CalculData.length; i++) {
            if (CalculData[i].InsID == InsID.value) {
              if (CalculData[i].QType == '遥测' || CalculData[i].QType == '遥调') {
                let Qinfo = CalculData[i].Qinfo
                InstancesQuantityInfos.push({
                  QuantityID: CalculData[i].QID,
                  QuantityName: CalculData[i].Qname,
                  QuantityType: QuantityTypeMap[CalculData[i].QType],
                  QuantityUnit: Qinfo[0],
                  Up2Value: Number(Qinfo[1]),
                  Up2ReconverValue: Number(Qinfo[2]),
                  Up2AlarmLevel: Qinfo[3],
                  UpValue: Number(Qinfo[4]),
                  UpReconverValue: Number(Qinfo[5]),
                  UpAlarmLevel: Qinfo[6],
                  LowValue: Number(Qinfo[8]),
                  LowReconverValue: Number(Qinfo[7]),
                  LowAlarmLevel: Qinfo[9],
                  Low2Value: Number(Qinfo[11]),
                  Low2ReconverValue: Number(Qinfo[10]),
                  Low2AlarmLevel: Qinfo[12],
                  // "AlertTrigger": 1,
                  // "AlertLevel": "",
                  // "Alert0Show": "",
                  // "Alert1Show": "",
                  //"TemplateID": TemID.value,
                  QuantityAlarmEnable: CalculData[i].Ispb == 'true' ? true : false,
                  Description: Qinfo[13],
                })
              } else {
                let Qinfo = CalculData[i].Qinfo
                InstancesQuantityInfos.push({
                  QuantityID: CalculData[i].QID,
                  QuantityName: CalculData[i].Qname,
                  QuantityType: QuantityTypeMap[CalculData[i].QType],
                  AlertTrigger: Number(Qinfo[1]),
                  AlertLevel: Qinfo[0],
                  Alert0Show: Qinfo[2],
                  Alert1Show: Qinfo[3],
                  QuantityAlarmEnable: CalculData[i].Ispb == 'true' ? true : false,
                  Description: Qinfo[4],
                })
              }
            } else {
              SerchNum++
            }
            if (SerchNum === CalculData.length) {
              //如果在实例存在的情况下没有找到 并且没有点开那个输出量列表编辑框那么当前实例的实例计算量不存在 使用模板计算量代替传一个默认的
              let CalculData = epolicyStore.GetCalculData
              HandleCalculData(CalculData, InstancesQuantityInfos, QuantityTypeMap)
            }
          }
        } else {
          //如果没有点开那个输出量列表编辑框那么当前实例的实例计算量不存在 使用模板计算量代替传一个默认的
          let CalculData = epolicyStore.GetCalculData
          HandleCalculData(CalculData, InstancesQuantityInfos, QuantityTypeMap)
        }
      } else {
        InstancesQuantityInfos = []
      }
      if (TriggerType.value == 'TriggerAlarm') {
        if (!TriggerDelaySecond.value && TriggerDelaySecond.value !== 0) {
          message.error({ content: '触发时间不能为空', key: '1' })
          return ''
        }
        if (SelectTriggerAlarm.value.length > 1) {
          if (TriggerFormulastr == '') {
            message.error({ content: '请先配置触发规则', key: '1' })
            return ''
          }
        } else if (SelectTriggerAlarm.value.length == 1) {
          TriggerFormulastr = `[${SelectTriggerAlarm.value[0]}]`
        } else {
          message.error({ content: '请先配置告警触发的量选择内容', key: '1' })
          return ''
        }
        TriggerConditionInfo = {
          TriggerType: 'TriggerAlarm',
          TriggerAlarmInfo: {
            CUQuantityIDs: SelectTriggerAlarm.value,
            TriggerFormula: TriggerFormulastr,
            TriggerDelaySecond: parseInt(TriggerDelaySecond.value),
          },
        }
      } else if (TriggerType.value == 'TriggerInterval') {
        if (
          !TriggerInterval.value
        ) {
          if (type == 'Expression') {
            message.error({ content: '间隔时间不能为空,也不允许等于0', key: '1' })
          } else {
            message.error({ content: '间隔时间不能为空,也不允许等于0', key: '1' })
          }

          return
        }
        TriggerConditionInfo = {
          TriggerType: 'TriggerInterval',
          TriggerIntervalInfo: {
            IntervalSeconds: parseInt(TriggerInterval.value) * 60,
          },
        }
      } else if (TriggerType.value == 'TriggerTimed') {
        TriggerConditionInfo = {
          TriggerType: 'TriggerTimed',
          TriggerTimedInfo: {
            TriggerTimedYearInfos: Record_TriggerdataYear.value,
            TriggerTimedMonthInfos: Record_TriggerdataMonth.value,
            TriggerTimedDayInfos: Record_TriggerDay.value,
            TriggerTimedWeekInfos: Record_TriggerWeek.value,
          },
        }
        if (!TriggerConditionInfo.TriggerTimedInfo[SelectTriggerTimed.value].length) {
          message.error({ content: '触发时间不能为空', key: '1' })
          return
        }
      } else if (TriggerType.value == 'TriggerManual') {
        TriggerConditionInfo = {
          TriggerType: 'TriggerManual',
        }
      }
      // if(TableData.value.length === 0){
      //   message.error({content:'保存失败,变量列表为空！！！',key:'1'})
      //   return parm
      // }
      for (let i = 0; i < TableData.value.length; i++) {
        //等去区分 量数值  还是量数组
        let item = TableData.value[i]
        // if(item.CUQuantityID == ''){
        //   message.error({content:'保存失败,变量ID不能为空！！！',key:'1'})
        //   return parm
        // }
        if (item.ParamType == '采集量值') {
          InstancesParamInfos.push({
            ParamName: item.ParamName,
            ParamType: 'ParamRealValue',
            ParamValue: {
              RealData: {
                DataSetID: item.DataSetID || localStorage.getItem('DataSetID'),
                TreeNodeID: item.TreeNodeIDs[0] || '',
                CUQuantityID: item.CUQuantityID[0] || '',
                CUQuantityName: item.CUQuantityName[0] || '',
              },
            },
            Description: item.ParamName,
          })
        } else if (item.ParamType == '采集量数组') {
          const arrCUQuantityID = item.CUQuantityID
          const arrCUQuantityName = item.CUQuantityName
          let RealDataArray = [] as any
          for (let j = 0; j < arrCUQuantityID.length; j++) {
            if (arrCUQuantityID[j] != '') {
              RealDataArray.push({
                CUQuantityIndex: j - 1, //因为有一个空格
                CUQuantityID: arrCUQuantityID[j] || '',
                CUQuantityName: arrCUQuantityName[j] || '',
                DataSetID: item.DataSetID || localStorage.getItem('DataSetID'),
                TreeNodeID: item.TreeNodeIDs[j] || '',
              })
            }
          }
          InstancesParamInfos.push({
            ParamName: item.ParamName,
            ParamType: 'ParamRealValueArray',
            ParamValue: { RealDataArray },
            Description: item.ParamName,
          })
        } else if (item.ParamType == '资源量值') {
          InstancesParamInfos.push({
            ParamName: item.ParamName,
            ParamType: 'ParamResData',
            ParamValue: {
              TreeNodeResData: {
                DataSetID: item.DataSetID || localStorage.getItem('DataSetID'),
                TreeNodeID: item.TreeNodeIDs[0] || '',
                TreeNodeResName: item.TreeNodeResName[0] || '',
                TreeNodeResPath: item.TreeNodeResPath[0] || '',
              },
            },
            Description: item.ParamName,
          })
        } else if (item.ParamType == '资源量数组') {
          let DataSetID = item.DataSetID // 使用空格作为分隔符
          let TreeNodeID = item.TreeNodeIDs
          let TreeNodeResName = item.TreeNodeResName
          let TreeNodeResPath = item.TreeNodeResPath
          let TreeNodeResDataArray = [] as any
          for (let j = 0; j < TreeNodeID.length; j++) {
            if (TreeNodeID[j] != '') {
              TreeNodeResDataArray.push({
                TreeNodeResIndex: j - 1, //因为有一个空格
                DataSetID: DataSetID || localStorage.getItem('DataSetID'),
                TreeNodeID: TreeNodeID[j] || '',
                TreeNodeResName: TreeNodeResName[j] || '',
                TreeNodeResPath: TreeNodeResPath[j] || '',
              })
            }
          }
          InstancesParamInfos.push({
            ParamName: item.ParamName,
            ParamType: 'ParamResDataArray',
            ParamValue: { TreeNodeResDataArray },
            Description: item.ParamName,
          })
        }
      }
      if (type == 'Add') {
        parm = {
          TemplateID: TemID.value,
          InstancesName: InsName.value,
          InstancesType: InsType.value,
          InstancesEnable: IsInstancesEnable.value == 'true' ? true : false,
          Expression: InsExpression.value,
          TriggerConditionInfo: TriggerConditionInfo,
          InstancesParamInfos: InstancesParamInfos,
          InstancesQuantityInfos: InstancesQuantityInfos,
          Description: InsDes.value,
        }
      } else if (type == 'Edit') {
        parm = {
          TemplateID: TemID.value,
          InstancesID: InsID.value,
          InstancesType: InsType.value,
          InstancesName: InsName.value,
          InstancesEnable: IsInstancesEnable.value == 'true' ? true : false,
          Expression: InsExpression.value,
          Description: InsDes.value,
          TriggerConditionInfo: TriggerConditionInfo,
          InstancesParamInfos: InstancesParamInfos,
          InstancesQuantityInfos: InstancesQuantityInfos,
        }
      } else if (type == 'Expression') {
        parm = {
          TemplateID: TemID.value,
          InstancesID: InsID.value,
          InstancesType: InsType.value,
          InstancesName: InsName.value,
          InstancesEnable: IsInstancesEnable.value == 'true' ? true : false,
          Expression: InsExpression.value,
          Description: InsDes.value,
          TriggerConditionInfo: TriggerConditionInfo,
          InstancesParamInfos: InstancesParamInfos,
          InstancesQuantityInfos: InstancesQuantityInfos,
        }
      }
      return parm
    }
    function HandleCalculData(CalculData, InstancesQuantityInfos, QuantityTypeMap) {
      for (let i = 0; i < CalculData.length; i++) {
        if (CalculData[i].TemID === TemID.value) {
          if (CalculData[i].QType == '遥测' || CalculData[i].QType == '遥调') {
            let Qinfo = CalculData[i].Qinfo
            InstancesQuantityInfos.push({
              QuantityID: CalculData[i].QID,
              QuantityName: CalculData[i].Qname,
              QuantityType: QuantityTypeMap[CalculData[i].QType],
              QuantityUnit: Qinfo[0],
              Up2Value: Number(Qinfo[1]),
              Up2ReconverValue: Number(Qinfo[2]),
              Up2AlarmLevel: Qinfo[3],
              UpValue: Number(Qinfo[4]),
              UpReconverValue: Number(Qinfo[5]),
              UpAlarmLevel: Qinfo[6],
              LowValue: Number(Qinfo[8]),
              LowReconverValue: Number(Qinfo[7]),
              LowAlarmLevel: Qinfo[9],
              Low2Value: Number(Qinfo[11]),
              Low2ReconverValue: Number(Qinfo[10]),
              Low2AlarmLevel: Qinfo[12],
              // "AlertTrigger": 1,
              // "AlertLevel": "",
              // "Alert0Show": "",
              // "Alert1Show": "",
              //"TemplateID": TemID.value,
              QuantityAlarmEnable: true,
              Description: Qinfo[13],
            })
          } else {
            let Qinfo = CalculData[i].Qinfo
            InstancesQuantityInfos.push({
              QuantityID: CalculData[i].QID,
              QuantityName: CalculData[i].Qname,
              QuantityType: QuantityTypeMap[CalculData[i].QType],
              AlertTrigger: Number(Qinfo[1]),
              AlertLevel: Qinfo[0],
              Alert0Show: Qinfo[2],
              Alert1Show: Qinfo[3],
              QuantityAlarmEnable: true,
              Description: Qinfo[4],
            })
          }
        }
      }
    }
    //判断变量是否为空
    function PDVariable() {
      let flag = false
      if (InsName.value == '') {
        message.error({ content: '实例名称不能为空', key: '1' })
        flag = true
      }
      if (InsNameArr.includes(InsName.value)) {
        message.error({ content: '实例名称重复', key: '1' })
        flag = true
      }
      if (InsExpression.value == '') {
        message.error({ content: '逻辑表达式为空', key: '1' })
        flag = true
      }
      if (IsInstancesEnable.value.value == '') {
        message.error({ content: '是否启用不能为空', key: '1' })
        flag = true
      }
      if (TriggerType.value == '') {
        message.error({ content: '触发类型不能为空', key: '1' })
        flag = true
      } else {
        if (TriggerType.value == 'TriggerTimed' && !SelectTriggerTimed.value) {
          message.error({ content: '类型选择不能为空', key: '1' })
          flag = true
        }
      }
      // if(TableData.value.length == 0){
      //   message.error({content:'保存失败,变量列表不能为空',key:'1'})
      //   flag = true;
      // }
      return flag
    }
    function GetDefExpression() {
      if (InsExpression.value != '') {
        Modal.confirm({
          title: '是否需要默认脚本对当前脚本进行替换?',
          onOk() {
            epolicyStore.GetDefaultPythonScript()
          },
          onCancel() { },
          class: 'DefaultConfirm',
        })
      } else {
        epolicyStore.GetDefaultPythonScript()
      }
    }
    function handleResizeColumn(w, col) {
      col.width = w
    }
    //测试表达式
    function CSexpression() {
      setTimeout(() => {
        openModalTestExecution(true)
      }, 500)
      //组织参数 打开结果
    }
    function ExpressionData(data) {
      let flag = PDVariable()
      if (flag) {
        return
      }
      let InQRealDatas = [] as any
      let parm = OrganizationParam('Expression')
      if (!parm) {
        return
      }
      for (let i = 0; i < data.length; i++) {
        if (data[i].QName.indexOf('EpolicyResourceinfo') === -1) {
          InQRealDatas.push({
            QuantityID: data[i].QID,
            QuantityName: data[i].QName,
            QuantityValid: data[i].QuantityValid,
            QuantityValue: !isNaN(data[i].QuantityValue) ? data[i].QuantityValue : 0,
          })
        }
      }
      let FinallParm = {
        InstancesInfo: parm,
        InQRealDatas: InQRealDatas,
      }
      if (FinallParm) {
        epolicyStore
          .ManualTestExecution(FinallParm)
          .then((res) => {
            let result = res?.result
            result.InstancesID = InsID.value
            Ex_result.value = { Hinfo: result }
            //打开结果对话框
            message.success('实例诊断成功')
            setTimeout(() => {
              openModalExecutionResult(true)
            }, 200)
          })
          .catch((err) => {
            ErrorHandle(err, '手动测试实例失败')
          })
      }
    }
    //将实例存为模板
    function InsToTem() {
      //就是把当前实例的逻辑表达式去替换模板的表达式
      Modal.confirm({
        title: '是否保存',
        content: `模板逻辑表达式将会被替换`,
        onOk() {
          let Parpm = '' as any
          //替换完成后 还需要 调接口 把模板保存回去
          for (let i = 0; i < epolicyStore.GetTemInfos.length; i++) {
            if (epolicyStore.GetTemInfos[i].TemplateID == TemID.value) {
              epolicyStore.GetTemInfos[i].Expression = InsExpression.value
              Parpm = epolicyStore.GetTemInfos[i]
              epolicyStore
                .EditTemplateInfo(Parpm)
                .then((res) => {
                  message.success('模板信保存成功')
                  epolicyStore.UpdateLocalTemplateInfos('Edit', Parpm)
                  context.emit('UpdateTree', TemID.value)
                })
                .catch((err) => {
                  message.error('模板信息保存失败')
                  ErrorHandle(err, '/epolicy/editTemplateInfo')
                })
              break
            }
          }
        },
        onCancel() { },
        class: 'DefaultConfirm',
      })
    }
    //将模板存为实例 现在加入了计算量要注意
    let RecordOldInsCalculData = [] as any
    let ISQRTemToIn = false
    function TemToIns() {
      let TemInfo = epolicyStore.GetTemInfos.find((item) => item.TemplateID == TemID.value)
      Modal.confirm({
        title: '是否要使用当前模板信息替换当前实例',
        content: `变量列表 , 逻辑表达式 , 计算量将会被替换`,
        onOk() {
          ISQRTemToIn = true
          /** 模板参数 ---》实例参数 */
          let TemplateParamName = TemInfo.TemplateParamInfos.map((item) => item.ParamName)
          let InsParpm = TableData.value.map((item) => item.ParamName) //旧的
          for (let i = TableData.value.length - 1; i >= 0; i--) {
            if (TemplateParamName.includes(TableData.value[i].ParamName)) {
              // 说明此项实例参数名和模板参数名相同
              let TemplateParamType =
                TemInfo.TemplateParamInfos[
                  TemplateParamName.indexOf(TableData.value[i].ParamName)
                ].ParamType
              // 判断参数类型是否一致，不相同情况
              if (TableData.value[i].ParamType !== ParamMap[TemplateParamType]) {
                TableData.value[i].ParamType = ParamMap[TemplateParamType]
                if (TableData.value[i].ParamType == '采集量值') {
                  TableData.value[i].Description = []
                  TableData.value[i].CUQuantityID = []
                  TableData.value[i].CUQuantityName = []
                  TableData.value[i].Qdata = []
                  TableData.value[i].TreeNodeIDs = []
                } else if (TableData.value[i].ParamType == '采集量数组') {
                  TableData.value[i].Description = []
                  TableData.value[i].CUQuantityID = []
                  TableData.value[i].CUQuantityName = []
                  TableData.value[i].Qdata = []
                  TableData.value[i].TreeNodeIDs = []
                } else if (TableData.value[i].ParamType == '资源量值') {
                  TableData.value[i].Description = []
                  TableData.value[i].CUQuantityID = []
                  TableData.value[i].CUQuantityName = []
                  TableData.value[i].Qdata = []
                  TableData.value[i].TreeNodeIDs = []
                  TableData.value[i].TreeNodeResName = []
                  TableData.value[i].TreeNodeResPath = []
                } else if (TableData.value[i].ParamType == '资源量数组') {
                  TableData.value[i].Description = []
                  TableData.value[i].CUQuantityID = []
                  TableData.value[i].CUQuantityName = []
                  TableData.value[i].Qdata = []
                  TableData.value[i].TreeNodeIDs = []
                  TableData.value[i].TreeNodeResName = []
                  TableData.value[i].TreeNodeResPath = []
                }
              }
            } else {
              // 说明此参数在模板里面已经删除，实例参数也应该删除
              TableData.value.splice(i, 1)
            }
          }
          //如果有新增模板参数 那么需要添加到实例参数这里
          if (TemplateParamName.length > TableData.value.length) {
            InsParpm = TableData.value.map((item) => item.ParamName) //实例新的变量列表变量名
            let tablekey = TableData.value.map((item) => item.key)
            TemplateParamName.forEach((value, index) => {
              if (!InsParpm.includes(value)) {
                //也得区分
                if (ParamMap[TemInfo.TemplateParamInfos[index].ParamType] == '采集量值') {
                  TableData.value.push({
                    key: uuidv4(),
                    ParamName: TemInfo.TemplateParamInfos[index].ParamName,
                    ParamType: ParamMap[TemInfo.TemplateParamInfos[index].ParamType],
                    Description: [],
                    CUQuantityID: [],
                    CUQuantityName: [],
                    Qdata: [],
                    TreeNodeIDs: [],
                    DataSetID: localStorage.getItem('DataSetID'),
                  })
                } else if (
                  ParamMap[TemInfo.TemplateParamInfos[index].ParamType] == '采集量数组'
                ) {
                  TableData.value.push({
                    key: uuidv4(),
                    ParamName: TemInfo.TemplateParamInfos[index].ParamName,
                    ParamType: ParamMap[TemInfo.TemplateParamInfos[index].ParamType],
                    Description: [],
                    CUQuantityID: [],
                    CUQuantityName: [],
                    Qdata: [],
                    TreeNodeIDs: [],
                    DataSetID: localStorage.getItem('DataSetID'),
                  })
                } else if (ParamMap[TemInfo.TemplateParamInfos[index].ParamType] == '资源量值') {
                  TableData.value.push({
                    key: uuidv4(),
                    ParamName: TemInfo.TemplateParamInfos[index].ParamName,
                    ParamType: ParamMap[TemInfo.TemplateParamInfos[index].ParamType],
                    Description: [],
                    CUQuantityID: [],
                    CUQuantityName: [],
                    DataSetID: localStorage.getItem('DataSetID'),
                    TreeNodeIDs: [],
                    TreeNodeResName: [],
                    TreeNodeResPath: [],
                    Qdata: [],
                  })
                } else if (
                  ParamMap[TemInfo.TemplateParamInfos[index].ParamType] == '资源量数组'
                ) {
                  TableData.value.push({
                    key: uuidv4(),
                    ParamName: TemInfo.TemplateParamInfos[index].ParamName,
                    ParamType: ParamMap[TemInfo.TemplateParamInfos[index].ParamType],
                    Description: [],
                    CUQuantityID: [],
                    CUQuantityName: [],
                    DataSetID: localStorage.getItem('DataSetID'),
                    TreeNodeIDs: [],
                    TreeNodeResName: [],
                    TreeNodeResPath: [],
                    Qdata: [],
                  })
                }
              }
            })
          }

          /** 模板计算量 ---》实例计算量 */
          //2.1获取模板计算量 类型  以及 清空当前实例的计算量
          let TemCalculateData = epolicyStore.GetCalculData
          let InsCalculData = epolicyStore.GetInsCalculData
          RecordOldInsCalculData = JSON.parse(JSON.stringify(InsCalculData))
          //删除当前实例的计算量  先删除 应该先把计算量记录下来
          for (let i = 0; i < InsCalculData.length; i++) {
            if (InsCalculData[i].InsID == InsID.value && InsCalculData[i].TemID == TemID.value) {
              InsCalculData.splice(i, 1)
              i--
            }
          }
          //用模板的计算量重新添加 在重新添加
          for (let i = 0; i < TemCalculateData.length; i++) {
            if (TemCalculateData[i].TemID == TemID.value) {
              InsCalculData.push({
                QID: TemCalculateData[i].QID,
                TemID: TemCalculateData[i].TemID,
                InsID: InsID.value,
                Ispb: 'false',
                Qname: TemCalculateData[i].Qname,
                Description: TemCalculateData[i].Description,
                Qinfo: TemCalculateData[i].Qinfo,
                QType: TemCalculateData[i].QType,
                //key:TemCalculateData[i].key,
                key: uuidv4(),
              })
            }
          }
          //逻辑表达式
          InsExpression.value = TemInfo.Expression

          epolicyStore.SetInsCalculData(InsCalculData) //应该在保存的时候调用
          let CurrentTemInfo = epolicyStore.GetTemInfos.find(
            (item) => item.TemplateID == TemID.value
          )
          InsType.value = CurrentTemInfo.TemplateType
        },
        onCancel() {
          ISQRTemToIn = false
        },
        class: 'DefaultConfirm',
      })
    }
    //计算量添加
    function AddCalculatedamount() {
      //打开对话框
      openModalInsCalculatedamount(true)
    }

    function handleChange() {
      Record_TriggerdataYear.value = []
      Record_TriggerdataMonth.value = []
      Record_TriggerDay.value = []
      Record_TriggerWeek.value = []
    }

    return {
      register,
      handleShow,
      tjclick,
      GetDefExpression,
      TemID,
      TemName,
      InsID,
      InsName,
      IsInstancesEnable,
      TableData,
      TableColumn,
      rightTableClick,
      AddParam,
      EditParam,
      DelParam,
      M_parmName,
      M_parmType,
      M_parmDes,
      IsShowParmModal,
      M_parpmSelect,
      ParmModalSet,
      ParmModal,
      IsShowQcfg,
      ParmcfgModal,
      QcgTreedata,
      onSelect,
      selectedKeys,
      expandedKeys,
      QfgTableData,
      QfgTableColumn,
      rowQfgSelectionTable,
      rightQfgTableClick,
      InsExpression,
      TriggerType,
      SelectTriggerAlarm,
      SelectTriggeroptions,
      TriggerInterval,
      SelectTriggerTimed,
      SelectMonth,
      MonthSoption,
      Selectdaydata,
      DaySoption,
      Timevalue,
      AddTriggerConditionInfo,
      SelectWeek,
      Weekoption,
      Table_TriggerData,
      Table_TriggerColumn,
      Record_TriggerdataYear,
      Record_TriggerdataMonth,
      Record_TriggerWeek,
      Record_TriggerDay,
      CZ_type,
      handleResizeColumn,
      R_ExpressionTableData,
      R_ExpressionTableColumn,
      InsDes,
      M_parmShuom,
      O_type,
      CSexpression,
      registerTestExecution,
      ExpressionData,
      registerExecutionResult,
      Ex_result,
      Shaixaun,
      ShaixaunQfgTable,
      InsToTem,
      TemToIns,
      closeModal,
      registerInsCalculatedamount,
      InsType,
      AddCalculatedamount,
      CalcuType,
      QfgZYTableData,
      QfgZYTableColumn,
      rowQfgZYSelectionTable,
      rightQfgZYTableClick,
      GoAmPage,
      DeleteQuantity,
      TablecustomRow,
      Record_tableData,
      handleTableContextmenu,
      RefTable,
      HandleTrigger,
      Table_TriggerTableClick,
      RecordTrigger,
      IsAddTriggerType,
      scrollY,
      CloseInsModal,
      TriggerDelaySecond,
      SelectTriggerAlarm1,
      TriggerAlarmChange,
      TriggerAlarmChange1,
      SelectTriggeroptionsAlarm,
      SelectTriggeroptionsAlarm1,
      HandleTriggerFormula,
      registerTriggerFormulaModal,
      TriggerFormulaSuccess,
      DefaultTriggerFormula,
      handleChange,
      cleanVariable,
    }
  },
})
</script>

<template>
  <BasicModal v-bind="$attrs" @register="register" title="实例信息" @visible-change="handleShow" :canFullscreen="false"
    width="90%" :minHeight="720" :useWrapper="true" wrapClassName="DefaultModal" :centered="true">
    <template #closeIcon>
      <CloseOutlined @click="CloseInsModal()" />
    </template>
    <div style="width: 100%; height: 100%; overflow: auto" class="DefaultTable DefaultCard">
      <div class="InsInfo1">
        <div class="InsInfo11">
          <a-card title="模板参数" :bordered="true" style="height: 100%">
            <div style="display: flex; margin-top: -2%; align-items: center">
              <div style="width: 15%">模板ID:</div>
              <a-input style="width: 80%; height: 25px" :disabled="true" v-model:value="TemID" />
            </div>
            <div style="display: flex; margin-top: 1.5%; align-items: center">
              <div style="width: 15%">模板名称:</div>
              <a-input style="width: 80%; height: 25px" :disabled="true" v-model:value="TemName" />
            </div>
            <div style="display: flex; margin-top: 1.5%; align-items: center">
              <div style="width: 15%">实例ID:</div>
              <a-input style="width: 80%; height: 25px" :disabled="true" v-model:value="InsID" />
            </div>
            <div style="display: flex; margin-top: 1.5%; align-items: center">
              <div style="width: 15%">实例名称:</div>
              <a-tooltip :title="InsName">
                <a-input style="width: 80%; height: 25px" v-model:value="InsName" />
              </a-tooltip>
            </div>
            <div style="display: flex; margin-top: 1.5%; align-items: center">
              <div style="width: 15%">实例描述:</div>
              <a-tooltip :title="InsDes">
                <a-input style="width: 80%; height: 25px" v-model:value="InsDes" />
              </a-tooltip>
            </div>
            <div style="display: flex; margin-top: 1.5%; align-items: center">
              <div style="width: 15%">是否启用:</div>
              <a-select ref="select" v-model:value="IsInstancesEnable" style="width: 80%">
                <a-select-option value="true">是</a-select-option>
                <a-select-option value="false">否</a-select-option>
              </a-select>
            </div>
            <div style="display: flex; margin-top: 1.5%; align-items: center">
              <div style="width: 15%">模板类型:</div>
              <a-select ref="select" v-model:value="InsType" style="width: 50%">
                <a-select-option value="CUSTOM">自定义</a-select-option>
                <a-select-option value="COMPUTED">计算量</a-select-option>
              </a-select>
              <a-button v-if="InsType == 'COMPUTED'" style="margin-left: 2%" type="primary"
                @click="AddCalculatedamount">编辑</a-button>
            </div>
          </a-card>
        </div>
        <div class="InsInfo12" ref="RefTable">
          <a-card title="变量列表" :bordered="true" style="height: 100%">
            <a-dropdown :trigger="['contextmenu']">
              <div style="margin-top: -1%" @contextmenu="handleTableContextmenu">
                <a-table :columns="TableColumn" :data-source="TableData" :pagination="false" size="small" bordered
                  :scroll="{ x: '100%', y: scrollY - 100 }" :customRow="rightTableClick"
                  @resizeColumn="handleResizeColumn" />
              </div>
              <template #overlay>
                <a-menu>
                  <!-- <a-menu-item  @click="AddParam" >添加参数</a-menu-item> -->
                  <a-menu-item @click="EditParam" :disabled="TableData.length == 0">编辑变量</a-menu-item>
                  <!-- <a-menu-item  @click="DelParam"  :disabled="TableData.length == 0" >删除参数</a-menu-item> -->
                </a-menu>
              </template>
            </a-dropdown>
          </a-card>
        </div>
        <div class="InsInfo13">
          <a-card title="触发条件" :bordered="true" style="height: 100%">
            <div style="display: flex; margin-top: -3%; align-items: center">
              <div style="width: 20%">触发类型:</div>
              <a-select ref="select" v-model:value="TriggerType" style="width: 80%">
                <a-select-option value="TriggerAlarm" :disabled="InsType == 'COMPUTED'">告警触发</a-select-option>
                <a-select-option value="TriggerInterval">间隔时间</a-select-option>
                <a-select-option value="TriggerTimed" :disabled="InsType == 'COMPUTED'">定时触发</a-select-option>
                <a-select-option value="TriggerManual" :disabled="InsType == 'COMPUTED'">手动触发</a-select-option>
              </a-select>
            </div>
            <div style="height: 100px; margin-top: 2%" v-if="TriggerType == 'TriggerAlarm'">
              <div style="display: flex; width: 100%; align-items: center">
                <div style="width: 20%"> 量选择: </div>
                <a-select v-model:value="SelectTriggerAlarm" :options="SelectTriggeroptions" mode="multiple"
                  :size="size" placeholder="请选择" style="width: 60%" :max-tag-count="3" :listHeight="120" />
                <a-button type="primary" v-show="SelectTriggerAlarm.length > 0" style="width: 15%"
                  @click="HandleTriggerFormula">触发规则</a-button>
              </div>
              <div style="display: flex; width: 100%; align-items: center; margin-top: 2%">
                <div style="width: 20%"> 触发延时(秒): </div>
                <a-input-number style="width: 80%; height: 35px" :min="0" v-model:value="TriggerDelaySecond" />
              </div>
            </div>

            <div style="height: 100px; margin-top: 6%" v-if="TriggerType == 'TriggerInterval'">
              <div style="display: flex; width: 100%; align-items: center">
                <div style="width: 20%"> 间隔时间(分钟): </div>
                <a-input-number style="width: 50%; height: 35px" :min="1" v-model:value="TriggerInterval" />
              </div>
            </div>
            <div style="height: 170px; margin-top: 3%" v-if="TriggerType == 'TriggerTimed'">
              <div style="display: flex; width: 100%; align-items: center">
                <div style="width: 20%"> 类型选择: </div>
                <a-select ref="select" v-model:value="SelectTriggerTimed" style="width: 80%" @change="handleChange">
                  <a-select-option value="TriggerTimedDayInfos">日触发</a-select-option>
                  <a-select-option value="TriggerTimedWeekInfos">周触发</a-select-option>
                  <a-select-option value="TriggerTimedMonthInfos">月触发</a-select-option>
                  <a-select-option value="TriggerTimedYearInfos">年触发</a-select-option>
                </a-select>
                <!-- <a-time-picker />  时间框(时分秒)-->
              </div>
              <div style="display: flex; width: 100%; height: 155px; border: 1px solid; margin-top: 1%">
                <div style="width: 30%; border-right: 1px solid">
                  <!-- 年触发 -->
                  <div v-if="SelectTriggerTimed == 'TriggerTimedYearInfos'">
                    <div style="height: 20%; display: flex; align-items: center; margin-top: 1%">
                      <div style="width: 50%">选择月:</div>
                      <a-select ref="select" v-model:value="SelectMonth" style="width: 80%" :options="MonthSoption" />
                    </div>
                    <div style="height: 20%; display: flex; margin-top: 5%; align-items: center">
                      <div style="width: 50%">选择日:</div>
                      <a-select ref="select" v-model:value="Selectdaydata" style="width: 80%" :options="DaySoption" />
                    </div>
                    <div style="height: 20%; display: flex; margin-top: 5%; align-items: center">
                      <div style="width: 40%">时间:</div>
                      <a-time-picker v-model:value="Timevalue" format="HH:mm" />
                    </div>
                    <a-button size="small" style="margin-top: 6%" type="primary"
                      @click="AddTriggerConditionInfo('TriggerTimedYearInfos')">{{ IsAddTriggerType == 'Add' ? '添加' :
                      '编辑'
                      }}</a-button>
                  </div>
                  <!-- 月触发 -->
                  <div v-if="SelectTriggerTimed == 'TriggerTimedMonthInfos'">
                    <div style="height: 20%; display: flex; margin-top: 5%; align-items: center">
                      <div style="width: 50%">选择日:</div>
                      <a-select ref="select" v-model:value="Selectdaydata" style="width: 80%; margin-top: -1%"
                        :options="DaySoption" />
                    </div>
                    <div style="height: 20%; display: flex; margin-top: 5%; align-items: center">
                      <div style="width: 40%">时间:</div>
                      <a-time-picker v-model:value="Timevalue" format="HH:mm" />
                    </div>
                    <a-button size="small" style="margin-top: 6%" type="primary"
                      @click="AddTriggerConditionInfo('TriggerTimedMonthInfos')">{{ IsAddTriggerType == 'Add' ? '添加' :
                      '编辑'
                      }}</a-button>
                  </div>
                  <!-- 周触发 -->
                  <div v-if="SelectTriggerTimed == 'TriggerTimedWeekInfos'">
                    <div style="height: 20%; display: flex; margin-top: 5%; align-items: center">
                      <div style="width: 50%">选择周:</div>
                      <a-select ref="select" v-model:value="SelectWeek" style="width: 80%; margin-top: -1%"
                        :options="Weekoption" />
                    </div>
                    <div style="height: 20%; display: flex; margin-top: 5%; align-items: center">
                      <div style="width: 40%">时间:</div>
                      <a-time-picker v-model:value="Timevalue" format="HH:mm" />
                    </div>
                    <a-button size="small" style="margin-top: 6%" type="primary"
                      @click="AddTriggerConditionInfo('TriggerTimedWeekInfos')">{{ IsAddTriggerType == 'Add' ? '添加' :
                      '编辑'
                      }}</a-button>
                  </div>
                  <!-- 日触发 -->
                  <div v-if="SelectTriggerTimed == 'TriggerTimedDayInfos'">
                    <div style="height: 20%; display: flex; margin-top: 5%; align-items: center">
                      <div style="width: 40%">时间:</div>
                      <a-time-picker v-model:value="Timevalue" format="HH:mm" />
                    </div>
                    <a-button size="small" style="margin-top: 6%" type="primary"
                      @click="AddTriggerConditionInfo('TriggerTimedDayInfos')">{{ IsAddTriggerType == 'Add' ? '添加' :
                      '编辑'
                      }}</a-button>
                  </div>
                </div>
                <div style="width: 70%">
                  <a-dropdown :trigger="['contextmenu']">
                    <div>
                      <a-table :columns="Table_TriggerColumn" :data-source="Table_TriggerData" :pagination="false"
                        size="small" bordered :scroll="{ x: '100%', y: 100 }" @resizeColumn="handleResizeColumn"
                        :customRow="Table_TriggerTableClick" :row-selection="Table_TriggerowSelectionTable" />
                    </div>
                    <template #overlay v-if="RecordTrigger">
                      <a-menu style="width: 100px">
                        <a-menu-item @click="HandleTrigger('Edit')">
                          <template #icon>
                            <Icon icon="修改节点|svg" />
                          </template>
                          编辑
                        </a-menu-item>
                        <a-menu-item @click="HandleTrigger('Del')">
                          <template #icon>
                            <Icon icon="删除节点|svg" />
                          </template>
                          删除
                        </a-menu-item>
                      </a-menu>
                    </template>
                  </a-dropdown>
                </div>
              </div>
            </div>
          </a-card>
        </div>
      </div>
      <div class="InsInfo2">
        <div style="width: 100%; color: #1e90ff">逻辑表达式:</div>
        <div style="width: 100%; display: flex">
          <div style="border: 1px solid; width: 70%">
            <a-textarea v-model:value="InsExpression" style="width: 100%; font-size: 15px; border: 1px solid"
              :auto-size="{ minRows: 15, maxRows: 15 }" />
          </div>
          <a-dropdown :trigger="['contextmenu']">
            <div style="width: 30%">
              <a-table :columns="R_ExpressionTableColumn" :data-source="R_ExpressionTableData" :pagination="false"
                size="small" bordered :scroll="{ x: '100%', y: 328 }" @resizeColumn="handleResizeColumn"
                :customRow="TablecustomRow" />
            </div>
            <template #overlay>
              <a-menu>
                <!-- <a-menu-item  style="text-align: center;" @click="GoAmPage">采集管理</a-menu-item> -->
                <a-menu-item @click="GoAmPage">
                  <template #icon>
                    <Icon icon="采集管理|svg" />
                  </template>跳转采集管理
                </a-menu-item>
                <a-menu-item @click="DeleteQuantity()">
                  <template #icon>
                    <Icon icon="删除节点|svg" />
                  </template>删除实例量
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </div>
    </div>
    <template #footer>
      <a-button type="primary" @click="TemToIns">将模板存为实例</a-button>
      <a-button type="primary" @click="InsToTem">将实例存为模板</a-button>
      <a-button type="primary" @click="CSexpression">测试表达式</a-button>

      <!-- <a-button type="primary" >历史信息查询</a-button>
      <a-button type="primary" >自动执行</a-button>
      <a-button type="primary" >测试执行</a-button> -->
      <a-button type="primary" @click="GetDefExpression()">默认表达式</a-button>
      <a-button type="primary" @click="tjclick()" v-if="CZ_type == 'Add'">保存</a-button>
      <a-button type="primary" @click="tjclick()" v-if="CZ_type == 'Edit'">保存</a-button>
      <a-button type="error" @click="CloseInsModal()">取消</a-button>
    </template>
  </BasicModal>
  <!-- 参数配置 -->
  <BasicModal title="实例参数" :canFullscreen="false" v-model:visible="IsShowParmModal" centered :useWrapper="true"
    minHeight="220" width="30%" wrapClassName="DefaultModal">
    <div style="width: 100%; height: 200px">
      <div style="display: flex; margin-top: 3%">
        <div style="width: 20%; margin-left: 10%; margin-top: 1%">变量名称:</div>
        <a-input style="width: 50%" v-model:value="M_parmName" readonly />
      </div>
      <div style="display: flex; margin-top: 3%">
        <div style="width: 20%; margin-left: 10%; margin-top: 1%">变量类型:</div>
        <!-- <a-input style="width:50%" v-model:value="M_parmType"></a-input> -->
        <a-select ref="select" v-model:value="M_parmType" style="width: 50%" disabled>
          <a-select-option value="ParamRealValue">采集量值</a-select-option>
          <a-select-option value="ParamRealValueArray">采集量数组</a-select-option>
          <a-select-option value="ParamResData">资源量值</a-select-option>
          <a-select-option value="ParamResDataArray">资源量数组</a-select-option>
        </a-select>
      </div>
      <!-- <div style="display:flex;margin-top:3%">
        <div style="width:20%;margin-left:10%;margin-top:1%">参数说明: 应该和模板的参数描述对应上</div>
        <a-input style="width:50%" v-model:value="M_parmShuom" readonly></a-input>
      </div> -->
      <div style="display: none; margin-top: 3%">
        <div style="width: 20%; margin-left: 10%; margin-top: 1%">类型名称:</div>
        <a-input style="width: 50%" v-model:value="M_parmDes" />
      </div>
      <div style="display: flex; margin-top: 3%">
        <div style="width: 20%; margin-left: 10%; margin-top: 1%">变量选择:</div>
        <a-tooltip :title="M_parpmSelect" placement="bottom" color="cyan">
          <a-textarea style="width: 50%" readonly v-model:value="M_parpmSelect"
            :auto-size="{ minRows: 2, maxRows: 2 }" />
        </a-tooltip>
        <div class="flex flex-col gap-2 ml-2">
          <a-button type="primary" size="small" @click="ParmModalSet()">配置</a-button>
          <a-tooltip title="将清空已选择的关联量" color="cyan">
            <a-button type="primary" size="small" @click="cleanVariable()">清空</a-button>
          </a-tooltip>
        </div>
      </div>
    </div>
    <template #footer>
      <a-button type="primary" @click="ParmModal('ok')" v-if="O_type == 'Edit'">确定</a-button>
      <a-button type="primary" @click="ParmModal('canl')" v-if="O_type == 'Edit'">取消</a-button>
    </template>
  </BasicModal>
  <!-- 量配置对话框 -->
  <BasicModal title="量配置" :canFullscreen="false" v-model:visible="IsShowQcfg" centered width="50%" :minHeight="500"
    :useWrapper="true" wrapClassName="DefaultModal">
    <div style="width: 100%; height: 500px; overflow: auto" class="QfgModal DefaultTable">
      <div style="display: flex; min-width: 960px">
        <div style="
            width: 30%;
            height: 100%;
            border-right: 1px solid white;
            height: 500px;
            overflow: auto;
          ">
          <div style="min-height: 500px">
            <a-directory-tree :tree-data="QcgTreedata" v-model:expandedKeys="expandedKeys"
              v-model:selectedKeys="selectedKeys" :show-icon="false" @select="onSelect" :autoExpandParent="true">
              <template #switcherIcon></template>
              <template #title="{ data }">
                <div style="display: flex">
                  <div style="width: 16px">
                    <img v-if="data.TreeNodeType == 'ntRoot'" style="width: 16px; height: 16px; margin-top: 4px"
                      src="../../../../../assets/images/globe.svg" />
                    <img v-else-if="data.TreeNodeType == 'ntArea'" style="width: 16px; height: 16px; margin-top: 4px"
                      src="../../../../../assets/images/map.svg" />
                    <img v-else-if="data.TreeNodeType == 'ntStation'" style="width: 16px; height: 16px; margin-top: 4px"
                      src="../../../../../assets/images/folder.svg" />
                    <img v-else-if="data.TreeNodeType == 'ntRoom'" style="width: 16px; height: 16px; margin-top: 4px"
                      src="../../../../../assets/images/home.svg" />
                    <img v-else-if="data.TreeNodeType == 'ntDevice'" style="width: 16px; height: 16px; margin-top: 4px"
                      src="../../../../../assets/images/package.svg" />
                  </div>
                  <div style="flex-grow: 1">{{ data.title }}</div>
                </div>
              </template>
            </a-directory-tree>
          </div>
        </div>
        <div style="width: 70%; height: 80%; height: 500px; min-height: 500px">
          <div style="width: 100%; height: 8%; display: flex">
            <a-input-search v-model:value="Shaixaun" @search="ShaixaunQfgTable"
              style="width: 100%; height: 35px; margin-top: 0.5%" />
          </div>
          <div style="width: 100%; height: 92%"
            v-if="M_parmType == 'ParamRealValue' || M_parmType == 'ParamRealValueArray'">
            <a-table :columns="QfgTableColumn" :data-source="QfgTableData" :scroll="{ y: 440 }" :pagination="false"
              size="small" bordered :customRow="rightQfgTableClick" :row-selection="rowQfgSelectionTable"
              :showHeader="false" @resizeColumn="handleResizeColumn" />
          </div>
          <div style="width: 100%; height: 92%" v-else>
            <a-table :columns="QfgZYTableColumn" :data-source="QfgZYTableData" :scroll="{ y: 440 }" :pagination="false"
              size="small" bordered :customRow="rightQfgZYTableClick" :row-selection="rowQfgZYSelectionTable"
              :showHeader="false" @resizeColumn="handleResizeColumn" />
          </div>
        </div>
      </div>
    </div>
    <template #footer>
      <a-button type="primary" @click="ParmcfgModal('ok')">确定</a-button>
      <a-button type="primary" @click="ParmcfgModal('canl')">取消</a-button>
    </template>
  </BasicModal>

  <TestExecution @register="registerTestExecution" :R_ExpressionTableData="R_ExpressionTableData"
    @ExpressionData="ExpressionData" :InsID="InsID" />
  <ExecutionResult @register="registerExecutionResult" :Record_table="Ex_result" />
  <InsCalculatedamount @register="registerInsCalculatedamount" :CalcuType="CalcuType" />
  <TriggerFormulaModal @register="registerTriggerFormulaModal" :SelectTriggeroptions="SelectTriggeroptions"
    :DefaultTriggerFormula="DefaultTriggerFormula" @TriggerFormulaSuccess="TriggerFormulaSuccess" />
</template>
