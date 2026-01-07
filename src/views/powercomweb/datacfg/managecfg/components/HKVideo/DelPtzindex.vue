<script lang="ts">
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { useEcameraStore } from '@/store/modules/VideoCfgStore'
import { Modal } from 'ant-design-vue'
import { defineComponent, nextTick, ref } from 'vue'

export default defineComponent({
  components: { BasicModal },
  props: ['Qinfo', 'abc'],
  setup(props, { emit }) {
    const cameraStore = useEcameraStore()
    const AMcfgStore = AmcfgStore()
    const loading = ref(true)
    const [register, { setModalProps, closeModal }] = useModalInner()
    const GroupID = ref()
    const TreeNodeID = ref()
    const Treelist = ref([]) as any
    function handleShow(visible: boolean) {
      if (visible) {
        nextTick(() => {
          Treelist.value = []
          loading.value = true
          setModalProps({ loading: true, confirmLoading: true })
          loading.value = false
          if (props.Qinfo.length > 0) {
            const QuantityIDs = props.Qinfo.map(item => item.CUQuantityID)
            AMcfgStore.GetCameraQuantityInfosFormIDs({ QuantityIDs }).then((res) => {
              CreatTreelist(res?.result)
            }).catch((err) => {
              ErrorHandle(err, '/ecu/getQuantityInfosFormIDs')
            })
          }
          setModalProps({ loading: false, confirmLoading: false })
        })
      }
    }
    function CreatTreelist(CurrentTreeNode) {
      for (let i = 0; i < CurrentTreeNode.length; i++) {
        let item = CurrentTreeNode[i]
        Treelist.value.push({ TreeNodeID: item.QuantityID, TreeNodeName: item.QuantityLocationDescription + item.QuantityName })
      }
    }
    function qdclick() {
      Modal.confirm({
        title: '温馨提示',
        content: '是否要删除此预置位',
        onOk() {
          closeModal()
          if (Treelist.value.length > 0) {
            let RelateQuantitys = Treelist.value.map(item => ({
              CUQuantityID: item.TreeNodeID,
            }))
            cameraStore.delRelateQuantity({ RelateQuantitys })
          }

          emit('DelPtz')
        },
        onCancel() { closeModal() },
        class: 'DefaultConfirm',
      })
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
    title="预置点删除"
    width="45%"
    :min-height="400"
    wrap-class-name="DefaultModal"
    :centered="true"
    :can-fullscreen="false"
    @register="register"
    @visible-change="handleShow"
  >
    <div style="width:100%;height:400px;max-height: 380px;overflow-y: auto;">
      <div style="display:flex;flex-direction: column;color:red;gap:1%">
        <div v-for="(item, index) in Treelist" :key="index" style="display:flex;gap: 15px">
          <div style="flex: none;">
            量ID：{{ item.TreeNodeID }}
          </div>
          <div>
            量名称：{{ item.TreeNodeName }}
          </div>
        </div>
      </div>
    </div>
    <template #footer>
      <a-button type="primary" @click="qdclick()">
        确定
      </a-button>
      <a-button @click="closeModal()">
        取消
      </a-button>
    </template>
  </BasicModal>
</template>

<style scoped></style>
