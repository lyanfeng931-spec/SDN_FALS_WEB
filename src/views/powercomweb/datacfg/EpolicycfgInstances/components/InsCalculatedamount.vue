<script lang="ts" setup>
import type { FormSchema } from '@/components/Form'
import { message, Modal } from 'ant-design-vue'
import { computed, reactive, ref, watch } from 'vue'
import { BasicForm, useForm } from '@/components/Form'
import { BasicModal, useModalInner } from '@/components/Modal'
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'

type Key = string | number
const props = defineProps(['CalcuType'])// 类型  模板ID  实例ID
const epolicyStore = EpolicyStore()
let RecordtCalculData = [] as any
const minHeight = ref(555)
const [register, { beforeCloseModal, closeModal }] = useModalInner()
// 表格数据定义
const Record_tableData = ref(null) as any
let TableKey = 1
const pagination = ref({
  current: 1,
  pageSize: 20,
  defaultPageSize: 20,
  pageSizeOptions: ['20', '40', '80', '100'],
  showSizeChanger: true,
})
function handleChange(p) {
  // pagination.value.current = p.current;//当前也页码
  // pagination.value.pageSize = p.pageSize;//当前一页显示的数量

  if (p.pageSize !== pagination.value.pageSize) {
    pagination.value.current = 1
  } else {
    pagination.value.current = p.current
  }
  pagination.value.pageSize = p.pageSize
}
const TableData = ref([]) as any
const TableColumn = ref([
  {
    title: '量ID',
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
    title: '名称',
    dataIndex: 'Qname',
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.Qname.localeCompare(b.Qname),
    },
    sortDirections: ['descend', 'ascend', 'descend'],
  },
  {
    title: '类型',
    dataIndex: 'QType',
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.QType.localeCompare(b.QType),
    },
    sortDirections: ['descend', 'ascend', 'descend'],
  },
  {
    title: '是否屏蔽',
    dataIndex: 'Ispb',
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.Ispb.localeCompare(b.Ispb),
    },
  },
  {
    title: '描述',
    dataIndex: 'Description',
    ellipsis: true,
    align: 'center',
    resizable: true,
    sorter: {
      compare: (a, b) => a.Description.localeCompare(b.Description),
    },
    sortDirections: ['descend', 'ascend', 'descend'],
  },
])
const rightTableClick = computed(() => (record) => {
  return {
    onContextmenu: (event) => {
      event.preventDefault()
      Record_tableData.value = record
      selectRow(record, 2)
    },
    onClick: () => {
      Record_tableData.value = record
      selectRow(record, 1)
    },
  }
})
const stateTable = reactive<{
  selectedRowKeys: Key[]
}>({
  selectedRowKeys: [],
})
const rowSelectionTable = computed(() => {
  return {
    getCheckboxProps: () => ({
      style: { display: 'none' },
    }),
    hideSelectAll: true,
    columnWidth: 0,
    selectedRowKeys: stateTable.selectedRowKeys,
  }
})
function selectRow(record, e) {
  if (e == 1) {
    if (stateTable.selectedRowKeys[0] == record.key) {
      stateTable.selectedRowKeys = []
    } else {
      stateTable.selectedRowKeys = [record.key]
    }
  } else {
    if (stateTable.selectedRowKeys[0] != record.key) {
      stateTable.selectedRowKeys = [record.key]
    }
  }
}
// 参数对话框数据定义
const IshowcfgModal = ref(false)
const QID = ref('') as any
const Qname = ref('') as any
const Qtype = ref('AI')
const Ispb = ref('true') // 是否屏蔽
const QuantityTypeMap = {
  DO: '遥控',
  AO: '遥调',
  AI: '遥测',
  DI: '遥信',
}
const QuantityTypeMap1 = {
  遥控: 'DO',
  遥调: 'AO',
  遥测: 'AI',
  遥信: 'DI',
}
const QuantityAlarmEnable = {
  true: '否',
  false: '是',
}
const QuantityAlarmEnable1 = {
  是: 'false',
  否: 'true',
}
// 遥测遥调
const YCYTname = ref([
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
// 遥信 遥控
const YXTKname = ref(['告警级别', '告警触发', '告警显示0', '告警显示1', '描述'])
const CfGdata = ref([]) as any
const cz_type = ref('') as any
watch(
  // 监听选择的量类型显示对话框
  () => Qtype.value,
  (data) => {
    if (data == 'AI' || data == 'AO') {
      CfGdata.value = [
        'V',
        '70',
        '60',
        'CRITICAL',
        '50',
        '40',
        'MAJOR',
        '30',
        '20',
        'MAJOR',
        '10',
        '0',
        'CRITICAL',
        '',
      ]
      minHeight.value = 555
    } else {
      CfGdata.value = ['CRITICAL', '1', '正常', '告警', '']
      minHeight.value = 310
    }
  },
  { deep: true },
)

const QData = computed(() => ({
  QID: QID.value,
  Qname: Qname.value,
  Qtype: Qtype.value,
  Ispb: Ispb.value,
  CfGdata: CfGdata.value,
}))

// 表格右键功能

// 1.添加 默认打开遥测
function AddParam() {
  IshowcfgModal.value = true
  cz_type.value = '添加'
  QID.value = ''
  Qname.value = ''
  Qtype.value = 'AI'
  CfGdata.value = [
    'V',
    '70',
    '60',
    'CRITICAL',
    '50',
    '40',
    'MAJOR',
    '30',
    '20',
    'MAJOR',
    '10',
    '0',
    'CRITICAL',
    '',
  ]
}
// 2.编辑
function EditParam() {
  CfGdata.value = []
  cz_type.value = '编辑'
  IshowcfgModal.value = true
  // 先填充界面
  for (let i = 0; i < RecordtCalculData.length; i++) {
    if (
      Record_tableData.value.key == RecordtCalculData[i].key
      && Record_tableData.value.TemID == RecordtCalculData[i].TemID
      && Record_tableData.value.InsID == RecordtCalculData[i].InsID
    ) {
      let R_CalcuData = JSON.parse(JSON.stringify(RecordtCalculData[i])) // 使用简易深拷贝
      QID.value = Record_tableData.value.QID
      Qname.value = Record_tableData.value.Qname
      Qtype.value = QuantityTypeMap1[Record_tableData.value.QType]
      Ispb.value = QuantityAlarmEnable1[Record_tableData.value.Ispb]
      CfGdata.value = R_CalcuData.Qinfo
      // 编辑填充  不用区分类型  Qtype.value自动选择
      // setTimeout(()=>{
      //   CfGdata.value = R_CalcuData.Qinfo
      // },200)
      break
    }
  }
}
// 删除 RecordtCalculData 删除当前选中
function DelParam() {
  for (let i = 0; i < TableData.value.length; i++) {
    if (
      TableData.value[i].key == Record_tableData.value.key
      && TableData.value[i].TemID == Record_tableData.value.TemID
      && TableData.value[i].InsID == Record_tableData.value.InsID
    ) {
      TableData.value.splice(i, 1)
      break
    }
  }
  for (let i = 0; i < RecordtCalculData.length; i++) {
    if (
      RecordtCalculData[i].key == Record_tableData.value.key
      && RecordtCalculData[i].TemID == Record_tableData.value.TemID
      && RecordtCalculData[i].InsID == Record_tableData.value.InsID
    ) {
      RecordtCalculData.splice(i, 1)
      break
    }
  }
}
// 计算量配置对话框 按钮功能
// 1.1添加保存  在实例里面不需要添加 根据模板来
function tjclick() {
  // 往输出量列表添加内容
  if (Qname.value == '') {
    message.error('保存失败,量名称不能为空')
    return
  }
  let CZ_Name = TableData.value.map(item => item.Qname) || []
  if (CZ_Name.includes(Qname.value)) {
    message.error('保存失败,量名称重复')
    return
  }
  if (QID.value == '') {
    message.error('保存失败,量ID不能为空')
    return
  }
  // 把内容添加到表格里面
  if (Qtype.value == 'AI' || Qtype.value == 'AO') {
    let flag = panduanYCYT()
    if (flag) {
      TableData.value.push({
        TemID: props.CalcuType[1],
        QID: QID.value,
        Qname: Qname.value,
        QType: QuantityTypeMap[Qtype.value],
        // Ispb:Ispb.value == "true"?'是':'否',
        Description: CfGdata.value[13],
        key: TableKey,
      })
      RecordtCalculData.push({
        TemID: props.CalcuType[1],
        QID: QID.value,
        Qname: Qname.value,
        QType: QuantityTypeMap[Qtype.value],
        // Ispb:Ispb.value == "true"?'是':'否',
        Description: CfGdata.value[13],
        key: TableKey,
        Qinfo: CfGdata.value,
      })
      TableKey++
    }
  } else {
    TableData.value.push({
      TemID: props.CalcuType[1],
      Qname: Qname.value,
      QID: QID.value,
      QType: QuantityTypeMap[Qtype.value],
      // Ispb:Ispb.value == "true"?'是':'否',
      Description: CfGdata.value[4],
      key: TableKey,
    })
    RecordtCalculData.push({
      TemID: props.CalcuType[1],
      Qname: Qname.value,
      QID: QID.value,
      QType: QuantityTypeMap[Qtype.value],
      // Ispb:Ispb.value == "true"?'是':'否',
      Description: CfGdata.value[4],
      key: TableKey,
      Qinfo: CfGdata.value,
    })
    TableKey++
  }
  IshowcfgModal.value = false
  message.success({ content: '保存成功', key: '1' })
}
// 1.2编辑保存
function editclick() {
  if (Qname.value == '') {
    message.error('保存失败,量名称不能为空')
    return
  }
  let CZ_Name = TableData.value.map(item => item.Qname) || []
  CZ_Name = CZ_Name.filter(item => item !== Record_tableData.value.Qname)
  if (CZ_Name.includes(Qname.value)) {
    message.error('保存失败,量名称重复')
    return
  }
  if (QID.value == '') {
    message.error('保存失败,量ID不能为空')
    return
  }
  let des = '' as any
  for (let i = 0; i < TableData.value.length; i++) {
    if (TableData.value[i].key == Record_tableData.value.key) {
      // 1.先更新表格
      TableData.value[i].QID = QID.value
      TableData.value[i].Qname = Qname.value
      TableData.value[i].QType = QuantityTypeMap[Qtype.value]
      TableData.value[i].Ispb = QuantityAlarmEnable[Ispb.value]
      if (Qtype.value == 'AI' || Qtype.value == 'AO') {
        TableData.value[i].Description = CfGdata.value[13]
        des = CfGdata.value[13]
      } else {
        TableData.value[i].Description = CfGdata.value[4]
        des = CfGdata.value[4]
      }
      // TableData.value[i].TemID = props.CalcuType[1];
      // 2.再更新计算量的数据记录
      for (let j = 0; j < RecordtCalculData.length; j++) {
        if (
          RecordtCalculData[j].key == Record_tableData.value.key
          && RecordtCalculData[j].TemID == Record_tableData.value.TemID
          && RecordtCalculData[j].InsID == Record_tableData.value.InsID
        ) {
          // RecordtCalculData.splice(j,1)//把旧的删除了 从新添加
          // RecordtCalculData.push(
          //   {
          //     TemID:props.CalcuType[1],
          //     InsID:props.CalcuType[2],
          //     QID:QID.value,
          //     Qname:Qname.value,
          //     QType: QuantityTypeMap[Qtype.value],
          //     Ispb:Ispb.value,
          //     Description:des,
          //     key:Record_tableData.value.key,
          //     Qinfo:CfGdata.value,
          //   }
          // )
          RecordtCalculData[j] = {
            TemID: props.CalcuType[1],
            InsID: props.CalcuType[2],
            QID: QID.value,
            Qname: Qname.value,
            QType: QuantityTypeMap[Qtype.value],
            Ispb: Ispb.value,
            Description: des,
            key: Record_tableData.value.key,
            Qinfo: CfGdata.value,
          }
          break
        }
      }
      break
    }
  }
  IshowcfgModal.value = false
  message.success({ content: '保存成功', key: '1' })
}
// 判断值是否合理
function panduanYCYT() {
  let flag = true
  if (Qtype.value == 'AI' || Qtype.value == 'AO') {
    if (
      CfGdata.value[0] === ''
      || CfGdata.value[1] === ''
      || CfGdata.value[2] === ''
      || CfGdata.value[3] === ''
      || CfGdata.value[4] === ''
      || CfGdata.value[4] === ''
      || CfGdata.value[5] === ''
      || CfGdata.value[6] === ''
      || CfGdata.value[7] === ''
      || CfGdata.value[8] === ''
      || CfGdata.value[9] === ''
      || CfGdata.value[10] === ''
      || CfGdata.value[11] === ''
      || CfGdata.value[12] === ''
      || CfGdata.value[13] === ''
    ) {
      message.error('保存失败,请检查数据是否未填写')
      flag = false
      return flag
    }
  } else {
    if (
      CfGdata.value[0] === ''
      || CfGdata.value[1] === ''
      || CfGdata.value[2] === ''
      || CfGdata.value[4] === ''
      || CfGdata.value[3] === ''
    ) {
      message.error('保存失败,请检查数据是否未填写')
      flag = false
      return flag
    }
  }
  if (Number(CfGdata.value[1]) < Number(CfGdata.value[2])) {
    message.error('保存失败,上上限阈值需要大于等于上上限恢复值')
    flag = false
  } else if (Number(CfGdata.value[4]) < Number(CfGdata.value[5])) {
    message.error('保存失败,上限阈值需要大于等于上限恢复值')
    flag = false
  } else if (Number(CfGdata.value[7]) < Number(CfGdata.value[8])) {
    message.error('保存失败,下限恢复值需要大于等于下限阈值')
    flag = false
  } else if (Number(CfGdata.value[10]) < Number(CfGdata.value[11])) {
    message.error('保存失败,下下限恢复值需要大于等于下下限阈值')
    flag = false
  } else if (
    Number(CfGdata.value[2]) < Number(CfGdata.value[4])
    || Number(CfGdata.value[2]) < Number(CfGdata.value[5])
  ) {
    message.error('信息保存失败,上上限恢复值需要大于等于上限阈值和上限恢复值')
    flag = false
  } else if (
    Number(CfGdata.value[1]) < Number(CfGdata.value[4])
    || Number(CfGdata.value[1]) < Number(CfGdata.value[5])
  ) {
    message.error('信息保存失败,上上限阈值需要大于等于上限阈值和上限恢复值')
    flag = false
  } else if (
    Number(CfGdata.value[8]) < Number(CfGdata.value[10])
    || Number(CfGdata.value[8]) < Number(CfGdata.value[11])
  ) {
    message.error('信息保存失败,下限阈值需要大于等于下下限阈值和下下限恢复值')
    flag = false
  } else if (
    Number(CfGdata.value[7]) < Number(CfGdata.value[10])
    || Number(CfGdata.value[8]) < Number(CfGdata.value[11])
  ) {
    message.error('信息保存失败,下限恢复值需要大于等于下下限阈值和下下限恢复值')
    flag = false
  }
  return flag
}
function closecfgModal() {
  Modal.confirm({
    title: '确认取消吗？',
    class: 'tips-modal',
    onOk() {
      IshowcfgModal.value = false
    },
  })
}
function handleShow(visible) {
  if (visible) {
    // 传过来的是模板ID
    CfGdata.value = []
    RecordtCalculData = []
    Qtype.value = 'AI'
    // Ispb.value = 'false'
    TableData.value = []
    TableKey = 1
    stateTable.selectedRowKeys = []
    Record_tableData.value = null
    // 添加 添加实例的时候 需要 从他的模板里面获取计算量
    if (props.CalcuType[0] == 'Add') {
      Filltable('Add')
    } else {
      // 编辑 根据实例ID获取当前实例的计算量
      Filltable('Edit')
    }
  }
}
// 填充Table
function Filltable(type) {
  if (type == 'Add') {
    // 添加实例的时候 从模板的计算量里面取出默认计算量填充实例计算量
    let CalculData = JSON.parse(JSON.stringify(epolicyStore.GetCalculData)) // epolicyStore.GetCalculData;
    HandleCalculData(CalculData, type)
  } else {
    // 编辑从实例的计算量里面取进行编辑 如果没有也使用模板计算量代替
    let CalculData = JSON.parse(JSON.stringify(epolicyStore.GetInsCalculData)) // epolicyStore.GetInsCalculData;
    let SerchNum = 0
    for (let i = 0; i < CalculData.length; i++) {
      if (CalculData[i].InsID == props.CalcuType[2]) {
        // 编辑的时候使用实例ID的计算量
        TableData.value.push({
          TemID: CalculData[i].TemID,
          InsID: CalculData[i].InsID,
          QID: CalculData[i].QID,
          Qname: CalculData[i].Qname,
          QType: CalculData[i].QType,
          Ispb: QuantityAlarmEnable[CalculData[i].Ispb],
          Description: CalculData[i].Description,
          key: CalculData[i].key,
        })
      } else {
        // 没有找到一个当前实例的计算量
        SerchNum++
      }
      RecordtCalculData.push(
        // 全部实例的计算量
        {
          TemID: CalculData[i].TemID,
          InsID: CalculData[i].InsID,
          QID: CalculData[i].QID,
          Qname: CalculData[i].Qname,
          QType: CalculData[i].QType,
          Ispb: CalculData[i].Ispb,
          Description: CalculData[i].Description,
          Qinfo: CalculData[i].Qinfo,
          key: CalculData[i].key,
        },
      )
      if (SerchNum == CalculData.length) {
        // 没找到使用模板计算量
        let CalculData = JSON.parse(JSON.stringify(epolicyStore.GetCalculData)) // epolicyStore.GetCalculData;
        HandleCalculData(CalculData, type)
      }
    }
  }
  TableKey = TableData.value.length + 1
}
function HandleCalculData(CalculData, type) {
  for (let i = 0; i < CalculData.length; i++) {
    if (CalculData[i].TemID == props.CalcuType[1]) {
      // 添加的时候用模板ID
      TableData.value.push({
        TemID: props.CalcuType[1],
        InsID: props.CalcuType[2],
        QID: CalculData[i].QID,
        Qname: CalculData[i].Qname,
        QType: CalculData[i].QType,
        Ispb: '否',
        Description: CalculData[i].Description,
        key: i + 1,
      })
      RecordtCalculData.push(
        // 当前模板的全部计算量 不是所有计算量
        {
          TemID: CalculData[i].TemID,
          InsID: props.CalcuType[2],
          QID: CalculData[i].QID,
          Qname: CalculData[i].Qname,
          QType: CalculData[i].QType,
          Ispb: 'true',
          Description: CalculData[i].Description,
          Qinfo: CalculData[i].Qinfo,
          key: i + 1,
        },
      )
    }
  }
}

function handleShowcfg(visible) {
  if (visible) {
    // eslint-disable-next-line ts/no-use-before-define
    setFieldsValue({ standardValue: null, rangeLimitPercentage: null, dualRangeLimitPercentage: null, enableStatus: false })
    // eslint-disable-next-line ts/no-use-before-define
    showCalculateBtn.value = false
    // 传过来的是模板ID
  } else {
    IshowcfgModal.value = false
  }
}
// 最终确定  只有在点保存的时候才能把数据保存回去
function CfgClick(type) {
  if (type == 'ok') {
    // 保存输出变量列表 这里有问题  不能直接 SetInsCalculData
    if (props.CalcuType[0] == 'Add') {
      // 添加的时候不应该在这里把实例计算量保存回去 应该在保存实例的时候存回去
      let InsCalculData = JSON.parse(JSON.stringify(epolicyStore.GetInsCalculData))
      for (let i = 0; i < RecordtCalculData.length; i++) {
        InsCalculData.push(RecordtCalculData[i])
      }
      epolicyStore.SetInsCalculData(InsCalculData)
    } else {
      epolicyStore.SetInsCalculData(RecordtCalculData)
    }
    TableData.value = []
    RecordtCalculData = []
    Record_tableData.value = null
    closeModal()
  } else {
    Modal.confirm({
      title: '确认取消吗？',
      onOk() {
        closeModal()
      },
      onCancel() {
        epolicyStore.SetCalculData(RecordtCalculData)
        TableData.value = []
        RecordtCalculData = []
        Record_tableData.value = null
        handleShow(true) // 可能有问题
        // closeModal()
      },
      class: 'tips-modal',
    })
  }
}
function handleResizeColumn(w, col) {
  col.width = w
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
    dualRangeLimitPercentage,
  )
  CfGdata.value[1] = CfGdata.value[2] = upperExtreme
  CfGdata.value[10] = CfGdata.value[11] = lowerExtreme
  CfGdata.value[4] = CfGdata.value[5] = upperLimit
  CfGdata.value[7] = CfGdata.value[8] = lowerLimit
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="计算量列表"
    :can-fullscreen="false"
    width="50%"
    :min-height="400"
    max-height="530"
    :use-wrapper="true"
    wrap-class-name="DefaultModal"
    :centered="true"
    @register="register"
    @visible-change="handleShow"
  >
    <a-dropdown :trigger="['contextmenu']">
      <div style="width: 100%; height: 400px; overflow: auto" class="DefaultTable">
        <a-table
          :columns="TableColumn"
          :data-source="TableData"
          :pagination="false"
          size="small"
          bordered
          :scroll="{ y: 330 }"
          :custom-row="rightTableClick"
          :row-selection="rowSelectionTable"
          @change="handleChange"
          @resize-column="handleResizeColumn"
        />
      </div>
      <template #overlay>
        <a-menu>
          <!-- <a-menu-item  @click="AddParam" >添加</a-menu-item> -->
          <a-menu-item :disabled="Record_tableData === null" @click="EditParam">编辑</a-menu-item>
          <!-- <a-menu-item  @click="DelParam"  :disabled="Record_tableData === null" >删除</a-menu-item> -->
        </a-menu>
      </template>
    </a-dropdown>
    <template #footer>
      <a-button type="primary" @click="CfgClick('ok')">保存</a-button>
      <a-button type="error" @click="CfgClick('can')">取消</a-button>
    </template>
  </BasicModal>
  <BasicModal
    v-model:visible="IshowcfgModal"
    title="计算量配置"
    :can-fullscreen="false"
    centered
    :use-wrapper="true"
    :min-height="minHeight"
    max-height="600"
    wrap-class-name="DefaultModal"
    @visible-change="handleShowcfg"
    @enter-confirm="cz_type == '添加' ? tjclick() : editclick()"
  >
    <div :style="{ width: '100%' }">
      <div style="margin-top: 1%">
        <div style="display: flex; width: 90%; height: 8%; margin-left: 10%">
          <div style="width: 160px; font-size: 15px; height: 20px; margin-top: 1%"> 量ID </div>
          <a-input v-model:value="QID" style="height: 30px; width: 50%" />
        </div>
        <div style="display: flex; width: 90%; height: 8%; margin-left: 10%">
          <div style="width: 160px; font-size: 15px; height: 20px; margin-top: 1%"> 名称 </div>
          <a-input v-model:value="Qname" style="height: 30px; width: 50%" />
        </div>
        <div style="display: flex; width: 90%; height: 8%; margin-left: 10%">
          <div style="width: 160px; font-size: 15px; height: 20px; margin-top: 1%"> 类型 </div>
          <a-select ref="select" v-model:value="Qtype" style="width: 50%">
            <a-select-option value="AI">遥测</a-select-option>
            <a-select-option value="DI">遥信</a-select-option>
            <a-select-option value="DO">遥控</a-select-option>
            <a-select-option value="AO">遥调</a-select-option>
          </a-select>
        </div>
        <div style="display: flex; width: 90%; height: 8%; margin-left: 10%">
          <div style="width: 160px; font-size: 15px; height: 20px; margin-top: 1%"> 是否屏蔽 </div>
          <a-select ref="select" v-model:value="Ispb" style="width: 50%">
            <a-select-option value="false">是</a-select-option>
            <a-select-option value="true">否</a-select-option>
          </a-select>
        </div>
      </div>

      <!-- 遥测遥调 -->
      <div v-if="Qtype == 'AI' || Qtype == 'AO'">
        <div
          v-for="(item, i) in YCYTname"
          :key="i"
          style="display: flex; width: 90%; height: 8%; margin-left: 10%"
        >
          <div style="width: 160px; font-size: 15px; height: 20px; margin-top: 1%">
            {{ YCYTname[i] }}
          </div>

          <a-input
            v-if="i !== 3 && i !== 6 && i !== 9 && i !== 12"
            v-model:value="CfGdata[i]"
            style="height: 30px; width: 50%"
          />

          <a-select v-else ref="select" v-model:value="CfGdata[i]" style="width: 50%">
            <a-select-option value="CRITICAL">紧急告警</a-select-option>
            <a-select-option value="MAJOR">主要告警</a-select-option>
            <a-select-option value="MINOR">次要告警</a-select-option>
            <a-select-option value="HINT">提示告警</a-select-option>
          </a-select>
        </div>

        <div class="form-box" style="margin-left: 10%; display: flex; align-items: flex-end;">
          <BasicForm
            label-align="left"
            style="width: 66.5%;"
            :show-action-button-group="false"
            :label-width="160"
            @register="registerForm"
          />
          <a-button v-show="showCalculateBtn" type="primary" style="margin-left: 4px;" @click="calculate">计算</a-button>
        </div>
      </div>

      <!-- 遥信遥控 -->
      <div v-if="Qtype == 'DI' || Qtype == 'DO'">
        <div
          v-for="(item, i) in YXTKname"
          :key="i"
          style="display: flex; width: 90%; height: 8%; margin-left: 10%"
        >
          <div style="width: 160px; font-size: 15px; height: 20px; margin-top: 1%">
            {{ YXTKname[i] }}
          </div>
          <a-input
            v-if="i != 0 && i != 1"
            v-model:value="CfGdata[i]"
            style="height: 30px; width: 50%"
          />
          <a-select v-if="i == 0" ref="select" v-model:value="CfGdata[i]" style="width: 50%">
            <a-select-option value="CRITICAL">紧急告警</a-select-option>
            <a-select-option value="MAJOR">主要告警</a-select-option>
            <a-select-option value="MINOR">次要告警</a-select-option>
            <a-select-option value="HINT">提示告警</a-select-option>
          </a-select>
          <a-select v-if="i == 1" ref="select" v-model:value="CfGdata[i]" style="width: 50%">
            <a-select-option value="0">0</a-select-option>
            <a-select-option value="1">1</a-select-option>
          </a-select>
        </div>
      </div>
    </div>
    <template #footer>
      <a-button v-if="cz_type == '添加'" type="primary" @click="tjclick()">保存</a-button>
      <a-button v-if="cz_type == '编辑'" type="primary" @click="editclick()">保存</a-button>
      <a-button type="error" @click="closecfgModal()">取消</a-button>
    </template>
  </BasicModal>
</template>
