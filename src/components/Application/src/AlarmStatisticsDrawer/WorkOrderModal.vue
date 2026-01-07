<script setup lang="ts">
import type { FormInstance, UploadChangeParam, UploadFile } from 'ant-design-vue'
import type { Rule } from 'ant-design-vue/es/form'
import type { Dayjs } from 'dayjs'
import type { UnwrapRef } from 'vue'
import type { RowVO } from './types'
import type { WorkOrderUser } from '@/api/workOrder/workOrder'
import { message } from 'ant-design-vue'
import axios from 'axios'
import dayjs from 'dayjs'
import { computed, reactive, ref } from 'vue'
import { createWorkOrder, fetchUsers, send, uploadAttachment, workOrderLogin } from '@/api/workOrder/workOrder'
import { BasicModal, useModalInner } from '@/components/Modal'
import { formatName } from './shared'
// import dayjs from 'dayjs'; // 【移除】不再需要 dayjs

type WorkOrderStatus = 'ecby459ygwu' | 'x9lfh1l2rx6' | 't449j867egf' | 'wlfzlqe4uze'

interface FormState {
  serialNumber: string
  name: string
  notes: string
  site: string
  device: string
  description: string
  attachment: Nullable<UploadFile>
  initiator: Nullable<string>
  recipient: Nullable<string>
  status: WorkOrderStatus
  startTime: Nullable<Dayjs>
  requiredTime: Nullable<Dayjs>
}

const props = defineProps<{
  data: RowVO
}>()
const [register, { closeModal }] = useModalInner()

// --- ⚙️ 配置区域 ---
// const NOCOBASE_API_URL = 'http://localhost:13000/api'
const NOCOBASE_LOGIN_CREDENTIALS = {
  email: 'api@yige.com',
  password: 'api',
}
const apiToken = ref('')

// --- 工单对话框 ---
const isSubmitting = ref(false)
const users = ref<WorkOrderUser[]>([])
// 【新增】为表单增加 startTime 和 requiredTime 属性
const workOrderForm: UnwrapRef<FormState> = reactive({
  serialNumber: '',
  name: '',
  notes: '',
  site: '',
  device: '',
  description: '',
  attachment: null,
  initiator: null,
  recipient: null,
  status: 'ecby459ygwu',
  startTime: dayjs(),
  requiredTime: null,
})

const rules: Recordable<Rule[]> = {
  serialNumber: [{ message: '编号不能为空', required: true, trigger: 'blur' }],
  name: [{ message: '名称不能为空', required: true, trigger: 'blur' }],
  status: [{ message: '工单状态不能为空', required: true, trigger: 'blur' }],
  initiator: [{ message: '发起人不能为空', required: true, trigger: 'blur' }],
  recipient: [{ message: '接收人不能为空', required: true, trigger: 'blur' }],
}

// 自动登录并获取 Token
const loginAndGetToken = async () => {
  if (apiToken.value) return true
  message.loading({ content: '正在连接 NocoBase...', key: 'login' })
  try {
    const { data } = await workOrderLogin({ email: NOCOBASE_LOGIN_CREDENTIALS.email, password: NOCOBASE_LOGIN_CREDENTIALS.password })
    if (data?.token) {
      apiToken.value = data.token
      message.success({
        content: '连接 NocoBase 成功！',
        key: 'login',
        duration: 2,
      })
      return true
    }
  } catch (error: any) {
    message.error({
      content: 'NocoBase 自动登录失败，请检查配置和网络！',
      key: 'login',
      duration: 3,
    })
    console.error('Login failed:', error.response?.data || error)
    return false
  }
}

const token = computed(() => `Bearer ${apiToken.value}`)

// 获取 NocoBase 用户列表
const fetchNocoBaseUsers = async () => {
  try {
    const { data } = await fetchUsers(token.value)
    users.value = data
  } catch (error: any) {
    message.error('获取 NocoBase 用户列表失败！')
    console.error('Fetch users failed:', error.response?.data || error)
  }
}

// 打开创建工单对话框
const handleVisibleChange = async (visible: boolean) => {
  if (visible) {
    const loggedIn = await loginAndGetToken()
    if (!loggedIn) return

    if (users.value.length === 0) {
      await fetchNocoBaseUsers()
    }

    // 自动填充表单
    workOrderForm.serialNumber = `GD${Date.now()}`
    workOrderForm.name = `${formatName({ row: props.data })}告警`
    workOrderForm.site = props.data.TreeNodeBaseInfos.at(-2)?.TreeNodeName ?? ''
    workOrderForm.device = props.data.TreeNodeBaseInfos.at(-1)?.TreeNodeName ?? ''
    workOrderForm.description = `告警点位: ${formatName({ row: props.data })}, 告警值: ${props.data.QuantityValueString}, 告警类型: ${props.data.QuantityStateString}`
    workOrderForm.startTime = dayjs()
  }
}

