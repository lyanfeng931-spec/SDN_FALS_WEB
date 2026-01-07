<template>
  <BasicModal v-bind="$attrs" @register="register" title="查找" @visible-change="handleShow">
    <template v-if="!loading">
      <div style="padding: 16px">
        <a-input :bordered="false" class="lhx_SelectModallxc" type="text" value="查找内容" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_SelectModallxc2"
          type="text"
          v-model:value="selectvalue"
          @keyup.enter="handleEnterKey"
        />
      </div>
    </template>
    <template v-slot:footer>
      <a-checkbox class="lhx_SelectModalxz" v-model:checked="checked" @click="checkboxfun()">全字匹配</a-checkbox>
      <a-button type="primary" class="lhx_SelectModalqxbtn" @click="qdclick()" :disabled="selectpd">查找</a-button>
      <a-button class="lhx_SelectModalqdbtn" @click="nextclick()" :disabled="!selectpd">下一个</a-button>
      <a-button class="lhx_SelectModalqxbtn" @click="gbclick()">取消</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref, watch } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';

  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();
      const selectvalue = ref('');
      const checked = ref(false);
      const SjKeysl = SjKey();
      const selectpd = ref(false);
      function handleShow(visible: boolean) {
        if (visible) {
          selectvalue.value = '';
          checked.value = false;
          selectpd.value = false;
          loading.value = false;
          setModalProps({ loading: false, confirmLoading: false });
        }
      }
      watch(
        () => selectvalue.value,
        () => {
          selectpd.value = false;
        },
      );
      function checkboxfun() {
        selectpd.value = false;
      }
      SjKeysl.$onAction(({ name, args }) => {
        if (name == 'setxygpd' && args.length == 1) {
          setTimeout(() => {
            if (SjKeysl.getxygpdInfos == '1') {
              selectpd.value = true;
            } else {
              selectpd.value = false;
            }
          }, 10);
        }
      });
      function handleEnterKey() {
        qdclick();
      }

      function qdclick() {
        SjKeysl.getselectsz([checked.value, selectvalue.value]);
      }
      function nextclick() {
        SjKeysl.getxyg(1);
      }
      function gbclick() {
        closeModal();
      }

      return {
        register,
        loading,
        handleShow,
        closeModal,
        checkboxfun,
        qdclick,
        nextclick,
        gbclick,
        checked,
        selectvalue,
        selectpd,
        handleEnterKey,
      };
    },
  });
</script>
<style scoped>
  
</style>
