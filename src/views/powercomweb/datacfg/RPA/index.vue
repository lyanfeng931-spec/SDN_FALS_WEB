<script lang="ts" setup>
import type { FormInstance } from 'ant-design-vue/es/form'
import type { RPAInfo } from '@/api/sys/RPAcfg/type'
import { DeleteOutlined, PlayCircleOutlined } from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'
import { onMounted, reactive, ref } from 'vue'
import {
  addPatrolInspectionInfo,
  delPatrolInspectionInfo,
  editPatrolInspectionInfo,
  enablePatrolInspectionInfo,
  getPatrolInspectionInfos,
  manualPatrolInspectionInfo,
} from '@/api/sys/RPAcfg/Rpacfg'
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModal } from '@/components/Modal'
import RPAInfoComp from './components/RPAInfo.vue'

defineOptions({ name: 'Rpa' })

const DataSetID = localStorage.getItem('DataSetID')
const rpaList = ref<RPAInfo[]>([])
const selectedKeys = ref<string[]>([])
const selectedNode = ref<RPAInfo>()
async function getTreeData() {
  try {
    const { result } = await getPatrolInspectionInfos({ HaveHisFile: false })
    rpaList.value = result
  } catch (err) {
    ErrorHandle(err)
  }
}

function setSelectedNode(node: RPAInfo) {
  selectedNode.value = node ?? undefined
  selectedKeys.value = node ? [node.PatrolInspectionID] : []
}

onMounted(async () => {
  await getTreeData()
  setSelectedNode(rpaList.value[0])
})

async function handleDelete(data: RPAInfo) {
  Modal.confirm({
    title: '是否要删除当前巡检?',
    class: 'tips-modal',
    onOk: async () => {
      try {
        await delPatrolInspectionInfo({ DataSetID, PatrolInspectionID: data.PatrolInspectionID })
        await getTreeData()
        setSelectedNode(rpaList.value?.[0])
        message.success('删除成功')
      }
      catch (err) {
        ErrorHandle(err)
      }
    },
  })
}

async function handleToggleEnable(data: RPAInfo) {
  try {
    await enablePatrolInspectionInfo({
      DataSetID,
      PatrolInspectionID: data.PatrolInspectionID,
      PatrolInspectionEnable: data.PatrolInspectionEnable,
    })
    await getTreeData()
    message.success('操作成功')
  }
  catch (err) {
    ErrorHandle(err)
  }
}

const modalTitle = ref('')
const visible = ref(false)
let count = 0
let stopPolling = false

async function manualInspection(data: RPAInfo) {
  try {
    stopPolling = false // ✅ 每次新任务重置
    count = 0
    modalTitle.value = ''

    const param = {
      DataSetID,
      PatrolInspectionID: data.PatrolInspectionID,
    }

    const { result } = await manualPatrolInspectionInfo(param)

    if (result.ManualPatrolInspectionProgress === 'EMP_Ready') {
      modalTitle.value = result.ProgressMessage
      await pollSDRunRpaResult(result.TaskUUID)
    }
  } catch (err) {
    modalTitle.value = ''
    ErrorHandle(err)
  }
}

async function pollSDRunRpaResult(TaskUUID: string) {
  if (stopPolling) return

  count++
  if (count > 1000) {
    visible.value = false
    return
  }

  try {
    const { result } = await manualPatrolInspectionInfo({ TaskUUID })
    modalTitle.value = result.ProgressMessage

    switch (result.ManualPatrolInspectionProgress) {
      case 'EMP_Ready':
      case 'EMP_Start':
        visible.value = true
        await delay(5000)
        await pollSDRunRpaResult(result.TaskUUID)
        break

      case 'EMP_Over':
        visible.value = false
        message.info(result.ProgressMessage)
        break
    }
  } catch (err) {
    stopPolling = true // ✅ 遇到错误自动停止
    modalTitle.value = ''
    visible.value = false
    ErrorHandle(err)
  }
}

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function handleClose() {
  stopPolling = true
  visible.value = false
}

const [register, { openModal, closeModal }] = useModal()
const formRef = ref<FormInstance>()
const addPayload = reactive({
  PatrolInspectionName: '',
  Description: '',
  PatrolInspectionEnable: false,
})
const addLoading = ref(false)
async function handleAdd() {
  try {
    await formRef.value?.validate()
    if (rpaList.value.some(item => item.PatrolInspectionName === addPayload.PatrolInspectionName)) {
      message.error('巡检名称重复')
      return
    }
    addLoading.value = true
    const { result } = await addPatrolInspectionInfo({
      ...addPayload,
      DataSetID,
      PatrolInspectionCycleInfo: {
        CycleType: 'Day',
        CycleTimeDayInfos: [{ CycleTime: '00:00' }],
      },
      PIRelationIDInfos: [],
      PIFunRelationInfos: [],
    })
    await getTreeData()
    setSelectedNode(rpaList.value.find(item => item.PatrolInspectionID === result.PatrolInspectionID)!)
    message.success('添加成功')
    closeModal()
    Object.assign(addPayload, {
      PatrolInspectionName: '',
      Description: '',
      PatrolInspectionEnable: false,
    })
  } catch (err) {
    ErrorHandle(err)
  } finally {
    addLoading.value = false
  }
}

