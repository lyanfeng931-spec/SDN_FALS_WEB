<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="删除用户"
    @visible-change="handleShow"
    :closable="false"
  >
    <template v-if="!loading">
      <input class="lhx_DeleteuserModallx" type="text" value="是否要删除选定用户？" onfocus="this.blur()" />
    </template>
    <template v-slot:footer>
      <a-button type="primary" @click="qdclick()">确定</a-button>
      <a-button @click="closeModal()">取消</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { message } from 'ant-design-vue';
  import { UsersInfoStore } from '@/store/modules/usersManage';
  import { useUserStore } from '@/store/modules/user';
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();
      const userStore = useUserStore();
      let username;

      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          setTimeout(() => {
            loading.value = false;
            setModalProps({ loading: false, confirmLoading: false });
          }, 10);
        }
      }
      const SjKeysl = SjKey();
      SjKeysl.$onAction(({ name, args }) => {
        if (name == 'setuserde' && args.length == 1) {
          setTimeout(() => {
            username = SjKeysl.getuserdeInfos;
          }, 10);
        }
      });
      const UserStore = UsersInfoStore();
      function qdclick() {
        const longName = userStore.getLoginName;
        if (username == longName) {
          closeModal();
          message.error('该用户正在使用，不允许删除');
        } else if (username == 'admin') {
          closeModal();
          message.error('该用户不允许删除');
        } else {
          let fd = new FormData();
          UserStore.delPhotoByname(username, fd).then((resdp) => {
            if (resdp == 'error') {
            } else {
              UserStore.delUserByname(username).then((resdu) => {
                if (resdu == 'error') {
                } else {
                  closeModal();
                  message.success('删除成功');
                }
              });
            }
          });
        }
      }

      return {
        register,
        loading,
        handleShow,
        closeModal,
        qdclick,
      };
    },
  });
</script>
<style scoped>
  /* .lhx_DeleteuserModallx {
    width: 74%;
    min-width: 80px;
    margin: 80px 0px 10px 180px;
  } */
</style>
