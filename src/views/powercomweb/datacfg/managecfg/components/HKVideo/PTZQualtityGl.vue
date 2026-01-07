<script lang="ts">
import { message, Modal } from 'ant-design-vue'
import { computed, defineComponent, reactive, ref, watch } from 'vue'
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'

export default defineComponent({
  components: { BasicModal },
  props: ['RecordPTZPreset'],
  setup(props, context) {
    let DataChangeNum = -1
    const datacfgInstance = datacfgStore()
    const cameraStore = useEcameraStore()
    const AMcfgStore = AmcfgStore()
    const epolicyStore = EpolicyStore()
    // 数据定义
    let DeviceID = null as any// 设备ID
    let DeviceChannel = null as any// 数字
    let PresetIndex = null as any// 数字
    // 已和视频设备关联的量
    const YGL_TableData = ref([]) as any
    const YGL_TableColumn = ref([
      {
        title: '量ID',
        dataIndex: 'QuantityID',
        ellipsis: true,
        align: 'center',
      },
      // {
      //   title: '量描述',
      //   dataIndex: 'QuantityDes',
      //   ellipsis:true,
      //   align:"center",
      // },
      {
        title: '量名称',
        dataIndex: 'QuantityName',
        ellipsis: true,
        align: 'center',
      },
      {
        title: '量类型',
        dataIndex: 'QuantityType',
        ellipsis: true,
        width: 80,
        align: 'center',
      },
      // {
      //   title: '是否跳转',
      //   dataIndex: 'AlarmGotoPreset',
      //   ellipsis:true,
      //   align:"center",
      //   width:100,
      // },
      {
        title: '是否保存视频',
        dataIndex: 'AlarmSaveVideo',
        ellipsis: true,
        align: 'center',
        width: 120,
      },

    ])
    watch(
      () => YGL_TableData.value,
      (data) => {
        if (data.length > 0) {
          DataChangeNum++
        }
        else {
          DataChangeNum = -1
        }
      },
      { deep: true },
    )
    // 未关联的量
    const WGL_TableData = ref([]) as any
    const WGL_TableColumn = ref([
      // {
      //   title: '量描述',
      //   dataIndex: 'QuantityDes',
      //   ellipsis:true,
      //   align:"center",
      // },
      {
        title: '量ID',
        dataIndex: 'QuantityID',
        ellipsis: true,
        align: 'center',
      },
      {
        title: '量名称',
        dataIndex: 'QuantityName',
        ellipsis: true,
        align: 'center',
      },
      {
        title: '量类型',
        dataIndex: 'QuantityType',
        ellipsis: true,
        align: 'center',
        width: 80,
      },
      // {
      //   title: '是否跳转',
      //   dataIndex: 'AlarmGotoPreset',
      //   ellipsis:true,
      //   width:100,
      //   align:"center",
      // },
      {
        title: '是否保存视频',
        dataIndex: 'AlarmSaveVideo',
        ellipsis: true,
        width: 120,
        align: 'center',
      },
      // {
      //   title: '量ID',
      //   dataIndex: 'QuantityID',
      //   ellipsis:true,
      //   width:0.1,
      //   align:"center",
      // },
    ])
    const [register, { setModalProps, closeModal }] = useModalInner()
    // 打开对话框
    function handleShow(visible: boolean) {
      if (visible) {
        DataChangeNum = -1
        DeviceID = props.RecordPTZPreset[0].DeviceID
        DeviceChannel = props.RecordPTZPreset[0].DeviceChannel
        PresetIndex = props.RecordPTZPreset[1].key
        // 打开对话框的时候  获取一下全部的预置点量关联
        cameraStore.getRelateQuantitys().then((res) => {
          if (res?.result.length > 0) {
            cameraStore.setYZDRelateQuantitys(res?.result)
          }
          else {
            GetAllYGUANLIANQ()
          }
        }).catch((err) => {
          // message.error(err.response.data.message)
          ErrorHandle(err, '/ecamera/getRelateQuantitys')
        })
        devicenameData.value = TreeMenuRouteStore.getMengageTreeNodeInfos// 填充树
      }
      else {
        YGL_TableData.value = []
        WGL_TableData.value = []
        state.selectedRowKeys = []
        RecordData = []
        WGLstate.selectedRowKeys = []
        RecordWGLData = []
        expandedKeys.value = ['0000']
        RecordType = ''
      }
    }
    cameraStore.$onAction(({ name, args }) => {
      if (name == 'setYZDRelateQuantitys') {
        setTimeout(() => {
          GetAllYGUANLIANQ()
        }, 1000)
      }
    })
    // 存储所有和当前视频设备关联过的量
    let RecordALLYZDRelateQuantitys = [] as any// 记录所有的
    let RecordYZDRelateQuantitys = [] as any// 记录和当前视频设备的
    function GetAllYGUANLIANQ() {
      RecordALLYZDRelateQuantitys = []
      RecordYZDRelateQuantitys = []
      let YZDRelateQuantitys = cameraStore.GetYZDRelateQuantitys
      if (YZDRelateQuantitys.length > 0) {
        for (let i = 0; i < YZDRelateQuantitys.length; i++) {
          if (DeviceID == YZDRelateQuantitys[i].PTZPreset.DeviceID
            && DeviceChannel == YZDRelateQuantitys[i].PTZPreset.DeviceChannel
            && PresetIndex == YZDRelateQuantitys[i].PTZPreset.PresetIndex
          ) {
            if (YZDRelateQuantitys[i].CUQuantityRelationInfos.length > 0) {
              let CUQuantityRelationInfos = YZDRelateQuantitys[i].CUQuantityRelationInfos
              for (let j = 0; j < CUQuantityRelationInfos.length; j++) {
                const { CUQuantityID, AlarmGotoPreset, AlarmSaveVideo } = CUQuantityRelationInfos[j]
                RecordYZDRelateQuantitys.push({
                  DeviceID,
                  DeviceChannel,
                  PresetIndex,
                  CUQuantityID,
                  AlarmGotoPreset,
                  AlarmSaveVideo,
                })
                RecordALLYZDRelateQuantitys.push({
                  DeviceID,
                  DeviceChannel,
                  PresetIndex,
                  CUQuantityID,
                  AlarmGotoPreset,
                  AlarmSaveVideo,
                })
              }
            }
          }
          else { // 打开的不是当前预置点对话框记录下来
            const { DeviceID, DeviceChannel, PresetIndex } = YZDRelateQuantitys[i].PTZPreset
            if (YZDRelateQuantitys[i].CUQuantityRelationInfos.length > 0) {
              let CUQuantityRelationInfos = YZDRelateQuantitys[i].CUQuantityRelationInfos
              for (let j = 0; j < CUQuantityRelationInfos.length; j++) {
                const { CUQuantityID, AlarmGotoPreset, AlarmSaveVideo } = CUQuantityRelationInfos[j]
                RecordALLYZDRelateQuantitys.push({
                  DeviceID,
                  DeviceChannel,
                  PresetIndex,
                  CUQuantityID,
                  AlarmGotoPreset,
                  AlarmSaveVideo,
                })
              }
            }
          }
          if (i == YZDRelateQuantitys.length - 1) {
            // 获取一次量信息
            let QuantityIDs = [] as any
            for (let m = 0; m < RecordYZDRelateQuantitys.length; m++) {
              QuantityIDs.push(RecordYZDRelateQuantitys[m].CUQuantityID)
              const IDs = { QuantityIDs }
              if (m == RecordYZDRelateQuantitys.length - 1) {
                AMcfgStore.GetCameraQuantityInfosFormIDs(IDs).then((resInfo) => {
                  let Qingfo = resInfo?.result
                  FillYGUANLIANTable(Qingfo)
                }).catch((err) => {
                  // message.error({content: err.response.data.message,key:'1'})
                  ErrorHandle(err, '/ecu/getQuantityInfosFormIDs')
                })
              }
            }
          }
        }
      }
      if (AMcfgStore.GetCameraQuantityInfos.length > 0 && RecordType == 'Del') {
        FillWGUANLIANTable(AMcfgStore.GetCameraQuantityInfos)
      }
    }

    // 填充已关联的table
    function FillYGUANLIANTable(data) {
      YGL_TableData.value = []
      // RecordYZDRelateQuantitys
      for (let i = 0; i < data.length; i++) {
        YGL_TableData.value.push(
          {
            QuantityDes: data[i].QuantityLocationDescription,
            QuantityName: data[i].QuantityLocationDescription + data[i].QuantityName,
            QuantityType: data[i].QuantityTypeString,
            AlarmGotoPreset: RecordYZDRelateQuantitys[i].AlarmGotoPreset == true ? '可跳转' : '不可跳转',
            AlarmSaveVideo: RecordYZDRelateQuantitys[i].AlarmSaveVideo == true ? '保存' : '不保存',
            QuantityID: data[i].QuantityID,
            key: i + 1,
          },
        )
      }
    }
    // 左侧已关联table的表格右键
    const state = reactive({
      selectedRowKeys: [],
    }) as any
    let RecordData = [] as any
    function rightClick(record) {
      return {
        onClick: (event) => {
          // RecordData = record
          selectRow(record)
          event.preventDefault()
        },
      }
    }
    const rowSelection = computed(() => {
      return {
        // style: {
        //   // display:'none',
        //   pointerEvents:' none',
        // },
        // hideSelectAll: true,
        // columnWidth: 0,
        selectedRowKeys: state.selectedRowKeys,
        onChange: (selectedRowKeys, record) => {
          state.selectedRowKeys = selectedRowKeys
          RecordData = record
        },
      }
    })
    const selectRow = (record: any) => { // 点击table行选中
      // const selectedRowKeys = [...state.selectedRowKeys] as any;
      // if (selectedRowKeys.indexOf(record.key) >= 0) {
      //   selectedRowKeys.splice(selectedRowKeys.indexOf(record.key), 1);
      //   RecordData.splice(RecordData.indexOf(record.type), 1);
      // } else {
      //   selectedRowKeys.push(record.key);
      //   RecordData.push(record);
      // }
      // state.selectedRowKeys = selectedRowKeys;
    }

    // 树节构数据定义
    const expandedKeys = ref(['0000'])
    const selectedKeys = ref([])
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    const devicenameData = ref([{ title: '根节点', key: '0000', children: [] }])

    // 树节点点击事件
    function onSelect(selectedKeys, info) {
      GetCurrentRealteQinfo(info.node)
    }
    // 获取当前节点关联量信息
    function GetCurrentRealteQinfo(node) {
      AMcfgStore.GetEconfRelateQuantitys(node.DataSetID, node.TreeNodeID).then((res) => {
        if (res.result.CUQuantityIDs.length > 0) {
          const QuantityIDs = res.result.CUQuantityIDs.map(
            item => item.QuantityID,
          )
          const cuIds = QuantityIDs.filter(item => !item.startsWith('EPOLICY_'))
          const ePolicyIds = QuantityIDs.filter(item => item.startsWith('EPOLICY_'))
          ePolicyIds.length && epolicyStore.GetQuantityInfosFormIDs({ QuantityIDs: ePolicyIds }).then((resInfo) => {
            AMcfgStore.SetCameraQuantityInfosFormIDs(resInfo?.result)
          })

          cuIds.length && AMcfgStore.GetCameraQuantityInfosFormIDs({ QuantityIDs: cuIds }).then((resInfo) => {
            AMcfgStore.SetCameraQuantityInfosFormIDs(resInfo?.result)
          }).catch((err) => {
            ErrorHandle(err)
            // message.error({content: err.response.data.message,key:'1'})
          })
        }
        else {
          WGL_TableData.value = []
          message.info({ content: '当前节点未关联量', key: '1' })
        }
      }).catch((err) => {
        ErrorHandle(err)
        // message.error({content: err.response.data.message,key:'1'})
      })
    }
    AMcfgStore.$onAction(({ name, args }) => {
      if (name == 'SetCameraQuantityInfosFormIDs') {
        setTimeout(() => {
          FillWGUANLIANTable(AMcfgStore.GetCameraQuantityInfos)
        }, 100)
      }
    })

    // 填充未关联表格 得需要去除已经关联过的量
    function FillWGUANLIANTable(data) {
      WGL_TableData.value = []
      for (let i = 0; i < data.length; i++) {
        const Qinfo = RecordALLYZDRelateQuantitys.find(Q => Q.CUQuantityID === data[i].QuantityID)
        if (Qinfo == undefined) {
          WGL_TableData.value.push(
            {
              QuantityDes: data[i].QuantityLocationDescription,
              QuantityName: data[i].QuantityLocationDescription + data[i].QuantityName,
              QuantityType: data[i].QuantityTypeString,
              AlarmGotoPreset: '可跳转',
              AlarmSaveVideo: '保存',
              QuantityID: data[i].QuantityID,
              key: i + 1,
            },
          )
        }
      }
    }
    const WGLstate = reactive({
      selectedRowKeys: [],
    }) as any
    let RecordWGLData = [] as any
    const WGLrowSelection = computed(() => {
      return {
        selectedRowKeys: WGLstate.selectedRowKeys,
        onChange: (selectedRowKeys, record) => {
          WGLstate.selectedRowKeys = selectedRowKeys
          RecordWGLData = record
        },
      }
    })
    function WGLrightClick(record) {
      return {
        onClick: (event) => {
          event.preventDefault()
        },
      }
    }

    function SetRelateQuantitys(type) {
      let PDISGuanLian = false as any// 判断是否已关联
      // 操作完成之后  注意修改本地全部 量关联数据 以及 表格的选中状态 取消关联成功后需要 去掉表格的选中状态

      let CUQuantityRelationInfos = [] as any
      let DelRelateQuantitys = [] as any
      let EditRelateQuantitys = [] as any
      if (type === 'Add') {
        let RelateQuantitys = [] as any
        if (RecordWGLData.length == 0) {
          message.error({ content: '关联失败！！！请先选中你要关联的量' })
          return
        }
        for (let i = 0; i < RecordWGLData.length; i++) {
          RelateQuantitys.push(
            {
              DeviceID,
              DeviceChannel,
              PresetIndex,
              CUQuantityID: RecordWGLData[i].QuantityID,
              AlarmGotoPreset: RecordWGLData[i].AlarmGotoPreset == '可跳转',
              AlarmSaveVideo: RecordWGLData[i].AlarmSaveVideo == '保存',
            },
          )
          CUQuantityRelationInfos.push(
            {
              CUQuantityID: RecordWGLData[i].QuantityID,
              AlarmGotoPreset: RecordWGLData[i].AlarmGotoPreset == '可跳转',
              AlarmSaveVideo: RecordWGLData[i].AlarmSaveVideo == '保存',
            },
          )
        }
        let Param = {
          RelateQuantitys,
        }
        let LocalParam = {
          PTZPreset: {
            DeviceID,
            DeviceChannel: Number(DeviceChannel),
            PresetIndex: Number(PresetIndex),
          },
          CUQuantityRelationInfos,
        }
        cameraStore.addRelateQuantity(Param).then((res) => {
          message.success('关联成功')
          // 关联成功之后  需要更新 全部量关联数据
          UpadteRelateQuantitys(type, LocalParam)
          UpdateWGLIANTable()
        }).catch((err) => {
          // message.error({content:err.response.data.message,key:'1'})
          ErrorHandle(err, '/ecamera/addRelateQuantitys')
        })
      }
      else if (type === 'Del') {
        if (RecordData.length == 0) {
          message.error({ content: '取消失败！！！请先选中你要取消关联的量' })
          return
        }
        for (let i = 0; i < RecordData.length; i++) {
          DelRelateQuantitys.push(
            {
              CUQuantityID: RecordData[i].QuantityID,
            },
          )
        }
        let Param = {
          RelateQuantitys: DelRelateQuantitys,
        }
        cameraStore.delRelateQuantity(Param).then((res) => {
          message.success('取消关联成功')
          // 关联成功之后  需要更新 全部量关联数据
          UpadteRelateQuantitys(type, DelRelateQuantitys)
          UpdateTable(type)
        }).catch((err) => {
          // message.error({content:err.response.data.message,key:'1'})
          ErrorHandle(err, '/ecamera/delRelateQuantitys')
        })
      }
      else if (type === 'Edit') { // 之前用的 RecordData
        // console.log(YGL_TableData.value)
        // if(RecordData.length == 0){
        //   message.error({content:'修改失败！！！请先选中你要修改的量'})
        //   return
        // }
        for (let i = 0; i < YGL_TableData.value.length; i++) {
          EditRelateQuantitys.push(
            {
              DeviceID,
              DeviceChannel,
              PresetIndex,
              CUQuantityID: YGL_TableData.value[i].QuantityID,
              AlarmGotoPreset: YGL_TableData.value[i].AlarmGotoPreset == '可跳转',
              AlarmSaveVideo: YGL_TableData.value[i].AlarmSaveVideo == '保存',
            },
          )
          CUQuantityRelationInfos.push(
            {
              CUQuantityID: YGL_TableData.value[i].QuantityID,
              AlarmGotoPreset: YGL_TableData.value[i].AlarmGotoPreset == '可跳转',
              AlarmSaveVideo: YGL_TableData.value[i].AlarmSaveVideo == '保存',
            },
          )
        }
        let parpm = {
          RelateQuantitys: EditRelateQuantitys,
        }
        let LocalParam = {
          PTZPreset: {
            DeviceID,
            DeviceChannel: Number(DeviceChannel),
            PresetIndex: Number(PresetIndex),
          },
          CUQuantityRelationInfos,
        }
        cameraStore.editRelateQuantity(parpm).then((res) => {
          message.success('关联修改成功')
          // 关联成功之后  需要更新 全部量关联数据
          UpadteRelateQuantitys(type, LocalParam)
          setTimeout(() => {
            UpdateTable(type)
          }, 1200)
          RecordData = []
          state.selectedRowKeys = []
          closeModal()
        }).catch((err) => {
          // message.error({content:err.response.data.message,key:'1'})
          ErrorHandle(err, '/ecamera/editRelateQuantitys')
        })
      }
    }
    function UpadteRelateQuantitys(type, LocalParam) {
      let YZDRelateQuantitys = cameraStore.GetYZDRelateQuantitys as any
      let data = cameraStore.GetYZDRelateQuantitys
      if (type === 'Add') {
        let ISnum = 0
        if (data.length === 0) { // 从未关联过
          data.push(LocalParam)
        }
        else {
          for (let i = 0; i < data.length; i++) {
            if (
              data[i].PTZPreset.DeviceID == DeviceID
              && data[i].PTZPreset.DeviceChannel == DeviceChannel
              && data[i].PTZPreset.PresetIndex == PresetIndex
            ) {
              for (let j = 0; j < LocalParam.CUQuantityRelationInfos.length; j++) {
                data[i].CUQuantityRelationInfos.push(
                  LocalParam.CUQuantityRelationInfos[j],
                )
              }
            }
            else {
              ISnum++
            }
          }
        }
        if (ISnum == data.length) { // 当前设备未关联过
          YZDRelateQuantitys.push(LocalParam)
        }
        cameraStore.setYZDRelateQuantitys(YZDRelateQuantitys)
      }
      else if (type === 'Del') {
        for (let i = 0; i < data.length; i++) {
          if (data[i].PTZPreset.DeviceID == DeviceID
            && data[i].PTZPreset.DeviceChannel == DeviceChannel
            && data[i].PTZPreset.PresetIndex == PresetIndex) {
            LocalParam.forEach((aObj) => {
              data[i].CUQuantityRelationInfos = data[i].CUQuantityRelationInfos.filter(a => a.CUQuantityID !== aObj.CUQuantityID)
            })
          }
        }
        cameraStore.setYZDRelateQuantitys(YZDRelateQuantitys)
      }
      else if (type === 'Edit') {
        for (let i = 0; i < data.length; i++) {
          if (data[i].PTZPreset.DeviceID == DeviceID
            && data[i].PTZPreset.DeviceChannel == DeviceChannel
            && data[i].PTZPreset.PresetIndex == PresetIndex) {
            let CUQuantityRelationInfos = data[i].CUQuantityRelationInfos
            for (let j = 0; j < CUQuantityRelationInfos.length; j++) {
              for (let m = 0; m < LocalParam.CUQuantityRelationInfos.length; m++) {
                if (CUQuantityRelationInfos[j].CUQuantityID === LocalParam.CUQuantityRelationInfos[m].CUQuantityID) {
                  CUQuantityRelationInfos[j] = LocalParam.CUQuantityRelationInfos[m]
                  break
                }
              }
            }
          }
        }
        cameraStore.setYZDRelateQuantitys(data)
      }
    }
    // 更新未关联的table
    function UpdateWGLIANTable() {
      for (let i = 0; i < WGL_TableData.value.length; i++) {
        const Qinfo = RecordWGLData.find(Q => Q.QuantityID === WGL_TableData.value[i].QuantityID)
        if (Qinfo) {
          WGL_TableData.value.splice(i, 1)
          i--
        }
        if (i == WGL_TableData.value.length - 1) {
          WGLstate.selectedRowKeys = []
          RecordWGLData = []
        }
      }
    }
    // 更新已关联和未关联的table
    let RecordType = ''
    function UpdateTable(type) {
      // RecordData
      if (type == 'Edit') {

      }
      else if (type == 'Del') {
        RecordType = 'Del'
        for (let i = 0; i < YGL_TableData.value.length; i++) {
          const Qinfo = RecordData.find(Q => Q.QuantityID === YGL_TableData.value[i].QuantityID)
          if (Qinfo) {
            YGL_TableData.value.splice(i, 1)
            i--
          }
          if (i == YGL_TableData.value.length - 1) {
            state.selectedRowKeys = []
            RecordData = []
          }
        }
      }
    }
    function closeQModal() {
      if (DataChangeNum == 0 || DataChangeNum == -1) {
        closeModal()
      }
      else {
        Modal.confirm({
          title: '是否保存',
          content: '关联量修改未保存',
          onOk() {
            SetRelateQuantitys('Edit')
          },
          onCancel() { closeModal() },
          class: 'DefaultConfirm',
        })
      }
    }
    return {
      closeQModal,
      expandedKeys,
      selectedKeys,
      devicenameData,
      rightClick,
      register,
      handleShow,
      closeModal,
      SetRelateQuantitys,
      rowSelection,
      YGL_TableData,
      YGL_TableColumn,
      WGL_TableData,
      WGL_TableColumn,
      onSelect,
      pagination: {
        defaultPageSize: 25,
        pageSizeOptions: ['25', '50', '75', '100'],
      },
      WGLrightClick,
      WGLrowSelection,
    }
  },
})
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="预置点量关联"
    :can-fullscreen="false"
    width="85%"
    :min-height="620"
    wrap-class-name="DefaultModal"
    :centered="true"
    :closable="false"
    @register="register"
    @visible-change="handleShow"
  >
    <div style="display:flex;width:100%;height:100%" class="DefaultTable">
      <div class="PTZQuDiv1">
        <a-table
          :columns="YGL_TableColumn"
          :data-source="YGL_TableData"
          bordered
          size="small"
          :scroll="{ y: 520 }"
          :custom-row="rightClick"
          :row-selection="rowSelection"
          :pagination="pagination"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'AlarmGotoPreset'">
              <a-select
                ref="select"
                v-model:value="record.AlarmGotoPreset"
              >
                <a-select-option value="可跳转">
                  可跳转
                </a-select-option>
                <a-select-option value="不可跳转">
                  不可跳转
                </a-select-option>
              </a-select>
            </template>
            <template v-if="column.dataIndex === 'AlarmSaveVideo'">
              <a-select
                ref="select"
                v-model:value="record.AlarmSaveVideo"
              >
                <a-select-option value="保存">
                  保存
                </a-select-option>
                <a-select-option value="不保存">
                  不保存
                </a-select-option>
              </a-select>
            </template>
          </template>
        </a-table>
      </div>
      <div class="PTZQuDiv2">
        <a-directory-tree
          v-model:expanded-keys="expandedKeys"
          v-model:selected-keys="selectedKeys"
          :tree-data="devicenameData"
          :show-icon="false"
          @select="onSelect"
        >
          <template #switcherIcon style="width: 0" />
          <template #title="{ data }">
            <div style="display: flex">
              <div style="width: 16px">
                <img
                  v-if="data.TreeNodeType == 'ntRoot'"
                  style="width: 16px; height: 16px; margin-top: 4px"
                  src="../../../../../../assets/images/globe.svg"
                >
                <img
                  v-else-if="data.TreeNodeType == 'ntArea'"
                  style="width: 16px; height: 16px; margin-top: 4px"
                  src="../../../../../../assets/images/map.svg"
                >
                <img
                  v-else-if="data.TreeNodeType == 'ntStation'"
                  style="width: 16px; height: 16px; margin-top: 4px"
                  src="../../../../../../assets/images/folder.svg"
                >
                <img
                  v-else-if="data.TreeNodeType == 'ntRoom'"
                  style="width: 16px; height: 16px; margin-top: 4px"
                  src="../../../../../../assets/images/home.svg"
                >
                <img
                  v-else-if="data.TreeNodeType == 'ntDevice'"
                  style="width: 16px; height: 16px; margin-top: 4px"
                  src="../../../../../../assets/images/package.svg"
                >
              </div>
              <div style="flex-grow: 1">
                {{ data.title }}
              </div>
            </div>
          </template>
        </a-directory-tree>
      </div>
      <div class="PTZQuDiv3">
        <a-table
          :columns="WGL_TableColumn"
          :data-source="WGL_TableData"
          bordered
          size="small"
          :scroll="{ y: 520 }"
          :pagination="pagination"
          :custom-row="WGLrightClick"
          :row-selection="WGLrowSelection"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'AlarmGotoPreset'">
              <a-select
                ref="select"
                v-model:value="record.AlarmGotoPreset"
              >
                <a-select-option value="可跳转">
                  可跳转
                </a-select-option>
                <a-select-option value="不可跳转">
                  不可跳转
                </a-select-option>
              </a-select>
            </template>
            <template v-if="column.dataIndex === 'AlarmSaveVideo'">
              <a-select
                ref="select"
                v-model:value="record.AlarmSaveVideo"
              >
                <a-select-option value="保存">
                  保存
                </a-select-option>
                <a-select-option value="不保存">
                  不保存
                </a-select-option>
              </a-select>
            </template>
          </template>
        </a-table>
      </div>
    </div>
    <template #footer>
      <div style="display:flex; justify-content: space-between;">
        <div style="width:200px;">
          <a-button type="primary" @click="SetRelateQuantitys('Del')">
            取消关联
          </a-button>
          <a-button type="primary" @click="SetRelateQuantitys('Edit')">
            保存配置
          </a-button>
        </div>
        <div style="width:200px;">
          <a-button type="primary" @click="SetRelateQuantitys('Add')">
            关联
          </a-button>
          <a-button type="error" @click="closeQModal()">
            关闭
          </a-button>
        </div>
      </div>
    </template>
  </BasicModal>
</template>
