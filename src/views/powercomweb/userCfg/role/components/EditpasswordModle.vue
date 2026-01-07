<script lang="ts" setup>
import type { FormInstance } from 'ant-design-vue'
import type { Rule } from 'ant-design-vue/es/form'
import { message } from 'ant-design-vue'
import { reactive, ref } from 'vue'
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { UsersInfoStore } from '@/store/modules/usersManage'

const props = defineProps(['RecordData'])
const UserStore = UsersInfoStore()
const IShowOldPass = ref(true)
const [register, { setModalProps, closeModal }] = useModalInner()
const formRef = ref<FormInstance>()
const formState = reactive({
  Oldpassword: '',
  Newpassword: '',
  AckNewpassword: '',
})
const layout = {
  labelCol: { span: 4 },
  wrapperCol: { span: 20 },
}
// 验证旧密码
const validateOldpassword = async (_: Rule, value: string) => {
  if (value === '') {
    return Promise.reject('请输入旧密码')
  } else if (value !== localStorage.getItem('UserPass')) {
    return Promise.reject('与旧密码不一致')
  } else {
    return Promise.resolve() // 成功
  }
}
// 验证新密码不能为空
const validateNewPassword = (_: Rule, value: string) => {
  if (value === '') {
    return Promise.reject('新密码不能为空')
  } else {
    if (formState.AckNewpassword !== '') {
      formRef.value?.validateFields('AckNewpassword')
    }
    return Promise.resolve() // 成功
  }
}
// 验证确认密码是否与新密码一致
const validateConfirmPassword = (_: Rule, value: string) => {
  if (value === '') {
    return Promise.reject('确认密码不能为空')
  } else if (value !== formState.Newpassword) {
    return Promise.reject('两次输入的密码不一致')
  } else {
    return Promise.resolve() // 成功
  }
}
const rules: Record<string, Rule[]> = {
  Oldpassword: [
    { required: true, validator: validateOldpassword, trigger: 'change' },
  ],
  Newpassword: [
    { required: true, validator: validateNewPassword, trigger: 'change' },
  ],
  AckNewpassword: [
    { validator: validateConfirmPassword, trigger: 'change' },
  ],
}

// 重置表单和状态
function handleShow(visible: boolean) {
  if (!visible) {
    formRef.value.resetFields()
  } else {
    if (localStorage.getItem('GroupID') == '0000' && props.RecordData.UserName !== localStorage.getItem('UserName')) {
      IShowOldPass.value = false
    } else {
      IShowOldPass.value = true
    }
  }
}

// 点击确定按钮时验证表单
function okclick() {
  // 3中参数
  let list = {}
  if (localStorage.getItem('GroupID') == '0000' && props.RecordData.UserName === localStorage.getItem('UserName')) { // 当前登录，并且修改的是超级管理员组
    list = {
      UserNewPass: formState.Newpassword,
    }
  } else if (localStorage.getItem('GroupID') == '0000' && props.RecordData.UserName !== localStorage.getItem('UserName')) { // 超级管理员组修改其他用户
    list = {
      UserName: props.RecordData.UserName,
      UserNewPass: formState.Newpassword,
    }
  } else {
    list = {
      UserOldPass: formState.Oldpassword,
      UserNewPass: formState.Newpassword,
    }
  }
  formRef.value.validate().then(() => {
    let result = UserStore.ChangePassword(list)
    result.then((res) => {
      message.success('密码修改成功')
      closeModal()
      if (props.RecordData.UserName === localStorage.getItem('UserName')) {
        localStorage.setItem('UserPass', formState.Newpassword)
      }
    }).catch((err) => {
      ErrorHandle(err)
      // message.error(err.response.data.message)
    })
  }).catch(() => {
    message.error('请检查输入')
  })
}
// 取消按钮关闭弹窗
function cnlick() {
  closeModal()
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="修改密码"
    :closable="false"
    :centered="true"
    wrap-class-name="DefaultModal"
    @register="register"
    @visible-change="handleShow"
  >
    <div style="padding: 30px;">
      <a-form ref="formRef" :model="formState" :rules="rules" v-bind="layout">
        <a-form-item v-if="IShowOldPass" has-feedback label="旧密码" name="Oldpassword">
          <a-input-password v-model:value="formState.Oldpassword" autocomplete="off" />
        </a-form-item>
        <a-form-item has-feedback label="新密码" name="Newpassword">
          <a-input-password v-model:value="formState.Newpassword" autocomplete="off" />
        </a-form-item>
        <a-form-item has-feedback label="确认密码" name="AckNewpassword">
          <a-input-password v-model:value="formState.AckNewpassword" autocomplete="off" />
        </a-form-item>
      </a-form>
    </div>
    <template #footer>
      <a-button type="primary" @click="okclick">保存</a-button>
      <a-button type="primary" @click="cnlick">取消</a-button>
    </template>
  </BasicModal>
</template>
