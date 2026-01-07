<script lang="ts">
import { message, Modal } from 'ant-design-vue'
import { defineComponent, ref } from 'vue'
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'

export default defineComponent({
  components: { BasicModal },
  setup(props, context) {
    const cameraStore = useEcameraStore()
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    const loading = ref(true)
    const [register, { setModalProps, closeModal }] = useModalInner()
    const datacfgInstance = datacfgStore()
    const GroupID = ref()
    const DataSetID = ref('')
    const TreeNodeID = ref()
    const Treelist = ref([]) as any
    function handleShow(visible: boolean) {
      if (visible) {
        Treelist.value = []
        loading.value = true
        setModalProps({ loading: true, confirmLoading: true })
        const CurrentTreeNode = datacfgInstance.getCurrentTreeNode
        PDnodeType(CurrentTreeNode)
        loading.value = false
        if (CurrentTreeNode) {
          GroupID.value = CurrentTreeNode.GroupID
          DataSetID.value = CurrentTreeNode.DataSetID
          TreeNodeID.value = CurrentTreeNode.TreeNodeID
          Treelist.value.push({ TreeNodeID: CurrentTreeNode.TreeNodeID, TreeNodeName: CurrentTreeNode.TreeNodeName })
          CreatTreelist(CurrentTreeNode)
        }
        setModalProps({ loading: false, confirmLoading: false })
      }
    }
    function CreatTreelist(CurrentTreeNode) {
      if (CurrentTreeNode.ChildTreeNodeExInfos && CurrentTreeNode.ChildTreeNodeExInfos.length > 0) {
        CurrentTreeNode.ChildTreeNodeExInfos.forEach((item) => {
          Treelist.value.push({ TreeNodeID: item.TreeNodeID, TreeNodeName: item.TreeNodeName })
          CreatTreelist(item)
        })
      }
    }

    function qdclick() {
      Modal.confirm({
        title: '温馨提示',
        content: '删除该节点会同时删除所有关联关系',
        onOk() {
          DeleteNode()
        },
        onCancel() {},
        class: 'DefaultConfirm',
      })
    }
    function DeleteNode() {
      let treenodeinfo = {
        GroupID: GroupID.value,
        DataSetID: DataSetID.value,
        TreeNodeID: TreeNodeID.value,
      }
      // 删除的时候也得 也先得判断是不是视频设备
      // if(ZDY_Select == 'OlineVideo'){
      //   let param ={
      //     DeviceID:cameraStore.GetCameraDeviceID
      //   }
      //   cameraStore.delCameraDevice(param).then((res)=>{
      //     message.success({content:"视频服务--删除设备成功",key:'1'})
      //     cameraStore.UpdateLocalCameraDeviceInfos(cameraStore.GetCameraDeviceID,"Del");
      //     context.emit('DelVideo')
      //     TreeMenuRouteStore.DelTreeNode(GroupID.value, TreeNodeID.value).then(() => {
      //       TreeMenuRouteStore.EditLocalMenageTreeInfo(treenodeinfo, 'Del', '');
      //       closeModal();
      //       context.emit('DelTNode')
      //       message.success({content:"节点删除成功",key:'1'})
      //     }).catch((err) => {
      //       ErrorHandle(err)
      //     });
      //   }).catch((err)=>{
      //     ErrorHandle(err)
      //   })
      // }else{
      //   TreeMenuRouteStore.DelTreeNode(GroupID.value, TreeNodeID.value)
      //     .then(() => {
      //       TreeMenuRouteStore.EditLocalMenageTreeInfo(treenodeinfo, 'Del', '');
      //       closeModal();
      //       context.emit('DelTNode')
      //       message.success({content:"节点删除成功",key:'1'})
      //     })
      //     .catch((err) => {
      //       ErrorHandle(err)
      //       //console.log(err);
      //   });
      // }
      TreeMenuRouteStore.DelTreeNode(DataSetID.value, TreeNodeID.value)
        .then(() => {
          TreeMenuRouteStore.EditLocalMenageTreeInfo(treenodeinfo, 'Del', '')
          closeModal()
          context.emit('DelTNode')
          message.success({ content: '节点删除成功', key: '1' })
        })
        .catch((err) => {
          ErrorHandle(err)
        })
    }
    let ZDY_Select = ''
    function PDnodeType(TreeNode) {
      if (TreeNode.TreeNodeType == 'ntDevice' && TreeNode.TreeNodeDisplayType == 'dtCustom') {
        if (TreeNode.TreeNodeDisplayTypeData.CustomType == 'OlineVideo') {
          ZDY_Select = 'OlineVideo'
        }
      }
    }

    return {
      register,
      loading,
      handleShow,
      closeModal,
      qdclick,
      GroupID,
      TreeNodeID,
      Treelist,
    }
  },
})
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="删除节点"
    width="45%"
    :min-height="400"
    wrap-class-name="DefaultModal"
    :centered="true"
    :can-fullscreen="false"
    @register="register"
    @visible-change="handleShow"
  >
    <div style="width:100%;height:400px;max-height: 380px;overflow-y: auto;">
      <div style="display:flex;flex-direction: column;align-items:center;color:red;width: 100%;">
        <div v-for="(item, index) in Treelist" :key="index" style="display:flex;margin-top:1%;height:25px;justify-content: space-between;width:100%">
          <div style="width:50%;margin-left:2%">节点ID：{{ item.TreeNodeID }}</div>
          <div style="width:50%;margin-left:5%">节点名称：{{ item.TreeNodeName }}</div>
        </div>
      </div>
    </div>
    <template #footer>
      <a-button type="primary" @click="qdclick()">确定</a-button>
      <a-button @click="closeModal()">取消</a-button>
    </template>
  </BasicModal>
</template>

<style scoped></style>
