<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="树节点扩展数据"
    @visible-change="handleShow"
    width="720px"
  >
    <template v-if="!loading">
      <div v-if="tndpd == '1'">
        <input
          class="lhx_TreeNodeModallx"
          type="text"
          value="点击下方链接备份数据到本地"
          onfocus="this.blur()"
        /><br />
        <a :href="tndhref" class="lhx_TreeNodeModallx2">{{ tndhref }}</a>
      </div>
      <div v-if="tndpd == '2'">
        <input class="lhx_TreeNodeModallx" type="text" value="点击按钮选择数据文件" onfocus="this.blur()" />
        <input v-show="false" ref="fileRef" type="file" accept=".json" @change="fileChange" />
        <a-button class="lhx_TreeNodeModalczbtn" @click="fileclick()">打开文件</a-button>
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" class="lhx_TreeNodeModalqdbtn" @click="qdclick()">关闭</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { message } from 'ant-design-vue';
  import { dispositionid } from './Infoshow';
  import { TNDstore } from '@/views/powercomweb/monitorsystem/components/TreeNodeData';
  import { getTreeListStore } from './treeDataStore';
  const TreeListStore = getTreeListStore();
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();
      const tndpd = ref();
      const SjKeysl = SjKey();
      const tndhref = ref();

      const TNDstoresl = TNDstore();
      // let extendaddress;

      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          setTimeout(() => {
            tndpd.value = SjKeysl.gettreenodedatapd;
            if (tndpd.value == '1') {
              let xhr = new XMLHttpRequest();
              xhr.open('GET', './config.json', true);
              xhr.send(null);
              xhr.onreadystatechange = function () {
                if (xhr.status === 200 && xhr.readyState === 4) {
                  // extendaddress = JSON.parse(xhr.responseText).socketUrl;
                }
              };
              tndhref.value = '/EAGLE_DS/backupTreeNodeExtraData?TreeNodeID=' + dispositionid;
            }
            loading.value = false;
            setModalProps({ loading: false, confirmLoading: false });
          }, 10);
        }
      }

      function fileclick(this: any) {
        message.success('支持上传.json格式的文件');
        this.$refs.fileRef.dispatchEvent(new MouseEvent('click'));
      }
      function fileChange(e) {
        let fd = new FormData();
        var file = e.target.files[0];
        const blob = new Blob([file], { type: file.type });
        (blob as any).name = file.name;
        fd.append('fileExtraData', blob, 'blob_fileExtraData.json');
        TNDstoresl.postRecoveryTND(dispositionid, fd).then((res) => {
          if (res == 'error') {
            message.error('恢复当前树节点扩展数据失败，请重新操作！');
          } else {
            // if (res.code == 0) {
            SjKeysl.createcreatree(false);
            message.success('恢复当前树节点扩展数据成功！');
            setTimeout(() => {
              TreeListStore.getTreelistseq();
            }, 10);
            closeModal();
            // } else if (res.code == 1) {
            //   message.error('恢复当前树节点扩展数据失败，请重新操作！');
            //   // closeModal();
            // }
          }
        });
      }
      function qdclick() {
        closeModal();
      }

      return {
        register,
        loading,
        handleShow,
        closeModal,
        qdclick,
        tndpd,
        tndhref,
        fileclick,
        fileChange,
      };
    },
  });
</script>
<style scoped>
  
</style>
