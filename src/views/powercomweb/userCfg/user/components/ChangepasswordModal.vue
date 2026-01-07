<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="修改密码"
    @visible-change="handleShow"
    :closable="false"
  >
    <template v-if="!loading">
      <div style="padding: 16px; height: 200px">
        <a-input :bordered="false" class="lhx_ChangepasswordModallx" type="text" value="旧密码" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_ChangepasswordModalnr"
          type="text"
          v-model:value="oldconPassword"
          maxlength="50"
        />
        <a-input :bordered="false" class="lhx_ChangepasswordModallx" type="text" value="新密码" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_ChangepasswordModalnr"
          type="text"
          v-model:value="newPassword"
          maxlength="50"
        />
        <a-input :bordered="false" class="lhx_ChangepasswordModallx" type="text" value="确认密码" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_ChangepasswordModalnr"
          type="text"
          v-model:value="conPassword"
          maxlength="50"
        />
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" class="tjbtn" @click="tjclick()">确定</a-button>
      <a-button class="gbbtn" @click="closeModal()">取消</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { message } from 'ant-design-vue';
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const oldPassword = ref();
      const oldconPassword = ref();
      const newPassword = ref();
      const conPassword = ref();
      const [register, { setModalProps, closeModal }] = useModalInner();

      const SjKeysl = SjKey();
      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          setTimeout(() => {
            oldPassword.value = SjKeysl.getBjpwdInfos;
            oldconPassword.value = '';
            newPassword.value = '';
            conPassword.value = '';
            loading.value = false;
            setModalProps({ loading: false, confirmLoading: false });
          }, 10);
        }
      }

      function tjclick() {
        // console.log(oldPassword.value);
        if (oldconPassword.value == oldPassword.value) {
          if (newPassword.value == '' || conPassword.value == '') {
            message.error('请填写密码，密码不可为空！');
          } else {
            if (conPassword.value == newPassword.value) {
              SjKeysl.getBjpassword(newPassword.value);
              closeModal();
            } else {
              message.error('密码验证失败，请重新输入！');
            }
          }
        } else {
          message.error('旧密码输入错误，请重新输入！');
        }
      }

      return {
        register,
        loading,
        handleShow,
        oldPassword,
        oldconPassword,
        newPassword,
        conPassword,
        closeModal,
        tjclick,
      };
    },
  });
</script>
<style scoped>
  /* .lhx_ChangepasswordModallx {
    width: 12%;
    min-width: 80px;
    margin: 10px 0px 10px 0px;
  }
  .lhx_ChangepasswordModalnr {
    width: 74%;
    margin: 10px 0px 10px 10px;
    border: 1px solid #e5e7eb;
  } */
</style>
