<script lang="ts" setup>
import { message, Modal } from 'ant-design-vue'
import { ref, toRaw } from 'vue'
import { getSMSInfo, setSMSInfo } from '@/api/sys/user'
import { ErrorHandle, TabKeyKZ } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { UsersInfoStore } from '@/store/modules/usersManage'
import SetupSMS from './SetupSMS.vue'

const props = defineProps(['HandleType', 'HandleFtype', 'RecordData'])
const FirstInput = ref(null) as any
const UserStore = UsersInfoStore()
const loading = ref(true)
const groupSelect = ref('')
let IschangeSelect = false
const GroupInfo = ref<any[]>([])
const UserID = ref()
const UserName = ref()
const UserDescription = ref()
const UserPassword = ref()
const modtitle = ref('添加用户') as any
const [register, { closeModal }] = useModalInner()

const setupSMSRef = ref<InstanceType<typeof SetupSMS> | null>(null)

const currentUserSMS = ref()
// const originData = ref<any>(undefined)
// const data = computed(() => ({
//   GroupID: groupSelect.value,
//   UserName: UserName.value,
//   UserPass: UserPassword.value,
//   UserDescribe: UserDescription.value,
//   SMSEnable: setupSMSRef.value?.formState.SMSEnable,
//   PhoneNumbers: setupSMSRef.value?.formState.PhoneNumbers,
//   SendPhoneType: setupSMSRef.value?.formState.SendPhoneType,
//   SendAlarmRecovery: setupSMSRef.value?.formState.SendAlarmRecovery,
//   QuantitySendDelay: setupSMSRef.value?.formState.QuantitySendDelay,
//   DeviceSendInterval: setupSMSRef.value?.formState.DeviceSendInterval,
// }))

function handleShow(visible: boolean) {
  if (visible) {
    loading.value = false
    GroupInfo.value = UserStore.getGroup
    InitData(props.HandleType)
  } else {
    loading.value = true
    currentUserSMS.value = undefined
    setupSMSRef.value?.resetFormState()
  }
  TabKeyKZ(visible, FirstInput)
}

async function InitData(newdata) {
  if (newdata == 'add') {
    modtitle.value = '添加用户'
    groupSelect.value = ''
    UserID.value = ''
    UserName.value = ''
    UserDescription.value = ''
    UserPassword.value = ''
    currentUserSMS.value = undefined
  }
  else if (newdata == 'edit') {
    modtitle.value = '编辑用户'
    UserID.value = props.RecordData.GroupID
    UserName.value = props.RecordData.UserName
    UserDescription.value = props.RecordData.UserDescribe
    UserPassword.value = props.RecordData.UserPass
    for (let i = 0; i < UserStore.getGroup.length; i++) {
      if (UserStore.getGroup[i].GroupID == props.RecordData.GroupID) {
        groupSelect.value = UserStore.getGroup[i].GroupID
        break
      }
    }
    const { result } = await getSMSInfo()
    const match = result.find(v => v.GroupID === UserID.value && v.UserName === UserName.value)
    currentUserSMS.value = match || undefined
  }
  // setTimeout(() => {
  //   originData.value = cloneDeep(data.value) // 这里用settimeout是因为要等待子组件的数据改变完成
  // }, 10)
}

