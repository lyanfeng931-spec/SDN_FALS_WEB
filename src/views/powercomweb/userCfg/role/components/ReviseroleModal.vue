<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="编辑角色"
    @visible-change="handleShow"
    :closable="false"
  >
    <template v-if="!loading">
      <div style="padding: 16px; height: 240px">
        <a-input :bordered="false" class="lhx_ReviseroleModallx" type="text" value="角色ID" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_ReviseroleModalnr1"
          type="text"
          v-model:value="roleID"
          maxlength="50"
          disabled
        />
        <a-input :bordered="false" class="lhx_ReviseroleModallx" type="text" value="角色名" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_ReviseroleModalnr2"
          type="text"
          v-model:value="roleName"
          maxlength="50"
        />
        <a-input :bordered="false" class="lhx_ReviseroleModallx" type="text" value="描述" onfocus="this.blur()" />
        <div style="position: absolute; top: 120px; left: 86px">
          <a-textarea
            :bordered="false"
            class="lhx_ReviseroleModalnr2"
            style="resize: none; border: 1px solid #e5e7eb"
            v-model:value="roleDescription"
            rows="4"
            maxlength="100"
          ></a-textarea>
        </div>
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" class="lhx_ReviseroleModalqdbtn" @click="qdclick()">确定</a-button>
      <a-button class="lhx_ReviseroleModalgbbtn" @click="closeModal()">关闭</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { message } from 'ant-design-vue';
  import { RolesInfoStore } from '@/store/modules/roleManage';
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const roleID = ref();
      const roleName = ref();
      const roleDescription = ref();
      const [register, { setModalProps, closeModal }] = useModalInner();
      let funsz;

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
        if (name == 'setBjrolesz' && args.length == 1) {
          setTimeout(() => {
            let Bjrolesz = SjKeysl.getBjroleszInfos;
            funsz = SjKeysl.getfunszInfos;
            roleID.value = (Bjrolesz as any).RoleID;
            roleName.value = (Bjrolesz as any).RoleName;
            roleDescription.value = (Bjrolesz as any).Description;
          }, 10);
        }
      });
      const RoleStore = RolesInfoStore();
      function qdclick() {
        let finishsz = {
          RoleID: roleID.value,
          RoleName: roleName.value,
          Description: roleDescription.value,
          FunctionInfos: funsz.FunctionInfos,
        };
        RoleStore.UpdateRole(roleID.value, finishsz).then(() => {
          closeModal();
          message.success('编辑成功');
        });
      }

      return {
        register,
        loading,
        handleShow,
        roleID,
        roleName,
        roleDescription,
        closeModal,
        qdclick,
      };
    },
  });
</script>
<style scoped>
  
</style>
