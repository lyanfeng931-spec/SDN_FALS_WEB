<template>
  <BasicModal v-bind="$attrs" :footer="false" @register="register" title="蓄电池核容" @visible-change="handleShow">
    <template v-if="!loading">
      <div style="padding: 16px; padding-top: 90px; padding-left: 200px">
        <div v-if="messagejudgment == -1">正在验证核容权限</div>
        <div v-else-if="messagejudgment == 3">安全验证成功</div>
        <div v-else-if="messagejudgment == 2">安全验证失败,错误信息为：{{ errormessage }}</div>
        <div v-else-if="messagejudgment == 1">正在进行安全验证</div>
        <div v-else-if="messagejudgment == 0">未进行安全验证</div>
      </div>
    </template>
    <!-- <template v-slot:footer>
      <a-button type="primary" :disabled="!judgment">人脸验证</a-button>
      <a-button type="primary" :disabled="!judgment">密码验证</a-button>
    </template> -->
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { IdAuthInfoStore } from './BatteryNuclearCapacity';
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();
      const messagejudgment = ref(-1);
      const judgment = ref(false);
      const errormessage = ref();
      const IdAuth = IdAuthInfoStore();
      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          let posttimer: NodeJS.Timer | null = null;
          let idauth = {
            deviceId: 'baa239cae374',
            deviceIP: '192.168.0.232',
            faceComparedResult: 1,
            userName: 'liyanfeng',
          };
          loading.value = false;
          setModalProps({ loading: false, confirmLoading: false });
         
            posttimer = setInterval(() => {
              try {
                IdAuth.postIdAuth(idauth).then((res) => {
                  if (res == 'error') {
                    clearInterval(Number(posttimer));
                  } else {
                    judgment.value = false;
                    if (res.verifyState == 3) {
                      judgment.value = true;
                      clearInterval(Number(posttimer));
                      closeModal()
                    }
                    messagejudgment.value = res.verifyState;
                    if (res.verifyState == 2) {
                      errormessage.value = res.errorMsg;
                    }
                  }
                });
              } catch (error) {
                clearInterval(Number(posttimer));
              }
            }, 1000);
         
        }
      }

      return {
        register,
        loading,
        handleShow,
        closeModal,
        messagejudgment,
        judgment,
        errormessage,
      };
    },
  });
</script>
<style scoped></style>
