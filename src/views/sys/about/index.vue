<script lang="ts" setup>
import type { TableColumnsType } from 'ant-design-vue'
import type { DescItem } from '@/components/Description/index'
import { computed, onMounted, ref } from 'vue'
import { getApplicationInfo, getEcamerafApplicationInfo, getEconfApplicationInfo, getEcuApplicationInfo, getEpolicyfApplicationInfo, getEuserApplicationInfo } from '@/api/sys/ApplicationInfo/ApplicationInfo'
import { ErrorHandle } from '@/common/common'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import { Icon } from '@/components/Icon'
import { BasicModal } from '@/components/Modal'
import { useSystemStore } from '@/store/modules/system'

const SjKeysl = SjKey()
SjKeysl.$onAction(({ name, args }) => {
  if (name == 'setECONFCONSTATE' && args.length == 1) {
    setTimeout(() => {
      data1.value[2].WsConState = SjKeysl.getECONFCONSTATE
    }, 100)
  }
  if (name == 'setAMSCONSTATE' && args.length == 1) {
    setTimeout(() => {
      data1.value[1].WsConState = SjKeysl.getAMSCONSTATE
    }, 100)
  }
})
const { pkg, lastBuildTime } = __APP_INFO__
const { dependencies, devDependencies } = pkg
const schema: DescItem[] = []
const devSchema: DescItem[] = []
let xhr = new XMLHttpRequest()
xhr.open('GET', './ChangeLog.txt', true)
xhr.send(null)
xhr.onreadystatechange = function () {
  if (xhr.status === 200 && xhr.readyState === 4) {
    AppChangeLogInfo.value = xhr.responseText.split('\n')
    AppChangeLogInfo.value.splice(2, 0, `编译时间:${lastBuildTime}`)
    data1.value[0] = {
      AppName: 'Web',
      AppBuildTime: lastBuildTime,
      AppInfo: true,
      WsConState: '无',
      ServerConState: '连接成功',
      AppVersion: AppChangeLogInfo.value[1].replace('程序版本:', '').trim() || '',
      show: true,
    }
  }
}
Object.keys(dependencies).forEach((key) => {
  schema.push({ field: key, label: key })
})

Object.keys(devDependencies).forEach((key) => {
  devSchema.push({ field: key, label: key })
})

const columns1 = ref<TableColumnsType>([
  {
    title: '服务名称',
    dataIndex: 'AppName',
    width: 60,
    fixed: 'left',
    ellipsis: true,
    resizable: true,
    align: 'left',
  },
  {
    title: '服务状态',
    dataIndex: 'ServerConState',
    width: 50,
    fixed: 'left',
    ellipsis: true,
    resizable: true,
    align: 'left',
  },
  {
    title: 'Ws连接状态',
    dataIndex: 'WsConState',
    width: 60,
    fixed: 'left',
    ellipsis: true,
    resizable: true,
    align: 'left',
  },
  {
    title: '版本号',
    dataIndex: 'AppVersion',
    width: 60,
    fixed: 'left',
    ellipsis: true,
    resizable: true,
    align: 'left',
  },
  {
    title: '编译时间',
    dataIndex: 'AppBuildTime',
    width: 60,
    fixed: 'left',
    ellipsis: true,
    resizable: true,
    align: 'left',
  },
])
const systemStore = useSystemStore()

const { IsUseRPA, IsUseEpolicy, IsUseVideo } = systemStore.serviceConfig
const data1 = ref([
  {
    AppName: 'Web',
    AppVersion: '',
    AppBuildTime: lastBuildTime,
    AppInfo: true,
    WsConState: '无',
    ServerConState: '连接成功',
    show: true,
  },
  {
    AppName: '采集管理(ECollectionManager_win)',
    AppVersion: '获取失败',
    AppBuildTime: '获取失败',
    AppInfo: false,
    Info: [],
    WsConState: '连接失败',
    ServerConState: '连接失败',
    show: true,
  },
  {
    AppName: '配置管理(EConfigManager_win)',
    AppVersion: '获取失败',
    AppBuildTime: '获取失败',
    AppInfo: false,
    Info: [],
    WsConState: '连接失败',
    ServerConState: '连接失败',
    show: true,
  },
  {
    AppName: '视频管理(ECameraManager_win)',
    AppVersion: '获取失败',
    AppBuildTime: '获取失败',
    AppInfo: false,
    Info: [],
    WsConState: '无',
    ServerConState: '连接失败',
    show: IsUseVideo,
  },
  {
    AppName: '用户管理(EUserManager_win)',
    AppVersion: '获取失败',
    AppBuildTime: '获取失败',
    AppInfo: false,
    Info: [],
    WsConState: '无',
    ServerConState: '连接失败',
    show: true,
  },
  {
    AppName: '策略管理(EPolicyManager_win)',
    AppVersion: '获取失败',
    AppBuildTime: '获取失败',
    AppInfo: false,
    Info: [],
    WsConState: '无',
    ServerConState: '连接失败',
    show: IsUseEpolicy,
  },
  {
    AppName: '自动巡检管理(EAutoPIManager_win)',
    AppVersion: '获取失败',
    AppBuildTime: '获取失败',
    AppInfo: false,
    Info: [],
    WsConState: '无',
    ServerConState: '连接失败',
    show: IsUseRPA,
  },
])

