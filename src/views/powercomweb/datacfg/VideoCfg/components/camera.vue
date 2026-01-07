<script lang="ts">
import type { TableColumnsType } from 'ant-design-vue'
import { message, Modal } from 'ant-design-vue'
import { cloneDeep } from 'es-toolkit'
import { v4 as uuidv4 } from 'uuid'
import { computed, defineComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import Editcamera from './Editcamera.vue'
import { ErrorHandle, VideoType } from '@/common/common'
import { Icon } from '@/components/Icon'
import { BasicModal, useModal } from '@/components/Modal'
import { router } from '@/router'
import { flattenTree } from '@/store/modules/handlemanagecfgdata'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'

export default defineComponent({
  components: { Icon, Editcamera },
  setup() {
    const Video_TreeNode = ref([]) as any
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    const VideoData = ref([]) as any
    const [registerEditcamera, { openModal: openEditcamera }] = useModal()
    let resizeObserver = null as any
    const RefTable = ref(null) as any
    const scrollY = ref(200)
    const ISrun = ref(false)
    const cameraStore = useEcameraStore()
    cameraStore.$onAction(({ name, args }) => {
      if (name == 'setCameraDeviceInfos') {
        setTimeout(() => {
          FillTableData()
        }, 100)
      }
    })
    onMounted(() => {
      pagination.value.current = 1// 当前也页码
      pagination.value.pageSize = 20// 当前一页显示的数量
      resizeObserver = new ResizeObserver((entries) => {
        const { width, height } = entries[0].contentRect
        scrollY.value = height
      })
      resizeObserver.observe(RefTable.value)
      GetCameraDeviceInfos()
    })
    onBeforeUnmount(() => {
      resizeObserver.disconnect()
    })
    function GetCameraDeviceInfos() {
      cameraStore.getCameraDeviceInfos().then((res) => {
        cameraStore.setCameraDeviceInfos(res?.result)
      }).catch((err) => {
        ErrorHandle(err)
      })
    }
    const Recordtable = ref(null) as any
    const TableData = ref([]) as any
    const Tablecolumn = ref<TableColumnsType>([
      {
        title: '序号',
        dataIndex: 'key',
        width: 70,
        ellipsis: true,
        align: 'center',
        resizable: true,
        customRender: (record) => {
          if (pagination.value.current > 1) {
            return record.index + 1 + (pagination.value.current - 1) * (pagination.value.pageSize)
          }
          else {
            return record.index + 1
          }
        },
      },
      {
        title: '设备ID',
        dataIndex: 'DeviceID',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.DeviceID.localeCompare(b.DeviceID),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '设备名称',
        dataIndex: 'DeviceName',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.DeviceName.localeCompare(b.DeviceName),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '设备类型',
        dataIndex: 'DeviceType',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.DeviceType.localeCompare(b.DeviceType),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '设备是否启用',
        dataIndex: 'DeviceEnable',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.DeviceEnable.localeCompare(b.DeviceEnable),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '设备IP',
        dataIndex: 'DeviceIPAddress',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.DeviceIPAddress.localeCompare(b.DeviceIPAddress),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '设备端口',
        dataIndex: 'DevicePort',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.DevicePort.localeCompare(b.DevicePort),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '用户名',
        dataIndex: 'DeviceUsername',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.DeviceUsername.localeCompare(b.DeviceUsername),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '密码',
        dataIndex: 'DevicePassword',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.DevicePassword.localeCompare(b.DevicePassword),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      // {
      //   title: '实时流协议端口',
      //   dataIndex: 'DeviceRtspPort',
      //   ellipsis:true,
      //   align:"center",
      //   resizable: true,
      //   sorter: {
      //     compare: (a, b) => a.DeviceRtspPort.localeCompare(b.DeviceRtspPort),
      //   },
      // },
      {
        title: '设备运行状态',
        dataIndex: 'DeviceRunState',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.DeviceRunState.localeCompare(b.DeviceRunState),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '设备状态信息',
        dataIndex: 'DeviceErrorInfo',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.DeviceErrorInfo.localeCompare(b.DeviceErrorInfo),
        },
        sortDirections: ['descend', 'ascend', 'descend'],

      },
      {
        title: '设备描述',
        dataIndex: 'DeviceDescribe',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.DeviceDescribe.localeCompare(b.DeviceDescribe),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
      },
      {
        title: '操作',
        dataIndex: 'operation',
        key: 'operation',
        align: 'center',
        resizable: true,
      },
    ]) as any
    const isRowRelated = ref (true) as any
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
    function handleResizeColumn(w, col) {
      col.width = w
    }
    const pagination = ref({
      current: 1,
      pageSize: 20,
      defaultPageSize: 20,
      pageSizeOptions: ['20', '40', '100'],
      showSizeChanger: true,
    })
    function handleChange(p) {
      // pagination.value.current  = p.current;//当前也页码
      // pagination.value.pageSize = p.pageSize;//当前一页显示的数量
      if (p.pageSize !== pagination.value.pageSize) {
        pagination.value.current = 1
      }
      else {
        pagination.value.current = p.current
      }
      pagination.value.pageSize = p.pageSize
    }
    const TablecustomRow = computed(() => (record) => {
      return {
        onContextmenu: (event) => {
          event.preventDefault()
          Recordtable.value = record

          let treeNode = flattenTree(cloneDeep(TreeMenuRouteStore.getMengageTreeNodeInfos)) || []
          treeNode = treeNode.filter(item => item?.TreeNodeResData?.TreeOlineVideoData?.V_ViedeoID) || []
          Video_TreeNode.value = treeNode.filter(item => item?.TreeNodeResData?.TreeOlineVideoData?.V_ViedeoID == Recordtable.value.DeviceID) || []
        },
        onClick: () => {
          Recordtable.value = record
        },
      }
    })

    function FillTableData() {
      TableData.value = []
      let CameraDeviceInfos = cameraStore.GetCameraDeviceInfos as any
      for (let i = 0; i < CameraDeviceInfos.length; i++) {
        let {
          DeviceName,
          DeviceType,
          DeviceIPAddress,
          DevicePort,
          DeviceEnable,
          DeviceUsername,
          DevicePassword,
          DeviceRtspPort,
          DeviceDescribe,
          DeviceRunState,
          DeviceErrorInfo,
          DeviceID,
        } = CameraDeviceInfos[i]
        if (DeviceRunState == 'DeviceStateStoped') {
          DeviceRunState = '未运行'
          ISrun.value = false
        }
        else if (DeviceRunState == 'DeviceStateRunning') {
          DeviceRunState = '运行'
          ISrun.value = true
        }
        else {
          DeviceRunState = '运行失败'
          ISrun.value = true
        }
        if (DeviceEnable == true) {
          DeviceEnable = '是'
        }
        else {
          DeviceEnable = '否'
        }
        TableData.value.push(
          {
            key: uuidv4(),
            DeviceName,
            DeviceType: VideoType[DeviceType],
            DeviceIPAddress,
            DevicePort,
            DeviceEnable,
            DeviceUsername,
            DevicePassword,
            DeviceRtspPort,
            DeviceDescribe,
            DeviceRunState,
            DeviceErrorInfo,
            DeviceID,
            ISrun: ISrun.value,
          },
        )
      }
    }
    // 运行设备 记得修改树节点下拉框内容 以及table的内容
    function RUNDEVICE(record) {
      const { DeviceID } = record
      cameraStore.runDevice({ DeviceID }).then((res) => {
        message.success({ content: '设备启动成功', key: '1' })
        record.ISrun = true
        GetCameraDeviceInfos()
      }).catch((err) => {
        ErrorHandle(err, '/ecamera/runDevice')
      })
    }
    // 停止设备
    function STOPEVICE(record) {
      const { DeviceID } = record
      cameraStore.stopDevice({ DeviceID }).then((res) => {
        message.success({ content: '设备停止成功', key: '1' })
        record.ISrun = false
        GetCameraDeviceInfos()
      }).catch((err) => {
        ErrorHandle(err, '/ecamera/stopDevice')
      })
    }
    function AddDevice() {
      VideoData.value = [Recordtable.value, 'Add', TableData.value]
      setTimeout(() => {
        openEditcamera(true)
      }, 500)
    }
    function EditDevice() {
      VideoData.value = [Recordtable.value, 'Edit', TableData.value]
      setTimeout(() => {
        openEditcamera(true)
      }, 500)
    }

    function DelDevice() {
      let DeltreeNode = flattenTree(cloneDeep(TreeMenuRouteStore.getMengageTreeNodeInfos)) || []
      DeltreeNode = DeltreeNode.filter(item => item?.TreeNodeResData?.TreeOlineVideoData?.V_ViedeoID) || []
      DeltreeNode = DeltreeNode.filter(item => item?.TreeNodeResData?.TreeOlineVideoData?.V_ViedeoID == Recordtable.value.DeviceID) || []
      let delstr = ''
      if (DeltreeNode[0]) {
        delstr = `是否删除该视频设备---${DeltreeNode[0].TreeNodeName}`
      }
      else {
        delstr = '是否删除该视频设备'
      }
      Modal.confirm({
        title: '温馨提示',
        content: delstr,
        onOk() {
          let param = {
            DeviceID: Recordtable.value.DeviceID,
          }
          cameraStore.delCameraDevice(param).then((res) => {
            message.success({ content: '视频服务--删除设备成功', key: '1' })
            cameraStore.UpdateLocalCameraDeviceInfos({ DeviceID: Recordtable.value.DeviceID }, 'Del')
          }).catch((err) => {
            ErrorHandle(err)
          })
        },
        onCancel() {},
        class: 'DefaultConfirm',
      })
    }
    function GoNewPage(type) {
      if (Video_TreeNode.value.length == 0) {
        return
      }
      if (type == 1) { // 监控数据
        let path = `/monitorsystem/N${Video_TreeNode.value[0].TreeNodeID.replace(/@/g, 'r')}S`
        router.push(path)
      }
      else if (type == 2) { // 配置管理
        localStorage.setItem('TreeNodeID', JSON.stringify({ HisTreeID: Video_TreeNode.value[0].TreeNodeID, Qinfo: '' }))
        router.push('/datacfg/managecfg')
      }
      Video_TreeNode.value = []
    }

    function updatePageSize(size) {
      pagination.value.pageSize = size
      pagination.value.current = 1
    }

    return {
      RefTable,
      scrollY,
      handleTableContextmenu,
      TableData,
      Tablecolumn,
      handleResizeColumn,
      pagination,
      handleChange,
      TablecustomRow,
      Recordtable,
      FillTableData,
      ISrun,
      RUNDEVICE,
      STOPEVICE,
      AddDevice,
      EditDevice,
      DelDevice,
      isRowRelated,
      registerEditcamera,
      VideoData,
      GoNewPage,
      Video_TreeNode,
      updatePageSize,
    }
  },
})
</script>

<template>
  <div ref="RefTable" style="width:100%;height:100%" class="DefaultTable">
    <a-dropdown :trigger="['contextmenu']">
      <div @contextmenu="handleTableContextmenu" v-auto-page-size="{
            callback: updatePageSize,
          }" >
        <a-table
          :columns="Tablecolumn"
          :data-source="TableData"
          :pagination="pagination"
          size="small"
          bordered
          :scroll="{ y: scrollY - 200 }"
          :custom-row="TablecustomRow"
          :style="{ height: `${scrollY - 80}px` }"
          @change="handleChange"
          @resize-column="handleResizeColumn"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'operation'">
              <a :style="{ 'pointer-events': record.ISrun ? 'none' : 'auto', 'color': record.ISrun ? 'gray' : 'rgb(9, 96, 189)' }" @click="RUNDEVICE(record)">运行</a>
              <a-divider type="vertical" />
              <a :style="{ 'pointer-events': !record.ISrun ? 'none' : 'auto', 'color': !record.ISrun ? 'gray' : 'rgb(9, 96, 189)' }" @click="STOPEVICE(record)">停止</a>
            </template>
          </template>
        </a-table>
      </div>
      <template #overlay>
        <a-menu v-if="isRowRelated">
          <a-menu-item v-show="ISOperatedTree" :disabled="ISHKVideoCfg" @click="AddDevice()">
            <template #icon>
              <Icon icon="添加节点|svg" />
            </template>添加设备
          </a-menu-item>
          <a-menu-item :disabled="Recordtable.ISrun" @click="EditDevice()">
            <template #icon>
              <Icon icon="修改节点|svg" />
            </template>
            编辑设备
          </a-menu-item>
          <a-menu-item :disabled="Recordtable.ISrun" @click="DelDevice()">
            <template #icon>
              <Icon icon="删除节点|svg" />
            </template>
            删除设备
          </a-menu-item>
          <a-menu-item :disabled="Video_TreeNode.length == 0" @click="GoNewPage(1)">
            <template #icon>
              <Icon icon="跳转|svg" />
            </template>跳转监控数据
          </a-menu-item>
          <a-menu-item :disabled="Video_TreeNode.length == 0" @click="GoNewPage(2)">
            <template #icon>
              <Icon icon="跳转|svg" />
            </template>跳转配置管理
          </a-menu-item>
        </a-menu>
        <a-menu v-else>
          <a-menu-item v-show="ISOperatedTree" key="1" :disabled="ISHKVideoCfg" @click="AddDevice()">
            <template #icon>
              <Icon icon="添加节点|svg" />
            </template>添加设备
          </a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>
  </div>
  <Editcamera :VideoData="VideoData" @register="registerEditcamera" />
</template>

<style scoped>

</style>
