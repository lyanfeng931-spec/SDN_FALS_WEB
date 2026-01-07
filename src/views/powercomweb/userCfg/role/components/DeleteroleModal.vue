<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="删除角色"
    @visible-change="handleShow"
    :closable="false"
    wrapClassName="DefaultModal" 
    centered="true"
  >
    <template v-if="!loading">
      <input class="lhx_DeleteroleModallx" type="text" value="是否要删除选定角色？" onfocus="this.blur()" />
    </template>
    <template v-slot:footer>
      <a-button type="primary" class="lhx_DeleteroleModalqdbtn" @click="qdclick()">确定</a-button>
      <a-button class="lhx_DeleteroleModalgbbtn" @click="closeModal()">取消</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { RolesInfoStore } from '@/store/modules/roleManage';
  import { UsersInfoStore } from '@/store/modules/usersManage';
  import { message } from 'ant-design-vue';
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();
      let rolede;

      const UserStore = UsersInfoStore();
      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          setTimeout(() => {
            UserStore.getAllUser();
            loading.value = false;
            setModalProps({ loading: false, confirmLoading: false });
          }, 10);
        }
      }
      const SjKeysl = SjKey();
      SjKeysl.$onAction(({ name, args }) => {
        if (name == 'setrolede' && args.length == 1) {
          setTimeout(() => {
            rolede = SjKeysl.getroledeInfos;
          }, 10);
        }
      });
      const RoleStore = RolesInfoStore();
      function qdclick() {
        let delpd = 0;
        let usersInfo = UserStore.getUsers;
        // console.log(usersInfo);
        for (let i = 0; i < usersInfo.length; i++) {
          if (rolede == (usersInfo[i].RoleInfo as any).RoleID) {
            delpd = 1;
            break;
          }
        }
        if (delpd == 0) {
          RoleStore.delRole(rolede).then(() => {
            closeModal();
            message.success('删除成功！');
          });
        } else if (delpd == 1) {
          closeModal();
          message.error('当前角色已绑定，无法删除！');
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
  
</style>
