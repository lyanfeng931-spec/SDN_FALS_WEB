<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="视图组"
    @visible-change="handleShow"
    :closable="false"
  >
    <template v-if="!loading">
      <div style="padding: 16px; height: 240px">
        <a-input :bordered="false" class="lhx_ReviseviewModallx" type="text" value="视图组ID" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_ReviseviewModalnr1"
          type="text"
          v-model:value="groupID"
          maxlength="10"
          disabled
        />
        <a-input :bordered="false" class="lhx_ReviseviewModallx" type="text" value="视图组名" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_ReviseviewModalnr2"
          type="text"
          v-model:value="groupName"
          maxlength="100"
        />
        <a-input :bordered="false" class="lhx_ReviseviewModallx" type="text" value="描述" onfocus="this.blur()" />
        <div style="position: absolute; top: 110px; left: 96px">
          <a-textarea
            class="lhx_ReviseviewModalnr2"
            style="resize: none; border: 1px solid #e5e7eb"
            v-model:value="groupDescription"
            rows="4"
            maxlength="255"
          ></a-textarea>
        </div>
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" @click="qdclick()">确定</a-button>
      <a-button @click="closeModal()">关闭</a-button>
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
      const groupID = ref();
      const groupName = ref();
      const groupDescription = ref();
      const [register, { setModalProps, closeModal }] = useModalInner();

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
        if (name == 'setBjgroupsz' && args.length == 1) {
          setTimeout(() => {
            let Bjgroupsz = SjKeysl.getBjgroupszInfos;
            groupID.value = (Bjgroupsz as any).GroupID;
            groupName.value = (Bjgroupsz as any).GroupName;
            groupDescription.value = (Bjgroupsz as any).Description;
          }, 10);
        }
      });
      const groupStore = groupInfoStore();
      function qdclick() {
        if (groupName.value == '') {
          message.error('请填写视图组名，视图组名不可为空');
        } else {
          let finishsz = {
            GroupID: groupID.value,
            GroupName: groupName.value,
            Description: groupDescription.value,
            GroupRelationInfos: [],
          };
          groupStore.UpdateGroup(groupID.value, finishsz).then((res) => {
            if (res == 'error') {
            } else {
              closeModal();
              message.success('编辑成功');
            }
          });
        }
      }

      return {
        register,
        loading,
        handleShow,
        groupID,
        groupName,
        groupDescription,
        closeModal,
        qdclick,
      };
    },
  });
</script>
<style scoped>
  /* .lhx_ReviseviewModallx {
    width: 12%;
    min-width: 80px;
    margin: 10px 0px 10px 0px;
  }
  .lhx_ReviseviewModalnr1 {
    width: 74%;
    margin: 10px 0px 10px 10px;
  }
  .lhx_ReviseviewModalnr2 {
    width: 360px;
    margin: 10px 0px 10px 10px;
    border: 1px solid #e5e7eb;
  } */
</style>
