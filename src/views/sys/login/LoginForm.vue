<script lang="ts" setup>
import { EyeInvisibleOutlined, EyeOutlined, InfoCircleOutlined, UserOutlined } from '@ant-design/icons-vue'
import { Button, Checkbox, Col, Divider, Form, Input, Row } from 'ant-design-vue'
import { computed, reactive, ref, unref } from 'vue'
import { useDesign } from '@/hooks/web/useDesign'
import { useI18n } from '@/hooks/web/useI18n'
import { useMessage } from '@/hooks/web/useMessage'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { useUserStore } from '@/store/modules/user'
import { LoginStateEnum, useFormRules, useFormValid, useLoginState } from './useLogin'
import { useSystemStore } from '@/store/modules/system'

const ISlonging = ref<boolean>(false)
// const ACol = Col
// const ARow = Row
// const FormItem = Form.Item
// const InputPassword = Input.Password
const { t } = useI18n()
const { createErrorModal } = useMessage()
const { prefixCls } = useDesign('login')
const userStore = useUserStore()

const { setLoginState, getLoginState } = useLoginState()
const { getFormRules } = useFormRules()

const formRef = ref()
const loading = ref(false)
// const rememberMe = ref(false)

const formData = reactive({
  account: '',
  password: '',
})
// const { validForm } = useFormValid(formRef)

// onKeyStroke('Enter', handleLogin);

const getShow = computed(() => unref(getLoginState) === LoginStateEnum.LOGIN)

// 获取配置配置文件的token 有效时间
let TokenTime = 3600000// 默认值以防无法读到配置文件
let xhr = new XMLHttpRequest()
xhr.open('GET', './config.json', true)
xhr.send(null)
xhr.onreadystatechange = function () {
  if (xhr.status === 200 && xhr.readyState === 4) {
    TokenTime = JSON.parse(xhr.responseText).LoginTokenTime
  }
}
const systemStore = useSystemStore()
async function handleLogin() {
  ISlonging.value = true
  try {
    loading.value = true
    await userStore.login({
      UserName: formData.account,
      UserPass: formData.password,
      TokenTimeout: TokenTime,
      mode: 'none',
    })
    await systemStore.getSystemColorConfig()
  }
  catch (error) {
    ISlonging.value = false
    // createErrorModal({
    //   title: t('sys.api.errorTip'),
    //   content: (error as unknown as Error).message || t('sys.api.networkExceptionMsg'),
    //   getContainer: () => document.body.querySelector(`.${prefixCls}`) || document.body,
    // })
  }
  finally {
    setTimeout(() => {
      ISlonging.value = false
    }, 1000)
    loading.value = false
  }
}
const IShowPassword = ref(false)
function ChangePasswordInput(type) {
  if (type === 'show') {
    IShowPassword.value = false
  }
  else {
    IShowPassword.value = true
  }
}
// 登录之后 由于左侧渲染目录菜单太慢  防止多次点击登录
const TreeMenuRouteStore = getTreeMenuRouteStore()
TreeMenuRouteStore.$onAction(({ name, args }) => {
  if (name === 'setMengageTreeNodeInfos') {
    setTimeout(() => {
      ISlonging.value = false
    }, 10000)
  }
})
</script>

<template>
  <Form
    v-show="getShow"
    ref="formRef"
    :model="formData"
    :rules="getFormRules"
    @keypress.enter="handleLogin"
  >
    <div style="width:100%; height:100%">
      <a-input v-model:value="formData.account" placeholder="用户名" class="loginIput" :tabindex="1">
        <template #prefix>
          <UserOutlined type="user" />
        </template>
        <template #suffix>
          <a-tooltip title=" 输入用户名">
            <InfoCircleOutlined style="color: rgba(0, 0, 0, 0.45)" />
          </a-tooltip>
        </template>
      </a-input>
      <br>
      <a-input v-if="!IShowPassword" v-model:value="formData.password" type="password" class="loginIput" placeholder="密码" :tabindex="2">
        <template #prefix>
          <EyeInvisibleOutlined @click="ChangePasswordInput('hide')" />
        </template>
        <template #suffix>
          <a-tooltip title="输入密码">
            <InfoCircleOutlined style="color: rgba(0, 0, 0, 0.45)" />
          </a-tooltip>
        </template>
      </a-input>
      <a-input v-if="IShowPassword" v-model:value="formData.password" class="loginIput" placeholder="密码" :tabindex="2">
        <template #prefix>
          <EyeOutlined @click="ChangePasswordInput('show')" />
        </template>
        <template #suffix>
          <a-tooltip title="输入密码">
            <InfoCircleOutlined style="color: rgba(0, 0, 0, 0.45)" />
          </a-tooltip>
        </template>
      </a-input>
    </div>
    <div style="width:50% ;height:100%;margin-top:10%;margin-left:30%">
      <a-button type="primary" style="background-color: rgb(0, 101, 105); color: #fff;border-radius:5px;" :disabled="ISlonging" @click="handleLogin">
        登录
      </a-button>
      <a-button type="primary" style="background-color: #1677ff; color: #fff;margin-left:20%;border-radius:5px;" :disabled="ISlonging" @click="setLoginState(LoginStateEnum.FACEIMAGE)">
        人脸识别
      </a-button>
    </div>
  </Form>
</template>

<style scoped>
:deep(.ant-input:autofill) {
  -webkit-text-fill-color: #000;
  caret-color: #000;
}
</style>