const handleFileChange = ({ file }: UploadChangeParam) => {
  workOrderForm.attachment = file
}

// =========================================================================================
// --- ✨ 新增的“发送通知”功能 ---
// =========================================================================================
// =========================================================================================
// --- ✨ 修正后的“发送通知”功能 ---
// =========================================================================================
const sendNotification = async (recipientId: number, title: string, content: string) => {
  if (!recipientId) return

  // 【重要修正】从你的 NocoBase 后台“通知管理”页面，复制完整的“渠道标识”
  // 它看起来像 's_68iukqxw3...' 这样的字符串。
  const NOTIFICATION_CHANNEL_ID = 's_68vkqaw3uwf' // <--- 在这里替换成你的完整渠道标识

  try {
    // 【修正2】Payload 不再需要 `values` 包装，并且移除了 `type` 字段，
    // 因为渠道本身已经定义了类型（站内信）。
    const payload = {
      title,
      content,
      // 接收人资讯依然使用 { connect: ID } 的格式
      to: {
        connect: recipientId,
      },
    }

    // 【修正1】API 端点现在指向特定渠道的 `:send` 动作
    await send(NOTIFICATION_CHANNEL_ID, token.value, payload)
  } catch (error: any) {
    console.error('【侦错】发送通知失败:', error)
    if (error.response) {
      console.error(
        '【侦错】发送通知失败，服务器返回:',
        JSON.stringify(error.response.data, null, 2),
      )
    }
    // 不向使用者显示错误，因为这是背景任务。
  }
}
const formRef = ref<FormInstance>()
// 提交工单
const submitWorkOrder = async () => {
  formRef.value?.validate().then(async () => {
    isSubmitting.value = true
    try {
      let attachmentId = null
      if (workOrderForm.attachment) {
        const formData = new FormData()
        formData.append('file', workOrderForm.attachment as any)
        const { data } = await uploadAttachment(token.value, { file: workOrderForm.attachment })
        attachmentId = (data as any).data.id
      }

      // 完整的 payload
      const payload = {
        f_mfnwttkqg9f: workOrderForm.serialNumber,
        f_bonmfpq4c0i: workOrderForm.name,
        f_5mfq7ymtiad: workOrderForm.notes,
        f_n00r2x44lgb: workOrderForm.site,
        f_00kr85zeemm: workOrderForm.device,
        f_d8h8y8c717z: workOrderForm.description,
        f_09ikpi1d4e3: attachmentId,
        f_s9bbc3v8b1h: workOrderForm.status,
        f_qn337czd2us: workOrderForm.initiator,
        f_i3jkylzw6pr: workOrderForm.recipient,

        // 【修正】处理原生 input 的日期时间字串
        f_qmx3m9pqu2j: workOrderForm.startTime
          ? workOrderForm.startTime.toISOString()
          : null,
        f_tu7ss8jkarq: workOrderForm.requiredTime
          ? workOrderForm.requiredTime.toISOString()
          : null,
      }

      console.log('【侦错】准备提交到 NocoBase 的工单数据 (Payload):', JSON.stringify(payload, null, 2))

      const workOrderCollectionName = 't_yks5d88cu2w'

      const response = await createWorkOrder(workOrderCollectionName, token.value, payload)

      console.log('【侦错】NocoBase 服务器成功响应:', response.data)

      message.success('工单创建成功！')
      closeModal()
      // Find the recipient user object to get their ID
      // const recipientUser = users.value.find(
      //   u => u.username === workOrderForm.recipient,
      // )
      // console.log('【侦错】找到的用户:', recipientUser)
      // if (recipientUser) {
      //   const notificationTitle = `新工单提醒：${workOrderForm.name}`
      //   const notificationContent = `您有一个新的工单待处理，编号为：${workOrderForm.serialNumber}。`
      //   await sendNotification(
      //     recipientUser.id,
      //     notificationTitle,
      //     notificationContent,
      //   )
      // }
    } catch (error: any) {
      console.error('【侦错】创建工单时发生错误:', error)
      if (error.response) {
        console.error(
          '【侦错】服务器返回的错误详情:',
          JSON.stringify(error.response.data, null, 2),
        )
      }
      message.error('创建工单失败，请按 F12 打开控制台查看错误详情！')
    } finally {
      isSubmitting.value = false
    }
  })
}

