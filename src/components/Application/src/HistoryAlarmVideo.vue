<script lang="ts">
import type { SelectProps, TableColumnsType } from 'ant-design-vue'
import type { Dayjs } from 'dayjs'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import { defineComponent, onMounted, ref, watch } from 'vue'
import { object } from 'vue-types'
import * as XLSX from 'xlsx'
import { DelMilliseconds, ErrorHandle } from '@/common/common'
import DateChangeCompoent from '@/components/CustomCompoent/DateChangeCompoent.vue'
import { BasicModal, useModalInner } from '@/components/Modal'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'

  type RangeValue = [Dayjs, Dayjs]
export default defineComponent({
  components: { BasicModal, DateChangeCompoent },
  props: ['lsgjSpInfo'],
  setup(props) {
    const checkedEndTime = ref(true)
    const ModalTitle = ref('历史告警视频') as any
    const Showvideo = ref(false)
    const aLoad = ref(null) as any
    const cameraStore = useEcameraStore()
    const timeValue = ref<RangeValue>() as any
    let options = ref<SelectProps['options']>([]) as any
    const loading = ref(true)
    const [register, { setModalProps, closeModal }] = useModalInner()
    const titlesz = ref() as any

    const videoSrc = ref('') as any
    const pagination = ref({
      current: 1,
      pageSize: 20,
      defaultPageSize: 20,
      pageSizeOptions: ['20', '50', '75', '100'],
      showSizeChanger: true,
    })
    function handleChange(p) {
      // pagination.value.current = p.current;
      // pagination.value.pageSize = p.pageSize;
      if (p.pageSize !== pagination.value.pageSize) {
        pagination.value.current = 1
      }
      else {
        pagination.value.current = p.current
      }
      pagination.value.pageSize = p.pageSize
    }
    const Tabledata = ref([]) as any
    const columns = ref<TableColumnsType>([
      {
        title: '序号',
        align: 'center',
        width: 50,
        customRender: (record) => {
          if (pagination.value.current > 1) {
            return record.index + 1 + (pagination.value.current - 1) * (pagination.value.pageSize)
          }
          else {
            return record.index + 1
          }
        },
        resizable: true,
      },
      {
        title: '量ID',
        dataIndex: 'CUQuantityID',
        width: 130,
        ellipsis: true,
        align: 'center',
        resizable: true,
      },
      {
        title: '量名称',
        dataIndex: 'StationName',
        width: 160,
        align: 'center',
        ellipsis: true,
        resizable: true,
      },
      {
        title: '量告警时间',
        dataIndex: 'QuantityAlarmTime',
        width: 130,
        sorter: {
          compare: (a, b) => a.QuantityAlarmTime.localeCompare(b.QuantityAlarmTime),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
        defaultSortOrder: 'descend',
        align: 'center',
        ellipsis: true,
        resizable: true,
      },
      {
        title: '告警值',
        dataIndex: 'QuantityValue',
        width: 80,
        align: 'center',
        ellipsis: true,
        resizable: true,
      },
      {
        title: '视频设备ID',
        dataIndex: 'ECameraDeviceID',
        width: 90,
        align: 'center',
        ellipsis: true,
        resizable: true,
      },
      {
        title: '视频设备通道',
        dataIndex: 'ECameraChannelID',
        width: 90,
        align: 'center',
        ellipsis: true,
        resizable: true,
      },
      {
        title: '视频设备预置点',
        dataIndex: 'ECameraPresetIndex',
        width: 90,
        align: 'center',
        ellipsis: true,
        resizable: true,
      },
      {
        title: '视频开始时间',
        dataIndex: 'RecordVideoStartTime',
        width: 130,
        sorter: {
          compare: (a, b) => a.RecordVideoStartTime.localeCompare(b.RecordVideoStartTime),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
        align: 'center',
        ellipsis: true,
        resizable: true,
      },
      {
        title: '视频结束时间',
        dataIndex: 'RecordVideoEndTime',
        width: 130,
        sorter: {
          compare: (a, b) => a.RecordVideoEndTime.localeCompare(b.RecordVideoEndTime),
        },
        sortDirections: ['descend', 'ascend', 'descend'],
        align: 'center',
        ellipsis: true,
        resizable: true,
      },
      {
        title: '视频名称',
        dataIndex: 'RecordVideoFileNames',
        width: 80,
        align: 'center',
        ellipsis: true,
        resizable: true,
      },
      {
        title: '操作',
        dataIndex: 'operation',
        key: 'operation',
        align: 'center',
        width: 120,
      },

    ])
    let recordData = '' as any
    const DateKey = ref(0)
    let Apitimer = null as any
    let CameraDeviceInfos = [] as any
    const IShowCX = ref(false)
    function handleShow(visible: boolean) {
      if (visible) {
        IShowCX.value = false
        getCameraDeviceInfos()
        DateKey.value++
        ModalTitle.value = `${`${props.lsgjSpInfo.QuantityName}---` || `${props.lsgjSpInfo.ASRIName}---`}历史告警视频`
        pagination.value.current = 1
        pagination.value.pageSize = 20
        Tabledata.value = []
        recordData = props.lsgjSpInfo
        Showvideo.value = false
        setTimeout(() => {
          GetHisdateSerch()
        }, 500)
        setModalProps({ loading: false, confirmLoading: false })
      }
    }
    // 获取视频设备信息
    function getCameraDeviceInfos() {
      if (cameraStore.GetCameraDeviceInfos.length === 0) {
        cameraStore.getCameraDeviceInfos().then((res) => {
          CameraDeviceInfos = res?.result
          cameraStore.setCameraDeviceInfos(res?.result)
        }).catch((err) => {
          ErrorHandle(err)
        })
      }
      else {
        CameraDeviceInfos = cameraStore.GetCameraDeviceInfos
      }
    }
    function GetHisdate(data) {
      timeValue.value = data
    }
    function GetHisdateSerch() {
      message.loading({ content: '历史告警视频查询中......', key: '1' })
      if (Apitimer)
        clearTimeout(Apitimer)
      Tabledata.value = []
      Apitimer = setTimeout(() => {
        qdclick()
      }, 1000)
    }
    watch(
      () => props.lsgjSpInfo,
      (data) => {
        Tabledata.value = []
        recordData = data
      },
      { deep: true },
    )
    // 查询
    let RecordPresetInfo = {} as any
    function qdclick() {
      RecordPresetInfo = {}
      pagination.value.current = 1
      pagination.value.pageSize = 20
      Tabledata.value = []
      if (timeValue.value == undefined || timeValue.value == '') {
        message.error('查询失败，查询时间不能为空')
        return
      }
      const stime = timeValue.value[0].format('YYYY-MM-DD HH:mm:ss')
      const etime = timeValue.value[1].format('YYYY-MM-DD HH:mm:ss')
      let parmas = { // CUID DeviceID
        CUID: recordData.CUID,
        DeviceID: recordData.DeviceID,
        QuantityID: recordData.QuantityID,
        StartTime: stime, // 开始时间
        EndTime: etime, // 结束时间
        UseEndTime: checkedEndTime.value,
      }
      cameraStore.getAlarmRecordList(parmas).then(async (res) => {
        let result = res?.result
        if (result.length > 0) {
          message.success({ content: '历史告警视频获取成功', key: '1' })
          for (let i = 0; i < result.length; i++) {
            const { QuantityAlarmTime, CUQuantityID, QuantityName, QuantityValue, ECameraDeviceID, ECameraChannelID, ECameraPresetIndex, RecordVideoStartTime, RecordVideoEndTime, RecordVideoFileNames } = result[i]
            let CameraItem = CameraDeviceInfos.filter(item => item.DeviceID == ECameraDeviceID)
            let Channe = CameraItem[0].DeviceChannelInfos.filter(item => item.DeviceChannel == ECameraChannelID)
            let ECameraPresetIndexName = ECameraPresetIndex
            ECameraPresetIndexName = await PTZPresetName(ECameraDeviceID, ECameraChannelID, ECameraPresetIndex)
            Tabledata.value.push(
              {
                StationName: recordData.ASRIName || recordData.QuantityName,
                QuantityAlarmTime: DelMilliseconds(QuantityAlarmTime),
                CUQuantityID,
                QuantityName,
                QuantityValue,
                ECameraDeviceID: `[${ECameraDeviceID}][${CameraItem[0].DeviceName}]`,
                ECameraChannelID: Channe[0].ChannelName,
                ECameraPresetIndex: ECameraPresetIndexName,
                RecordVideoStartTime: DelMilliseconds(RecordVideoStartTime),
                RecordVideoEndTime: DelMilliseconds(RecordVideoEndTime),
                key: i + 1,
                FileNames: RecordVideoFileNames,
                RecordVideoFileNames: RecordVideoFileNames[0] || '',
              },
            )
          }
        }
        else {
          message.success({ content: '当前时间段内无历史告警视频', key: '1' })
        }
        IShowCX.value = true
      }).catch((err) => {
        IShowCX.value = true
        ErrorHandle(err)
      })
    }
    async function PTZPresetName(ECameraDeviceID, ECameraChannelID, ECameraPresetIndex) {
      let flag = false; let PTZname = ECameraPresetIndex
      if (Object.keys(RecordPresetInfo).length === 0) {
        RecordPresetInfo = { ECameraDeviceID, ECameraChannelID }
        flag = true
      }
      else {
        if (RecordPresetInfo?.ECameraDeviceID !== ECameraDeviceID || RecordPresetInfo?.ECameraChannelID !== ECameraChannelID) {
          RecordPresetInfo = { ECameraDeviceID, ECameraChannelID }
          flag = true
        }
      }
      if (flag) {
        try {
          let res = await cameraStore.GetPTZPresetName({ DeviceID: ECameraDeviceID, DeviceChannel: ECameraChannelID })
          PTZname = res?.result.find(item => item.PresetIndex === ECameraPresetIndex).PresetName ?? ''
          RecordPresetInfo.PresetName = PTZname
          return PTZname
        }
        catch (err) {
          ErrorHandle(err)
        }
      }
      else {
        return RecordPresetInfo.PresetName
      }
    }
    // 下载视频
    function DoloadVideo(e, record) {
      e.preventDefault()
      const url = `/eagle/ecamera_downvideo/${encodeURIComponent(record.RecordVideoFileNames)}`
      // const url = `/eagle/ecamera_downvideo/${encodeURIComponent('RTDB90@90@00@00@0001#20250709094703_0.mp4')}`
      const a = document.createElement('a')
      a.href = url
      a.download = 'video.mp4' // 设置下载的文件名
      // 将该 a 标签设置为不可见
      a.style.display = 'none'
      // 将虚拟链接添加到指定的 div 中
      document.body.appendChild(a)
      // 模拟点击该虚拟链接来触发下载
      a.click()
      // 下载完成后移除该虚拟链接
      document.body.removeChild(a)
    }

    // 播放视频
    function VideoPlay(record) {
      Showvideo.value = true
      // const url = `/eagle/ecamera_downvideo/${encodeURIComponent('RTDB90@90@00@00@0001#20250709094703_0.mp4')}`
      const url = `/eagle/ecamera_downvideo/${encodeURIComponent(record.RecordVideoFileNames)}`
      const config = {
        id: 'video',
        url,
        playsinline: true,
        poster: '',
        plugins: [],
        volume: 0.6,
        autoplay: true,
        closeVideoClick: true,
        closeVideoDblclick: true,
        closeVideoTouch: true,
        width: '400',
      }
      let player = new Player(config)
    }
    function scclick() {
      let excelname = `历史告警视频统计表${dayjs().format('YYYY-MM-DD')}`
      const titleArr = [] as any
      let Data = [] as any
      columns.value.forEach((item, index) => {
        if (index < columns.value.length - 1) {
          titleArr.push(item.title)
        }
      })
      Tabledata.value.forEach((item, index) => {
        Data.push({
          key: item.key,
          CUQuantityID: item?.CUQuantityID,
          StationName: item?.StationName,
          QuantityAlarmTime: item?.QuantityAlarmTime,
          QuantityValue: item?.QuantityValue,
          ECameraDeviceID: item?.ECameraDeviceID,
          ECameraChannelID: item?.ECameraChannelID,
          ECameraPresetIndex: item?.ECameraPresetIndex,
          RecordVideoStartTime: item?.RecordVideoStartTime,
          RecordVideoEndTime: item?.RecordVideoEndTime,
          RecordVideoFileNames: item?.RecordVideoFileNames,
        })
      })
      message.info({ content: '输出到EXCEL中，请稍等。。。', key: '1', duration: 5 })
      exportExcel(Data, excelname, titleArr, 'sheetName')
    }
    function exportExcel(json, name, titleArr, sheetName) {
      let data = []
      json.forEach((item) => {
        data.push(Object.values(item))
      })
      data.splice(0, 0, titleArr)
      const ws = XLSX.utils.aoa_to_sheet(data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, sheetName)
      XLSX.writeFile(wb, `${name}.xlsx`)
      message.success({ content: '输出到EXCEL完成!', key: '1' })
    }
    return {
      register,
      loading,
      handleShow,
      closeModal,
      pagination,
      columns,
      options,
      handleResizeColumn: (w, col) => {
        col.width = w
      },
      dayjs,
      handleChange,
      titlesz,
      timeValue,
      qdclick,
      Tabledata,
      DoloadVideo,
      videoSrc,
      aLoad,
      VideoPlay,
      Showvideo,
      ModalTitle,
      GetHisdate,
      GetHisdateSerch,
      DateKey,
      checkedEndTime,
      scclick,
      IShowCX,
    }
  },
})
</script>

<template style="min-width: 720px">
  <BasicModal
    v-bind="$attrs"
    :title="ModalTitle"
    width="95%"
    :min-height="600"
    size="small"
    wrap-class-name="DefaultModal"
    @register="register"
    @visible-change="handleShow"
  >
    <div style="width:100%;height:600px;display:flex">
      <div style="width:70%; border-right: 2px solid black;">
        <div style="width:100%;height:20%;display:flex;align-items: center">
          <DateChangeCompoent :key="DateKey" :IShowCX="IShowCX" style="width:70%;height:100%;margin-left:1%" @get-hisdate="GetHisdate" @get-hisdate-serch="GetHisdateSerch" />
          <a-checkbox v-model:checked="checkedEndTime">
            是否使用结束时间
          </a-checkbox>
        </div>
        <a-divider dashed style="height:1px;margin-top:1%" />
        <div ref="aLoad" style="width:100%;height:70%">
          <a-table
            :columns="columns"
            :data-source="Tabledata"
            bordered
            size="small"
            :scroll="{ y: 350 }"
            :pagination="pagination"
            class="DefaultTable"
            @resize-column="handleResizeColumn"
            @change="handleChange"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.dataIndex === 'RecordVideoFileNames'">
                <a-select v-model:value="record.RecordVideoFileNames">
                  <a-select-option
                    v-for="option in record.FileNames"
                    :key="option"
                    :value="option"
                  >
                    {{ option }}
                  </a-select-option>
                </a-select>
              </template>
              <template v-if="column.key === 'operation'">
                <!-- <a @click="DoloadVideo(record)">下载</a> -->
                <a @click="DoloadVideo($event, record)">下载</a>
                <a-divider type="vertical" />
                <a @click="VideoPlay(record)">播放</a>
              </template>
            </template>
          </a-table>
        </div>
      </div>
      <div style="width:30%;flex-direction: column;display: flex;align-items: center;">
        <div style="color:#40aeff">
          视频显示区
        </div>
        <div style="border:1px solid #40aeff;height: 100%;width: 100%;display:flex;align-items: center;">
          <div v-show="Showvideo" id="video" />
        </div>
      </div>
    </div>
    <template #footer>
      <a-button type="primary" :disabled="Tabledata.length == 0" @click="scclick()">
        输出到EXCEL
      </a-button>
    </template>
  </BasicModal>
</template>

<style scoped></style>
