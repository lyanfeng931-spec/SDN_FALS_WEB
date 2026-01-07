<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="删除照片"
    @visible-change="handleShow"
    :closable="false"
  >
    <template v-if="!loading">
      <div style="padding: 16px; height: 200px">
        <div style="margin-top: 60px"
          >当前删除操作将会删除此用户的所有照片，请确认是否继续执行删除操作？</div
        >
        <div>(如想删除此用户的指定照片，请前往人脸识别系统中进行操作)</div>
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" @click="tjclick()">确定</a-button>
      <a-button @click="qxclick()">取消</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();
      const deletephotopd = ref('false');
      const SjKeysl = SjKey();
      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          setTimeout(() => {
            deletephotopd.value = 'false';
            loading.value = false;
            setModalProps({ loading: false, confirmLoading: false });
          }, 10);
        }
      }

      function tjclick() {
        deletephotopd.value = 'true';
        SjKeysl.createdeletephotopd(deletephotopd.value);
        closeModal();
      }

      function qxclick() {
        deletephotopd.value = 'false';
        SjKeysl.createdeletephotopd(deletephotopd.value);
        closeModal();
      }

      return {
        register,
        loading,
        handleShow,
        closeModal,
        tjclick,
        qxclick,
      };
    },
  });
</script>
<style scoped>
</style>
