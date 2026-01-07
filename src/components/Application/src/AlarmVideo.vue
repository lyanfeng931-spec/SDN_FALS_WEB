<script lang="ts">
import { message } from 'ant-design-vue'
import { computed, defineComponent, nextTick, reactive, ref, watch } from 'vue'
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'

export default defineComponent({
  components: { BasicModal },
  props: ['Record_AlarmVideo'],
  setup(props, context) {
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    const cameraStore = useEcameraStore()
    // 已和视频设备关联的量
    const TableData = ref([]) as any
    const TableColumn = ref([
      {
        title: '名称',
        dataIndex: 'QuantityName',
        ellipsis: true,
        align: 'center',
      },
      {
        title: '告警值',
        dataIndex: 'QuantityAlarmValue',
        ellipsis: true,
        align: 'center',
        width: 100,
      },
      {
        title: '是否跳转',
        dataIndex: 'AlarmGotoPreset',
        width: 0.1,
        ellipsis: true,
        align: 'center',
      },
      {
        title: '是否保存视频',
        dataIndex: 'AlarmSaveVideo',
        width: 0.1,
        ellipsis: true,
        align: 'center',
      },
      {
        title: '量ID',
        dataIndex: 'QuantityID',
        ellipsis: true,
        width: 0.1,
        align: 'center',
      },
      {
        title: '设备ID',
        dataIndex: 'DeviceID',
        ellipsis: true,
        width: 0.1,
        align: 'center',
      },
      {
        title: '预置位',
        dataIndex: 'PresetIndex',
        ellipsis: true,
        width: 0.1,
        align: 'center',
      },
      {
        title: '通道',
        dataIndex: 'DeviceChannel',
        ellipsis: true,
        width: 0.1,
        align: 'center',
      },
      {
        title: '视频流',
        dataIndex: 'operation',
        key: 'operation',
        align: 'center',
        width: 120,
      },
    ])
    const [register, { setModalProps, closeModal }] = useModalInner()
    let MoadlVisible = false
    // 打开对话框
    function handleShow(visible: boolean) {
      MoadlVisible = visible
      if (visible) {
        nextTick(() => {
          FillTable(props.Record_AlarmVideo)
        })
      }
    }
    watch(
      () => props.Record_AlarmVideo,
      (data) => {
        // FillTable(data)
      },
      { deep: true },
    )
    // 填充table
    function FillTable(data) {
      let NotConfigAlarmInfoSeq = TreeMenuRouteStore.getWqralarmList
      TableData.value = []
      for (let i = 0; i < data.length; i++) {
        const { DeviceID, PresetIndex, DeviceChannel, CUQuantityID } = data[i]
        let { QuantityName, QuantityAlarmValue } = (NotConfigAlarmInfoSeq.filter(item => item.QuantityID == CUQuantityID))[0]
        TableData.value.push(
          {
            QuantityName,
            DeviceID,
            PresetIndex,
            QuantityAlarmValue,
            DeviceChannel,
            AlarmGotoPreset: (data[i].AlarmGotoPreset == true) ? '可跳转' : '不可跳转',
            AlarmSaveVideo: (data[i].AlarmSaveVideo == true) ? '保存' : '未保存',
            key: i + 1,
            CUQuantityID,
          },
        )
        if (i == data.length - 1 && MoadlVisible) {
          if (document.getElementById('AalarmVideoId') != null) {
            getVideo(TableData.value[0])
            state.selectedRowKeys = [TableData.value[0].key]
          }
        }
      }
    }
    const state = reactive({
      selectedRowKeys: [],
    }) as any
    function rightClick(record) {
      return {
        style: {
          // background: "black",
          color: 'white',
        },
        onClick: (event) => {
          selectRow(record)
          event.preventDefault()
        },
      }
    }
    const rowSelection = computed(() => {
      return {
        getCheckboxProps: () => ({
          style: { display: 'none' },
        }),
        hideSelectAll: true,
        columnWidth: 0,
        selectedRowKeys: state.selectedRowKeys,
        onChange: (selectedRowKeys, record) => {
          state.selectedRowKeys = selectedRowKeys
        },
      }
    })
    const selectRow = (record: any) => { // 点击table行选中
      let selectedRowKeys = [...state.selectedRowKeys] as any
      selectedRowKeys = []
      selectedRowKeys.push(record.key)
      // if (selectedRowKeys.indexOf(record.key) >= 0) {
      //   selectedRowKeys.splice(selectedRowKeys.indexOf(record.key), 1);
      // } else {
      //   selectedRowKeys.push(record.key);
      // } 多选 选中多行
      state.selectedRowKeys = selectedRowKeys
      getVideo(record)
    }
    // 获取视频
    const config = {
      id: 'AalarmVideoId',
      url: '',
      playsinline: true,
      poster: '',
      plugins: [],
      isLive: true,
      autoplay: true,
      fluid: false,
      closeVideoClick: true,
      closeVideoDblclick: true,
      closeVideoTouch: true,
    } as any
    let MainLiveVideoRtmpUrl = '' as any
    let SubLiveVideoRtmpUrl = '' as any
    function getVideo(record) {
      let param = {
        CUQuantityID: record.CUQuantityID, // record.QuantityID
        // "DeviceID":record.DeviceID,
        // "DeviceChannel": record.DeviceChannel
      }
      cameraStore.getLiveVideoUrl(param).then((res) => {
        MainLiveVideoRtmpUrl = res?.result.MainLiveVideoRtmpUrl
        SubLiveVideoRtmpUrl = res?.result.SubLiveVideoRtmpUrl
        config.id = 'AalarmVideoId'
        config.url = MainLiveVideoRtmpUrl
        config.plugins.push(FlvPlayer)// 注册插件
        let player = new Player(config)// 创建播放器实例
        // if(record.AlarmGotoPreset == "可跳转"){
        GoPTZPreset(record)
        // }
      }).catch((err) => {
        console.log(err)
        ErrorHandle(err)
      })
    }
    function ChangVideo(type) {
      if (type == '主码流') {
        config.url = MainLiveVideoRtmpUrl
      }
      else {
        config.url = SubLiveVideoRtmpUrl
      }
      config.plugins.push(FlvPlayer)// 注册插件
      let player = new Player(config)// 创建播放器实例
    }
    // 跳转预置位
    function GoPTZPreset(record) {
      // let parpm = {
      //   DeviceID:record.DeviceID,
      //   DeviceChannel:record.DeviceChannel,
      //   PresetIndex:record.PresetIndex
      // }
      // cameraStore.goPTZPrest(parpm).then((res)=>{
      //   message.success({content:'预置位'+record.PresetIndex+'跳转成功',key:'1'})
      // }).catch((err)=>{
      //   ErrorHandle(err)
      //   //message.error({content:`预置位${record.PresetIndex}跳转失败${err.response.data.message}`,key:'1'})
      // })
    }
    return {
      register,
      handleShow,
      closeModal,
      TableData,
      TableColumn,
      rightClick,
      rowSelection,
      pagination: {
        defaultPageSize: 25,
        pageSizeOptions: ['25', '50', '75', '100'],
      },
      ChangVideo,

    }
  },
})
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="告警视频"
    :can-fullscreen="false"
    :width="700"
    :min-height="400"
    :footer="null"
    size="small"
    wrap-class-name="DefaultModal"
    @register="register"
    @visible-change="handleShow"
  >
    <div style="justify-content: center;display: flex;align-items: center;width:100%;height:400px">
      <!-- <div class="AlarmVideoDiv2 DefaultTable">
        <a-table
          :columns="TableColumn"
          :data-source="TableData"
          bordered
          size="small"
          :scroll="{y:350}"
          :customRow="rightClick"
          :row-selection="rowSelection"
          :pagination="pagination"
        >
        <template #bodyCell="{ column,record}">
          <template v-if="column.key === 'operation'">
            <a @click="ChangVideo('主码流')">主码流</a>
            <a-divider type="vertical" />
            <a @click="ChangVideo('子码流')">子码流</a>
          </template>
        </template>
        </a-table>
      </div> -->
      <div class="AlarmVideoDiv1">
        <div id="AalarmVideoId" class="AVideoDiv" />
      </div>
    </div>
  </BasicModal>
</template>

<style scoped></style>
