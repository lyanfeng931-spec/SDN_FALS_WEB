<script lang="ts">
import { defineComponent, ref, watch, reactive, computed } from 'vue'
import { BasicModal, useModal, useModalInner } from '@/components/Modal'
import { Input, message } from 'ant-design-vue'
import type { SelectProps } from 'ant-design-vue'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'
import {
  DeviceTypeMap,
  ErrorHandle,
  StationVoltageLevel,
  MangeDeviceType,
  MangeDeviceTmsType,
} from '@/common/common'
import { Modal } from 'ant-design-vue'
import dayjs from 'dayjs'
import { TabKeyKZ } from '@/common/common'
import { v4 as uuidv4 } from 'uuid'
import { flattenTree } from '@/store/modules/handlemanagecfgdata'
import {cloneDeep} from 'es-toolkit'
import { CloseOutlined } from '@ant-design/icons-vue'
import { getNewTreeListStore } from '@/views/powercomweb/monitorsystem/components/treeDataStore'
import { h } from 'vue'
import { nanoid } from 'nanoid'
import { renameRoomImage } from '@/api/econf/econf'
// import { AmcfgStore } from '@/store/modules/amconfigStore';

export default defineComponent({
  components: { BasicModal, CloseOutlined },
  props: ['V_runState', 'TreeNode'],
  setup(_, { emit }) {
    const VideoDeviceOption = ref([]) as any
    const FirstInput = ref(null) as any
    let RecordDeviceType = '' as any
    const cameraStore = useEcameraStore()
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    const [register, { beforeCloseModal, closeModal }] = useModalInner()
    const datacfgInstance = datacfgStore()
    const TreeListStore = getNewTreeListStore()
    //网络视频设备 数据定义
    const EditTreeNodeType = ref('') as any
    const v_DeviceID = ref('') as any
    const v_DeviceType = ref('') as any //视频设备类型 下拉框
    const v_DeviceName = ref('') as any //设备名称
    const v_DeviceIPAddress = ref('') as any //设备IP
    const v_DevicePort = ref('') as any //设备端口
    const v_DeviceUsername = ref('') as any //用户名
    const v_DevicePassword = ref('') as any //密码
    const v_DeviceDescribe = ref('') as any //描述

    const GroupID = ref()
    const DataSetID = ref('')
    const TreeNodeID = ref()
    const TreeNodeName = ref()
    const TreeNodeType = ref()
    const optionsTreeNodeType = ref<SelectProps['options']>([
      { value: 'ntRoot', label: '根' },
      { value: 'ntArea', label: '地区' },
      { value: 'ntStation', label: '站' },
      { value: 'ntRoom', label: '机房' },
      { value: 'ntDevice', label: '设备' },
    ]) as any
    const TreeNodeDisplayType = ref('dtCustom')
    const optionsTreeNodeDisplayType = ref<SelectProps['options']>() as any
    const filename = ref()
    const TreeNodeDescribe = ref()
    const TreeNodeRefObjectID = ref('')
    const TreeNodePictureFile = ref('')
    const CustomType = ref()
    const optionsCustomType = ref<SelectProps['options']>() as any
    const CenterPoint1 = ref()
    const CenterPoint2 = ref()
    const ZoomScale = ref()
    const RegionData = ref()
    const SceneUrl = ref()
    // const SvgFileName = ref('') as any
    const LoadCurrentQID = ref()
    const DispositionATStitle = ref([]) as any
    const DispositionATS = ref([]) as any
    const InputNumber = ref()
    const ModuleNumber = ref()
    const DCscreenNumber = ref()
    const Humidity = ref()
    const Temperature = ref()
    const PowerOutputCurrent = ref()
    const PowerOutputVoltage = ref()
    const StatinMap = ref()
    // const amcfgStore = AmcfgStore();

    // const nodeData = computed(() => ({
    //   TreeNodeID: TreeNodeID.value,
    //   TreeNodeName: TreeNodeName.value,
    //   TreeNodeType: TreeNodeType.value,
    //   CenterPoint1: CenterPoint1.value,
    //   CenterPoint2: CenterPoint2.value,
    //   StatinMap: StatinMap.value,
    //   SceneUrl: SceneUrl.value,
    //   TreeNodeDescribe: TreeNodeDescribe.value,
    //   SvgFileName: SvgFileName.value,
    //   ZYStationTableData: ZYStationTableData.value,
    //   InputNumber: InputNumber.value,
    //   ModuleNumber: ModuleNumber.value,
    //   DCscreenNumber: DCscreenNumber.value,
    //   filename: filename.value,
    //   v_DeviceID: v_DeviceID.value,
    // }))

    const zyData = ref({
      name: '',
      type: '',
      value: '',
    })

    const optionsStationVoltageLevel = ref<SelectProps['options']>(StationVoltageLevel) as any
    // watch(
    //   () => TreeNodeDisplayType.value,
    //   () => {}
    // )
    function handleShow(visible: boolean) {
      if (visible) {
        RecordDeviceType = ''
        EditTreeNodeType.value = ''
        ZYStationTableData.value = []
        ZYDeviceTableData.value = []
        RecordZYDeviceTableData = []
        const CurrentTreeNode = datacfgInstance.getCurrentTreeNode
        TreeNodeType.value = CurrentTreeNode.TreeNodeType
        TreeNodeDisplayType.value = 'dtCustom'
        if (TreeNodeType.value !== 'ntStation') {
          //设备层资源
          RecordZYDeviceTableData = [
            {
              ZYName: '设备类型',
              ZYType: '字符串',
              ZYValue: '0',
              key: uuidv4(),
            }, //0
            {
              ZYName: '设备类型tms',
              ZYType: '字符串',
              ZYValue: '700', //初始值
              key: uuidv4(),
            }, //1
            {
              ZYName: '设备厂家',
              ZYType: '字符串',
              ZYValue: '',
              key: uuidv4(),
            }, //2
            {
              ZYName: '电池型号',
              ZYType: '字符串',
              ZYValue: '',
              key: uuidv4(),
            }, //3
            {
              ZYName: '电压等级',
              ZYType: '字符串',
              ZYValue: '',
              key: uuidv4(),
            }, //4
            {
              ZYName: '标称容量',
              ZYType: '字符串',
              ZYValue: '',
              key: uuidv4(),
            }, //5
            {
              ZYName: '生产日期',
              ZYType: '字符串',
              ZYValue: '',
              key: uuidv4(),
            }, //6
            {
              ZYName: '投运时间',
              ZYType: '字符串',
              ZYValue: dayjs(),
              key: uuidv4(),
            }, //7
            {
              ZYName: '电源组号',
              ZYType: '字符串',
              ZYValue: '1',
              key: uuidv4(),
            }, //8
            {
              ZYName: '整流模块数量',
              ZYType: '值',
              ZYValue: 12,
              key: uuidv4(),
            }, //9
            {
              ZYName: '蓄电池数量',
              ZYType: '值',
              ZYValue: 2,
              key: uuidv4(),
            }, //10
            {
              ZYName: '直流输出支路数量',
              ZYType: '值',
              ZYValue: 2,
              key: uuidv4(),
            }, //11
            {
              ZYName: '交流输出支路数量',
              ZYType: '值',
              ZYValue: 10,
              key: uuidv4(),
            }, //12
            {
              ZYName: 'ATS类型',
              ZYType: '值',
              ZYValue: '内置ATS',
              key: uuidv4(),
            }, //13
            {
              ZYName: '维护周期(月)',
              ZYType: '值',
              ZYValue: 1,
              key: uuidv4(),
            }, //14
            //核容
            // {
            //   ZYName: '前台站号',
            //   ZYType: '字符串',
            //   ZYValue: '',
            //   key: uuidv4(),
            // }, //15
            {
              ZYName: '分公司名称',
              ZYType: '字符串',
              ZYValue: '',
              key: uuidv4(),
            }, //16
            {
              ZYName: '维护人员',
              ZYType: '字符串',
              ZYValue: '',
              key: uuidv4(),
            }, //17
            {
              ZYName: '联系电话',
              ZYType: '字符串',
              ZYValue: '',
              key: uuidv4(),
            }, //18
            {
              ZYName: '测试单位',
              ZYType: '字符串',
              ZYValue: '',
              key: uuidv4(),
            }, //19
            {
              ZYName: '测试日期',
              ZYType: '字符串',
              ZYValue: '',
              key: uuidv4(),
            }, //20
            {
              ZYName: '电池组组号',
              ZYType: '字符串',
              ZYValue: '',
              key: uuidv4(),
            }, //21
            {
              ZYName: '放电率',
              ZYType: '字符串',
              ZYValue: '',
              key: uuidv4(),
            }, //22
          ]
          //ZYDeviceTableData.value = RecordZYDeviceTableData
        }
        if (CurrentTreeNode.TreeNodeResData) {
          FIllZYTable(CurrentTreeNode.TreeNodeResData.EpolicyResourceinfo || {})
        }
        v_DeviceID.value = CurrentTreeNode.TreeNodeResData?.TreeOlineVideoData?.V_ViedeoID || ''
        GroupID.value = CurrentTreeNode.GroupID
        DataSetID.value = CurrentTreeNode.DataSetID
        TreeNodeID.value = CurrentTreeNode.TreeNodeID
        TreeNodeName.value = CurrentTreeNode.TreeNodeName
        filename.value = CurrentTreeNode.TreeNodeDisplayTypeData?.FileName
        // SvgFileName.value = CurrentTreeNode.TreeNodeDisplayTypeData?.SvgFileName || ''
        TreeNodeDescribe.value = CurrentTreeNode?.TreeNodeDescribe
        TreeNodeRefObjectID.value = CurrentTreeNode?.TreeNodeRefObjectID
        if (TreeNodeType.value === 'ntDevice' && !TreeNodeRefObjectID.value) {
          TreeNodeRefObjectID.value = nanoid(10)
        }
        TreeNodePictureFile.value = CurrentTreeNode?.TreeNodePictureFile
        CustomType.value =
          CurrentTreeNode.TreeNodeDisplayTypeData?.CustomType === 'CustomID'
            ? ''
            : CurrentTreeNode.TreeNodeDisplayTypeData?.CustomType
        CenterPoint1.value = CurrentTreeNode.TreeNodeDisplayTypeData?.CenterPoint?.[0]
        CenterPoint2.value = CurrentTreeNode.TreeNodeDisplayTypeData?.CenterPoint?.[1]
        SceneUrl.value = CurrentTreeNode.TreeNodeDisplayTypeData?.SceneUrl
        StatinMap.value = CurrentTreeNode.TreeNodeDisplayTypeData?.StatinMap
        RegionData.value = CurrentTreeNode?.TreeNodeRegionData

        //---- 基本没有什么用 都是之前旧系统的 后续删除即可
        if (TreeNodeType.value == 'ntRoot' || TreeNodeType.value == 'ntArea') {
          optionsTreeNodeDisplayType.value = [
            { value: 'dtList', label: '列表' },
            { value: 'dtMap', label: '地图' },
            { value: 'dtCustom', label: '自定义' },
          ]
        } else if (TreeNodeType.value == 'ntStation' || TreeNodeType.value == 'ntRoom') {
          optionsTreeNodeDisplayType.value = [
            { value: 'dtList', label: '列表' },
            { value: 'dt3D', label: '3D' },
            { value: 'dtCustom', label: '自定义' },
          ]
        } else if (TreeNodeType.value == 'ntDevice') {
          //
          optionsTreeNodeDisplayType.value = [
            { value: 'dtList', label: '列表' },
            { value: 'dtCustom', label: '自定义' },
          ]
          optionsCustomType.value = [
            //{ value: 'CustomID', label: '指定ID' },
            { value: 'BatteryMonitor', label: '蓄电池采集' },
            { value: 'BatteryCheckCapacity', label: '蓄电池核容' },
            { value: 'AirCondition', label: '空调' },
            { value: 'Enviacquisition', label: '环境采集' },
            { value: 'PowerProtocolMonitor', label: '电源协采' },
            { value: 'PowerDirectMonitor', label: '电源直采' },
            { value: 'ATS', label: 'ATS' },
            // { value: 'doubleATS', label: '双ATS' },
            // { value: 'singleATS', label: '单ATS' },
            // { value: 'NoneATS', label: '无ATS' },
            { value: 'UPS', label: 'UPS' },
            { value: 'OlineVideo', label: '网络视频设备' },
          ]
        }

      }
      TabKeyKZ(visible, FirstInput)
    }
    function openfile(this: any) {
      this.$refs.fileRef.dispatchEvent(new MouseEvent('click'))
    }
    function fileChange(e) {
      var file = e.target.files[0]
      if (!e || !window.FileReader) return
      let reader = new FileReader()
      reader.onload = (event) => {
        RegionData.value = event.target?.result
      }
      reader.readAsText(file)
    }
    function deletefile() {
      RegionData.value = ''
    }

    function qdclick() {
      if (CheckDeviceTypeChange()) {
        if (!v_DeviceID.value) {
          message.error('请选择视频设备')
        } else {
          Modal.confirm({
            title: '温馨提示',
            content: `是否修改当前设备类型为视频设备,此操作会删除当前设备的关联量`,
            onOk() {
              //删除当前节点的关联量
              let list = {
                GroupID: GroupID.value,
                DataSetID: DataSetID.value,
                TreeNodeID: TreeNodeID.value,
                CUQuantityIDs: [],
              }
              TreeListStore.SetRelateQuantitys(list)
                .then((res) => {
                })
                .catch((err) => {
                  ErrorHandle(err)
                })
              closeModal()
              EditTree()
              RecordDeviceType = '801'
            },
            onCancel() {},
            class: 'DefaultConfirm',
          })
        }
      } else {
        EditTree()
      }
    }
    function CanModal() {
      Modal.confirm({
        title: '确认关闭吗？',
        class: 'tips-modal',
        onOk: () => {
          closeModal()
        },
      })
    }
    //检查设备类型是否变为视频设备
    function CheckDeviceTypeChange() {
      if (
        ZYDeviceTableData.value.length > 0 &&
        RecordDeviceType !== '801' &&
        ZYDeviceTableData.value[0].ZYValue == '801'
      ) {
        return true
      } else {
        return false
      }
    }
    function EditTree() {
      //先去判断是否改为视频
      const addjudgment = ref(true)
      if (
        GroupID.value == '' ||
        TreeNodeID.value == '' ||
        TreeNodeName.value == '' ||
        TreeNodeType.value == '' ||
        TreeNodeDisplayType.value == ''
      ) {
        addjudgment.value = false
      }
      if (addjudgment.value) {
        EditTreeNode()
      } else {
        if (TreeNodeName.value == '') {
          message.error({ content: '节点名称不允许为空', key: '1' })
        }
      }
    }
    function EditTreeNode() {
      // if (['ntRoom'].includes(TreeNodeType.value)) {
      if (TreeNodePictureFile.value.endsWith('.svg')) {
        message.error('机房图文件名无需添加.svg后缀')
        return
      }
      if (TreeNodePictureFile.value === 'room2DMapTemplate') {
        message.error('禁止使用模板文件名称')
        return
      }
      // }
      if (CenterPoint2.value && (CenterPoint2.value < -90 || CenterPoint2.value > 90)) {
        message.error('纬度范围应为-90~90')
        return
      }
      let TreeOlineVideoData = {} as any
      if (ZYDeviceTableData.value.length > 0 && ZYDeviceTableData.value[0].ZYValue == '801') {
        TreeOlineVideoData = {
          V_ViedeoID: v_DeviceID.value,
        }
      } else {
        TreeOlineVideoData = {
          V_ViedeoID: '',
        }
      }
      const currentNode = datacfgInstance.getCurrentTreeNode
      const treenodeinfo = {
        GroupID: GroupID.value,
        DataSetID: DataSetID.value,
        TreeNodeID: TreeNodeID.value,
        TreeNodeName: TreeNodeName.value,
        TreeNodeType: TreeNodeType.value,
        TreeNodeDisplayType: TreeNodeDisplayType.value,
        TreeNodeDescribe: TreeNodeDescribe.value,
        TreeNodeRefObjectID: TreeNodeRefObjectID.value,
        TreeNodePictureFile: TreeNodePictureFile.value,
        TreeNodeDisplayTypeData: {
          CustomType: CustomType.value,
          CenterPoint: [Number(CenterPoint1.value), Number(CenterPoint2.value)],
          SceneUrl: SceneUrl.value || '',
          StatinMap: StatinMap.value || '',
          FileName: filename.value || '',
          SvgFileName: '',
        },
        TreeNodeResData: {
          ...currentNode.TreeNodeResData,
          TreeOlineVideoData,
          EpolicyResourceinfo: OrganizationZYdata() || '',
        },
        TreeNodeRegionData: RegionData.value || [],
      }
      TreeMenuRouteStore.EditTreeNode(treenodeinfo)
        .then(() => {
          if (!ISdeleteVideo) {
            message.success({ content: '保存成功', key: '1' })
          }
          TreeMenuRouteStore.EditLocalMenageTreeInfo(treenodeinfo, 'Edit', TreeNodeID.value)
          for (let i = 0; i < TreeMenuRouteStore.getalarmList.length; i++) {
            let item = TreeMenuRouteStore.getalarmList[i]
            if (item.TreeNodeID == TreeNodeID.value) {
              item.deviceType =
                DeviceTypeMap[treenodeinfo.TreeNodeResData.EpolicyResourceinfo.DeviceType]
              TreeMenuRouteStore.setAlarmlist(TreeMenuRouteStore.getalarmList)
            }
          }
          closeModal()
          emit('EidtSuccess')
          ISdeleteVideo = false
        })
        .catch((err) => {
          ErrorHandle(err)
        })
    }
    //台账数据定义
    const optionsDeviceType = ref(MangeDeviceType) as any
    const optionsDeviceTmsType = ref(MangeDeviceTmsType) as any
    const RecordZY = ref(null) as any
    const IshowModal = ref(false)
    // const IsModifyQnameshow = ref(false);
    const ZYStationTableData = ref([]) as any
    const ZYTableColumn = ref([
      {
        title: '资源名称',
        dataIndex: 'ZYName',
        width: 200,
        ellipsis: true,
        align: 'left',
      },
      {
        title: '资源类型',
        dataIndex: 'ZYType',
        width: 200,
        ellipsis: true,
        align: 'left',
      },
      {
        title: '资源值',
        dataIndex: 'ZYValue',
        customRender: ({ record }) => {
          return h(Input,
            { value: record.ZYType === '布尔值' ? (record.ZYValue ? '是' : '否') : record.ZYValue,
              style: 'width: 200px; color: #c9d1d9; background-color: transparent; border: 1px solid #303030;', 
              disabled: true,
            })
        },
        width: 200,
        ellipsis: true,
        align: 'left',
      },
    ])
    // const TypePictureColumn = ref([
    //   {
    //     title: '原类型图量名',
    //     dataIndex: 'ZYName',
    //     width: 200,
    //     ellipsis: true,
    //     align: 'left',
    //   },
    //   {
    //     title: '新类型图量名',
    //     dataIndex: 'ZYValue',
    //     width: 200,
    //     ellipsis: true,
    //     align: 'left',
    //   },
    // ])
    // const ZYName = ref('')
    // const ZYType = ref('值')
    // const ZYValue = ref('')
    let defaultZyCfg = [
      '电源组号',
      '电压等级',
      '设备类型',
      '设备类型tms',
      '设备厂家',
      '投运时间',
      '整流模块数量',
      '蓄电池数量',
      '直流输出支路数量',
      '交流输出支路数量',
      'ATS类型',
      // '前台站号',
      '分公司名称',
      '维护人员',
      '联系电话',
      '测试单位',
      '测试日期',
      '电池型号',
      '标称容量',
      '生产日期',
      '电池组组号',
      '放电率',
      '维护周期(月)',
    ]
    const rightClick = computed(() => (record) => {
      return {
        onContextmenu: (event) => {
          event.preventDefault()
          if (defaultZyCfg.includes(record.ZYName)) {
            RecordZY.value = null
            state.selectedRowKeys = []
          } else {
            RecordZY.value = record
            SelectRow(record, 2)
          }
        },
        onClick: () => {
          if (defaultZyCfg.includes(record.ZYName)) {
            RecordZY.value = null
            state.selectedRowKeys = []
          } else {
            RecordZY.value = record
            SelectRow(record, 1)
          }
        },
      }
    })
    type Key = string | number
    const state = reactive<{
      selectedRowKeys: Key[]
    }>({
      selectedRowKeys: [],
    })
    const TablerowSelection = computed(() => {
      return {
        checkStrictly: true,
        hideSelectAll: true,
        columnWidth: 50,
        selectedRowKeys: state.selectedRowKeys,
      }
    })
    function SelectRow(data, e) {
      if (e == 1) {
        if (data.key == state.selectedRowKeys[0]) {
          state.selectedRowKeys = []
          RecordZY.value = null
        } else {
          state.selectedRowKeys = [data.key]
        }
      } else {
        if (data.key != state.selectedRowKeys[0]) {
          //&& data.ZYName !== '电压等级'
          state.selectedRowKeys = [data.key]
        }
      }
    }
    const ZYDeviceTableData = ref([]) as any
    // const TypePictureData = ref([])as any;
    // const DefaultTypePicture = ['整流屏 直流输出电压','整流屏 负载电流','整流模块1输出电压','整流模块1输出电流',
    //                             '蓄电池组1熔丝','蓄电池组1电压','蓄电池组1电流',
    //                             '整流屏 交流输入1路 A相电压','整流屏 交流输入1路 B相电压','整流屏 交流输入1路 C相电压',
    //                             '整流屏 交流输出 A相电压','整流屏 交流输出 B相电压','整流屏 交流输出 C相电压']
    let RecordZYDeviceTableData = [] as any
    const ZYObjectKey = ref('') as any
    const ZYObjectValue = ref('') as any
    let ISdeleteVideo = false
    watch(
      () => ZYDeviceTableData.value,
      (data) => {
        if (data[0] && data[0].ZYValue && data[0].ZYValue == '801') {
          let CloneTree = flattenTree(cloneDeep(TreeMenuRouteStore.getMengageTreeNodeInfos)) || []
          CloneTree =
            CloneTree.filter((item) => item?.TreeNodeResData?.TreeOlineVideoData?.V_ViedeoID) ||
            [] //过滤出来视频设备
          let CameraDeviceInfos = cameraStore.GetCameraDeviceInfos as any
          VideoDeviceOption.value = []
          let CameraIDmap = CloneTree.map(
            (item) => item?.TreeNodeResData?.TreeOlineVideoData?.V_ViedeoID
          ).filter((it) => it != v_DeviceID.value) //过滤出其他已使用的设备ID
          for (let i = 0; i < CameraDeviceInfos.length; i++) {
            if (!CameraIDmap.includes(CameraDeviceInfos[i].DeviceID)) {
              VideoDeviceOption.value.push({
                value: CameraDeviceInfos[i].DeviceID,
                label: CameraDeviceInfos[i].DeviceName,
              })
            }
            if (i == CameraDeviceInfos.length - 1) {
              //可能当前视频设备已经被删除 置空v_DeviceID.value
              let VideoDeviceID = VideoDeviceOption.value.map((item) => item.value)
              if (!VideoDeviceID.includes(v_DeviceID.value)) {
                v_DeviceID.value = ''
                ISdeleteVideo = true
                // EditTree()
              }
            }
          }
        }
      },
      { deep: true }
    )
    //填充资源信息表格
    function FIllZYTable(data) {
      state.selectedRowKeys = []
      const keys = Object.keys(data)
      if (keys.length > 0) {
        for (let i = 0; i < keys.length; i++) {
          let zy_Value = '' as any
          let zy_Type = '' as any
          if (typeof data[keys[i]] == 'number') {
            zy_Value = data[keys[i]] || 0
            console.log('🚀 ~ FIllZYTable ~ zy_Value:', zy_Value)
            zy_Type = '值'
          } else if (typeof data[keys[i]] == 'boolean') {
            // zy_Value = data[keys[i]] ? '是' : '否'
            zy_Value = data[keys[i]]
            zy_Type = '布尔值'
          } else if (typeof data[keys[i]] == 'string') {
            zy_Value = data[keys[i]] || ''
            zy_Type = '字符串'
          }
          FIllZYTableByType(keys[i], zy_Type, zy_Value, i, data)
          if (i == keys.length - 1) {
            FillDefaultZY(keys) //填充节点类型为站的默认资源
            if (RecordZYDeviceTableData.length > 0) {
              SelectZY(RecordZYDeviceTableData[0].ZYValue)
            }
          }
        }
      } else {
        FillDefaultZY([])
      }
    }
    function FIllZYTableByType(keysi, zy_Type, zy_Value, i, data) {
      if (TreeNodeType.value == 'ntStation') {
        if (keysi == 'VoltageLevel') {
          ZYStationTableData.value.push({
            ZYName: '电压等级',
            ZYType: zy_Type,
            ZYValue: zy_Value.replace('KV', 'kV'),
            key: uuidv4(),
          })
        } else {
          ZYStationTableData.value.push({
            ZYName: keysi,
            ZYType: zy_Type,
            ZYValue: zy_Value,
            key: uuidv4(),
          })
        }
      } else if (TreeNodeType.value == 'ntRoom') {
        if (data.RoomResourcesInfo) {
          let result = convertToRoomZYData(data.RoomResourcesInfo)
          RecordZYDeviceTableData.push(result)
        }
        if (keysi !== 'RoomResourcesInfo') {
          RecordZYDeviceTableData.push({
            ZYName: keysi,
            ZYType: zy_Type,
            ZYValue: zy_Value,
            key: uuidv4(),
          })
        }
      } else {
        //主要是设备层
        if (keysi == 'DeviceType') {
          RecordZYDeviceTableData[0].ZYType = zy_Type
          RecordZYDeviceTableData[0].ZYValue = zy_Value
          RecordDeviceType = zy_Value //记录初始设备类型
        } else if (keysi == 'DeviceTypeTms') {
          RecordZYDeviceTableData[1].ZYType = zy_Type
          if (zy_Value == '0') {
            //修正之前默认配为其他的
            RecordZYDeviceTableData[1].ZYValue = '700'
          } else {
            RecordZYDeviceTableData[1].ZYValue = zy_Value
          }
        } else if (keysi == 'DeviceBand') {
          RecordZYDeviceTableData[2].ZYType = zy_Type
          RecordZYDeviceTableData[2].ZYValue = zy_Value
        } else if (keysi == 'DeviceModal') {
          RecordZYDeviceTableData[3].ZYType = zy_Type
          RecordZYDeviceTableData[3].ZYValue = zy_Value
        } else if (keysi == 'DeviceBatteryVlevel') {
          RecordZYDeviceTableData[4].ZYType = zy_Type
          RecordZYDeviceTableData[4].ZYValue = zy_Value
        } else if (keysi == 'DeviceBatteryCapacity') {
          RecordZYDeviceTableData[5].ZYType = zy_Type
          RecordZYDeviceTableData[5].ZYValue = zy_Value
        } else if (keysi == 'DeviceProductionDate') {
          RecordZYDeviceTableData[6].ZYType = zy_Type
          if (zy_Value == '' || zy_Value == undefined || zy_Value == null) {
            RecordZYDeviceTableData[6].ZYValue = ''
          } else {
            RecordZYDeviceTableData[6].ZYValue = dayjs(zy_Value, 'YYYY-MM-DD HH:mm:ss')
          }
        } else if (keysi == 'DeviceRunTime') {
          RecordZYDeviceTableData[7].ZYType = zy_Type
          if (zy_Value == '' || zy_Value == undefined || zy_Value == null) {
            RecordZYDeviceTableData[7].ZYValue = ''
          } else {
            RecordZYDeviceTableData[7].ZYValue = dayjs(zy_Value, 'YYYY-MM-DD HH:mm:ss')
          }
        } else if (keysi == 'PowerKey') {
          RecordZYDeviceTableData[8].ZYType = zy_Type
          RecordZYDeviceTableData[8].ZYValue = zy_Value
        } else if (keysi == 'recCount') {
          RecordZYDeviceTableData[9].ZYType = zy_Type
          RecordZYDeviceTableData[9].ZYValue = zy_Value
        } else if (keysi == 'batCount') {
          RecordZYDeviceTableData[10].ZYType = zy_Type
          RecordZYDeviceTableData[10].ZYValue = zy_Value
        } else if (keysi == 'DCOutputBranchCount') {
          RecordZYDeviceTableData[11].ZYType = zy_Type
          RecordZYDeviceTableData[11].ZYValue = zy_Value
        } else if (keysi == 'ACOutputBranchCount') {
          RecordZYDeviceTableData[12].ZYType = zy_Type
          RecordZYDeviceTableData[12].ZYValue = zy_Value
        } else if (keysi == 'outsideATS') {
          RecordZYDeviceTableData[13].ZYType = zy_Type
          if (zy_Value === 0) {
            RecordZYDeviceTableData[13].ZYValue = '内置ATS'
          } else if (zy_Value === 1) {
            RecordZYDeviceTableData[13].ZYValue = '外置单ATS'
          } else if (zy_Value === 2) {
            RecordZYDeviceTableData[13].ZYValue = '外置双ATS'
          } else {
            RecordZYDeviceTableData[13].ZYValue = '内置ATS'
          }
        } else if (keysi == 'MaintenanceCycle') {
          //需要补充核容的
          RecordZYDeviceTableData[14].ZYType = zy_Type
          RecordZYDeviceTableData[14].ZYValue = zy_Value
        } else if (keysi == 'HRStationID') {
          //需要补充核容的
          // RecordZYDeviceTableData[15].ZYType = zy_Type
          // RecordZYDeviceTableData[15].ZYValue = zy_Value
        } else if (keysi == 'HRCorporateName') {
          //需要补充核容的
          RecordZYDeviceTableData[15].ZYType = zy_Type
          RecordZYDeviceTableData[15].ZYValue = zy_Value
        } else if (keysi == 'HRMaintenancePersonnel') {
          //需要补充核容的
          RecordZYDeviceTableData[16].ZYType = zy_Type
          RecordZYDeviceTableData[16].ZYValue = zy_Value
        } else if (keysi == 'HRContactPhoneNumber') {
          //需要补充核容的
          RecordZYDeviceTableData[17].ZYType = zy_Type
          RecordZYDeviceTableData[17].ZYValue = zy_Value
        } else if (keysi == 'HRTestingCompany') {
          //需要补充核容的
          RecordZYDeviceTableData[18].ZYType = zy_Type
          RecordZYDeviceTableData[18].ZYValue = zy_Value
        } else if (keysi == 'HRTestingTime') {
          //需要补充核容的
          RecordZYDeviceTableData[19].ZYType = zy_Type
          if (zy_Value == '' || zy_Value == undefined || zy_Value == null) {
            RecordZYDeviceTableData[19].ZYValue = ''
          } else {
            RecordZYDeviceTableData[19].ZYValue = dayjs(zy_Value, 'YYYY-MM-DD HH:mm:ss')
          }
        } else if (keysi == 'DeviceBatteryGroup') {
          //需要补充核容的
          RecordZYDeviceTableData[20].ZYType = zy_Type
          RecordZYDeviceTableData[20].ZYValue = zy_Value
        } else if (keysi == 'DeviceBatteryDischargeRate') {
          //需要补充核容的
          RecordZYDeviceTableData[21].ZYType = zy_Type
          RecordZYDeviceTableData[21].ZYValue = zy_Value
        } else {
          RecordZYDeviceTableData.push({
            ZYName: keysi,
            ZYType: zy_Type,
            ZYValue: zy_Value,
            key: uuidv4(),
          })
        }
      }
    }
    function convertToRoomZYData(data) {
      // 解构当前对象的 key 和 value
      const [zyName, zyValue] = Object.entries(data).find(
        ([key, value]) => key !== 'Resources'
      ) as any
      // 返回转换后的对象
      return {
        key: uuidv4(),
        ZYType: '对象',
        ZYValue: zyValue,
        ZYName: zyName,
        children: data.Resources ? data.Resources.map(convertToRoomZYData) : [], // 递归处理 Resources
      }
    }
    //台账默认资源填充(站层和设备层有默认资源必须填充)
    function FillDefaultZY(keys) {
      if (TreeNodeType.value == 'ntStation') {
        if (keys.length > 0) {
          //但是没有找到 StationVoltageLevel
          if (!keys.includes('VoltageLevel')) {
            ZYStationTableData.value.push({
              ZYName: '电压等级',
              ZYType: '字符串',
              ZYValue: 'vl500kV',
              key: uuidv4(),
            })
          }
        } else {
          ZYStationTableData.value.push({
            ZYName: '电压等级',
            ZYType: '字符串',
            ZYValue: 'VlNULL',
            key: 1,
          })
        }
      } else if (TreeNodeType.value == 'ntDevice') {
        SelectZY('')
      }
    }
    //-----资源信息配置 得去区分节点类型
    let RecordZYCZtype = 'Add'
    function ZYDataJHandle(type) {
      RecordZYCZtype = type
      if (type == 'Edit') {
        if (RecordZY.value == null) {
          message.info('请先选中你要编辑的内容！！！')
          return
        }
        IshowModal.value = true
        zyData.value.name = RecordZY.value.ZYName
        zyData.value.type = RecordZY.value.ZYType
        // let FinallZYvalue = '' as any
        // if (RecordZY.value.ZYType == '布尔值') {
        //   FinallZYvalue = RecordZY.value.ZYValue == '是' ? 'true' : 'false'
        // } else {
        //   FinallZYvalue = RecordZY.value.ZYValue
        // }
        zyData.value.value = RecordZY.value.ZYValue
      } else if (type == 'Add') {
        //需要区分节点类型来添加默认资源
        zyData.value.name = ''
        zyData.value.type = ''
        zyData.value.value = ''
        ZYObjectKey.value = ''
        ZYObjectValue.value = ''
        IshowModal.value = true
      } else {
        if (RecordZY.value == null) {
          message.info('请先选中你要删除的内容！！！')
          return
        }
        Modal.confirm({
          title: '提示信息',
          content: '请确认是否删除当前信息!',
          onOk() {
            if (TreeNodeType.value == 'ntStation') {
              for (let i = 0; i < ZYStationTableData.value.length; i++) {
                if (RecordZY.value.key == ZYStationTableData.value[i].key) {
                  ZYStationTableData.value.splice(i, 1)
                  break
                }
              }
            } else if (TreeNodeType.value == 'ntRoom') {
              RecordZYDeviceTableData = deleteNodeByKey(
                ZYDeviceTableData.value,
                RecordZY.value.key
              )
              if (RecordZYDeviceTableData.length === 0) {
                ZYDeviceTableData.value = []
              } else {
                SelectZY(RecordZYDeviceTableData[0].ZYValue)
              }
            } else {
              for (let i = 0; i < RecordZYDeviceTableData.length; i++) {
                if (RecordZY.value.key == RecordZYDeviceTableData[i].key) {
                  RecordZYDeviceTableData.splice(i, 1)
                  if (RecordZYDeviceTableData.length === 0) {
                    ZYDeviceTableData.value = []
                  } else {
                    SelectZY(RecordZYDeviceTableData[0].ZYValue)
                  }
                  break
                }
              }
            }
            RecordZY.value = null
            state.selectedRowKeys = []
          },
          class: 'DefaultConfirm',
        })
      }
    }
    function deleteNodeByKey(data, targetKey) {
      return data.filter((item) => {
        // 如果有 children 递归调用
        if (item.children) {
          item.children = deleteNodeByKey(item.children, targetKey)
        }
        // 保留不是目标 key 的节点
        return item.key !== targetKey
      })
    }
    function handleShowModal(visible) {
      if (!visible) {
        IshowModal.value = false
      }
    }
    function ZYqdclick() {
      //得去区分节点类型
      if (TreeNodeType.value == 'ntStation') {
        let zyname = ZYStationTableData.value.map((item) => item.ZYName)
        if (RecordZYCZtype == 'Add') {
          if (zyData.value.name === '' || zyData.value.type === '' || zyData.value.value === '') {
            message.info('添加失败，内容不允许为空')
            return
          }
          if (zyname.includes(zyData.value.name)) {
            message.error('添加失败，资源名称重复')
            return
          }
          // let FinallZYvalue = '' as any
          // if (zyData.value.type == '布尔值') {
          //   FinallZYvalue = zyData.value.value == 'true' ? '是' : '否'
          // } else {
          //   FinallZYvalue = zyData.value.value
          // }
          ZYStationTableData.value.push({
            ZYName: zyData.value.name,
            ZYType: zyData.value.type,
            ZYValue: zyData.value.value,
            key: uuidv4(),
          })
          message.success('添加成功')
        } else if (RecordZYCZtype == 'Edit') {
          if (zyData.value.name === '' || zyData.value.type === '' || zyData.value.value === '') {
            message.info('添加失败，内容不允许为空')
            return
          }
          let zyname = ZYStationTableData.value.map((item) => {
            if (item.ZYName !== RecordZY.value.ZYName) {
              return item.ZYName
            }
          })
          if (zyname.includes(zyData.value.name)) {
            message.error('编辑失败，资源名称重复')
            return
          }
          for (let i = 0; i < ZYStationTableData.value.length; i++) {
            if (RecordZY.value.key == ZYStationTableData.value[i].key) {
              // let FinallZYvalue = '' as any
              // if (zyData.value.type == '布尔值') {
              //   FinallZYvalue = zyData.value.value == 'true' ? '是' : '否'
              // } else {
              //   FinallZYvalue = zyData.value.value
              // }
              ZYStationTableData.value[i].ZYName = zyData.value.name
              ZYStationTableData.value[i].ZYType = zyData.value.type
              ZYStationTableData.value[i].ZYValue = zyData.value.value
              message.success({ content: '编辑成功', key: '1' })
              break
            }
          }
          RecordZY.value == null
        }
        IshowModal.value = false
      } else if (TreeNodeType.value == 'ntRoom') {
        // && zyData.value.type === '对象'
        let zyname = ZYDeviceTableData.value.map((item) => item.ZYName)
        if (RecordZYCZtype == 'Add') {
          if (zyData.value.name === '' || zyData.value.type === '' || zyData.value.value === '') {
            message.info('添加失败，内容不允许为空')
            return
          }
          if (zyname.includes(zyData.value.name)) {
            message.error('添加失败，资源名称重复')
            return
          }
          // let FinallZYValue = '' as any
          // if (zyData.value.type == '布尔值') {
          //   FinallZYValue = zyData.value.value == 'true' ? '是' : '否'
          // } else {
          //   FinallZYValue = zyData.value.value
          // }
          if (!RecordZY.value) {
            //添加首个机房资源 如果选中的是对象 给他children加
            // 值 布尔 对象 字符串
            RecordZYDeviceTableData.push({
              ZYName: zyData.value.name,
              ZYType: zyData.value.type,
              ZYValue: zyData.value.value,
              children: [],
              key: uuidv4(),
            })
          } else {
            RecordZY.value.children.push({
              ZYName: zyData.value.name,
              ZYType: zyData.value.type,
              ZYValue: zyData.value.value,
              children: [],
              key: uuidv4(),
            })
          }
        } else if (RecordZYCZtype == 'Edit') {
          if (zyData.value.name === '' || zyData.value.type === '' || zyData.value.value === '') {
            message.info('添加失败，内容不允许为空')
            return
          }
          let zyname = RecordZYDeviceTableData.map((item) => {
            if (item.ZYName !== RecordZY.value.ZYName) {
              return item.ZYName
            }
          })
          if (zyname.includes(zyData.value.name)) {
            message.error('编辑失败，资源名称重复')
            return
          }
          // let FinallZYvalue = '' as any
          // if (zyData.value.type == '布尔值') {
          //   FinallZYvalue = zyData.value.value == 'true' ? '是' : '否'
          // } else {
          //   FinallZYvalue = zyData.value.value
          // }
          RecordZY.value.ZYName = zyData.value.name
          RecordZY.value.ZYType = zyData.value.type
          RecordZY.value.ZYValue = zyData.value.value
          //SelectZY(RecordZYDeviceTableData[0].ZYValue)
        }
        SelectZY(RecordZYDeviceTableData[0].ZYValue)
        RecordZY.value = null
        state.selectedRowKeys = []
        IshowModal.value = false
      } else {
        //ntDevice
        let zyname = ZYDeviceTableData.value.map((item) => item.ZYName)
        if (RecordZYCZtype == 'Add') {
          if (zyData.value.name === '' || zyData.value.type === '' || zyData.value.value === '') {
            message.info('添加失败，内容不允许为空')
            return
          }
          if (zyname.includes(zyData.value.name)) {
            message.error('添加失败，资源名称重复')
            return
          }
          // let FinallZYvalue = '' as any
          // if (zyData.value.type == '布尔值') {
          //   FinallZYvalue = zyData.value.value == 'true' ? '是' : '否'
          // } else {
            // FinallZYvalue = zyData.value.value
          // }
          RecordZYDeviceTableData.push({
            ZYName: zyData.value.name,
            ZYType: zyData.value.type,
            ZYValue: zyData.value.value,
            key: uuidv4(),
          })
        } else if (RecordZYCZtype == 'Edit') {
          if (zyData.value.name === '' || zyData.value.type === '' || zyData.value.value === '') {
            message.info('添加失败，内容不允许为空')
            return
          }
          let zyname = RecordZYDeviceTableData.map((item) => {
            if (item.ZYName !== RecordZY.value.ZYName) {
              return item.ZYName
            }
          })
          if (zyname.includes(zyData.value.name)) {
            message.error('编辑失败，资源名称重复')
            return
          }
          for (let i = 0; i < RecordZYDeviceTableData.length; i++) {
            if (RecordZY.value.key == RecordZYDeviceTableData[i].key) {
              // let FinallZYvalue = '' as any
              // if (zyData.value.type == '布尔值') {
              //   FinallZYvalue = zyData.value.value == 'true' ? true : false
              // } else {
                // FinallZYvalue = zyData.value.value
              // }
              RecordZYDeviceTableData[i].ZYName = zyData.value.name
              RecordZYDeviceTableData[i].ZYType = zyData.value.type
              RecordZYDeviceTableData[i].ZYValue = zyData.value.value
              break
            }
          }
        }
        SelectZY(RecordZYDeviceTableData[0].ZYValue)
        RecordZY.value = null
        state.selectedRowKeys = []
        IshowModal.value = false
      }
    }
    function ZYcloseModal() {
      Modal.confirm({
        title: '确认关闭吗？',
        class: 'tips-modal',
        onOk: () => {
          IshowModal.value = false
        },
      })
    }
    //资源数据组织 区分类型
    function OrganizationZYdata() {
      let EpolicyResourceinfo = {} as any
      if (TreeNodeType.value == 'ntStation') {
        ZYStationTableData.value.forEach((item) => {
          if (item?.ZYName) {
            if (item.ZYName == '电压等级') {
              EpolicyResourceinfo['VoltageLevel'] = item.ZYValue.replace('KV', 'kV')
            } else {
              EpolicyResourceinfo[item.ZYName] = item.ZYValue
            }
          }
        })
      } else if (TreeNodeType.value == 'ntDevice') {
        ZYDeviceTableData.value.filter(item => item.key && item.ZYName).forEach((item) => {
          if (item?.ZYName) {
            if (item.ZYType == '对象') {
              let key = item.ZYName
              let childrenresources = [] as any
              EpolicyResourceinfo['RoomResourcesInfo'] = {
                [key]: item.ZYValue,
                Resources: childrenresources,
              }
              OrganizationZYdataChildren(item, childrenresources)
            } else {
              if (item.ZYName == '设备类型') {
                EpolicyResourceinfo['DeviceType'] = item.ZYValue
              } else if (item.ZYName == '设备类型tms') {
                if (item.ZYValue == '0') {
                  EpolicyResourceinfo['DeviceTypeTms'] = '700'
                } else {
                  EpolicyResourceinfo['DeviceTypeTms'] = item.ZYValue
                }
              } else if (item.ZYName == '设备厂家') {
                EpolicyResourceinfo['DeviceBand'] = item.ZYValue
              } else if (item.ZYName == '投运时间') {
                EpolicyResourceinfo['DeviceRunTime'] =
                  item.ZYValue !== '' ? item.ZYValue.format('YYYY-MM-DD HH:mm:ss') : ''
              } else if (item.ZYName == '电压等级') {
                if (DeviceTypeMap[EpolicyResourceinfo['DeviceType']].indexOf('电池') != -1) {
                  if (item.ZYValue === '') {
                    EpolicyResourceinfo['DeviceBatteryVlevel'] = item.ZYValue
                  } else {
                    EpolicyResourceinfo['DeviceBatteryVlevel'] =
                      item.ZYValue.indexOf('v') == -1 && item.ZYValue.indexOf('V') == -1
                        ? item.ZYValue + 'V'
                        : item.ZYValue
                  }
                }
              } else if (item.ZYName == '整流模块数量') {
                EpolicyResourceinfo['recCount'] = parseInt(item.ZYValue)
              } else if (item.ZYName == '蓄电池数量') {
                EpolicyResourceinfo['batCount'] = parseInt(item.ZYValue)
              } else if (item.ZYName == '直流输出支路数量') {
                EpolicyResourceinfo['DCOutputBranchCount'] = parseInt(item.ZYValue)
              } else if (item.ZYName == '交流输出支路数量') {
                EpolicyResourceinfo['ACOutputBranchCount'] = parseInt(item.ZYValue)
              } else if (item.ZYName == 'ATS类型') {
                if (item.ZYValue == '内置ATS') {
                  EpolicyResourceinfo['outsideATS'] = 0
                } else if (item.ZYValue == '外置单ATS') {
                  EpolicyResourceinfo['outsideATS'] = 1
                } else if (item.ZYValue == '外置双ATS') {
                  EpolicyResourceinfo['outsideATS'] = 2
                }
              } 
              else if (item.ZYName == '电源组号') {
                EpolicyResourceinfo['PowerKey'] = item.ZYValue
              }
              //   else if (item.ZYName == '前台站号') {
              //   //核容
              //   EpolicyResourceinfo['HRStationID'] = item.ZYValue
              // } 
              else if (item.ZYName == '分公司名称') {
                //核容
                EpolicyResourceinfo['HRCorporateName'] = item.ZYValue
              } else if (item.ZYName == '维护人员') {
                //核容
                EpolicyResourceinfo['HRMaintenancePersonnel'] = item.ZYValue
              } else if (item.ZYName == '联系电话') {
                //核容
                EpolicyResourceinfo['HRContactPhoneNumber'] = item.ZYValue
              } else if (item.ZYName == '测试单位') {
                //核容
                EpolicyResourceinfo['HRTestingCompany'] = item.ZYValue
              } else if (item.ZYName == '测试日期') {
                //核容
                EpolicyResourceinfo['HRTestingTime'] =
                  item.ZYValue !== '' ? item.ZYValue.format('YYYY-MM-DD HH:mm:ss') : ''
              } else if (item.ZYName == '电池型号') {
                EpolicyResourceinfo['DeviceModal'] = item.ZYValue
              } else if (item.ZYName == '生产日期') {
                EpolicyResourceinfo['DeviceProductionDate'] =
                  item.ZYValue !== '' ? item.ZYValue.format('YYYY-MM-DD HH:mm:ss') : ''
              } else if (item.ZYName == '标称容量') {
                EpolicyResourceinfo['DeviceBatteryCapacity'] = item.ZYValue
              } else if (item.ZYName == '电池组组号') {
                EpolicyResourceinfo['DeviceBatteryGroup'] = item.ZYValue
              } else if (item.ZYName == '放电率') {
                EpolicyResourceinfo['DeviceBatteryDischargeRate'] = item.ZYValue
              } else if (item.ZYName == '维护周期(月)') {
                EpolicyResourceinfo['MaintenanceCycle'] = item.ZYValue || 6
              } else {
                EpolicyResourceinfo[item.ZYName] = item.ZYValue
              }
            }
          }
        })
      } else {
        ZYDeviceTableData.value.forEach((item) => {
          if (item?.ZYName) {
            EpolicyResourceinfo[item.ZYName] = item.ZYValue
          }
        })
      }
      return EpolicyResourceinfo
    }
    function OrganizationZYdataChildren(data, chidren) {
      if (data.children) {
        data.children.forEach((item) => {
          let key = item.ZYName
          let childrenresources = [] as any
          chidren.push({
            [key]: item.ZYValue,
            Resources: childrenresources,
          })
          OrganizationZYdataChildren(item, childrenresources)
        })
      }
    }
    function OptionChange(e) {
      SelectZY(e)
    }
    //设备层资源筛选 根据类别过滤
    function SelectZY(e) {
      if (RecordZYDeviceTableData.length > 0) {
        if (TreeNodeType.value == 'ntDevice') {
          if (e == '701') {
            //蓄电池组
            ZYDeviceTableData.value = RecordZYDeviceTableData.filter(
              (item) =>
                item.ZYName !== '整流模块数量' &&
                item.ZYName !== '蓄电池数量' &&
                item.ZYName !== '直流输出支路数量' &&
                item.ZYName !== '交流输出支路数量' &&
                item.ZYName !== 'ATS类型' &&
                item.ZYName !== '电源组号' &&
                // item.ZYName !== '前台站号' &&
                item.ZYName !== '分公司名称' &&
                item.ZYName !== '维护人员' &&
                item.ZYName !== '联系电话' &&
                item.ZYName !== '测试单位' &&
                item.ZYName !== '测试日期'
            )
          } else if (e == '700') {
            //整流电源
            ZYDeviceTableData.value = RecordZYDeviceTableData.filter(
              (item) =>
                item.ZYName !== '电压等级' &&
                // item.ZYName !== '前台站号' &&
                item.ZYName !== '分公司名称' &&
                item.ZYName !== '维护人员' &&
                item.ZYName !== '联系电话' &&
                item.ZYName !== '测试单位' &&
                item.ZYName !== '测试日期' &&
                item.ZYName !== '电池型号' &&
                item.ZYName !== '标称容量' &&
                item.ZYName !== '生产日期' &&
                item.ZYName !== '电池组组号' &&
                item.ZYName !== '放电率' &&
                item.ZYName !== '维护周期(月)'
            )
            // console.log(ZYDeviceTableData.value)
          } else if (e == '802') {
            //核容
            ZYDeviceTableData.value = RecordZYDeviceTableData.filter(
              (item) =>
                item.ZYName !== '电压等级' &&
                item.ZYName !== '整流模块数量' &&
                item.ZYName !== '蓄电池数量' &&
                item.ZYName !== '直流输出支路数量' &&
                item.ZYName !== '交流输出支路数量' &&
                item.ZYName !== 'ATS类型' &&
                item.ZYName !== '电源组号' &&
                item.ZYName !== '电池型号' &&
                item.ZYName !== '标称容量' &&
                item.ZYName !== '生产日期' &&
                item.ZYName !== '电池组组号' &&
                item.ZYName !== '放电率' &&
                item.ZYName !== '测试日期' &&
                item.ZYName !== '维护周期(月)'
            )
          } else {
            //其他设备类型
            ZYDeviceTableData.value = RecordZYDeviceTableData.filter(
              (item) =>
                item.ZYName !== '整流模块数量' &&
                item.ZYName !== '蓄电池数量' &&
                item.ZYName !== '直流输出支路数量' &&
                item.ZYName !== '交流输出支路数量' &&
                item.ZYName !== 'ATS类型' &&
                item.ZYName !== '电压等级' &&
                item.ZYName !== '电源组号' &&
                item.ZYName !== '电压等级' &&
                // item.ZYName !== '前台站号' &&
                item.ZYName !== '分公司名称' &&
                item.ZYName !== '维护人员' &&
                item.ZYName !== '联系电话' &&
                item.ZYName !== '测试单位' &&
                item.ZYName !== '测试日期' &&
                item.ZYName !== '电池型号' &&
                item.ZYName !== '标称容量' &&
                item.ZYName !== '生产日期' &&
                item.ZYName !== '电池组组号' &&
                item.ZYName !== '放电率' &&
                item.ZYName !== '维护周期(月)'
            )
          }
        } else {
          //其他节点类型
          ZYDeviceTableData.value = RecordZYDeviceTableData.filter(
            (item) =>
              item.ZYName !== '投运时间' &&
              item.ZYName !== '设备厂家' &&
              item.ZYName !== '设备类型' &&
              item.ZYName !== '设备类型tms' &&
              item.ZYName !== '整流模块数量' &&
              item.ZYName !== '蓄电池数量' &&
              item.ZYName !== '直流输出支路数量' &&
              item.ZYName !== '交流输出支路数量' &&
              item.ZYName !== 'ATS类型' &&
              item.ZYName !== '电压等级' &&
              item.ZYName !== '电源组号' &&
              // item.ZYName !== '前台站号' &&
              item.ZYName !== '分公司名称' &&
              item.ZYName !== '维护人员' &&
              item.ZYName !== '联系电话' &&
              item.ZYName !== '测试单位' &&
              item.ZYName !== '测试日期' &&
              item.ZYName !== '电池型号' &&
              item.ZYName !== '标称容量' &&
              item.ZYName !== '生产日期' &&
              item.ZYName !== '电池组组号' &&
              item.ZYName !== '放电率' &&
              item.ZYName !== '维护周期(月)'
          )
        }
      }
    }

    const [registerRenameModal, {openModal: openRenameModal, closeModal: closeRenameModal}] = useModal()
    const newFileName = ref('')
    const keepOldSvg = ref(false)
    async function handleRename() {
      if (newFileName.value.endsWith('.svg')) {
        message.error('机房图文件名无需添加.svg后缀')
        return
      }
      if (newFileName.value === 'room2DMapTemplate') {
        message.error('禁止使用模板文件名称')
        return
      }
      try {
        await renameRoomImage({
          OldName: `${TreeNodePictureFile.value}`,
          NewName: `${newFileName.value}`,
          KeepOld: keepOldSvg.value,
        })
        // 修改成功后同步到编辑界面
        closeRenameModal()
        TreeNodePictureFile.value = newFileName.value
        message.success('操作成功')
      } catch(err) {
        ErrorHandle(err)
      }
    }

    function onVisbile(visible: boolean) {
      if (!visible) {
        newFileName.value = ''
        keepOldSvg.value = false
      }
    }

    return {
      newFileName,
      keepOldSvg,
      registerRenameModal,
      onVisbile,
      openRenameModal,
      handleRename,
      register,
      handleShow,
      closeModal,
      qdclick,
      CanModal,
      GroupID,
      TreeNodeID,
      TreeNodeName,
      TreeNodeType,
      optionsTreeNodeType,
      TreeNodeDisplayType,
      optionsTreeNodeDisplayType,
      filename,
      TreeNodeDescribe,
      TreeNodeRefObjectID,
      TreeNodePictureFile,
      CustomType,
      optionsCustomType,
      CenterPoint1,
      CenterPoint2,
      ZoomScale,
      RegionData,
      SceneUrl,
      LoadCurrentQID,
      DispositionATStitle,
      DispositionATS,
      InputNumber,
      ModuleNumber,
      DCscreenNumber,
      Humidity,
      Temperature,
      PowerOutputCurrent,
      PowerOutputVoltage,
      openfile,
      deletefile,
      fileChange,
      v_DeviceType,
      v_DeviceName,
      v_DeviceIPAddress,
      v_DevicePort,
      v_DeviceUsername,
      v_DevicePassword,
      v_DeviceDescribe,
      EditTreeNodeType,

      ZYTableColumn,
      // TypePictureColumn,
      ZYStationTableData,
      zyData,
      ZYDataJHandle,
      // ModifyQname,
      // handleShowModifyQ,
      // MQNqdclick,
      // ModifyQcloseModal,
      IshowModal,
      // IsModifyQnameshow,
      handleShowModal,
      rightClick,
      TablerowSelection,
      ZYDeviceTableData,
      // TypePictureData,
      optionsDeviceType,
      optionsDeviceTmsType,
      DeviceTypeMap,
      ZYqdclick,
      ZYcloseModal,
      StatinMap,
      optionsStationVoltageLevel,
      OptionChange,
      FirstInput,
      ZYObjectKey,
      ZYObjectValue,
      RecordZY,
      VideoDeviceOption,
      v_DeviceID,
      // SvgFileName,
      // nodeData,
    }
  },
})
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="节点配置"
    @visible-change="handleShow"
    :useWrapper="true"
    :canFullscreen="false"
    width="70%"
    :minHeight="500"
    wrapClassName="DefaultModal"
    :centered="true"
  >
    <template #closeIcon>
      <CloseOutlined @click="CanModal()" />
    </template>
    <div style="display: flex; width: 100%">
      <div
        style="
          width: 38%;
          border-right: 5px solid rgba(0, 185, 241, 1);
          max-height: 600px;
          overflow: auto;
        "
      >
        <div style="display: flex">
          <a-input class="lhx_AddTreeNodeModallx" value="节点ID" onfocus="this.blur()" />
          <a-tooltip :title="TreeNodeID">
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="TreeNodeID" disabled />
          </a-tooltip>
        </div>
        <div style="display: flex">
          <a-input class="lhx_AddTreeNodeModallx" value="节点名称" onfocus="this.blur()" />
          <a-tooltip :title="TreeNodeName">
            <a-input
              class="lhx_AddTreeNodeModalnr"
              v-model:value="TreeNodeName"
              tabindex="1"
              ref="FirstInput"
            />
          </a-tooltip>
        </div>
        <div style="display: flex">
          <a-input
            class="lhx_AddTreeNodeModallx"
            value="节点类型"
            style="margin-top: 0.1%"
            onfocus="this.blur()"
          />
          <a-select
            class="lhx_AddTreeNodeModalnr2"
            v-model:value="TreeNodeType"
            :options="optionsTreeNodeType"
            disabled
          />
        </div>
        <div v-if="['ntStation'].includes(TreeNodeType)">
          <div style="display: flex">
            <a-input class="lhx_AddTreeNodeModallx" value="经纬度" onfocus="this.blur()" />
            <div style="display: inline-block; border: 1px solid white; height: 30px">
              <a-input
                style="width: 10px; margin: 0; border: 0; padding: 0"
                onfocus="this.blur()"
              />
              {{ `[`
              }}<a-input
                class="lhx_AddTreeNodeModalnr5"
                v-model:value="CenterPoint1"
                tabindex="2"
              />
              {{ `,`
              }}<a-input
                class="lhx_AddTreeNodeModalnr5"
                v-model:value="CenterPoint2"
                tabindex="3"
              />
              {{ `]` }}
              <a-input
                style="width: 10px; margin: 0; border: 0; padding: 0"
                onfocus="this.blur()"
              />
            </div>
          </div>
          <div style="display: flex">
            <a-input class="lhx_AddTreeNodeModallx" value="所属地市" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="StatinMap" tabindex="4" />
          </div>
          <div style="display: flex">
            <a-input class="lhx_AddTreeNodeModallx" value="场景地址" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="SceneUrl" tabindex="5" />
          </div>
          <div style="display: flex">
            <a-input class="lhx_AddTreeNodeModallx" value="描述" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="TreeNodeDescribe" tabindex="6" />
          </div>
        </div>
        <div v-if="['ntRoom'].includes(TreeNodeType)">
          <div style="display: flex">
            <a-input class="lhx_AddTreeNodeModallx" value="机房图文件名" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" style="width: 180px !important" v-model:value="TreeNodePictureFile" tabindex="4" />
            <a-button type="primary" style="width: 60px" :disabled="!TreeNodePictureFile" @click="openRenameModal">改名</a-button>
          </div>
          <div style="display: flex">
            <a-input class="lhx_AddTreeNodeModallx" value="场景地址" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="SceneUrl" tabindex="2" />
          </div>
          <div style="display: flex">
            <a-input class="lhx_AddTreeNodeModallx" value="描述" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="TreeNodeDescribe" tabindex="3" />
          </div>
        </div>
        <div v-if="CustomType == 'PowerProtocolMonitor'">
          <a-input-group compact>
            <a-input
              :bordered="false"
              class="lhx_AddTreeNodeModallx"
              value="输入个数"
              onfocus="this.blur()"
            />
            <a-select v-model:value="InputNumber" class="lhx_AddTreeNodeModalnr2">
              <a-select-option v-for="i in 3" :value="i" :key="i" />
            </a-select>
          </a-input-group>
          <a-input-group compact>
            <a-input
              :bordered="false"
              class="lhx_AddTreeNodeModallx"
              value="模块个数"
              onfocus="this.blur()"
            />
            <a-select v-model:value="ModuleNumber" class="lhx_AddTreeNodeModalnr2">
              <a-select-option v-for="i in 17" :value="i + 1" :key="i" />
            </a-select>
          </a-input-group>
          <a-input-group compact>
            <a-input
              :bordered="false"
              class="lhx_AddTreeNodeModallx"
              value="直流分配屏个数"
              onfocus="this.blur()"
            />
            <a-select v-model:value="DCscreenNumber" class="lhx_AddTreeNodeModalnr2">
              <a-select-option v-for="i in 3" :value="i" :key="i" />
            </a-select>
          </a-input-group>
        </div>
        <div v-if="['ntRoot', 'ntArea'].includes(TreeNodeType)">
          <div style="display: flex">
            <a-input class="lhx_AddTreeNodeModallx" value="地图文件名" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="filename" tabindex="2" />
          </div>
          <div style="display: flex">
            <a-input class="lhx_AddTreeNodeModallx" value="描述" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="TreeNodeDescribe" tabindex="3" />
          </div>
        </div>
        <div v-if="ZYDeviceTableData[0]?.ZYValue == '801'">
          <a-input class="lhx_AddTreeNodeModallx" value="视频设备" onfocus="this.blur()" />
          <a-select
            v-model:value="v_DeviceID"
            class="lhx_AddTreeNodeModalnr2"
            :options="VideoDeviceOption"
            tabindex="3"
          />
        </div>
        <div v-if="TreeNodeType == 'ntDevice'">
          <div style="display: flex">
            <a-input class="lhx_AddTreeNodeModallx" value="设备标识名称" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="TreeNodeRefObjectID" tabindex="2" />
          </div>
          <div style="display: flex">
            <a-input class="lhx_AddTreeNodeModallx" value="描述" onfocus="this.blur()" />
            <a-input class="lhx_AddTreeNodeModalnr" v-model:value="TreeNodeDescribe" tabindex="2" />
          </div>
        </div>
      </div>

      <!-- 台账设置 -->
      <div
        style="width: 62%; display: flex; height: 370px; flex-direction: column"
        class="DefaultTable"
      >
        <div v-if="TreeNodeType == 'ntStation'">
          <a-dropdown :trigger="['contextmenu']">
            <div>
              <a-table
                :columns="ZYTableColumn"
                :data-source="ZYStationTableData"
                bordered
                size="small"
                :pagination="false"
                :scroll="{ y: 280 }"
                :customRow="rightClick"
                :row-selection="TablerowSelection"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.dataIndex === 'ZYValue'">
                    <a-select
                      v-if="record.ZYName == '电压等级'"
                      style="width: 200px"
                      v-model:value="record.ZYValue"
                      :options="optionsStationVoltageLevel"
                    />
                  </template>
                </template>
              </a-table>
            </div>
            <template #overlay>
              <a-menu v-if="RecordZY !== null">
                <a-menu-item @click="ZYDataJHandle('Edit')">编辑资源</a-menu-item>
                <a-menu-item @click="ZYDataJHandle('Del')">删除资源</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
        <div v-else>
          <a-dropdown :trigger="['contextmenu']">
            <div>
              <a-table
                :columns="ZYTableColumn"
                :data-source="ZYDeviceTableData.filter(item => !!item.key)"
                bordered
                size="small"
                :pagination="false"
                :scroll="{ y: 430 }"
                :customRow="rightClick"
                :row-selection="TablerowSelection"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="record.ZYName === '设备类型'">
                    <a-select
                      style="width: 200px"
                      v-model:value="record.ZYValue"
                      :options="optionsDeviceType"
                      v-if="column.dataIndex === 'ZYValue'"
                      @change="OptionChange"
                    />
                  </template>
                  <template v-if="record.ZYName === '设备类型tms'">
                    <a-select
                      style="width: 200px"
                      v-model:value="record.ZYValue"
                      :options="optionsDeviceTmsType"
                      v-if="column.dataIndex === 'ZYValue'"
                    />
                  </template>
                  <template v-if="record.ZYName === '设备厂家'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '电池型号'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '电压等级'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '标称容量'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                      placeholder="有些蓄电池能获取到此量"
                    />
                  </template>
                  <template v-if="record.ZYName === '生产日期'">
                    <a-date-picker
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                      show-time
                    />
                  </template>
                  <template v-if="record.ZYName == '投运时间'">
                    <a-date-picker
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                      show-time
                    />
                  </template>
                  <template v-if="record.ZYName === '电源组号'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <!-- <template v-if="record.ZYName === '整流模块数量'"> 
                    <a-select
                      style="width:200px"
                      v-model:value="record.ZYValue"
                      v-if="column.dataIndex === 'ZYValue'"
                    >
                    <a-select-option value="1">1</a-select-option>
                    <a-select-option value="2">2</a-select-option>
                    <a-select-option value="3">3</a-select-option>
                    <a-select-option value="4">4</a-select-option>
                    <a-select-option value="5">5</a-select-option>
                    <a-select-option value="6">6</a-select-option>
                    <a-select-option value="7">7</a-select-option>
                    <a-select-option value="8">8</a-select-option>
                    <a-select-option value="9">9</a-select-option>
                    <a-select-option value="10">10</a-select-option>
                    <a-select-option value="11">11</a-select-option>
                    <a-select-option value="12">12</a-select-option>
                    <a-select-option value="13">13</a-select-option>
                    <a-select-option value="14">14</a-select-option>
                    <a-select-option value="15">15</a-select-option>
                    <a-select-option value="16">16</a-select-option>
                    <a-select-option value="17">17</a-select-option>
                    <a-select-option value="18">18</a-select-option>
                    </a-select>
                  </template> -->
                  <template v-if="record.ZYName === '整流模块数量'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '蓄电池数量'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '直流输出支路数量'">
                    <a-input-number
                      style="width: 200px"
                      :max="4"
                      :min="1"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '交流输出支路数量'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <!-- <template v-if="record.ZYName === '蓄电池数量'"> 
                    <a-select
                      style="width:200px"
                      v-model:value="record.ZYValue"
                      v-if="column.dataIndex === 'ZYValue'"
                    >
                      <a-select-option value="1">1</a-select-option>
                      <a-select-option value="2">2</a-select-option>
                    </a-select>
                  </template>
                  <template v-if="record.ZYName === '直流输出支路数量'"> 
                    <a-select
                      style="width:200px"
                      v-model:value="record.ZYValue"
                      v-if="column.dataIndex === 'ZYValue'"
                    >
                    <a-select-option value="0">0</a-select-option>
                    <a-select-option value="1">1</a-select-option>
                    <a-select-option value="2">2</a-select-option>
                    <a-select-option value="3">3</a-select-option>
                    <a-select-option value="4">4</a-select-option>
                    </a-select>
                  </template>
                  <template v-if="record.ZYName === '交流输出支路数量'"> 
                    <a-select
                      style="width:200px"
                      v-model:value="record.ZYValue"
                      v-if="column.dataIndex === 'ZYValue'"
                    >
                    <a-select-option value="0">0</a-select-option>
                    <a-select-option value="1">1</a-select-option>
                    <a-select-option value="2">2</a-select-option>
                    <a-select-option value="3">3</a-select-option>
                    <a-select-option value="4">4</a-select-option>
                    <a-select-option value="5">5</a-select-option>
                    <a-select-option value="6">6</a-select-option>
                    <a-select-option value="7">7</a-select-option>
                    <a-select-option value="8">8</a-select-option>
                    <a-select-option value="9">9</a-select-option>
                    <a-select-option value="10">10</a-select-option>
                    <a-select-option value="11">11</a-select-option>
                    <a-select-option value="12">12</a-select-option>
                    <a-select-option value="13">13</a-select-option>
                    <a-select-option value="14">14</a-select-option>
                    <a-select-option value="15">15</a-select-option>
                    <a-select-option value="16">16</a-select-option>
                    <a-select-option value="17">17</a-select-option>
                    <a-select-option value="18">18</a-select-option>
                    </a-select>
                  </template> -->
                  <template v-if="record.ZYName === 'ATS类型'">
                    <a-select
                      style="width: 200px"
                      v-model:value="record.ZYValue"
                      v-if="column.dataIndex === 'ZYValue'"
                    >
                      <a-select-option value="内置ATS">内置ATS</a-select-option>
                      <a-select-option value="外置单ATS">外置单ATS</a-select-option>
                      <a-select-option value="外置双ATS">外置双ATS</a-select-option>
                    </a-select>
                  </template>
                  <!-- <template v-if="record.ZYName === '前台站号'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template> -->
                  <template v-if="record.ZYName === '分公司名称'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '维护人员'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '联系电话'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '测试单位'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '测试日期'">
                    <a-date-picker
                      style="width: 200px; height: 0px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                      show-time
                    />
                  </template>
                  <template v-if="record.ZYName === '电池组组号'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '放电率'">
                    <a-input
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      v-model:value="record.ZYValue"
                    />
                  </template>
                  <template v-if="record.ZYName === '维护周期(月)'">
                    <a-input-number
                      style="width: 200px"
                      v-if="column.dataIndex === 'ZYValue'"
                      :step="1"
                      v-model:value="record.ZYValue"
                      :min="1"
                      :max="100"
                      :controls="false"
                      placeholder="最小为1，置空默认为6"
                    />
                  </template>
                </template>
              </a-table>
            </div>
            <template #overlay>
              <a-menu v-if="RecordZY !== null">
                <!-- <a-menu-item  @click="ZYDataJHandle('Add')">添加</a-menu-item> -->
                <a-menu-item @click="ZYDataJHandle('Add')" :disabled="RecordZY.ZYType !== '对象'"
                  >添加资源</a-menu-item
                >
                <a-menu-item @click="ZYDataJHandle('Edit')">编辑资源</a-menu-item>
                <a-menu-item @click="ZYDataJHandle('Del')">删除资源</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </div>
    </div>

    <template #footer>
      <!-- <a-button @click="ModifyQname()" type="primary" tabindex="90">类型图量名</a-button> -->
      <a-button
        @click="ZYDataJHandle('Add')"
        type="primary"
        tabindex="90"
        >添加资源</a-button
      >
      <a-button @click="ZYDataJHandle('Edit')" type="primary" tabindex="91" v-if="RecordZY !== null"
        >编辑资源</a-button
      >
      <a-button @click="ZYDataJHandle('Del')" type="primary" tabindex="92" v-if="RecordZY !== null"
        >删除资源</a-button
      >
      <a-button type="primary" @click="qdclick()" tabindex="93">保存</a-button>
      <a-button type="error" @click="CanModal" tabindex="94"
        >取消</a-button
      >
    </template>
  </BasicModal>
  <BasicModal
    title="资源配置"
    :canFullscreen="false"
    v-model:visible="IshowModal"
    :useWrapper="true"
    :centered="true"
    @visible-change="handleShowModal"
    wrapClassName="DefaultModal"
    @enter-confirm="ZYqdclick"
  >
    <div style="width: 100%; height: 100%">
      <div style="width: 100%; height: 15%; display: flex; margin-top: 2%">
        <div style="margin-left: 20%; width: 10%">名称:</div>
        <a-input style="width: 40%; height: 55%; margin-left: 10%" v-model:value="zyData.name" />
      </div>
      <div style="width: 100%; height: 15%; display: flex; margin-top: 2%">
        <div style="margin-left: 20%; width: 10%">类型:</div>
        <a-select style="width: 40%; height: 55%; margin-left: 10%" v-model:value="zyData.type" @change="zyData.value = ''">
          <a-select-option value="值">值</a-select-option>
          <a-select-option value="字符串">字符串</a-select-option>
          <a-select-option value="布尔值">布尔值</a-select-option>
          <a-select-option value="对象" v-if="TreeNodeType == 'ntRoom'">对象</a-select-option>
        </a-select>
      </div>
      <div style="width: 100%; height: 15%; display: flex; margin-top: 2%">
        <div style="margin-left: 20%; width: 10%">值:</div>
        <a-input-number
          style="width: 40%; height: 55%; margin-left: 10%"
          v-model:value="zyData.value"
          v-if="zyData.type == '值'"
        />
        <a-input
          style="width: 40%; height: 55%; margin-left: 10%"
          v-model:value="zyData.value"
          v-if="zyData.type == '字符串' || zyData.type == '对象'"
        />
        <a-select
          style="width: 40%; height: 55%; margin-left: 10%"
          v-model:value="zyData.value"
          v-if="zyData.type == '布尔值'"
        >
          <a-select-option :value="true">是</a-select-option>
          <a-select-option :value="false">否</a-select-option>
        </a-select>
        <!-- <div v-if="ZYType == '对象'" style="display:flex;margin-left:10%">
          <div style="width:50px">属性:</div>
          <a-input style="width:100px;height:27.82px;" v-model:value="ZYObjectKey"/>
          <div style="width:50px">属性值:</div>
          <a-input  style="width:100px;height:27.8px;" v-model:value="ZYObjectValue"/>
        </div> -->
      </div>
    </div>

    <template #footer>
      <a-button type="primary" @click="ZYqdclick()">确定</a-button>
      <a-button @click="ZYcloseModal">取消</a-button>
    </template>
  </BasicModal>
  <BasicModal
    @register="registerRenameModal"
    title="改名"
    :canFullscreen="false"
    wrapClassName="DefaultModal"
    ok-text="确定"
    cancel-text="取消"
    @visible-change="onVisbile"
    @ok="handleRename"
  >
    <div class="p-6">
      <div class="flex items-center gap-4 mb-6">
        <span class="flex-shrink-0">旧文件名:</span>
        <a-input :value="TreeNodePictureFile" disabled />
      </div>
      <div class="flex items-center gap-4 mb-6">
        <span class="flex-shrink-0">新文件名:</span>
        <a-input v-model:value="newFileName" />
      </div>
      <div class="flex items-center gap-4">
        <span class="flex-shrink-0">保留旧文件:</span>
        <a-checkbox v-model:checked="keepOldSvg" />
      </div>
    </div>
  </BasicModal>
</template>
