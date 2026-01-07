<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="删除视图组"
    @visible-change="handleShow"
    :closable="false"
  >
    <template v-if="!loading">
      <input class="lhx_DeleteviewModallx" type="text" value="是否要删除选定视图组？" onfocus="this.blur()" />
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
  import { groupInfoStore } from '@/store/modules/groupmanage';
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();
      let groupde;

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
        if (name == 'setgroupid' && args.length == 1) {
          setTimeout(() => {
            groupde = SjKeysl.getgidInfos;
          }, 10);
        }
      });
      const groupStore = groupInfoStore();
      function qdclick() {
        groupStore.delgroup(groupde);
        closeModal();
        message.success('删除成功');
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