async function tjclick() {
  let flag = PduanUserName()
  if (flag == true) {
    message.error({ content: '添加失败，用户名重复', key: '1' })
  }
  else {
    if (groupSelect.value == '') {
      message.error({ content: '添加失败，用户组不允许为空', key: '1' })
      return
    }
    if (UserName.value == '') {
      message.error({ content: '添加失败，用户名不允许为空', key: '1' })
      return
    }
    if (UserPassword.value == '') {
      message.error({ content: '添加失败，密码不允许为空', key: '1' })
      return
    }
    try {
      if (setupSMSRef.value?.formRef) {
        await setupSMSRef.value.formRef.validate()
      }
      let list = {
        GroupID: groupSelect.value,
        UserName: UserName.value,
        UserPass: UserPassword.value,
        UserDescribe: UserDescription.value,
      }
      UserStore.AddUser(list)

      let param = {
        GroupID: groupSelect.value,
        UserName: UserName.value,
        ...toRaw(setupSMSRef.value?.formResult),
      }
      await setSMSInfo(param)
      setupSMSRef.value?.formRef?.resetFields()
      closeModal()
    }
    catch {}
  }
}
function close() {
  Modal.confirm({
    title: '确认关闭吗？',
    class: 'tips-modal',
    onOk() {
      closeModal()
    },
  })
  // closeModal(originData.value, data.value)
}
async function editclick() {
  if (IschangeSelect) {
    // 选择了
    IschangeSelect = false
  }
  else {
    for (let i = 0; i < UserStore.getGroup.length; i++) {
      if (UserStore.getGroup[i].GroupID == props.RecordData.GroupID) {
        groupSelect.value = UserStore.getGroup[i].GroupID
        break
      }
    }
  }
  try {
    if (setupSMSRef.value?.formRef) {
      await setupSMSRef.value.formRef.validate()
    }

    let list = {
      GroupID: groupSelect.value,
      UserName: UserName.value,
      // UserPass:UserPassword.value,
      UserDescribe: UserDescription.value,
    }
    UserStore.EditUser(list, UserName.value)

    let param = {
      GroupID: groupSelect.value,
      UserName: UserName.value,
      ...toRaw(setupSMSRef.value?.formResult),
    }
    await setSMSInfo(param)
    setupSMSRef.value?.formRef?.resetFields()

    closeModal()
    IschangeSelect = false
  }
  catch (err) {
    ErrorHandle(err)
  }
}
// 判断用户名是否重复
function PduanUserName() {
  let flag = false
  for (let i = 0; i < UserStore.getUsers.length; i++) {
    if (UserStore.getUsers[i].UserName == UserName.value) {
      flag = true
      break
    }
  }
  return flag
}
function handleChange(value: string) {
  IschangeSelect = true
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    :title="modtitle"
    :closable="false"
    wrap-class-name="DefaultModal"
    :centered="true"
    @register="register"
    @visible-change="handleShow"
    @enter-confirm="modtitle == '添加用户' ? tjclick() : editclick()"
  >
    <!-- <template v-if="!loading"> -->
    <div style="padding: 16px; height: fit-content">
      <a-input :bordered="false" class="lhx_AddroleModallx" type="text" value="用户组" onfocus="this.blur()" />
      <!-- <a-input
          :bordered="false"
          class="lhx_AddroleModalnr1"
          type="text"
          v-model:value="UserID"
          maxlength="50"
          disabled
          v-if="modtitle == '编辑用户'"
        />
          <a-input
          :bordered="false"
          class="lhx_AddroleModalnr1"
          type="text"
          v-model:value="UserID"
          maxlength="50"
          v-if="modtitle == '添加用户'"
        /> -->
      <a-select
        ref="FirstInput"
        v-model:value="groupSelect"
        style="width: 365px"
        class="lhx_AddroleModallx"
        tabindex="1"
        :disabled="modtitle == '编辑用户'"
        @focus="focus"
        @change="handleChange"
      >
        <!-- <a-select-option value="jack">Jack1</a-select-option> -->
        <a-select-option v-for="(option, index) in GroupInfo" :key="index" :value="option.GroupID">
          {{ option.GroupName }}
        </a-select-option>
      </a-select>
      <a-input :bordered="false" class="lhx_AddroleModallx" type="text" value="用户名" onfocus="this.blur()" />
      <a-input
        v-model:value="UserName"
        :bordered="false"
        class="lhx_AddroleModalnr2"
        type="text"
        maxlength="50"
        tabindex="2"
        :disabled="modtitle == '编辑用户'"
      />
      <a-input
        v-if="modtitle !== '编辑用户'"
        :bordered="false"
        class="lhx_AddroleModallx"
        type="text"
        value="密码"
        onfocus="this.blur()"
      />
      <a-input-password
        v-if="modtitle !== '编辑用户'"
        v-model:value="UserPassword"
        :bordered="false"
        class="lhx_AddroleModalnr2"
        maxlength="50"
        tabindex="3"
        autocomplete="new-password"
      />

      <div style="display: flex; align-items: center;">
        <a-input
          :bordered="false"
          class="lhx_AddroleModallx"
          type="text"
          value="描述"
          onfocus="this.blur()"
        />
        <a-textarea
          v-model:value="UserDescription"
          :bordered="false"
          class="lhx_AddroleModalnr2"
          style="resize: none; border: 1px solid #e5e7eb"
          rows="4"
          maxlength="100"
          tabindex="4"
        />
      </div>
      <div style="padding: 0 11px;">
        <SetupSMS ref="setupSMSRef" style="margin-top: 20px" :sms-info="currentUserSMS" />
      </div>
      <!-- <div style="position: absolute; top: 180px; left: 86px">
          <a-textarea
            :bordered="false"
            class="lhx_AddroleModalnr2"
            style="resize: none; border: 1px solid #e5e7eb"
            v-model:value="UserDescription"
            rows="4"
            maxlength="100"
            tabindex="4"
          ></a-textarea>
        </div> -->

      <!-- <a-button type="primary" style="width:150px;height:50px;position:absolute;top:78%" @click="AddImage">用户照片</a-button>  -->
    </div>
    <!-- </template> -->
    <template #footer>
      <a-button v-if="modtitle == '添加用户'" type="primary" tabindex="90" @click="tjclick()">
        保存
      </a-button>
      <a-button v-if="modtitle == '编辑用户'" type="primary" tabindex="91" @click="editclick()">
        保存
      </a-button>
      <a-button tabindex="92" @click="close()">
        取消
      </a-button>
    </template>
  </BasicModal>
</template>

<style scoped></style>
