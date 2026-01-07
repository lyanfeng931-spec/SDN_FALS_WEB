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
        <a-input :bordered="false" class="lhx_AddviewModallx" type="text" value="视图组ID" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_AddviewModalnr1"
          type="text"
          v-model:value="groupID"
          maxlength="10"
          disabled
        />
        <a-input :bordered="false" class="lhx_AddviewModallx" type="text" value="视图组名" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_AddviewModalnr2"
          type="text"
          v-model:value="groupName"
          maxlength="100"
        />
        <a-input :bordered="false" class="lhx_AddviewModallx" type="text" value="描述" onfocus="this.blur()" />
        <div style="position: absolute; top: 110px; left: 96px">
          <a-textarea
            class="lhx_AddviewModalnr2"
            style="resize: none; border: 1px solid #e5e7eb"
            v-model:value="groupDescription"
            rows="4"
            maxlength="255"
          ></a-textarea>
        </div>
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" class="tjbtn" @click="tjclick()">添加</a-button>
      <a-button class="gbbtn" @click="closeModal()">关闭</a-button>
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
            groupID.value = '';
            groupName.value = '';
            groupDescription.value = '';
            loading.value = false;
            setModalProps({ loading: false, confirmLoading: false });
          }, 10);
        }
      }

      const SjKeysl = SjKey();
      SjKeysl.$onAction(({ name, args }) => {
        if (name == 'setGroupIDsz' && args.length == 1) {
          setTimeout(() => {
            let GroupIDsz = SjKeysl.getGroupIDszInfos;
            let idsubscript = 1;
            let judgmentid;
            for (let i = 0; i < (GroupIDsz as any).length; i++) {
              if (i < 9) {
                judgmentid = '000' + idsubscript;
              } else if (i >= 9 && i < 99) {
                judgmentid = '00' + idsubscript;
              } else if (i >= 99 && i < 999) {
                judgmentid = '0' + idsubscript;
              } else {
                judgmentid = idsubscript;
              }
              if (judgmentid == GroupIDsz[i]) {
              } else {
                let judgmentssc = xhfun(GroupIDsz, judgmentid, idsubscript);
                if (judgmentssc == idsubscript) {
                  groupID.value = judgmentid;
                  break;
                }
              }
              idsubscript++;
            }
            if (idsubscript == (GroupIDsz as any).length + 1) {
              if (idsubscript < 10) {
                groupID.value = '000' + idsubscript;
              } else if (idsubscript >= 10 && idsubscript < 100) {
                groupID.value = '00' + idsubscript;
              } else if (idsubscript >= 100 && idsubscript < 1000) {
                groupID.value = '0' + idsubscript;
              } else {
                groupID.value = idsubscript;
              }
            }
          }, 10);
        }
      });
      function xhfun(szgroupid, judgmentid, jussc) {
        for (let i = 0; i < szgroupid.length; i++) {
          if (judgmentid == szgroupid[i]) {
            jussc++;
          }
        }
        return jussc;
      }
      const groupStore = groupInfoStore();
      function tjclick() {
        let grnamesz = SjKeysl.getgroupnameszInfos;
        let grnamepd = true;
        for (let i = 0; i < (grnamesz as any).length; i++) {
          if (groupName.value == grnamesz[i]) {
            grnamepd = false;
          }
        }
        if (grnamepd == false) {
          message.error('视图组名已存在，请重新输入视图组名！');
        } else {
          if (groupName.value == '') {
            message.error('请填写视图组名，视图组名不可为空');
          } else {
            let groupsz = {
              GroupID: groupID.value,
              GroupName: groupName.value,
              Description: groupDescription.value,
              GroupRelationInfos: [],
            };
            groupStore.creatNewGroup(groupsz).then((res) => {
              if (res == 'error') {
              } else {
                closeModal();
                message.success('添加成功');
                groupStore.getAllgroup();
              }
            });
          }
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
        tjclick,
      };
    },
  });
</script>
<style scoped>
  
</style>
