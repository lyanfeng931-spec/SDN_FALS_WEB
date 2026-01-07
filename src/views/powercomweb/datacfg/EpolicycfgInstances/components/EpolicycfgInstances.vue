<script lang="ts">
import { message, Modal } from 'ant-design-vue'
import { cloneDeep, debounce } from 'es-toolkit'
import { computed, defineComponent, onMounted, reactive, ref, watch } from 'vue'
import { ErrorHandle, Fillcolor, QuantityTypeMap } from '@/common/common'
import { Icon } from '@/components/Icon'
import { BasicModal, useModal } from '@/components/Modal'
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'
import { flattenTree } from '@/store/modules/handlemanagecfgdata'
import Calculate from './Calculate.vue'
import ExecutionResult from './ExecutionResult.vue'
import HisCalculatedamount from './HisCalculatedamount.vue'
import HisCalculatedamountAlarm from './HisCalculatedamountAlarm.vue'
import HisResultInfos from './HisResultInfos.vue'
import Instances from './Instances.vue'
import Parmcfg from './Parmcfg.vue'
import QuantityInfos from './QuantityInfos.vue'
import TemplateInfo from './TemPlateInfo.vue'
// 引入防抖函数
  type Key = string | number
export default defineComponent({
  components: {
    BasicModal,
    Calculate,
    HisCalculatedamountAlarm,
    HisCalculatedamount,
    Icon,
    QuantityInfos,
    Parmcfg,
    TemplateInfo,
    Instances,
    ExecutionResult,
    HisResultInfos,
  },
  setup() {
    const [registerHisCalculatedamountAlarm, { openModal: openHisCalculatedamountAlarm }]
        = useModal()
    const [registerHisCalculatedamount, { openModal: openHisCalculatedamount }] = useModal()
    const [registerTemplateInfo, { openModal: openModalTemplateInfo }] = useModal()
    const C_temInfo = ref([]) as any
    const [registerInsInfo, { openModal: openModalregisterInsInfo }] = useModal()
    const C_insInfo = ref([]) as any
    const [registerExecutionResult, { openModal: openModalExecutionResult }] = useModal()
    const [registerHisResultInfos, { openModal: openModalHisResultInfos }] = useModal()
    const HisInsID = ref('') as any
    const [registerParmcfg, { openModal: openModalParmcfg }] = useModal()
    const [registerQuantityInfos, { openModal: openModalQInfos }] = useModal()
    // 搜索节点
    const handleShow = ref(false)
    const SeachName = ref('')
    const SearchNamecopy = ref('')
    const Searchcurrent = ref(0)
    const SearchAll = ref(0)
    const ischecked = ref(true)
    // 仓库数据监听
    const IShowTem = ref('root') as any
    const epolicyStore = EpolicyStore()
    let ISUpdate = false // 首次加载不监听
    epolicyStore.$onAction(({ name, args }) => {
      if (name == 'SetInstancesInfos') {
        setTimeout(() => {
          if (ISUpdate) {
            CreatInsTree()
          }
          ISUpdate = true
        }, 500)
      } else if (name == 'SetTemInfos') {
        setTimeout(() => {
          if (ISUpdate) {
            CreatInsTree()
          }
          ISUpdate = true
          FillTemTable()
        }, 1000)
      } else if (name == 'SetExecutionResult' && args.length == 1) {
        // setTimeout(()=>{
        //   GetCurrentInsResult()
        // },100)
      }
    })
    // 树数据定义
    const InsTreeData = ref([
      { title: '策略管理树', key: 'root', children: [], type: 'root' },
    ]) as any
    const expandedKeys = ref([]) as any
    const selectedKeys = ref([]) as any
    const RecordTreeNode = ref(null) as any
    const pagination = ref({
      current: 1,
      pageSize: 20,
      defaultPageSize: 20,
      pageSizeOptions: ['20', '40', '80', '100'],
      showSizeChanger: true,
    })
    function handleChange(p, filters, sorter) {
      // pagination.value.current = p.current;//当前也页码
      // pagination.value.pageSize = p.pageSize;//当前一页显示的数量
      if (p.pageSize !== pagination.value.pageSize) {
        pagination.value.current = 1
      } else {
        pagination.value.current = p.current
      }
      pagination.value.pageSize = p.pageSize
    }
    let RecordTableData = [] as any
    const TableColumn = ref([
      {
        title: '模板ID',
        dataIndex: 'TemplateID',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.TemplateID.localeCompare(b.TemplateID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '模板名称',
        dataIndex: 'TemplateName',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.TemplateName.localeCompare(b.TemplateName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '实例ID',
        dataIndex: 'InstancesID',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.InstancesID.localeCompare(b.InstancesID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '实例名称',
        dataIndex: 'InstancesName',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.InstancesName.localeCompare(b.InstancesName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '启用状态',
        dataIndex: 'InstancesEnable',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.InstancesEnable.localeCompare(b.InstancesEnable),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
    ])
    const TableData = ref([]) as any
    const Record_tableData = ref(null) as any
    const rightTableClick = computed(() => (record) => {
      let FontColor = 'white'
      return {
        style: {
          color: FontColor,
        },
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

    const TableTemColumn = ref([
      {
        title: '模板ID',
        dataIndex: 'TemplateID',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.TemplateID.localeCompare(b.TemplateID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '模板名称',
        dataIndex: 'TemplateName',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.TemplateName.localeCompare(b.TemplateName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '模板说明',
        dataIndex: 'Description',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.Description.localeCompare(b.Description),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
    ])
    const TableTemData = ref([]) as any
    let RecordTableTemData = [] as any
    let Record_tableTemData = null as any
    const rightTableTemClick = computed(() => (record) => {
      return {
        style: {
          color: 'white',
        },
        onContextmenu: (event) => {
          event.preventDefault()
          Record_tableTemData = record
          selectRow(record, 2)
        },
        onClick: () => {
          Record_tableTemData = record
          selectRow(record, 1)
        },
      }
    })

    // table 行选中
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
        onChange: (selectedRowKeys) => {
          console.log('🚀 ~ rowSelectionTable ~ selectedRowKeys:', selectedRowKeys)
          stateTable.selectedRowKeys = selectedRowKeys
        },
      }
    })
    function selectRow(record, e) {
      const selectedRowKeys = [...stateTable.selectedRowKeys]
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

    const ResultTableColumn = ref([
      {
        title: '量ID',
        dataIndex: 'QuantityID',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityID.localeCompare(b.QuantityID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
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
      },
      {
        title: '量类型',
        dataIndex: 'QuantityType',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityType.localeCompare(b.QuantityType),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '量值',
        dataIndex: 'QuantityValue',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityValue.localeCompare(b.QuantityValue),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
    ])
    const ResultTableData = ref([]) as any
    let RecordResultTableData = [] as any
    const CalculateInfo = ref([]) as any
    onMounted(() => {
      pagination.value.current = 1
      pagination.value.pageSize = 20
      GetTemAddInsInfo()
    })
    function GetTemAddInsInfo() {
      // epolicyStore.GetTemplateInfos()//获取模板信息
      // epolicyStore.GetInsInfos()//获取实例信息
      Promise.all([
        epolicyStore.GetTemplateInfos(), // 获取模板信息
        epolicyStore.GetInsInfos(), // 获取实例信息
      ]).then((results) => {
        CreatInsTree()
      })
    }
    function CreatInsTree() {
      InsTreeData.value = [{ title: '策略管理树', key: 'root', children: [], type: 'root' }]
      RecordTableData = []

      let temInfos = JSON.parse(JSON.stringify(epolicyStore.GetTemInfos))
      let Record_nstancesInfos = JSON.parse(JSON.stringify(epolicyStore.GetInstancesInfos))
      for (let i = 0; i < temInfos.length; i++) {
        let nstancesInfos = Record_nstancesInfos.filter(
          item => item.TemplateID == temInfos[i].TemplateID,
        )
        let Temchildren = [] as any
        for (let j = 0; j < nstancesInfos.length; j++) {
          Temchildren.push({
            // title: "实例_" + nstancesInfos[j].InstancesID,
            title: nstancesInfos[j].InstancesName,
            key: `${nstancesInfos[j].TemplateID}S${nstancesInfos[j].InstancesID}`,
            type: 'Ins',
            ID: nstancesInfos[j].InstancesID,
            InstancesType: nstancesInfos[j].InstancesType,
          })
        }
        InsTreeData.value[0].children.push({
          // title: "模板_" + temInfos[i].TemplateID, TemplateName
          title: temInfos[i].TemplateName,
          key: temInfos[i].TemplateID,
          type: 'temp',
          ID: temInfos[i].TemplateID,
          children: Temchildren,
          TemplateType: temInfos[i].TemplateType,
        })
        if (i == temInfos.length - 1) {
          FillTable() // 填充模版对应的实例table
          if (selectedKeys.value.length != 0 && RecordTreeNode.value) {
            if (RecordTreeNode.value.type == 'temp') {
              IShowTem.value = 'temp'
              TableData.value = RecordTableData.filter(
                item => item.TemplateID == RecordTreeNode.value.ID,
              )
            } else if (RecordTreeNode.value.type == 'Ins') {
              IShowTem.value = 'Ins'
              // TableData.value = RecordTableData.filter((item)=>item.InstancesID == RecordTreeNode.value.ID);
            }
          }
        }
      }
      if (
        localStorage.getItem('EpolicyTreeNode')
        && localStorage.getItem('EpolicyTreeNode') !== ''
      ) {
        RecordTreeNode.value = JSON.parse(localStorage.getItem('EpolicyTreeNode'))
      }
      if (!RecordTreeNode.value) {
        expandedKeys.value = ['root']
        selectedKeys.value = ['root']
      } else {
        // 编辑之后保持选中
        expandedKeys.value = ['root', RecordTreeNode.value.key, RecordTreeNode.value?.parent?.key]
        selectedKeys.value = [RecordTreeNode.value.key]
        setTimeout(() => {
          if (document.getElementsByClassName('ant-tree-treenode-selected')[0]) {
            document.getElementsByClassName('ant-tree-treenode-selected')[0].scrollIntoView({
              block: 'center',
            })
          }
        }, 10)
      }
    }
    function FillTable() {
      const InEnable = {
        true: '启用',
        false: '未启用',
      }
      let Record_nstancesInfos = JSON.parse(JSON.stringify(epolicyStore.GetInstancesInfos))
      for (let i = 0; i < Record_nstancesInfos.length; i++) {
        let TemInfo = epolicyStore.GetTemInfos.find(
          item => item.TemplateID == Record_nstancesInfos[i].TemplateID,
        )
        RecordTableData.push({
          TemplateID: TemInfo.TemplateID,
          TemplateName: TemInfo.TemplateName,
          InstancesID: Record_nstancesInfos[i].InstancesID,
          InstancesName: Record_nstancesInfos[i].InstancesName,
          InstancesEnable: InEnable[Record_nstancesInfos[i].InstancesEnable],
          InstancesType: Record_nstancesInfos[i].InstancesType,
          key: i + 1,
        })
      }
      // TableData.value = RecordTableData
    }
    function FillTemTable() {
      RecordTableTemData = []
      let TemInfos = epolicyStore.GetTemInfos
      for (let i = 0; i < TemInfos.length; i++) {
        const { TemplateID, TemplateName, Description } = TemInfos[i]
        RecordTableTemData.push({ TemplateID, TemplateName, Description, key: i + 1 })
        if (i == TemInfos.length - 1) {
          TableTemData.value = RecordTableTemData
          if (selectedKeys.value.length != 0 && selectedKeys.value[0] !== 'root') {
            TableTemData.value = RecordTableTemData.filter(
              item => item.TemplateID == selectedKeys.value[0],
            )
          }
        }
      }
    }
    let R_node_info = {}
    function onSelect(selectedKeys, info) {
      let InstancesType = ''
      pagination.value.current = 1
      pagination.value.pageSize = 20
      stateTable.selectedRowKeys = []
      RecordTreeNode.value = info.node
      if (info.node.type == 'root') {
        IShowTem.value = 'root'
        TableTemData.value = RecordTableTemData
        expandedKeys.value.push('root')
      } else if (info.node.type == 'temp') {
        IShowTem.value = 'temp'
        TableData.value = RecordTableData.filter(item => item.TemplateID == info.node.ID)
      } else if (info.node.type == 'Ins') {
        RecordResultTableData = []
        ResultTableData.value = []
        IShowTem.value = 'Ins'
        InstancesType = info.node.InstancesType
      }
      R_node_info = {
        type: info.node.type,
        ID: info.node.ID,
        key: info.node.key,
        parent: { key: info.node.parent ? info.node.parent.key : '' },
        title: info.node.title,
        InstancesType,
      }
      localStorage.setItem('EpolicyTreeNode', JSON.stringify(R_node_info))
    }
    function treeRClick({ node }) {
      let InstancesType = ''
      pagination.value.current = 1
      pagination.value.pageSize = 20
      stateTable.selectedRowKeys = []
      RecordTreeNode.value = node
      selectedKeys.value = [node.key]
      if (node.type == 'root') {
        IShowTem.value = 'root'
        TableTemData.value = RecordTableTemData
      } else if (node.type == 'temp') {
        IShowTem.value = 'temp'
        TableData.value = RecordTableData.filter(item => item.TemplateID == node.ID)
      } else if (node.type == 'Ins') {
        RecordResultTableData = []
        ResultTableData.value = []
        IShowTem.value = 'Ins'
        InstancesType = node.InstancesType
      }
      R_node_info = {
        type: node.type,
        ID: node.ID,
        key: node.key,
        parent: { key: node.parent ? node.parent.key : '' },
        title: node.title,
        InstancesType,
      }
      localStorage.setItem('EpolicyTreeNode', JSON.stringify(R_node_info))
      // expandedKeys.value = [node.key];
    }
    function HandelJSLSucess(data) {
      CalculateInfo.value = data
    }

    // 模板菜单功能
    function AddTemplateInfos(type) {
      if (type == 'tree') {
        C_temInfo.value = ['Add', RecordTreeNode.value.key]
      } else {
        C_temInfo.value = ['Add', Record_tableTemData.TemplateID]
      }
      setTimeout(() => {
        openModalTemplateInfo(true)
      }, 200)
    }
    function EditTemplateInfos(type) {
      if (type == 'tree') {
        C_temInfo.value = ['Edit', RecordTreeNode.value.key]
      } else {
        C_temInfo.value = ['Edit', Record_tableTemData.TemplateID]
      }
      setTimeout(() => {
        openModalTemplateInfo(true)
      }, 200)
    }
    function DelTemplateInfos(type) {
      let Record_nstancesInfos = JSON.parse(JSON.stringify(epolicyStore.GetInstancesInfos))
      Modal.confirm({
        title: '是否要删除当前策略模板信息以及实例信息?',
        onOk() {
          let TemID = '' as any
          if (type == 'tree') {
            TemID = RecordTreeNode.value.ID
            if (RecordTreeNode.value.children.length != 0) {
              message.error('策略模板信息删除失败,请先删除下方实例！！！')
              return
            }
          } else {
            TemID = Record_tableTemData.TemplateID
            let InsInfo = Record_nstancesInfos.filter(item => item.TemplateID == TemID)
            if (InsInfo.length > 0) {
              message.error('策略模板信息删除失败,请先删除下方实例！！！')
              return
            }
          }

          epolicyStore
            .DelTemplateInfo({
              TemplateID: TemID,
            })
            .then((res) => {
              message.success('策略模板信息删除成功')
              epolicyStore.UpdateLocalTemplateInfos('Del', {
                TemplateID: TemID,
              })
            })
            .catch((err) => {
              message.error('策略模板信息删除失败')
              ErrorHandle('err', '/epolicy/delTemplateInfo')
            })
        },
        onCancel() {},
        class: 'DefaultConfirm',
      })
    }
    // 实例菜单功能
    function AddInsInfos(type) {
      // 先不弹这个对话框
      if (type == 'tree') {
        C_insInfo.value = ['Add', RecordTreeNode.value.ID]
      } else {
        C_insInfo.value = ['Add', Record_tableTemData.TemplateID]
      }
      setTimeout(() => {
        openModalParmcfg(true)
      }, 200)
    }
    function UpdateTableData(data) {
      epolicyStore.SetHadleInsData(data)
      setTimeout(() => {
        openModalregisterInsInfo(true)
      }, 200)
    }
    function EditInsInfos(type) {
      if (type == 'tree') {
        C_insInfo.value = ['Edit', RecordTreeNode.value.ID]
      } else {
        C_insInfo.value = ['Edit', Record_tableData.value.InstancesID]
      }
      setTimeout(() => {
        openModalregisterInsInfo(true)
      }, 200)
    }
    function DelInsInfos(type) {
      Modal.confirm({
        title: '是否要删除当前策略实例信息?',
        onOk() {
          let InsID = '' as any
          if (type == 'tree') {
            InsID = RecordTreeNode.value.ID
          } else {
            InsID = Record_tableData.value.InstancesID
          }
          epolicyStore
            .DelInstancesInfo({
              InstancesID: InsID,
            })
            .then((res) => {
              message.success('策略实例信息删除成功')
              epolicyStore.UpdateInstancesInfos('Del', {
                InstancesID: InsID,
              })
            })
            .catch((err) => {
              message.error('策略实例信息删除失败')
              ErrorHandle('err', '/epolicy/delInstancesInfo')
            })
        },
        onCancel() {},
        class: 'DefaultConfirm',
      })
    }

    function UpdateTree(ID) {
      // CreatInsTree()//添加完模板重新生成树
    }
    // 历史诊断结果查询
    function XcHisResultInfos(type) {
      if (type == 'tree') {
        HisInsID.value = RecordTreeNode.value.ID
      } else {
        HisInsID.value = Record_tableData.value.InstancesID
      }

      setTimeout(() => {
        openModalHisResultInfos(true)
      }, 200)
    }
    // 手动执行ID 并且保存历史
    function ExecutionByInstancesID(type, Isopen = true) {
      if (type == 'tree') {
        epolicyStore.ManualExecutionByID(RecordTreeNode.value.ID)
      } else {
        epolicyStore.ManualExecutionByID(Record_tableData.value.InstancesID)
      }
      if (Isopen) {
        setTimeout(() => {
          openModalExecutionResult(true)
        }, 200)
      }
    }
    // 获取当前实例的最新诊断结果
    function GetCurrentInsResult() {
      ResultTableData.value = []
      let ExecutionResult = epolicyStore.GetExecutionResult
      if (ExecutionResult.InstancesType !== 'CUSTOM') {
        let Keys = Object.keys(ExecutionResult.RealDataInfos)
        let Record_nstancesInfos = JSON.parse(JSON.stringify(epolicyStore.GetInstancesInfos))
        let Current_nstancesInfos = Record_nstancesInfos.find(
          item => item.InstancesID == RecordTreeNode.value.ID,
        )
        for (let item of Keys) {
          if (ExecutionResult.RealDataInfos[item].QuantityValid) {
            ResultTableData.value.push({
              QuantityID: item,
              QuantityName: Current_nstancesInfos.InstancesQuantityInfos.find(
                it => it.QuantityID == item,
              ).QuantityName,
              QuantityType:
                  QuantityTypeMap[
                    Current_nstancesInfos.InstancesQuantityInfos.find(it => it.QuantityID == item)
                      .QuantityType
                  ],
              QuantityValue:
                  ExecutionResult.RealDataInfos[item].QuantityValue
                  + Current_nstancesInfos.InstancesQuantityInfos.find(it => it.QuantityID == item)
                    .QuantityUnit,
            })
          } else {
            ResultTableData.value.push({
              QuantityID: item,
              QuantityName: Current_nstancesInfos.InstancesQuantityInfos.find(
                it => it.QuantityID == item,
              ).QuantityName,
              QuantityType:
                  QuantityTypeMap[
                    Current_nstancesInfos.InstancesQuantityInfos.find(it => it.QuantityID == item)
                      .QuantityType
                  ],
              QuantityValue: '无效',
            })
          }
        }
      }
    }
    // 获取量信息
    function GetQuantityInfo() {
      openModalQInfos(true)
    }
    function GetHisQuantityInfo() {
      openHisCalculatedamount(true)
    }
    function GetHisQuantityInfoAlarm() {
      openHisCalculatedamountAlarm(true)
    }
    // 节点搜索
    let Searchtree = [] as any
    let FilterSearchtree = [] as any
    let SercrhIndex = 0
    function Searchtreenode() {
      handleShow.value = true
      ischecked.value = true
      SercrhIndex = 0
      Searchcurrent.value = 0
      SearchAll.value = 0
      SeachName.value = ''
      Searchtree = flattenTree(cloneDeep(InsTreeData.value))
    }
    const SeachNameChange = debounce(() => {
      if (SeachName.value) {
        FilterSearchtree = Searchtree.filter(item => item.title.includes(SeachName.value))
        if (FilterSearchtree.length > 0) {
          ExpandeTree() // 先把树展开并且选中第一个
          SercrhIndex = 0
          Searchcurrent.value = SercrhIndex + 1
          SearchAll.value = FilterSearchtree.length
          selectedKeys.value = [FilterSearchtree[SercrhIndex].key]
          SrollTree()
        } else {
          Searchcurrent.value = 0
          SearchAll.value = 0
        }
      } else {
        Searchcurrent.value = 0
        SearchAll.value = 0
      }
    }, 300)
    function SearchNode(flag) {
      if (flag == 'previous') {
        // 上
        SercrhIndex = SercrhIndex - 1
        if (SercrhIndex < 0) {
          SercrhIndex = FilterSearchtree.length - 1
          Searchcurrent.value = SercrhIndex + 1
          selectedKeys.value = [FilterSearchtree[SercrhIndex].key]
        } else {
          Searchcurrent.value = SercrhIndex + 1
          selectedKeys.value = [FilterSearchtree[SercrhIndex].key]
        }
      } else if (flag == 'next') {
        // 下
        SercrhIndex = SercrhIndex + 1
        if (SercrhIndex > FilterSearchtree.length - 1) {
          SercrhIndex = 0
          Searchcurrent.value = SercrhIndex + 1
          selectedKeys.value = [FilterSearchtree[SercrhIndex].key]
        } else {
          Searchcurrent.value = SercrhIndex + 1
          selectedKeys.value = [FilterSearchtree[SercrhIndex].key]
        }
      }
      ExpandeTree()
      SrollTree()
    }
    function SrollTree() {
      // 窗口视图居中
      setTimeout(() => {
        document.getElementsByClassName('ant-tree-treenode-selected')[0]?.scrollIntoView({
          block: 'center',
        })
      }, 10)
    }
    function ExpandeTree() {
      expandedKeys.value = ['root']
      if (ischecked.value) {
        // 只展开自己
        let item = FilterSearchtree[SercrhIndex]
        HandleExpande(item)
      } else {
        // 展开全部
        FilterSearchtree.forEach((item) => {
          HandleExpande(item)
        })
      }
      function HandleExpande(item) {
        if (item.type == 'Ins') {
          let ParentKey = item.key.split('S')[0]
          if (!expandedKeys.value.includes(ParentKey)) {
            expandedKeys.value.push(ParentKey)
          }
        }
        if (!expandedKeys.value.includes(item.key)) {
          // 防止过滤出来的内容既有实例也有模板
          expandedKeys.value.push(item.key)
        }
      }
    }

    const isRowRelated = ref(false)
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

    return {
      updatePageSize,
      isRowRelated,
      handleTableContextmenu,
      InsTreeData,
      expandedKeys,
      selectedKeys,
      onSelect,
      treeRClick,
      TableColumn,
      TableData,
      AddInsInfos,
      EditInsInfos,
      DelInsInfos,
      rightTableClick,
      TableTemColumn,
      TableTemData,
      RecordTableTemData,
      Record_tableTemData,
      rightTableTemClick,
      IShowTem,
      registerTemplateInfo,
      UpdateTree,
      AddTemplateInfos,
      EditTemplateInfos,
      DelTemplateInfos,
      C_temInfo,
      rowSelectionTable,
      registerInsInfo,
      C_insInfo,
      XcHisResultInfos,
      ExecutionByInstancesID,
      registerExecutionResult,
      registerHisResultInfos,
      HisInsID,
      registerParmcfg,
      UpdateTableData,
      RecordTreeNode,
      GetQuantityInfo,
      registerQuantityInfos,
      pagination,
      handleChange,
      ResultTableData,
      ResultTableColumn,
      GetHisQuantityInfo,
      registerHisCalculatedamount,
      GetHisQuantityInfoAlarm,
      registerHisCalculatedamountAlarm,
      HandelJSLSucess,
      CalculateInfo,
      Record_tableData,
      handleShow,
      SeachName,
      SearchNamecopy,
      Searchcurrent,
      SearchAll,
      Searchtreenode,
      SearchNode,
      SeachNameChange,
      ischecked,
    }
  },
})
</script>

<template>
  <div class="EpolicycfgInstances DefaultTable">
    <div class="EpolicycfgInstancesLeft">
      <a-directory-tree
        v-model:expanded-keys="expandedKeys"
        v-model:selected-keys="selectedKeys"
        :tree-data="InsTreeData"
        :show-icon="false"
        @select="onSelect"
        @right-click="treeRClick"
      >
        <template #switcherIcon />
        <template #title="{ data }">
          <a-dropdown :trigger="['contextmenu']">
            <div style="display: flex">
              <div style="width: 16px">
                <Icon v-if="data.key == 'root'" icon="策略管理树|svg" />
                <Icon v-if="data.type == 'temp'" icon="策略模板|svg" />
                <Icon v-if="data.type == 'Ins'" icon="策略实例|svg" />
              </div>
              <div style="flex-grow: 1">{{ data.title }}</div>
            </div>
            <template #overlay>
              <a-menu v-if="data.type !== 'root'">
                <a-menu-item key="0" @click="Searchtreenode()">
                  <template #icon> <Icon icon="SearchOut|svg" /> </template>搜索节点
                </a-menu-item>
                <a-menu-item v-if="data.type === 'temp'" @click="AddInsInfos('tree')">
                  <template #icon>
                    <Icon icon="实例化策略|svg" />
                  </template>
                  实例化此模板
                </a-menu-item>
                <!-- <a-menu-divider v-if="data.type === 'temp'" style="border-color: white"></a-menu-divider> -->
                <a-menu-item v-if="data.type === 'temp'" @click="EditTemplateInfos('tree')">
                  <template #icon> <Icon icon="修改实例|svg" /> </template>编辑策略模板信息
                </a-menu-item>
                <a-menu-item v-if="data.type === 'temp'" @click="DelTemplateInfos('tree')">
                  <template #icon> <Icon icon="删除节点|svg" /> </template>删除策略模板信息
                </a-menu-item>
                <a-menu-item v-if="data.type === 'Ins'" @click="EditInsInfos('tree')">
                  <template #icon> <Icon icon="修改实例|svg" /> </template>编辑策略实例信息
                </a-menu-item>
                <a-menu-item v-if="data.type === 'Ins'" @click="DelInsInfos('tree')">
                  <template #icon> <Icon icon="删除节点|svg" /> </template>删除策略实例信息
                </a-menu-item>
                <!-- <a-menu-divider v-if="data.type === 'Ins'" style="border-color: white"></a-menu-divider> -->
                <a-menu-item
                  v-if="data.type === 'Ins' && data?.InstancesType !== 'COMPUTED'"
                  @click="XcHisResultInfos('tree')"
                >
                  <template #icon> <Icon icon="查询诊断历史|svg" /> </template>历史诊断结果查询
                </a-menu-item>
                <a-menu-item v-if="data.type === 'Ins'" @click="ExecutionByInstancesID('tree')">
                  <template #icon> <Icon icon="启动诊断|svg" /> </template>实例诊断
                </a-menu-item>
                <!-- <a-menu-item   @click="GetQuantityInfo" v-if="data.type === 'Ins'" :disabled="data?.TemplateType !== 'COMPUTED'  && data?.InstancesType !== 'COMPUTED'"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>获取计算量信息</a-menu-item> -->
                <!-- <a-menu-item   @click="GetHisQuantityInfo" v-if="data.type === 'Ins'" :disabled="data?.TemplateType !== 'COMPUTED'  && data?.InstancesType !== 'COMPUTED'"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>获取计算量历史数据</a-menu-item> -->
                <a-menu-item
                  v-if="data.type === 'Ins'"
                  :disabled="
                    data?.TemplateType !== 'COMPUTED' && data?.InstancesType !== 'COMPUTED'
                  "
                  @click="GetHisQuantityInfoAlarm"
                >
                  <template #icon> <Icon icon="历史告警|svg" /> </template>获取计算量历史告警
                </a-menu-item>
              </a-menu>
              <a-menu v-else>
                <a-menu-item key="0" @click="Searchtreenode()">
                  <template #icon> <Icon icon="SearchOut|svg" /> </template>搜索节点
                </a-menu-item>
                <a-menu-item @click="AddTemplateInfos('tree')">
                  <template #icon>
                    <Icon icon="添加模板|svg" />
                  </template>
                  增加策略模板信息
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </template>
      </a-directory-tree>
    </div>
    <div v-if="IShowTem == 'root'" class="EpolicycfgInstancesRight">
      <a-dropdown :trigger="['contextmenu']">
        <div
          v-auto-page-size="{
            callback: updatePageSize,
          }" @contextmenu="handleTableContextmenu"
        >
          <a-table
            :columns="TableTemColumn"
            :data-source="TableTemData"
            :scroll="{ x: '100%', y: 'calc(100vh - 150px)' }"
            style="height: calc(100vh - 114px);"
            :pagination="pagination"
            size="small"
            bordered
            :custom-row="rightTableTemClick"
            :row-selection="rowSelectionTable"
            @change="handleChange"
          />
        </div>
        <template #overlay>
          <a-menu v-if="TableTemData.length > 0 && isRowRelated">
            <a-menu-item @click="AddInsInfos('table')">
              <template #icon>
                <Icon icon="实例化策略|svg" />
              </template>
              实例化此模板
            </a-menu-item>
            <!-- <a-menu-divider  style="border-color: white"></a-menu-divider> -->
            <a-menu-item @click="EditTemplateInfos('table')">
              <template #icon>
                <Icon icon="修改实例|svg" />
              </template>
              编辑策略模板信息
            </a-menu-item>
            <a-menu-item @click="DelTemplateInfos('table')">
              <template #icon> <Icon icon="删除节点|svg" /> </template>删除策略模板信息
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
    <div v-else-if="IShowTem == 'temp'" class="EpolicycfgInstancesRight">
      <a-dropdown :trigger="['contextmenu']">
        <div
          v-auto-page-size="{
            callback: updatePageSize,
          }" @contextmenu="handleTableContextmenu"
        >
          <a-table
            :columns="TableColumn"
            :data-source="TableData"
            :scroll="{ x: '100%', y: 'calc(100vh - 150px)' }"
            style="height: calc(100vh - 114px);"
            size="small"
            bordered
            :custom-row="rightTableClick"
            :row-selection="rowSelectionTable"
            :pagination="pagination"
            @change="handleChange"
          />
        </div>
        <template #overlay>
          <a-menu v-if="isRowRelated">
            <a-menu-item @click="EditInsInfos('table')">
              <template #icon> <Icon icon="修改实例|svg" /> </template>编辑策略实例信息
            </a-menu-item>
            <a-menu-item @click="DelInsInfos('table')">
              <template #icon> <Icon icon="删除节点|svg" /> </template>删除策略实例信息
            </a-menu-item>
            <!-- <a-menu-divider style="border-color: white"></a-menu-divider> -->
            <a-menu-item
              v-if="Record_tableData.InstancesType !== 'COMPUTED'"
              @click="XcHisResultInfos('table')"
            >
              <template #icon> <Icon icon="查询诊断历史|svg" /> </template>历史诊断结果查询
            </a-menu-item>
            <a-menu-item @click="ExecutionByInstancesID('table')">
              <template #icon> <Icon icon="启动诊断|svg" /> </template>实例诊断
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
    <div
      v-show="IShowTem == 'Ins' && RecordTreeNode.InstancesType == 'COMPUTED'"
      class="EpolicycfgInstancesRight"
    >
      <Calculate :RecordTreeNode="RecordTreeNode" @handel-j-s-l-sucess="HandelJSLSucess" />
    </div>
  </div>
  <TemplateInfo :C_temInfo="C_temInfo" @register="registerTemplateInfo" @update-tree="UpdateTree" />
  <Instances :C_insInfo="C_insInfo" @register="registerInsInfo" />
  <ExecutionResult :RecordTreeNode="RecordTreeNode" @register="registerExecutionResult" />
  <HisResultInfos :HisInsID="HisInsID" @register="registerHisResultInfos" />

  <Parmcfg :C_insInfo="C_insInfo" @register="registerParmcfg" @update-table-data="UpdateTableData" />
  <QuantityInfos :RecordTreeNode="RecordTreeNode" @register="registerQuantityInfos" />

  <HisCalculatedamount
    :Record_data="[RecordTreeNode, 'device']"
    @register="registerHisCalculatedamount"
  />
  <HisCalculatedamountAlarm
    :Record_data="[RecordTreeNode, 'device']"
    :RecordTreeNode="RecordTreeNode"
    :CalculateInfo="CalculateInfo"
    @register="registerHisCalculatedamountAlarm"
  />
  <BasicModal
    v-model:visible="handleShow"
    title="搜索节点"
    :can-fullscreen="false"
    wrap-class-name="DefaultModal"
    :centered="true"
    @enter-confirm="SearchNode('next')"
  >
    <div class="h-[200px] p-4 flex justify-start gap-[50px]">
      <span class="flex-grow-0">节点名称</span>
      <div>
        <a-input v-model:value="SeachName" class="lhx_AddTreeNodeModalnr" @input="SeachNameChange" />
        <p class="lhx_AddTreeNodeModallx">第 {{ Searchcurrent }} 个，共 {{ SearchAll }} 个</p>
      </div>
    </div>
    <template #footer>
      <a-checkbox v-model:checked="ischecked" class="lhx_AddTreeNodeModallx">
        关闭其他节点
      </a-checkbox>
      <a-button type="primary" @click="SearchNode('previous')">查找上一个</a-button>
      <a-button type="primary" @click="SearchNode('next')">查找下一个</a-button>
      <a-button type="error" @click="handleShow = false">关闭</a-button>
    </template>
  </BasicModal>
</template>

<style scoped>
:deep(.EpolicycfgInstancesRight .ant-table-pagination.ant-pagination) {
  margin: 0;
}
</style>
