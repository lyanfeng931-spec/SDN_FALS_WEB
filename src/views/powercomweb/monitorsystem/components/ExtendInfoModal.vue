<template>
  <BasicModal v-bind="$attrs" @register="register" title="扩展信息" @visible-change="handleShow">
    <template v-if="!loading">
      <div style="padding: 16px 16px 0 16px; height: 300px">
        <div style="position: absolute">
          <a-input
            :bordered="false"
            class="lhx_ExtendInfoModallx"
            type="text"
            value="子区域数据："
            style="top: 0px; padding: 0"
            onfocus="this.blur()"
          />
        </div>
        <div style="position: absolute; top: 20px; left: 110px">
          <a-textarea
            :bordered="false"
            class="lhx_ExtendInfoModalnr"
            v-model:value="lines"
            :disabled="checked"
          ></a-textarea>
          <a-checkbox class="xz" v-model:checked="checked" @click="checkboxfun()">
            0(不在根节点显示该区域范围，只在该节点显示。)
          </a-checkbox>
        </div>
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" @click="qdclick()">确定</a-button>
      <a-button @click="closeModal()">取消</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, onMounted, ref, watch } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  export var childregionz;

  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const lines = ref();
      const [register, { setModalProps, redoModalHeight, closeModal }] = useModalInner();

      const checked = ref(false);
      watch(
        () => lines.value,
        () => {
          redoModalHeight();
        },
      );
      onMounted(() => {
        handleShow(true);
      });

      function handleShow(visible: boolean) {
        if (visible) {
          const SjKeysl = SjKey();
          SjKeysl.$onAction(({ name, args }) => {
            if (name == 'setSjKey' && args.length == 1) {
              setTimeout(() => {
                let sjkeypd = SjKeysl.getSjKeyInfos;
                if (sjkeypd == 2) {
                  loading.value = true;
                  setModalProps({ loading: true, confirmLoading: true });
                  checked.value = false;
                  lines.value = SjKeysl.getfzchildregionInfos;

                  loading.value = false;
                  setModalProps({ loading: false, confirmLoading: false });
                }
              }, 10);
            }
          });
        }
      }
      function checkboxfun() {
        if (checked.value) {
          lines.value = '';
        } else {
          lines.value = 0;
        }
      }

      function qdclick() {
        const SjKeysl = SjKey();
        childregionz = lines.value;
        SjKeysl.getfzchildregion(lines.value);
        // console.log(lines.value, childregionz);
        closeModal();
      }

      return { register, loading, handleShow, lines, closeModal, qdclick, checkboxfun, checked };
    },
  });
</script>
<style scoped>
  
</style>