const filterUserOption = (input: string, option: any) => {
  return option.value.toLowerCase().includes(input.toLowerCase())
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="创建工单"
    width="60%"
    wrap-class-name="DefaultModal"
    :confirm-loading="isSubmitting"
    ok-text="添加"
    :can-fullscreen="false"
    cancel-text="取消"
    @register="register"
    @ok="submitWorkOrder"
    @visible-change="handleVisibleChange"
  >
    <a-form
      ref="formRef"
      :model="workOrderForm"
      :rules="rules"
      :label-col="{ span: 4 }"
      :wrapper-col="{ span: 18 }"
      style="margin-top: 24px"
    >
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="编号" name="serialNumber">
            <a-input
              v-model:value="workOrderForm.serialNumber"
              placeholder="请填写工单编号"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="名称" name="name">
            <a-input v-model:value="workOrderForm.name" />
          </a-form-item>
        </a-col>
      </a-row>
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="工单状态" name="status">
            <a-select v-model:value="workOrderForm.status" placeholder="请选择工单状态">
              <a-select-option value="ecby459ygwu">工单发起</a-select-option>
              <a-select-option value="x9lfh1l2rx6">已解决</a-select-option>
              <a-select-option value="t449j867egf">未解决</a-select-option>
              <a-select-option value="wlfzlqe4uze">部分解决,有问题遗留</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="备注" name="notes">
            <a-input v-model:value="workOrderForm.notes" placeholder="请填写备注" />
          </a-form-item>
        </a-col>
      </a-row>
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="发起人" name="initiator">
            <a-select
              v-model:value="workOrderForm.initiator"
              placeholder="请选择或搜索发起人"
              show-search
              :filter-option="filterUserOption"
            >
              <a-select-option
                v-for="user in users"
                :key="user.id"
                :value="user.username"
              >
                {{ user.nickname }} ({{ user.username }})
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="接收人" name="recipient">
            <a-select
              v-model:value="workOrderForm.recipient"
              placeholder="请选择或搜索接收人"
              show-search
              :filter-option="filterUserOption"
            >
              <a-select-option
                v-for="user in users"
                :key="user.id"
                :value="user.username"
              >
                {{ user.nickname }} ({{ user.username }})
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>

      <!-- 【新增】发起时间和要求处置时间 (已替换为原生 input) -->
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="发起时间" name="startTime">
            <a-date-picker v-model:value="workOrderForm.startTime" show-time format="YYYY-MM-DD HH:mm" />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="要求处置时间" name="requiredTime">
            <a-date-picker v-model:value="workOrderForm.requiredTime" show-time format="YYYY-MM-DD HH:mm" />
          </a-form-item>
        </a-col>
      </a-row>

      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="故障站点" name="site">
            <a-input v-model:value="workOrderForm.site" disabled />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="故障设备" name="device">
            <a-input v-model:value="workOrderForm.device" disabled />
          </a-form-item>
        </a-col>
      </a-row>
      <a-form-item
        label="故障点位和告警描述"
        :label-col="{ span: 4 }"
        :wrapper-col="{ span: 19 }"
        name="description"
      >
        <a-textarea
          v-model:value="workOrderForm.description"
          :rows="3"
          placeholder="由告警信息自动生成"
        />
      </a-form-item>
      <a-form-item
        label="故障附件"
        :label-col="{ span: 4 }"
        :wrapper-col="{ span: 19 }"
      >
        <a-upload
          :before-upload="() => false"
          :max-count="1"
          @change="handleFileChange"
        >
          <a-button>选择文件</a-button>
        </a-upload>
      </a-form-item>
    </a-form>
  </BasicModal>
</template>

<style scoped>
/* 【新增】为原生日期选择器添加基本样式，使其与 Antd 风格协调 */
/* .native-date-picker {
  width: 100%;
  padding: 4px 11px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background-color: #fff;
  color: #000000d9;
  line-height: 1.5715;
  font-size: 14px;
  transition: border-color 0.2s;
}
.native-date-picker:hover {
  border-color: #4096ff;
}
.native-date-picker:focus-visible {
  outline: 2px solid #91caff;
  border-color: #4096ff;
} */
</style>
