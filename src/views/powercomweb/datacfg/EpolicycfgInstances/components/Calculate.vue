<script lang="ts">
import {
  defineComponent,
  ref,
  computed,
  watch,
  reactive,
  onMounted,
  nextTick,
  onBeforeUnmount,
} from 'vue'
import { BasicModal, useModalInner, useModal } from '@/components/Modal'
import { message, Modal, Table } from 'ant-design-vue'
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'
import { ErrorHandle, DelMilliseconds, AlarmColorMap, Fillcolor } from '@/common/common'
import HisCalculatedamount from './HisCalculatedamount.vue'
import HisCalculatedamountAlarm from './HisCalculatedamountAlarm.vue'
import AckAlarm from './AckAlarm.vue'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'
import { Icon } from '@/components/Icon'
// import { RpacfgStore } from '@/store/modules/RpacfgStore'
import { cloneDeep } from 'es-toolkit'
import { FormSchema, useForm, BasicForm } from '@/components/Form'
export default defineComponent({
  components: { Icon, BasicModal, HisCalculatedamount, HisCalculatedamountAlarm, AckAlarm, BasicForm },
  props: ['RecordTreeNode'],
  setup(props, { emit }) {
    const ISetXiangxiData = ref<boolean>(false)
    let Timer = null as any
    let RecordInsName = ''
    //颜色数据监听
    const datacfgInstance = datacfgStore() //实例化，获取颜色
    datacfgInstance.$onAction(({ name, args }) => {
      if (name == 'setSystemConfigInfos' && args.length == 1) {
        setTimeout(async () => {
          for (let i = 0; i < TableData.value.length; i++) {
            let FontColor = 'white'
            if (TableData.value[i].QuantityValid) {
              if (TableData.value[i].QuantityAlarmEnable == '否') {
                FontColor = await Fillcolor('有效', TableData.value[i].QuantityStateString)
              } else {
                // 屏蔽
                FontColor = await Fillcolor('屏蔽', '')
              }
            } else {
              FontColor = await Fillcolor('未知/无效', '')
            }
            TableData.value[i].FontColor = FontColor
          }
        }, 10)
      }
    })
    const pagination = ref({
      current: 1,
      pageSize: 20,
      defaultPageSize: 20,
      pageSizeOptions: ['20', '50', '75', '100'],
      showSizeChanger: true,
    })
    onMounted(() => {
      nextTick(() => {
        //InitData()
      })
    })
    onBeforeUnmount(() => {
      clearInterval(Timer)
    })
    watch(
      () => props.RecordTreeNode,
      (data, olData) => {
        if (data && data.type == 'Ins') {
          if (RecordInsName == '') {
            InitData()
            RecordInsName = data.title
          } else {
            if (RecordInsName !== data.title) {
              InitData()
            }
            RecordInsName = data.title
          }
        } else {
          RecordInsName = ''
          clearInterval(Timer)
        }
      },
      { deep: true }
    )
    function InitData() {
      IshowModal.value = false
      CfGdata.vlaue = []
      pagination.value.current = 1
      pagination.value.pageSize = 20
      //请求接口
      stateTable.selectedRowKeys = []
      Record_data.value = []
      TableData.value = []
      GetQuantityInfos()
    }
    function GetQuantityInfos() {
      let InsID = ''
      let QIDS = []
      InsID = props.RecordTreeNode.ID
      epolicyStore
        .GetQuantityInfosByInsID(InsID)
        .then((res) => {
          //获取量详细信息
          FillTableData(res.result)
        })
        .catch((err) => {
          ErrorHandle(err)
        })
    }
    //填充表格
    function FillTableData(data) {
      for (let i = 0; i < data.length; i++) {
        data[i].QuantityIDBF = data[i].QuantityID.replace(data[i].DeviceID + '@', '')
        data[i].InsName = props.RecordTreeNode.title
        data[i].QuantityAlarmEnable = QuantityAlarmEnableMap[data[i].QuantityAlarmEnable]
        data[i].QuantityAlarmTime = DelMilliseconds(data[i].QuantityAlarmTime)
        data[i].QuantityAlarmClearTime = DelMilliseconds(data[i].QuantityAlarmClearTime)
        data[i].key = i + 1
        if (i == data.length - 1) {
          //获取量实时数据
          let QIDS = data.map((item) => item.QuantityID)
          GetQinfoRealDataInfosByID({ QuantityIDs: QIDS }, data)
        }
      }
    }
    function GetQinfoRealDataInfosByID(QIDS, Qinfo) {
      if (Timer) {
        clearInterval(Timer)
      }
      epolicyStore
        .GetQRealDataInfos(QIDS)
        .then(async (res) => {
          TableData.value = []
          let data = res.result //实时
          for (let i = 0; i < Qinfo.length; i++) {
            for (let j = 0; j < data.length; j++) {
              if (Qinfo[i].QuantityID == data[j].QuantityID) {
                let FontColor = 'white'
                Qinfo[i].QuantityStateString =
                  data[j].QuantityAlarmAckFlag == true
                    ? data[j].QuantityStateString + '/已确认'
                    : QuantityStateMap[data[j].QuantityState] //QuantityStateMap[data[j].QuantityState];
                Qinfo[i].QuantityValue =
                  data[j].QuantityValid == true
                    ? Math.floor(data[j].QuantityValue * 100) / 100 + Qinfo[i].QuantityUnit
                    : '无效'
                Qinfo[i].QuantityValueTime = DelMilliseconds(data[j].QuantityValueTime)
                Qinfo[i].QuantityAlarmAckTime = DelMilliseconds(data[j].QuantityAlarmAckTime)
                Qinfo[i].QuantityAlarmAckInfo = data[j].QuantityAlarmAckInfo
                Qinfo[i].QuantityValid = data[j].QuantityValid
                Qinfo[i].QuantityAlarmAckFlag = data[j].QuantityAlarmAckFlag
                if (data[j].QuantityValid) {
                  if (Qinfo[i].QuantityAlarmEnable == '否') {
                    FontColor = await Fillcolor('有效', Qinfo[i].QuantityStateString)
                  } else {
                    // 屏蔽
                    FontColor = await Fillcolor('屏蔽', '')
                  }
                } else {
                  FontColor = await Fillcolor('未知/无效', '')
                }
                Qinfo[i].FontColor = FontColor
                TableData.value.push(Qinfo[i])
              }
            }
            if (i == Qinfo.length - 1) {
              emit('HandelJSLSucess', TableData.value)
            }
          }
        })
        .catch((err) => {
          ErrorHandle(err, '/epolicy/getQuantityRealDataInfos')
          TableData.value = []
        })
      Timer = setInterval(() => {
        GetQuantityInfos()
      }, 6 * 1000)
    }
    function handleChange(p, filters, sorter) {
      //未确认量告警分页
      //pagination.value.current = p.current;//当前也页码
      //pagination.value.pageSize = p.pageSize;//当前一页显示的数量
      if (p.pageSize !== pagination.value.pageSize) {
        pagination.value.current = 1
      } else {
        pagination.value.current = p.current
      }
      pagination.value.pageSize = p.pageSize
    }
    const epolicyStore = EpolicyStore()
    //对话框注册
    const minHeight = ref(480)
    const IshowModal = ref(false)
    const [register, { beforeCloseModal, closeModal }] = useModalInner()
    const [registerHisCalculatedamount, { openModal: openHisCalculatedamount }] = useModal()
    const [registerHisCalculatedamountAlarm, { openModal: openHisCalculatedamountAlarm }] =
      useModal()
    const [registerAckAlarm, { openModal: openAckAlarm }] = useModal()
    const QuantityAlarmEnableMap = {
      true: '否',
      false: '是',
    }
    //table数据定义
    const ISACKALARM = ref(false)
    const TableData = ref([]) as any
    const TableColumn = ref([
      {
        title: '序号',
        dataIndex: 'ordinal',
        align: 'left',
        width: 80,
        customRender: (record) => {
          if (pagination.value.current > 1) {
            return record.index + 1 + (pagination.value.current - 1) * pagination.value.pageSize
          } else {
            return record.index + 1
          }
        },
        resizable: true,
      },
      // {
      //   title: '实例名称',
      //   dataIndex: 'InsName',
      //   ellipsis: true,
      //   align: 'left',
      //   resizable: true,
      //   sorter: {
      //     compare: (a, b) => a.InsName.localeCompare(b.InsName),
      //   },
      //   width:150,
      // },
      {
        title: '量ID',
        dataIndex: 'QuantityIDBF',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityIDBF.localeCompare(b.QuantityIDBF),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
        width: 150,
      },
      {
        title: '量名称',
        dataIndex: 'QuantityName',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
        width: 150,
      },
      {
        title: '量类型',
        dataIndex: 'QuantityTypeString',
        ellipsis: true,
        align: 'left',
        resizable: true,
        width: 80,
        sorter: {
          compare: (a, b) => a.QuantityTypeString.localeCompare(b.QuantityTypeString),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '告警级别',
        dataIndex: 'QuantityStateString',
        width: 100,
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityStateString.localeCompare(b.QuantityStateString),
          //multiple: 5,
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '量值',
        dataIndex: 'QuantityValue',
        ellipsis: true,
        align: 'left',
        resizable: true,
        width: 80,
      },
      {
        title: '是否屏蔽',
        dataIndex: 'QuantityAlarmEnable',
        ellipsis: true,
        align: 'left',
        resizable: true,
        width: 100,
        sorter: {
          compare: (a, b) => a.QuantityAlarmEnable.localeCompare(b.QuantityAlarmEnable),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '获取时间',
        dataIndex: 'QuantityValueTime',
        width: 160,
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityValueTime.localeCompare(b.QuantityValueTime),
          //multiple: 5,
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '告警时间',
        dataIndex: 'QuantityAlarmTime',
        width: 160,
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityAlarmTime.localeCompare(b.QuantityAlarmTime),
          //multiple: 5,
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '清除时间',
        dataIndex: 'QuantityAlarmClearTime',
        width: 160,
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityAlarmClearTime.localeCompare(b.QuantityAlarmClearTime),
          //multiple: 5,
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '确认时间',
        dataIndex: 'QuantityAlarmAckTime',
        width: 160,
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityAlarmAckTime.localeCompare(b.QuantityAlarmAckTime),
          //multiple: 5,
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '确认信息',
        dataIndex: 'QuantityAlarmAckInfo',
        width: 120,
        ellipsis: true,
        align: 'left',
        resizable: true,
      },
      // {
      //   title: '描述',
      //   dataIndex: 'QuantityLocationDescription',
      //   ellipsis: true,
      //   align: 'left',
      //   resizable: true,
      //   sorter: {
      //     compare: (a, b) => a.QuantityLocationDescription.localeCompare(b.QuantityLocationDescription),
      //   },
      //   width:0.1,
      // },
    ]) as any
    const stateTable = reactive<{
      selectedRowKeys: []
    }>({
      selectedRowKeys: [],
    }) as any
    const Record_data = ref([]) as any
    const rowSelectionTable = computed(() => {
      return {
        // getCheckboxProps: () => ({
        //   style: { display: 'none' },
        // }),
        //hideSelectAll: true,
        columnWidth: 40,
        selectedRowKeys: stateTable.selectedRowKeys,
        onChange: (selectedRowKeys, record) => {
          stateTable.selectedRowKeys = selectedRowKeys
          Record_data.value = record
          // if(selectedRowKeys.length > 0){
          //   stateTable.selectedRowKeys = [selectedRowKeys[selectedRowKeys.length - 1]];
          // }else{
          //   stateTable.selectedRowKeys = []
          // }
        },
      }
    })
    const rightTableClick = computed(() => (record) => {
      return {
        style: {
          color: record.FontColor,
        },
        onContextmenu: (event) => {
          event.preventDefault()
          selectRowTable(record, 2)
          PDGJQR()
        },
        onClick: () => {
          selectRowTable(record, 1)
        },
      }
    })
    function PDGJQR() {
      ISACKALARM.value = false
      if (Record_data.value.length == 1) {
        let record = Record_data.value[0]
        if (record.QuantityValid) {
          if (record.QuantityAlarmAckFlag == false && record.QuantityAlarmUUID == '') {
            ISACKALARM.value = true
          } else if (record.QuantityAlarmAckFlag == false && record.QuantityAlarmUUID !== '') {
            if (record.QuantityAlarmEnable == '是') {
              ISACKALARM.value = true
            } else {
              ISACKALARM.value = false
            }
          } else if (record.QuantityAlarmAckFlag == true) {
            ISACKALARM.value = true
          }
        } else {
          ISACKALARM.value = true
        }
      } else {
        for (let i = 0; i < Record_data.value.length; i++) {
          if (
            Record_data.value[i].QuantityAlarmAckFlag == true ||
            Record_data.value[i].QuantityAlarmUUID == '' ||
            !Record_data.value[i].QuantityValid ||
            Record_data.value[i].QuantityStateString.indexOf('正常') != -1 ||
            Record_data.value[i].QuantityAlarmEnable == '是'
          ) {
            ISACKALARM.value = true
            return
          }
        }
      }
    }
    function selectRowTable(record, e) {
      if (e == 1) {
        if (stateTable.selectedRowKeys[0] == record.key) {
          Record_data.value = []
          stateTable.selectedRowKeys = []
        } else {
          Record_data.value = [record]
          stateTable.selectedRowKeys = [record.key]
        }
      } else {
        if (Record_data.value.length <= 1) {
          stateTable.selectedRowKeys = [record.key]
          Record_data.value = [record]
        }
      }
    }
    function handleResizeColumn(w, col) {
      col.width = w
    }
    //详细数据定义
    const Qtype = ref('') as any
    const YCYTname = ref([
      '量ID',
      '量名称',
      '量类型',
      '是否屏蔽',
      '单位',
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
      '描述',
    ])
    //遥信 遥控
    const YXTKname = ref([
      '量ID',
      '量名称',
      '量类型',
      '是否屏蔽',
      '告警级别',
      '告警触发',
      '告警显示0',
      '告警显示1',
      '描述',
    ])
    const CfGdata = ref([]) as any
    const originCfGdata = ref<any>(undefined)

    function handleShow(visible) {
      IshowModal.value = false
      CfGdata.vlaue = []
      if (visible) {
        pagination.value.current = 1
        pagination.value.pageSize = 20
        //请求接口
        stateTable.selectedRowKeys = []
        Record_data.value = []
        TableData.value = []
        let InsID = ''
        if (props.RecordTreeNode.type == 'Ins') {
          InsID = props.RecordTreeNode.ID
        }
        let QIDS = []
        epolicyStore
          .GetQuantityInfosByInsID(InsID)
          .then((res) => {
            //获取量详细信息
            FillTableData(res.result)
          })
          .catch((err) => {
            ErrorHandle(err, '/epolicy/getQuantityInfos?InstancesID=')
          })
      }
    }
    //获取量实时数据
    const QuantityStateMap = {
      CRITICAL: '紧急告警',
      MAJOR: '主要告警',
      MINOR: '次要告警',
      HINT: '提示告警',
      CLEAR: '正常',
    }

    function GetXiangxiData() {
      CfGdata.value = []
      if (Record_data.value.length == 1) {
        //单选
        if (
          Record_data.value[0].QuantityType == 'AI' ||
          Record_data.value[0].QuantityType == 'AO'
        ) {
          // 遥测遥调
          const {
            QuantityIDBF,
            QuantityName,
            QuantityTypeString,
            QuantityAlarmEnable,
            QuantityUnit,
            Up2Value,
            Up2ReconverValue,
            Up2AlarmLevel,
            UpValue,
            UpReconverValue,
            UpAlarmLevel,
            LowReconverValue,
            LowValue,
            LowAlarmLevel,
            Low2ReconverValue,
            Low2Value,
            Low2AlarmLevel,
            QuantityDescription,
          } = Record_data.value[0]
          CfGdata.value.push(
            QuantityIDBF,
            QuantityName,
            QuantityTypeString,
            QuantityAlarmEnable == '是' ? 'false' : 'true',
            QuantityUnit,
            Up2Value,
            Up2ReconverValue,
            Up2AlarmLevel,
            UpValue,
            UpReconverValue,
            UpAlarmLevel,
            LowReconverValue,
            LowValue,
            LowAlarmLevel,
            Low2ReconverValue,
            Low2Value,
            Low2AlarmLevel,
            QuantityDescription
          )
          minHeight.value = 550
          Qtype.value = Record_data.value[0].QuantityType
        } else {
          const {
            QuantityIDBF,
            QuantityName,
            QuantityTypeString,
            QuantityAlarmEnable,
            AlertLevel,
            AlertTrigger,
            Alert0Show,
            Alert1Show,
            QuantityDescription,
          } = Record_data.value[0]
          CfGdata.value.push(
            QuantityIDBF,
            QuantityName,
            QuantityTypeString,
            QuantityAlarmEnable == '是' ? 'false' : 'true',
            AlertLevel,
            AlertTrigger,
            Alert0Show,
            Alert1Show,
            QuantityDescription
          )
          minHeight.value = 330
          Qtype.value = Record_data.value[0].QuantityType
        }
        IshowModal.value = true
      } else if (Record_data.value.length > 1) {
        //多选
        ISetXiangxiData.value = false
        let FistQtype = Record_data.value[0].QuantityType
        Record_data.value.forEach((item, index) => {
          if (index !== 0) {
            if (item.QuantityType !== FistQtype) {
              //说明选择的量类型不同
              ISetXiangxiData.value = true
            }
          }
        })
        if (!ISetXiangxiData.value) {
          let processedData: object = processArray(JSON.parse(JSON.stringify(Record_data.value)))
          if (FistQtype == 'AI' || FistQtype == 'AO') {
            const {
              QuantityIDBF,
              QuantityName,
              QuantityTypeString,
              QuantityAlarmEnable,
              QuantityUnit,
              Up2Value,
              Up2ReconverValue,
              Up2AlarmLevel,
              UpValue,
              UpReconverValue,
              UpAlarmLevel,
              LowReconverValue,
              LowValue,
              LowAlarmLevel,
              Low2ReconverValue,
              Low2Value,
              Low2AlarmLevel,
              QuantityDescription,
            } = processedData as any
            CfGdata.value.push(
              QuantityIDBF,
              QuantityName,
              QuantityTypeString,
              QuantityAlarmEnable == '是' ? 'false' : 'true',
              QuantityUnit,
              Up2Value,
              Up2ReconverValue,
              Up2AlarmLevel,
              UpValue,
              UpReconverValue,
              UpAlarmLevel,
              LowReconverValue,
              LowValue,
              LowAlarmLevel,
              Low2ReconverValue,
              Low2Value,
              Low2AlarmLevel,
              QuantityDescription
            )
            minHeight.value = 480
            Qtype.value = FistQtype
          } else {
            const {
              QuantityIDBF,
              QuantityName,
              QuantityTypeString,
              QuantityAlarmEnable,
              AlertLevel,
              AlertTrigger,
              Alert0Show,
              Alert1Show,
              QuantityDescription,
            } = processedData as any
            CfGdata.value.push(
              QuantityIDBF,
              QuantityName,
              QuantityTypeString,
              QuantityAlarmEnable == '是' ? 'true' : 'false',
              AlertLevel,
              AlertTrigger,
              Alert0Show,
              Alert1Show,
              QuantityDescription
            )
            minHeight.value = 300
            Qtype.value = FistQtype
          }
        }
        IshowModal.value = true
      } else {
        message.error({ content: '请先选中一行！！！', key: '1' })
      }
      originCfGdata.value = cloneDeep(CfGdata.value)
    }
    function processArray(arr: any[]) {
      if (arr.length === 0) return {}
      // 获取所有对象的属性名
      const keys = Object.keys(arr[0])
      // 创建一个新对象
      const result: any = {}
      // 遍历每个属性
      for (const key of keys) {
        // 检查所有对象的当前属性值是否相同
        const isSame = arr.every((obj) => obj[key] === arr[0][key])
        result[key] = isSame ? arr[0][key] : '' // 相同则保留，不同则赋值为空
      }
      return result
    }
    function handleShowModal(visible) {
      if (!visible) {
        IshowModal.value = false
      }
      setFieldsValue({ standardValue: null, rangeLimitPercentage: null, dualRangeLimitPercentage: null })
    }
    function GetHisData() {
      if (Record_data.value.length > 0) {
        openHisCalculatedamount(true)
      } else {
        message.error({ content: '请先选中一行！！！', key: '1' })
      }
    }
    function GetHisAlarm() {
      if (Record_data.value.length > 0) {
        openHisCalculatedamountAlarm(true)
      } else {
        message.error({ content: '请先选中一行！！！', key: '1' })
      }
    }
    //告警确认
    function AckAlarm() {
      setTimeout(() => {
        openAckAlarm(true)
      }, 200)
    }
    async function UpdateTable(data) {
      for (let i = 0; i < TableData.value.length; i++) {
        for (let j = 0; j < Record_data.value.length; j++) {
          if (TableData.value[i].QuantityID == Record_data.value[j].QuantityID) {
            TableData.value[i].QuantityAlarmAckTime = data[0]
            TableData.value[i].QuantityAlarmAckInfo = data[1]
            TableData.value[i].QuantityAlarmAckFlag = true
            TableData.value[i].QuantityStateString =
              TableData.value[i].QuantityStateString + '/已确认'
            let FontColor = 'white'
            if (TableData.value[i].QuantityValid) {
              if (TableData.value[i].QuantityAlarmEnable == '否') {
                FontColor = await Fillcolor('有效', TableData.value[i].QuantityStateString)
              } else {
                // 屏蔽
                FontColor = await Fillcolor('屏蔽', '')
              }
            } else {
              FontColor = await Fillcolor('未知/无效', '')
            }
            TableData.value[i].FontColor = FontColor
            break
          }
        }
      }
    }
    //设置
    async function onOk() {
      message.loading({ content: '数据修改中。。。', duration: 20, key: '1' })
      let parmps: object = {}
      let QuantityInfos = [] as any
      let flag = false
      if (Record_data.value.length == 1) {
        //单选
        if (
          Record_data.value[0].QuantityTypeString == '遥测' ||
          Record_data.value[0].QuantityTypeString == '遥调'
        ) {
          QuantityInfos.push({
            CUID: Record_data.value[0].CUID,
            DeviceID: Record_data.value[0].DeviceID,
            QuantityID: Record_data.value[0].QuantityID,
            QuantityName: CfGdata.value[1],
            QuantityType: Record_data.value[0].QuantityType,
            QuantityTypeString: Record_data.value[0].QuantityTypeString,
            QuantityUnit: CfGdata.value[4],

            UpValue: Number(CfGdata.value[8]),
            UpReconverValue: Number(CfGdata.value[9]),
            UpAlarmLevel: CfGdata.value[10],

            Up2Value: Number(CfGdata.value[5]),
            Up2ReconverValue: Number(CfGdata.value[6]),
            Up2AlarmLevel: CfGdata.value[7],

            LowValue: Number(CfGdata.value[12]),
            LowReconverValue: Number(CfGdata.value[11]),
            LowAlarmLevel: CfGdata.value[13],

            Low2Value: Number(CfGdata.value[15]),
            Low2ReconverValue: Number(CfGdata.value[14]),
            Low2AlarmLevel: CfGdata.value[16],

            QuantityAlarmEnable: CfGdata.value[3] == 'true' ? true : false,
            QuantityDescription: CfGdata.value[17],
          })
          parmps = {
            CUID: Record_data.value[0].CUID,
            QuantityInfos: QuantityInfos,
          }
          flag = CheckYXYTData(parmps, 'YCYT')
        } else {
          //遥信 遥控
          QuantityInfos.push({
            CUID: Record_data.value[0].CUID,
            DeviceID: Record_data.value[0].DeviceID,
            QuantityID: Record_data.value[0].QuantityID,
            QuantityName: CfGdata.value[1],
            QuantityType: Record_data.value[0].QuantityType,
            AlertTrigger: Number(CfGdata.value[5]),
            AlertLevel: CfGdata.value[4],
            Alert0Show: CfGdata.value[6],
            Alert1Show: CfGdata.value[7],
            QuantityAlarmEnable: CfGdata.value[3] == 'true' ? true : false,
            QuantityDescription: CfGdata.value[8],
          })
          parmps = {
            CUID: Record_data.value[0].CUID,
            QuantityInfos: QuantityInfos,
          }

          flag = CheckYXYTData(parmps, '')
        }
      } else {
        //多选
        let QuantityAlarmEnableMap = {
          是: false,
          否: true,
        }
        if (
          Record_data.value[0].QuantityTypeString == '遥测' ||
          Record_data.value[0].QuantityTypeString == '遥调'
        ) {
          for (let i = 0; i < Record_data.value.length; i++) {
            let item = Record_data.value[i]
            QuantityInfos.push({
              CUID: item.CUID,
              DeviceID: item.DeviceID,
              QuantityID: item.QuantityID,
              QuantityName: item.QuantityName,
              QuantityType: item.QuantityType,
              QuantityTypeString: item.QuantityTypeString,
              QuantityUnit: CfGdata.value[4] == '' ? item.QuantityUnit : CfGdata.value[4],

              UpValue: CfGdata.value[8] == '' ? item.UpValue : Number(CfGdata.value[8]),
              UpReconverValue:
                CfGdata.value[9] == '' ? item.UpReconverValue : Number(CfGdata.value[9]),
              UpAlarmLevel: CfGdata.value[10] == '' ? item.UpAlarmLevel : CfGdata.value[10],

              Up2Value: CfGdata.value[5] == '' ? item.Up2Value : Number(CfGdata.value[5]),
              Up2ReconverValue:
                CfGdata.value[6] == '' ? item.Up2ReconverValue : Number(CfGdata.value[6]),
              Up2AlarmLevel: CfGdata.value[7] == '' ? item.Up2AlarmLevel : CfGdata.value[7],

              LowValue: CfGdata.value[12] == '' ? item.LowValue : Number(CfGdata.value[12]),
              LowReconverValue:
                CfGdata.value[11] == '' ? item.LowReconverValue : Number(CfGdata.value[11]),
              LowAlarmLevel: CfGdata.value[13] == '' ? item.LowAlarmLevel : CfGdata.value[13],

              Low2Value: CfGdata.value[15] == '' ? item.Low2Value : Number(CfGdata.value[15]),
              Low2ReconverValue:
                CfGdata.value[14] == '' ? item.Low2ReconverValue : Number(CfGdata.value[14]),
              Low2AlarmLevel: CfGdata.value[16] == '' ? item.Low2AlarmLevel : CfGdata.value[16],

              QuantityAlarmEnable:
                CfGdata.value[3] == ''
                  ? QuantityAlarmEnableMap[item.QuantityAlarmEnable]
                  : CfGdata.value[3] == 'true'
                    ? true
                    : false,
              QuantityDescription:
                CfGdata.value[17] == '' ? item.QuantityDescription : CfGdata.value[17],
            })
          }
          parmps = {
            CUID: Record_data.value[0].CUID,
            QuantityInfos: QuantityInfos,
          }
          flag = CheckYXYTData(parmps, 'YCYT')
        } else {
          for (let i = 0; i < Record_data.value.length; i++) {
            let item = Record_data.value[i]
            QuantityInfos.push({
              CUID: item.CUID,
              DeviceID: item.DeviceID,
              QuantityID: item.QuantityID,
              QuantityName: item.QuantityName,
              QuantityType: item.QuantityType,
              AlertTrigger: CfGdata.value[5] == '' ? item.AlertTrigger : Number(CfGdata.value[5]),
              AlertLevel: CfGdata.value[4] == '' ? item.AlertLevel : CfGdata.value[4],
              Alert0Show: CfGdata.value[6] == '' ? item.Alert0Show : CfGdata.value[6],
              Alert1Show: CfGdata.value[7] == '' ? item.Alert1Show : CfGdata.value[7],
              QuantityAlarmEnable:
                CfGdata.value[3] == ''
                  ? QuantityAlarmEnableMap[item.QuantityAlarmEnable]
                  : CfGdata.value[3] == 'true'
                    ? true
                    : false,
              QuantityDescription:
                CfGdata.value[8] == '' ? item.QuantityDescription : CfGdata.value[8],
            })
          }
          parmps = {
            CUID: Record_data.value[0].CUID,
            QuantityInfos: QuantityInfos,
          }
          flag = CheckYXYTData(parmps, '')
        }
      }
      if (flag) {
        //调用接口
        try {
          epolicyStore.SetQuantityInfos(parmps)
          epolicyStore.GetInsInfos()
          message.success({ content: '量信息修改成功', key: '1' })
          IshowModal.value = false
        } catch (err) {
          message.destroy()
          ErrorHandle(err)
        }
      }
    }

    function onCancel() {
      beforeCloseModal(originCfGdata.value, CfGdata.value).then((res) => {
        IshowModal.value = !res
      })
    }
    function CheckYXYTData(data, type) {
      let flag = true
      if (type == 'YCYT') {
        for (let i = 0; i < data.QuantityInfos.length; i++) {
          let RecordParm = data.QuantityInfos[i]
          if (RecordParm.Up2Value < RecordParm.Up2ReconverValue) {
            message.error('量信息修改失败,上上限阈值需要大于等于上上限恢复值')
            flag = false
          } else if (RecordParm.UpValue < RecordParm.LowValue) {
            message.error('量信息修改失败,上限阈值需要大于等于下限阈值')
            flag = false
          } else if (RecordParm.UpValue < RecordParm.UpReconverValue) {
            message.error('量信息修改失败,上限阈值需要大于等于上限恢复值')
            flag = false
          } else if (
            RecordParm.Up2ReconverValue < RecordParm.UpValue ||
            RecordParm.Up2ReconverValue < RecordParm.UpReconverValue
          ) {
            message.error('量信息修改失败,上上限恢复值需要大于等于上限阈值和上限恢复值')
            flag = false
          } else if (
            RecordParm.Up2Value < RecordParm.UpValue ||
            RecordParm.Up2Value < RecordParm.UpReconverValue
          ) {
            message.error('量信息修改失败,上上限阈值需要大于等于上限阈值和上限恢复值')
            flag = false
          } else if (RecordParm.LowReconverValue < RecordParm.LowValue) {
            message.error('量信息修改失败,下限恢复值需要大于等于下限阈值')
            flag = false
          } else if (RecordParm.Low2ReconverValue < RecordParm.Low2Value) {
            message.error('量信息修改失败,下下限恢复值需要大于等于下下限阈值')
            flag = false
          } else if (
            RecordParm.LowValue < RecordParm.Low2ReconverValue ||
            RecordParm.LowValue < RecordParm.Low2Value
          ) {
            message.error('量信息修改失败,下限阈值需要大于等于下下限阈值和下下限恢复值')
            flag = false
          } else if (
            RecordParm.LowReconverValue < RecordParm.Low2Value ||
            RecordParm.LowReconverValue < RecordParm.Low2ReconverValue
          ) {
            message.error('量信息修改失败,下限恢复值需要大于等于下下限阈值和下下限恢复值')
            flag = false
          }
          if (RecordParm.UpAlarmLevel == '') {
            flag = false
            message.error('越上限告警等级不能为空')
          }
          if (RecordParm.Up2AlarmLevel == '') {
            flag = false
            message.error('越上上限告警等级不能为空')
          }
          if (RecordParm.LowAlarmLevel == '') {
            flag = false
            message.error('越下限告警等级不能为空')
          }
          if (RecordParm.Low2AlarmLevel == '') {
            flag = false
            message.error('越下下限告警等级不能为空')
          }
        }
      } else {
        for (let i = 0; i < data.QuantityInfos.length; i++) {
          let RecordParm = data.QuantityInfos[i]
          if (RecordParm.AlertTrigger === '') {
            flag = false
            message.error('告警触发值不能为空')
          }
          if (RecordParm.AlertLevel === '') {
            flag = false
            message.error('告警级别不能为空')
          }
        }
      }
      return flag
    }

    const isRowRelated = ref(true) as any
    const handleTableContextmenu = (event) => {
      const target = event.target
      if (target.closest('td')) {
        isRowRelated.value = true
      }
      else {
        isRowRelated.value = false
      }
      event.preventDefault()
      event.stopPropagation()
    }

    function updatePageSize(size: number) {
      pagination.value.current = 1
      pagination.value.pageSize = size
    }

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
        dualRangeLimitPercentage
      )
      // if (Record_data.value.length > 1) {
      // CfGdata.value[2] = CfGdata.value[3] = upperExtreme
      // CfGdata.value[11] = CfGdata.value[12] = lowerExtreme
      // CfGdata.value[5] = CfGdata.value[6] = upperLimit
      // CfGdata.value[8] = CfGdata.value[9] = lowerLimit
      // } else {
      CfGdata.value[5] = CfGdata.value[6] = upperExtreme
      CfGdata.value[14] = CfGdata.value[15] = lowerExtreme
      CfGdata.value[8] = CfGdata.value[9] = upperLimit
      CfGdata.value[11] = CfGdata.value[12] = lowerLimit
      // }
    }

    return {
      showCalculateBtn,
      calculate,
      registerForm,
      updatePageSize,
      isRowRelated,
      handleTableContextmenu,
      register,
      handleShow,
      closeModal,
      TableData,
      TableColumn,
      GetXiangxiData,
      GetHisData,
      GetHisAlarm,
      rowSelectionTable,
      rightTableClick,
      Record_data,
      handleResizeColumn,
      IshowModal,
      handleShowModal,
      YCYTname,
      YXTKname,
      CfGdata,
      Qtype,
      minHeight,
      registerHisCalculatedamount,
      registerHisCalculatedamountAlarm,
      AckAlarm,
      ISACKALARM,
      registerAckAlarm,
      UpdateTable,
      pagination,
      handleChange,
      onOk,
      onCancel,
      ISetXiangxiData,
    }
  },
})
</script>

