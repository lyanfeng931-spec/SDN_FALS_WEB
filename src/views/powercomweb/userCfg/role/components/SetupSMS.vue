<script setup lang="ts">
import type { FormInstance, Rule } from 'ant-design-vue/es/form'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { computed, reactive, ref, watch } from 'vue'

interface PhoneNumber {
  key: string
  value: string
}

type SendType = 'SEND_ALL' | 'SEND_ONE'

interface FormState {
  SMSEnable: boolean
  PhoneNumbers: PhoneNumber[]
  SendPhoneType: SendType
  SendAlarmRecovery: boolean
  QuantitySendDelay: number
  DeviceSendInterval: number
}

const props = defineProps<{ smsInfo: typeof formResult.value }>()

const formState = reactive<FormState>({
  SMSEnable: true,
  PhoneNumbers: [],
  SendPhoneType: 'SEND_ALL', // SEND_ALL所有号码都发送，SEND_ONE一个号码发送成功其它就不发送了
  SendAlarmRecovery: true, // 是否发送恢复
  QuantitySendDelay: 60, // 延迟发送时间，但告警延时到了，直接发送，多告警合并成设备一起发送
  DeviceSendInterval: 300, // 同一设备最小发送间隔
})

function resetFormState() {
  formState.SMSEnable = true
  formState.PhoneNumbers = []
  formState.SendPhoneType = 'SEND_ALL'
  formState.SendAlarmRecovery = true
  formState.QuantitySendDelay = 60
  formState.DeviceSendInterval = 300
}

watch(
  () => props.smsInfo,
  (newVal) => {
    if (newVal) {
      formState.SMSEnable = newVal.SMSEnable
      formState.PhoneNumbers = newVal.SMSParam.PhoneNumbers.map(item => ({ key: item, value: item }))
      formState.DeviceSendInterval = newVal.SMSParam.DeviceSendInterval
      formState.SendPhoneType = newVal.SMSParam.SendPhoneType
      formState.SendAlarmRecovery = newVal.SMSParam.SendAlarmRecovery
      formState.QuantitySendDelay = newVal.SMSParam.QuantitySendDelay
    } else {
      resetFormState()
    }
  },
  { immediate: true }, // 确保第一次也执行
)

const formItemLayout = {
  colon: false,
  labelCol: { span: 10 },
  wrapperCol: { span: 24 },
}

const formItemLayoutWithOutLabel = {
  wrapperCol: { span: 24, offset: 10 },
}

function addPhoneNumber(value = '') {
  formState.PhoneNumbers.push({
    value,
    key: `${value}${Date.now()}`,
  })
}
function removePhoneNumber(item: PhoneNumber) {
  const index = formState.PhoneNumbers.indexOf(item)
  if (index !== -1) {
    formState.PhoneNumbers.splice(index, 1)
  }
}

function validatePhoneNumber(currentIndex: number) {
  return async (_rule: Rule, value: string) => {
    const trimmedValue = value.trim()
    if (!trimmedValue) {
      return Promise.reject(new Error('请输入手机号'))
    }
    const phoneRegex = /^(?:(?:\+|00)86)?1\d{10}$/
    if (!phoneRegex.test(trimmedValue)) {
      return Promise.reject(new Error('手机号格式错误'))
    }
    const isDuplicate = formState.PhoneNumbers.filter((_, idx) => idx !== currentIndex).some(
      item => item.value.trim() === trimmedValue,
    )
    if (isDuplicate) {
      return Promise.reject(new Error('请勿填写相同手机号'))
    }
    return Promise.resolve()
  }
}

const formRef = ref<FormInstance | null>(null)

const formResult = computed(() => ({
  SMSEnable: formState.SMSEnable,
  SMSParam: {
    PhoneNumbers: formState.PhoneNumbers.map(item => item.value),
    SendPhoneType: formState.SendPhoneType,
    SendAlarmRecovery: formState.SendAlarmRecovery,
    QuantitySendDelay: formState.QuantitySendDelay,
    DeviceSendInterval: formState.DeviceSendInterval,
  },
}))

defineExpose({
  formRef,
  formResult,
  formState,
  resetFormState,
})
</script>

<template>
  <a-form ref="formRef" :model="formState" :colon="false" class="sms-form">
    <a-form-item label="是否启用短信" :label-col="{ span: 10 }" label-align="left" name="SMSEnable">
      <a-switch v-model:checked="formState.SMSEnable" />
    </a-form-item>
    <template v-if="formState.SMSEnable">
      <a-form-item
        v-for="(item, index) in formState.PhoneNumbers"
        :key="item.key"
        class="special-item"
        v-bind="index === 0 ? formItemLayout : formItemLayoutWithOutLabel"
        label-align="left"
        :label="index === 0 ? '手机号' : ''"
        :name="['PhoneNumbers', index, 'value']"
        :rules="{ required: true, validator: validatePhoneNumber(index) }"
      >
        <a-input v-model:value="item.value" placeholder="请输入" style="width: 60%; margin-right: 8px" />
        <MinusCircleOutlined
          v-if="formState.PhoneNumbers.length > 1"
          class="dynamic-delete-button"
          @click="removePhoneNumber(item)"
        />
      </a-form-item>
      <a-form-item v-if="formState.PhoneNumbers.length < 3" v-bind="formItemLayoutWithOutLabel" class="special-item">
        <a-button type="dashed" style="width: 60%" @click="addPhoneNumber()">
          <PlusOutlined />
          添加手机号
        </a-button>
      </a-form-item>
      <a-form-item label="发送类型" :label-col="{ span: 10 }" label-align="left">
        <a-radio-group v-model:value="formState.SendPhoneType">
          <a-radio value="SEND_ALL">
            全部发送
          </a-radio>
          <a-radio value="SEND_ONE">
            单个手机号发送
          </a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item label="是否发送恢复" :label-col="{ span: 10 }" label-align="left">
        <a-radio-group v-model:value="formState.SendAlarmRecovery">
          <a-radio :value="true">
            是
          </a-radio>
          <a-radio :value="false">
            否
          </a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item label="延迟发送时间(秒)" :label-col="{ span: 10 }" label-align="left">
        <a-input-number v-model:value="formState.QuantitySendDelay" />
      </a-form-item>
      <a-form-item label="同一设备最小发送间隔(秒)" :label-col="{ span: 10 }" label-align="left">
        <a-input-number v-model:value="formState.DeviceSendInterval" />
      </a-form-item>
    </template>
  </a-form>
</template>

<style scoped>
.dynamic-delete-button {
  cursor: pointer;
  position: relative;
  top: 4px;
  font-size: 24px;
  color: #999;
  transition: all 0.3s;
}
.dynamic-delete-button:hover {
  color: #777;
}
.dynamic-delete-button[disabled] {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>

<style>
.sms-form .ant-form-item .ant-form-item-label {
  flex: none;
  width: fit-content;
}

.special-item .ant-form-item-label {
  width: 5em !important;
}

.special-item:not(:has(.ant-form-item-label)) .ant-form-item-control {
  margin-left: 5em;
}
</style>