const tableData = computed(() => data1.value.filter(item => item.show))

onMounted(async () => {
  GetEcuApplicationInfo()// 1
  GetEconfApplicationInfo()// 2
  GetEcameraApplicationInfo()// 3
  GetEuserApplicationInfo()// 4
  GetEpolicyApplicationInfo()// 5
  GetApplicationInfo()// 6
})
const RecordTable = ref('') as any
const rightClick = computed(() => (record) => {
  return {
    onContextmenu: (event) => {
      RecordTable.value = record
    },
    onClick: () => {
      RecordTable.value = record
    },
  }
})
async function GetEcuApplicationInfo() {
  try {
    const { result } = await getEcuApplicationInfo()
    data1.value[1] = {
      AppName: result.AppName,
      AppVersion: result.AppVersion,
      AppBuildTime: `${result.AppBuildData} ${result.AppBuildTime}`,
      AppInfo: true,
      Info: result,
      WsConState: '无',
      ServerConState: '连接成功',
      show: true,
    }
  }
  catch (err) {
    data1.value[1].ServerConState = '连接失败'
    data1.value[1].WsConState = '连接失败'
    data1.value[1].AppVersion = '获取失败'
    data1.value[1].AppBuildTime = '获取失败'
    ErrorHandle(err)
  }
  setTimeout(() => {
    data1.value[1].WsConState = SjKeysl.getAMSCONSTATE
  }, 100)
}
async function GetEconfApplicationInfo() {
  try {
    const { result } = await getEconfApplicationInfo()
    data1.value[2] = {
      AppName: result.AppName,
      AppVersion: result.AppVersion,
      AppBuildTime: `${result.AppBuildData} ${result.AppBuildTime}`,
      AppInfo: true,
      Info: result,
      WsConState: '无',
      ServerConState: '连接成功',
      show: true,
    }
  }
  catch (err) {
    data1.value[2].ServerConState = '连接失败'
    data1.value[2].WsConState = '连接失败'
    data1.value[2].AppVersion = '获取失败'
    data1.value[2].AppBuildTime = '获取失败'
    ErrorHandle(err)
  }
  setTimeout(() => {
    data1.value[2].WsConState = SjKeysl.getECONFCONSTATE
  }, 100)
}
async function GetEcameraApplicationInfo() {
  try {
    const { result } = await getEcamerafApplicationInfo()
    data1.value[3] = {
      AppName: result.AppName,
      AppVersion: result.AppVersion,
      AppBuildTime: `${result.AppBuildData} ${result.AppBuildTime}`,
      AppInfo: true,
      Info: result,
      WsConState: '无',
      ServerConState: '连接成功',
      show: IsUseVideo,
    }
  }
  catch (err) {
    ErrorHandle(err)
    data1.value[3].ServerConState = '连接失败'
    data1.value[3].AppVersion = '获取失败'
    data1.value[3].AppBuildTime = '获取失败'
  }
}
async function GetEuserApplicationInfo() {
  try {
    const { result } = await getEuserApplicationInfo()
    data1.value[4] = {
      AppName: result.AppName,
      AppVersion: result.AppVersion,
      AppBuildTime: `${result.AppBuildData} ${result.AppBuildTime}`,
      AppInfo: true,
      Info: result,
      WsConState: '无',
      ServerConState: '连接成功',
      show: true,
    }
  }
  catch (err) {
    data1.value[4].ServerConState = '连接失败'
    data1.value[4].AppVersion = '获取失败'
    data1.value[4].AppBuildTime = '获取失败'
    ErrorHandle(err)
  }
}
async function GetEpolicyApplicationInfo() {
  try {
    const { result } = await getEpolicyfApplicationInfo()
    data1.value[5] = {
      AppName: result.AppName,
      AppVersion: result.AppVersion,
      AppBuildTime: `${result.AppBuildData} ${result.AppBuildTime}`,
      AppInfo: true,
      Info: result,
      WsConState: '无',
      ServerConState: '连接成功',
      show: IsUseEpolicy,
    }
  }
  catch (err) {
    data1.value[5].ServerConState = '连接失败'
    data1.value[5].AppVersion = '获取失败'
    data1.value[5].AppBuildTime = '获取失败'
    ErrorHandle(err)
  }
}
async function GetApplicationInfo() {
  try {
    const { result } = await getApplicationInfo()
    data1.value[6] = {
      AppName: result.AppName,
      AppVersion: result.AppVersion,
      AppBuildTime: `${result.AppBuildData} ${result.AppBuildTime}`,
      AppInfo: true,
      Info: result,
      WsConState: '无',
      ServerConState: '连接成功',
      show: IsUseRPA,
    }
  }
  catch (err) {
    data1.value[6].ServerConState = '连接失败'
    data1.value[6].AppVersion = '获取失败'
    data1.value[6].AppBuildTime = '获取失败'
    ErrorHandle(err)
  }
}
const AppKyes = ref ([
  ['AppName', '应用程序名称'],
  ['AppVersion', '应用程序版本'],
  ['AppBuildData', '应用构建日期'],
  ['AppBuildTime', '应用构建时间'],
  ['AppCompanyName', '应用开发公司名称'],
  ['AppChangeLog', '修改日志'],
  ['AppProcessImageFileName', '应用程序进程映像文件名'],
  ['ApiServicePort', 'API 服务端口'],
  ['CurrentProcessID', '当前进程 ID'],
  ['SystemHandleCount', '系统句柄数量'],
  ['SystemProcesses', '系统进程数量'],
  ['SystemThreads', '系统线程数量'],
  ['ProcessorIdleTime', '处理器空闲时间'],
  ['ProcessorInterruptTime', '处理器中断时间'],
  ['ProcessorPrivilegedTime', '处理器内核模式时间'],
  ['ProcessorProcessorTime', '处理器总时间'],
  ['ProcessorUserTime', '处理器用户模式时间'],
  ['MemoryCommittedBytes', '已提交的内存字节数'],
  ['MemoryCommitLimit', '内存提交限制'],
  ['MemoryAvailableBytes', '可用内存字节数'],
  ['MemoryCommittedBytesInUse', '已用提交内存的百分比'],
  ['ProcessPrivilegedTime', '进程内核模式时间'],
  ['ProcessProcessorTime', '进程处理器时间'],
  ['ProcessUserTime', '进程用户模式时间'],
  ['ProcessElapsedTime', '进程运行时间'],
  ['ProcessHandleCount', '进程句柄数'],
  ['ProcessThreadCount', '进程线程数'],
  ['ProcessWorkingSet', '进程工作集（内存使用量）'],
  ['ProcessWorkingSetPrivate', '进程私有工作集（内存使用量）'],
  ['ProcessWorkingSetPeak', '进程工作集峰值'],
  ['DiskSpaceFreeBytesAvailableToCaller', '调用者可用的磁盘空间字节数'],
  ['DiskSpaceTotalNumberOfBytes', '磁盘总字节数'],
  ['DiskSpaceTotalNumberOfFreeBytes', '磁盘总可用字节数'],

])
const IshowModal = ref(false)
const IshowAppChangeLogModal = ref(false)
const AppChangeLogInfo = ref([]) as any
function Threshold() {
  if (RecordTable.value.AppName.includes('ECollectionManager_win')) {
    GetEcuApplicationInfo()// 1
    RecordTable.value = data1.value[1]
    IshowModal.value = true
  }
  else if (RecordTable.value.AppName.includes('EConfigManager_win')) {
    GetEconfApplicationInfo()// 2
    RecordTable.value = data1.value[2]
    IshowModal.value = true
  }
  else if (RecordTable.value.AppName.includes('ECameraManager_win')) {
    GetEcameraApplicationInfo()// 3
    RecordTable.value = data1.value[3]
    IshowModal.value = true
  }
  else if (RecordTable.value.AppName.includes('EUserManager_win')) {
    GetEuserApplicationInfo()// 4
    RecordTable.value = data1.value[4]
    IshowModal.value = true
  }
  else if (RecordTable.value.AppName.includes('EPolicyManager_win')) {
    GetEpolicyApplicationInfo()// 5
    RecordTable.value = data1.value[5]
    IshowModal.value = true
  }
  else if (RecordTable.value.AppName.includes('EAutoPIManager_win')) {
    GetApplicationInfo()// 6
    RecordTable.value = data1.value[6]
    IshowModal.value = true
  }
  else {
    // AppChangeLogInfo.value =[
    //   "程序名称:Web监控系统",
    //   "程序版本:1.0.0.3",
    //   `编译时间:${lastBuildTime}`,
    //   "公司名称:保定毅格通信自动化有限公司"

    // ]
    IshowAppChangeLogModal.value = true
  }
}
function handleResizeColumn(w, col) {
  col.width = w
}
function ShowAppChangeLog(info) {
  IshowAppChangeLogModal.value = true
  AppChangeLogInfo.value = (info.split('\n')).filter(item => item !== '')
}
</script>