async function handleEdit(payload: any) {
  if (rpaList.value.some(item => item.PatrolInspectionName === payload.PatrolInspectionName && item.PatrolInspectionID !== payload.PatrolInspectionID)) {
    message.error('巡检名称重复')
    return
  }
  try {
    await editPatrolInspectionInfo(payload)
    await getTreeData()
    message.success('保存成功')
  } catch (err) {
    ErrorHandle(err)
  }
}

const handler = {
  toggleEnable: handleToggleEnable,
  edit: handleEdit,
}
</script>

<template>
  <div class="w-full min-w-1340px min-h-742px bg-[#0a264c] flex overflow-hidden" style="height: calc(100vh - 80px)">
    <div class="w-[13%] border-r border-color-[#333] tree-box h-full">
      <a-button type="primary" class="w-full" @click="openModal">添加巡检</a-button>
      <ul class="w-full overflow-auto h-full scrollbar-hide py-2">
        <li
          v-for="node in rpaList"
          :key="node.PatrolInspectionID"
          class="w-full p-1 cursor-pointer flex justify-between items-center gap-2"
          :class="[selectedKeys[0] === node.PatrolInspectionID ? 'bg-blue-500 text-white' : 'text-gray-300 hover:text-white']"
        >
          <p
            :title="node.PatrolInspectionName"
            class="truncate m-0 flex-grow"
            @click="setSelectedNode(node)"
          >
            {{ node.PatrolInspectionName }}
          </p>

          <div
            v-show="selectedKeys[0] === node.PatrolInspectionID"
            class="icon-box flex gap-2 flex-shrink-0"
          >
            <a-tooltip title="手动巡检"><PlayCircleOutlined @click="manualInspection(node)" /></a-tooltip>
            <a-tooltip title="删除"><DeleteOutlined @click="handleDelete(node)" /></a-tooltip>
          </div>
        </li>
      </ul>
    </div>
    <RPAInfoComp v-if="selectedNode" :selected-node="selectedNode" :handler="handler" />

    <a-modal
      v-model:visible="visible"
      :title="modalTitle"
      :centered="true"
      :closable="false"
      wrap-class-name="DefaultModal"
      @cancel="handleClose"
    >
      <div class="container">
        <div v-for="i in 8" :key="i" class="dot" />
      </div>
      <template #footer />
    </a-modal>

    <BasicModal
      v-bind="$attrs"
      title="添加巡检"
      ok-text="确定"
      cancel-text="取消"
      wrap-class-name="DefaultModal"
      :can-fullscreen="false"
      :confirm-loading="addLoading"
      @register="register"
      @ok="handleAdd"
    >
      <a-form ref="formRef" :model="addPayload" :label-col="{ span: 5 }" style="padding-top: 12px" @finish="handleAdd">
        <a-form-item label="巡检名称" name="PatrolInspectionName" :rules="[{ required: true, message: '请输入巡检名称' }]">
          <a-input v-model:value="addPayload.PatrolInspectionName" placeholder="请输入" style="width: 350px" />
        </a-form-item>
        <a-form-item label="巡检说明">
          <a-input v-model:value="addPayload.Description" placeholder="请输入" style="width: 350px" />
        </a-form-item>
        <a-form-item label="启用">
          <a-checkbox v-model:checked="addPayload.PatrolInspectionEnable" />
        </a-form-item>
        <a-form-item :wrapper-col="{ offset: 8, span: 16 }" style="display: none">
          <a-button type="primary" html-type="submit">Submit</a-button>
        </a-form-item>
      </a-form>
    </BasicModal>
  </div>
</template>

<style scoped lang="less">
.tree-box {
  flex-shrink: 0;

  :deep(.ant-tree-switcher) {
    width: 0;
  }
}

.container {
  position: relative;
  width: 100%;  /* 容器宽度 */
  height: 50px;  /* 容器高度 */

  .dot {
    position: absolute;
    top: 50%;
    left: 0;
    width: 15px;
    height: 25px;
    background-color: rgb(64, 174, 255);
    transform: translateY(-50%);
    animation: move 3s linear infinite; /* 设置动画效果，延长持续时间 */
  }

  .loop(@i) when (@i > 0) {
    .dot:nth-child(@{i}) {
      animation-delay: (@i - 1) * 0.2s;
    }

    .loop(@i - 1)
  }

  .loop(9)
}

@keyframes move {
  0% {
    left: 0;
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    left: 100%; /* 圆点从左到右移动 */
    opacity: 0;
  }
}
</style>