<template>
  <div style="width: 100%; height: 100%">
    <a-dropdown :trigger="['contextmenu']">
      <div class="DefaultTable" @contextmenu="handleTableContextmenu" v-auto-page-size="{
        callback: updatePageSize,
      }">
        <a-table :columns="TableColumn" :data-source="TableData" :pagination="pagination" @change="handleChange"
          size="small" bordered :scroll="{ y: 'calc(100vh - 150px)' }" style="height: calc(100vh - 114px);"
          :customRow="rightTableClick" @resizeColumn="handleResizeColumn" :row-selection="rowSelectionTable" />
      </div>
      <template #overlay>
        <a-menu v-if="isRowRelated">
          <a-menu-item @click="GetXiangxiData" v-if="Record_data.length == 1"><template #icon>
              <Icon icon="详细信息|svg" />
            </template>详细数据</a-menu-item>
          <a-menu-item @click="GetXiangxiData" v-if="Record_data.length > 1" :disabled="ISetXiangxiData"><template
              #icon>
              <Icon icon="详细信息|svg" />
            </template>详细数据</a-menu-item>
          <a-menu-item @click="GetHisData" :disabled="Record_data.length > 1 ||
            (Record_data[0]?.QuantityTypeString !== '遥测' &&
              Record_data[0]?.QuantityTypeString !== '遥调')
            "><template #icon>
              <Icon icon="历史曲线|svg" />
            </template>历史曲线</a-menu-item>
          <a-menu-item @click="GetHisAlarm" :disabled="Record_data.length > 1"><template #icon>
              <Icon icon="历史告警|svg" />
            </template>历史告警</a-menu-item>
          <a-menu-item @click="AckAlarm" :disabled="ISACKALARM" v-if="Record_data && Record_data.length == 1"><template
              #icon>
              <Icon icon="告警确认|svg" />
            </template>告警确认</a-menu-item>
          <a-menu-item @click="AckAlarm" :disabled="ISACKALARM" v-if="Record_data && Record_data.length > 1"><template
              #icon>
              <Icon icon="告警确认|svg" />
            </template>确认所有</a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>
  </div>
  <BasicModal title="详细数据" :canFullscreen="false" v-model:visible="IshowModal" :useWrapper="true"
    @visible-change="handleShowModal" centered :minHeight="minHeight" maxHeight="600" wrapClassName="DefaultModal"
    @enter-confirm="onOk()">
    <div :style="{ width: '100%', marginTop: '10px' }" v-if="Record_data.length == 1">
      <!-- 遥测遥调     :showCancelBtn="false" :showOkBtn="false"-->
      <div v-if="Qtype == 'AI' || Qtype == 'AO'">
        <div v-for="(item, i) in YCYTname" :key="i" style="display: flex; width: 90%; height: 8%; margin-left: 10%">
          <div style="width: 160px; font-size: 15px; height: 20px; margin-top: 1%">
            {{ YCYTname[i] }}
          </div>
          <a-input v-model:value="CfGdata[i]" style="height: 30px; width: 50%" v-if="i == 2 || i == 0" disabled />
          <a-input v-model:value="CfGdata[i]" style="height: 30px; width: 50%" v-else-if="i == 1" />
          <a-select ref="select" v-model:value="CfGdata[i]" style="width: 50%" v-else-if="i == 3">
            <a-select-option value="false">是</a-select-option>
            <a-select-option value="true">否</a-select-option>
          </a-select>
          <a-input v-model:value="CfGdata[i]" style="height: 30px; width: 50%"
            v-else-if="i !== 7 && i !== 10 && i !== 13 && i !== 16" />
          <a-select ref="select" v-model:value="CfGdata[i]" style="width: 50%" v-else>
            <a-select-option value="CRITICAL">紧急告警</a-select-option>
            <a-select-option value="MAJOR">主要告警</a-select-option>
            <a-select-option value="MINOR">次要告警</a-select-option>
            <a-select-option value="HINT">提示告警</a-select-option>
          </a-select>
        </div>
      </div>

      <!-- 遥信遥控 -->
      <div v-if="Qtype == 'DI' || Qtype == 'DO'">
        <div v-for="(item, i) in YXTKname" :key="i" style="display: flex; width: 90%; height: 8%; margin-left: 10%">
          <div style="width: 160px; font-size: 15px; height: 20px; margin-top: 1%">
            {{ YXTKname[i] }}
          </div>
          <a-input v-model:value="CfGdata[i]" style="height: 30px; width: 50%" v-if="i == 2 || i == 0" disabled />
          <a-input v-model:value="CfGdata[i]" style="height: 30px; width: 50%"
            v-else-if="i == 1 || i == 6 || i == 7 || i == 8" />
          <a-select ref="select" v-model:value="CfGdata[i]" style="width: 50%" v-else-if="i == 3">
            <a-select-option value="false">是</a-select-option>
            <a-select-option value="true">否</a-select-option>
          </a-select>
          <a-select ref="select" v-model:value="CfGdata[i]" style="width: 50%" v-else-if="i == 5">
            <a-select-option value="0">0</a-select-option>
            <a-select-option value="1">1</a-select-option>
          </a-select>
          <a-select ref="select" v-model:value="CfGdata[i]" style="width: 50%" v-else>
            <a-select-option value="CRITICAL">紧急告警</a-select-option>
            <a-select-option value="MAJOR">主要告警</a-select-option>
            <a-select-option value="MINOR">次要告警</a-select-option>
            <a-select-option value="HINT">提示告警</a-select-option>
          </a-select>
        </div>
      </div>
    </div>
    <div :style="{ width: '100%', marginTop: '10px' }" v-if="Record_data.length > 1">
      <div v-if="Qtype == 'AI' || Qtype == 'AO'">
        <div v-for="(item, i) in YCYTname" :key="i" style="display: flex; width: 90%; height: 8%; margin-left: 10%">
          <div style="width: 160px; font-size: 15px; height: 20px; margin-top: 1%" v-if="i !== 0 && i !== 1 && i !== 2">
            {{
            YCYTname[i] }}</div>
          <!-- <a-input v-model:value="CfGdata[i]" style="height:30px;width:50%" v-if="i ==0 && i == 1 && i ==2"></a-input> -->
          <a-select ref="select" v-model:value="CfGdata[i]" style="width: 50%" v-if="i == 3">
            <a-select-option value="false">是</a-select-option>
            <a-select-option value="true">否</a-select-option>
          </a-select>
          <a-input v-model:value="CfGdata[i]" style="height: 30px; width: 50%"
            v-else-if="i !== 7 && i !== 10 && i !== 13 && i !== 16 && i !== 0 && i !== 1 && i !== 2" />
          <a-select ref="select" v-model:value="CfGdata[i]" style="width: 50%"
            v-else-if="i == 7 || i == 10 || i == 13 || i == 16">
            <a-select-option value="CRITICAL">紧急告警</a-select-option>
            <a-select-option value="MAJOR">主要告警</a-select-option>
            <a-select-option value="MINOR">次要告警</a-select-option>
            <a-select-option value="HINT">提示告警</a-select-option>
          </a-select>
        </div>
      </div>

      <!-- 遥信遥控 -->
      <div v-if="Qtype == 'DI' || Qtype == 'DO'">
        <div v-for="(item, i) in YXTKname" :key="i" style="display: flex; width: 90%; height: 8%; margin-left: 10%">
          <div style="width: 160px; font-size: 15px; height: 20px; margin-top: 1%" v-if="i !== 0 && i !== 1 && i !== 2">
            {{
            YXTKname[i] }}
          </div>
          <a-select ref="select" v-model:value="CfGdata[i]" style="width: 50%" v-if="i == 3">
            <a-select-option value="false">是</a-select-option>
            <a-select-option value="true">否</a-select-option>
          </a-select>
          <a-select ref="select" v-model:value="CfGdata[i]" style="width: 50%" v-else-if="i == 5">
            <a-select-option value="0">0</a-select-option>
            <a-select-option value="1">1</a-select-option>
          </a-select>
          <a-select ref="select" v-model:value="CfGdata[i]" style="width: 50%" v-else-if="i == 4">
            <a-select-option value="CRITICAL">紧急告警</a-select-option>
            <a-select-option value="MAJOR">主要告警</a-select-option>
            <a-select-option value="MINOR">次要告警</a-select-option>
            <a-select-option value="HINT">提示告警</a-select-option>
          </a-select>
          <a-input v-model:value="CfGdata[i]" style="height: 30px; width: 50%"
            v-else-if="i !== 3 && i !== 4 && i !== 5 && i !== 0 && i !== 1 && i !== 2" />
        </div>
      </div>
    </div>

    <div class="form-box">
      <BasicForm @register="registerForm" style="width: 70%; padding-left: 52px;" label-align="left"
        :show-action-button-group="false" :label-width="160" />
      <a-button type="primary" style="margin-left: 4px;" v-show="showCalculateBtn" @click="calculate">计算</a-button>
    </div>
    <template #footer>
      <a-button type="primary" @click="onOk()" tabindex="90">设置</a-button>
      <a-button type="error" @click="onCancel()" tabindex="91">关闭</a-button>
    </template>
  </BasicModal>
  <HisCalculatedamount @register="registerHisCalculatedamount" :Record_data="Record_data" />
  <HisCalculatedamountAlarm @register="registerHisCalculatedamountAlarm" :Record_data="[Record_data, '']"
    :RecordTreeNode="RecordTreeNode" />
  <AckAlarm @register="registerAckAlarm" :AckInfo="Record_data" @UpdateTable="UpdateTable" />
</template>

<style lang="less">
.vben-basic-form .ant-form-item:not(.ant-form-item-with-help) {
  margin-bottom: 0;
}

[data-theme="dark"] .form-box .ant-form-item-label>label {
  color: #fff;
}
</style>
<style lang="less" scoped>
.form-box {
  display: flex;
  align-items: flex-end;
}
</style>
