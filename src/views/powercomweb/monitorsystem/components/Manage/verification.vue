<script lang="ts">
import { message } from 'ant-design-vue'
import { defineComponent, ref } from 'vue'
import { BasicModal, useModalInner } from '@/components/Modal'

export default defineComponent({
  components: { BasicModal },
  setup(props, context) {
    const inputKey = ref(0)
    const Pvalue = ref<string>('')
    const [register, { closeModal }] = useModalInner()

    function okButton() {
      if (localStorage.getItem('UserPass') == Pvalue.value) {
        context.emit('emitYZ', { name: 'P', value: Pvalue.value })
        closeModal()
        Pvalue.value = ''
      } else {
        message.error('密码错误请重新输入')
      }
    }
    function cnButton() {
      closeModal('', Pvalue.value).then((res) => {
        if (!res) {
          Pvalue.value = ''
          context.emit('emitBack')
        }
      })
    }
    function handleShow(visible: boolean) {
      if (visible) {
        Pvalue.value = ''
        inputKey.value += 1
      }
    }
    return {
      inputKey,
      handleShow,
      register,
      okButton,
      cnButton,
      Pvalue,
    }
  },
})
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    centered
    :can-fullscreen="false"
    title="密码验证"
    wrap-class-name="DefaultModal"
    @register="register"
    @visible-change="handleShow"
  >
    <div class="wk_verificationPclass">
      <span class="wk_verificationPspan">密码</span>
      <a-input-password
        :key="inputKey"
        v-model:value="Pvalue"
        placeholder="请输入密码"
        :visibility-toggle="true"
        class="wk_verificationPtext"
        @press-enter="okButton"
      />
    </div>
    <template #footer>
      <a-button type="primary" @click="okButton">确定</a-button>
      <a-button type="error" @click="cnButton">取消</a-button>
    </template>
  </BasicModal>
</template>

<style scoped></style>
