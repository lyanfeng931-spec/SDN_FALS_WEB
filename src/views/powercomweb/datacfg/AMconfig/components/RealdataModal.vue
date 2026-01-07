<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="量的实时数据及状态"
    @visible-change="handleShow"
  >
    <template v-if="!loading">
      <div v-if="resjudgment">
        <a-input class="lhx_RealdataModallx" value="量ID" onfocus="this.blur()" />
        <a-input class="lhx_RealdataModalnr" type="text" v-model:value="QIDvalue" disabled />
        <a-input class="lhx_RealdataModallx" value="量值" onfocus="this.blur()" />
        <a-input class="lhx_RealdataModalnr" type="text" v-model:value="QValuevalue" disabled />
        <a-input class="lhx_RealdataModallx" value="量有效" onfocus="this.blur()" />
        <a-input class="lhx_RealdataModalnr" type="text" v-model:value="QValidvalue" disabled />
        <a-input class="lhx_RealdataModallx" value="量状态" onfocus="this.blur()" />
        <a-input class="lhx_RealdataModalnr" type="text" v-model:value="QStatevalue" disabled />
      </div>
      <div v-else>
        {{ errdata }}
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" @click="closeModal()">确定</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { AmcfgStore } from '@/store/modules/amconfigStore';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import{ ErrorHandle} from '@/common/common'
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();
      const amcfgStore = AmcfgStore();

      const QIDvalue = ref();
      const QValuevalue = ref();
      const QValidvalue = ref();
      const QStatevalue = ref();
      const resjudgment = ref(true);
      const errdata = ref();
      const SjKeysl = SjKey();

      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          let QIDdata = SjKeysl.getrealdataQID;
          // console.log(QIDdata);
          amcfgStore
            .GetRealDataInfo({
              QuantityIDs: [QIDdata],
            })
            .then((res) => {
              // console.log(res);
              QIDvalue.value = res?.result[0].QuantityID;
              QValuevalue.value = res?.result[0].QuantityValue;
              QValidvalue.value = res?.result[0].QuantityValid;
              QStatevalue.value = res?.result[0].QuantityState;
            })
            .catch((err) => {
              //console.log(err);
              resjudgment.value = false;
              errdata.value = err;
              ErrorHandle(err)
            });
          loading.value = false;
          setModalProps({ loading: false, confirmLoading: false });
        }
      }

      return {
        register,
        loading,
        handleShow,
        closeModal,
        QIDvalue,
        QValuevalue,
        QValidvalue,
        QStatevalue,
        resjudgment,
        errdata,
      };
    },
  });
</script>
<style scoped>
  
</style>