<template>
  <div style="overflow: hidden;height:100%">
    <div style="width:100%;height:95%">
      <a-dropdown :trigger="['contextmenu']">
        <div>
          <a-table
            :columns="columns1"
            :data-source="tableData"
            :pagination="false"
            size="small"
            bordered
            class="DefaultTable"
            :custom-row="rightClick"
            @resize-column="handleResizeColumn"
          />
        </div>
        <template #overlay>
          <a-menu v-if="RecordTable.AppInfo">
            <a-menu-item @click="Threshold">
              <template #icon>
                <Icon icon="详细信息|svg" />
              </template>服务信息
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
    <div style="position: absolute; bottom: 0; right: 0; width: 100%; height: 5%; display: flex; align-items: center; justify-content: flex-end; padding-right: 20px;">
      <span style="width: 42%;" />
      <span style="width: 42%;" />
      <span style="white-space: nowrap;">© 2024 保定市毅格通信自动化有限公司 版权所有</span>
    </div>
    <BasicModal
      v-model:visible="IshowModal"
      title="服务信息"
      :can-fullscreen="false"
      :use-wrapper="true"
      :centered="true"
      wrap-class-name="DefaultModal"
      :show-cancel-btn="false"
      :show-ok-btn="false"
      width="45%"
      :min-height="200"
      :z-index="100"
    >
      <div style="width:100%;height:600px;max-height:600px;overflow-y: auto;">
        <div style="display:flex;flex-direction: column;justify-content: center;align-items: center;">
          <div v-for="(item, index) in AppKyes" :key="index" style="display:flex;align-items:center;margin-top:2px;width:95%;margin-left:5%">
            <template v-if="index !== 5">
              <div style="width:200px">
                {{ item[1] }}
              </div>
              <div style="margin-left:5%">
                {{ RecordTable.Info[item[0]] }}
              </div>
            </template>
            <template v-else>
              <div style="width:200px">
                {{ item[1] }}
              </div>
              <a-button style="margin-left:5%;height:22px;font-size:11px" type="primary" @click="ShowAppChangeLog(RecordTable.Info[item[0]])">
                详细日志
              </a-button>
              <!-- <div style="margin-left:5%">{{RecordTable.Info[item[0]]}}</div> -->
            </template>
          </div>
        </div>
      </div>
    </BasicModal>
    <BasicModal
      v-model:visible="IshowAppChangeLogModal"
      title="日志信息"
      :can-fullscreen="false"
      :use-wrapper="true"
      centered="true"
      wrap-class-name="DefaultModal"
      :show-cancel-btn="false"
      :show-ok-btn="false"
      width="35%"
      :min-height="250"
      :z-index="200"
    >
      <div style="width:100%;height:600px;max-height:600px;overflow-y: auto;">
        <div style="display:flex;flex-direction: column;">
          <div v-for="(item, index) in AppChangeLogInfo" :key="index">
            {{ item }}
          </div>
        </div>
      </div>
    </BasicModal>
  </div>
</template>
