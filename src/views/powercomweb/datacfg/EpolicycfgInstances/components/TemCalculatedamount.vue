<script lang="ts" setup>
import type { FormSchema } from '@/components/Form'
import { CloseOutlined } from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'
import { v4 as uuidv4 } from 'uuid'
import { computed, reactive, ref, watch } from 'vue'
import { BasicForm, useForm } from '@/components/Form'
import { BasicModal, useModalInner } from '@/components/Modal'
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'

type Key = string | number

const props = defineProps(['CalcuType'])
const epolicyStore = EpolicyStore()
let RecordtCalculData = [] as any
const minHeight = ref(530)
const [register, { closeModal }] = useModalInner()
// 表格数据定义
const Record_tableData = ref(null) as any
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
      Record_tableData.value = null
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
const Ispb = ref('false') // 是否告警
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
      minHeight.value = 530
    } else {
      CfGdata.value = ['CRITICAL', '1', '正常', '告警', '']
      minHeight.value = 300
    }
  },
  { deep: true },
)

// 表格右键功能

// 1.添加 默认打开遥测
function AddParam() {
  stateTable.selectedRowKeys = []
  Record_tableData.value = null
  IshowcfgModal.value = true
  cz_type.value = '添加'
  let CZ_ID = RecordtCalculData.map(item => item.QID)
  QID.value = findFirstMissing(ID, CZ_ID)
  Qname.value = `变量_${QID.value}`
  // QID.value = '';
  // Qname.value = '';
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
    ) {
      let R_CalcuData = JSON.parse(JSON.stringify(RecordtCalculData[i])) // 使用简易深拷贝
      QID.value = Record_tableData.value.QID
      Qname.value = Record_tableData.value.Qname
      Qtype.value = QuantityTypeMap1[Record_tableData.value.QType]
      // Ispb.value = (Record_tableData.value.Ispb == '是'?'true':'false')
      // 编辑填充  不用区分类型  Qtype.value自动选择
      setTimeout(() => {
        CfGdata.value = R_CalcuData.Qinfo
      }, 50)
      break
    }
  }
}
// 删除 RecordtCalculData 删除当前选中
function DelParam() {
  Modal.confirm({
    title: '是否要删除当前选中量',
    onOk() {
      for (let i = 0; i < TableData.value.length; i++) {
        if (
          TableData.value[i].key == Record_tableData.value.key
          && TableData.value[i].TemID == Record_tableData.value.TemID
        ) {
          TableData.value.splice(i, 1)
          break
        }
      }
      for (let i = 0; i < RecordtCalculData.length; i++) {
        if (
          RecordtCalculData[i].key == Record_tableData.value.key
          && RecordtCalculData[i].TemID == Record_tableData.value.TemID
        ) {
          RecordtCalculData.splice(i, 1)
          // epolicyStore.SetCalculData(RecordtCalculData);
          break
        }
      }
      stateTable.selectedRowKeys = []
      Record_tableData.value = null
    },
    onCancel() {},
    class: 'DefaultConfirm',
  })
}
// 计算量配置对话框 按钮功能
// 1.1添加保存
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
  let CZ_ID = TableData.value.map(item => item.QID) || []
  if (CZ_ID.includes(QID.value)) {
    message.error('保存失败,量ID重复')
    return
  }
  // 把内容添加到表格里面
  if (Qtype.value == 'AI' || Qtype.value == 'AO') {
    let flag = panduanYCYT()
    let TableKey = uuidv4()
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
    }
  } else {
    let TableKey = uuidv4()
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
  let CZ_ID = TableData.value.map(item => item.QID) || []
  CZ_ID = CZ_ID.filter(item => item !== Record_tableData.value.QID)
  if (CZ_ID.includes(QID.value)) {
    message.error('保存失败,量ID重复')
    return
  }
  let des = '' as any
  for (let i = 0; i < TableData.value.length; i++) {
    if (TableData.value[i].key == Record_tableData.value.key) {
      // 1.先更新表格
      TableData.value[i].QID = QID.value
      TableData.value[i].Qname = Qname.value
      TableData.value[i].QType = QuantityTypeMap[Qtype.value]
      if (Qtype.value == 'AI' || Qtype.value == 'AO') {
        TableData.value[i].Description = CfGdata.value[13]
        des = CfGdata.value[13]
      } else {
        TableData.value[i].Description = CfGdata.value[4]
        des = CfGdata.value[4]
      }
      // TableData.value[i].Ispb = Ispb.value == "true"?'是':'否';
      TableData.value[i].TemID = props.CalcuType[1]
      // 2.再更新计算量的数据记录
      for (let j = 0; j < RecordtCalculData.length; j++) {
        if (
          RecordtCalculData[j].key == Record_tableData.value.key
          && RecordtCalculData[j].TemID == Record_tableData.value.TemID
        ) {
          RecordtCalculData[j] = {
            TemID: props.CalcuType[1],
            QID: QID.value,
            Qname: Qname.value,
            QType: QuantityTypeMap[Qtype.value],
            // Ispb:Ispb.value == "true"?'是':'否',
            Description: des,
            key: Record_tableData.value.key,
            Qinfo: CfGdata.value,
          }
          // RecordtCalculData.splice(j,1)//把旧的删除了 从新添加
          // RecordtCalculData.push(
          //   {
          //     TemID:props.CalcuType[1],
          //     QID:QID.value,
          //     Qname:Qname.value,
          //     QType: QuantityTypeMap[Qtype.value],
          //     //Ispb:Ispb.value == "true"?'是':'否',
          //     Description:des,
          //     key:Record_tableData.value.key,
          //     Qinfo:CfGdata.value,
          //   }
          // )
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
    || Number(CfGdata.value[7]) < Number(CfGdata.value[11])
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
    Record_tableData.value = null
    stateTable.selectedRowKeys = []
    // 区分添加还是编辑
    if (props.CalcuType[0] == 'Add') {
      Filltable('Add') // 也需要填充table 稍后
    } else {
      Filltable('Edit')
    }
    InitInsID()
  }
}
let ID = [] as any
function InitInsID() {
  ID = []
  for (let i = 0; i < 1000; i++) {
    if (i < 10) {
      ID.push(`000${i}`)
    } else if (i < 100) {
      ID.push(`00${i}`)
    } else if (i < 1000) {
      ID.push(i)
    }
  }
}
function findFirstMissing(arr1, arr2) {
  for (let i = 0; i < arr1.length; i++) {
    if (!arr2.includes(arr1[i])) {
      return arr1[i]
    }
  }
  return null
}
// 填充Table
function Filltable(type) {
  if (type == 'Add') {
    let CalculData = epolicyStore.GetCalculData
    for (let i = 0; i < CalculData.length; i++) {
      if (CalculData[i].TemID == props.CalcuType[1]) {
        TableData.value.push({
          TemID: props.CalcuType[1],
          QID: CalculData[i].QID,
          Qname: CalculData[i].Qname,
          QType: CalculData[i].QType,
          // Ispb:CalculData[i].Ispb == "true"?'是':'否',
          Description: CalculData[i].Description,
          key: CalculData[i].key,
        })
      }
      RecordtCalculData.push(
        // 统计全部模板计算量
        {
          TemID: CalculData[i].TemID,
          QID: CalculData[i].QID,
          Qname: CalculData[i].Qname,
          QType: CalculData[i].QType,
          // Ispb:CalculData[i].Ispb == "true"?'是':'否',
          Description: CalculData[i].Description,
          Qinfo: CalculData[i].Qinfo,
          key: CalculData[i].key,
        },
      )
    }
  } else {
    // 编辑 先获取已经有的计算量
    let CalculData = epolicyStore.GetCalculData
    for (let i = 0; i < CalculData.length; i++) {
      if (CalculData[i].TemID == props.CalcuType[1]) {
        // 当前模板ID的计算量
        TableData.value.push({
          TemID: CalculData[i].TemID,
          QID: CalculData[i].QID,
          Qname: CalculData[i].Qname,
          QType: CalculData[i].QType,
          // Ispb:CalculData[i].Ispb == "true"?'是':'否',
          Description: CalculData[i].Description,
          key: CalculData[i].key,
        })
      }
      RecordtCalculData.push(
        // 全部模板的计算量
        {
          TemID: CalculData[i].TemID,
          QID: CalculData[i].QID,
          Qname: CalculData[i].Qname,
          QType: CalculData[i].QType,
          // Ispb:CalculData[i].Ispb == "true"?'是':'否',
          Description: CalculData[i].Description,
          Qinfo: CalculData[i].Qinfo,
          key: CalculData[i].key,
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
    // 保存输出变量列表
    epolicyStore.SetCalculData(RecordtCalculData)
    TableData.value = []
    RecordtCalculData = []
    Record_tableData.value = null
    closeModal() // 因为这里不关闭了  所以需要下面的操作
    // handleShow(true)

    message.success({ content: '保存成功', key: '1' })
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
    <template #closeIcon>
      <CloseOutlined @click="CfgClick('can')" />
    </template>
    <a-dropdown :trigger="['contextmenu']">
      <div style="width: 100%; height: 400px; overflow: auto">
        <a-table
          :columns="TableColumn"
          :data-source="TableData"
          :pagination="pagination"
          size="small"
          bordered
          :scroll="{ y: 300 }"
          :custom-row="rightTableClick"
          :row-selection="rowSelectionTable"
          class="DefaultTable"
          @change="handleChange"
          @resize-column="handleResizeColumn"
        />
      </div>
      <template #overlay>
        <a-menu style="width: 120px">
          <a-menu-item @click="AddParam">添加</a-menu-item>
          <a-menu-item :disabled="Record_tableData === null" @click="EditParam">编辑</a-menu-item>
          <a-menu-item :disabled="Record_tableData === null" @click="DelParam">删除</a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>
    <template #footer>
      <a-button type="primary" @click="AddParam">添加</a-button>
      <a-button type="primary" :disabled="Record_tableData === null" @click="EditParam">
        编辑
      </a-button>
      <a-button type="primary" :disabled="Record_tableData === null" @click="DelParam">
        删除
      </a-button>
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
    @enter-confirm="cz_type == '添加' ? tjclick : editclick"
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
