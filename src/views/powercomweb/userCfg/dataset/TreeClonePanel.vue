<script setup lang="ts">
import type { Dataset } from './type'
import type { ContextMenuItem, TreeItem } from '@/components/Tree'
import { LeftOutlined, RightOutlined } from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'
import { h, onMounted, ref, watchEffect } from 'vue'
import { cloneTreeNode, delTreeNode, editTreeNode, getAllTreeNodes } from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModal } from '@/components/Modal'
import { BasicTree } from '@/components/Tree'

const props = defineProps<{
  selectedData: Dataset | undefined
}>()

const rightLoading = ref(false)
const targetTree = ref<TreeItem[]>([])
async function getTargetTree(id: string) {
  rightLoading.value = true
  try {
    const { result } = await getAllTreeNodes(id)
    targetTree.value = result
    targetTree.value[0].disableCheckbox = true
  } catch (err) {
    ErrorHandle(err)
  }
  finally {
    rightLoading.value = false
  }
}

watchEffect(() => {
  if (props.selectedData) {
    getTargetTree(props.selectedData.DataSetID)
  }
})

const sourceDataSetID = '0000'
const sourceTree = ref<TreeItem[]>([])
const sourceIds = ref<string[]>([])
async function getSourceTree() {
  try {
    const { result } = await getAllTreeNodes(sourceDataSetID)
    sourceTree.value = result
    sourceTree.value[0].disableCheckbox = true
  } catch (err) {
    ErrorHandle(err)
  }
}

onMounted(() => {
  getSourceTree()
})

const targetId = ref<string[]>([])
const leftTargetId = ref<string[]>([])
const rightCheckedKeys = ref<string[]>([])

async function cloneToLeft() {
  if (!rightCheckedKeys.value.length) return message.error('请选择要克隆的树节点')
  if (!leftTargetId.value.length) return message.error('请选择要克隆到的树节点')
  message.info({ content: '正在克隆,请稍等', key: 'clone', duration: 0 })
  try {
    await cloneTreeNode({
      SourceDataSetID: props.selectedData!.DataSetID,
      SourceTreeNodeIDs: rightCheckedKeys.value,
      TargetDataSetID: sourceDataSetID,
      TargetParentTreeNodeID: leftTargetId.value.at(0),
    })
    message.destroy('clone')
    await getSourceTree()
    message.success('克隆完成')
  } catch (err) {
    ErrorHandle(err)
  }
}

async function cloneToRight() {
  if (!sourceIds.value.length) return message.error('请选择要克隆的树节点')
  if (!targetId.value.length) return message.error('请选择要克隆到的树节点')
  message.info({ content: '正在克隆,请稍等', key: 'clone', duration: 0 })
  try {
    await cloneTreeNode({
      SourceDataSetID: sourceDataSetID,
      SourceTreeNodeIDs: sourceIds.value,
      TargetDataSetID: props.selectedData?.DataSetID,
      TargetParentTreeNodeID: targetId.value.at(0),
    })
    message.destroy('clone')
    await getTargetTree(props.selectedData!.DataSetID)
    message.success('克隆完成')
  } catch (err) {
    ErrorHandle(err)
  }
}

async function handleDeleteNode(node: TreeItem) {
  Modal.confirm({
    title: '确认删除吗？',
    content: '确认删除该节点吗？',
    class: 'tips-modal',
    onOk: async () => {
      try {
        await delTreeNode(node.DataSetID, node.TreeNodeID)
        targetId.value = []
        await getTargetTree(node.DataSetID)
        message.success('删除成功')
      } catch (err) {
        ErrorHandle(err)
      }
    },
  })
}

const [register, { openModal, closeModal }] = useModal()
const rootNodeName = ref('')
const rootNode = ref<TreeItem>()
const isLoading = ref(false)
const onBeforeRightClick = (node: TreeItem): ContextMenuItem[] => {
  if (node.TreeNodeType === 'ntRoot') {
    return [{
      label: '修改名称',
      handler: () => {
        rootNodeName.value = node.TreeNodeName
        rootNode.value = node
        openModal()
      },
    }]
  }
  return [{
    label: '删除',
    handler: () => handleDeleteNode(node),
  }]
}

async function handleChangeRootName() {
  if (!rootNodeName.value) {
    return message.error('请输入节点名称')
  }
  isLoading.value = true
  try {
    await editTreeNode({ ...rootNode.value, TreeNodeName: rootNodeName.value })
    await getTargetTree(rootNode.value!.DataSetID)
    closeModal()
  } catch (error) {
    ErrorHandle(error)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="box">
    <div class="left">
      <BasicTree
        v-model:checked-keys="sourceIds"
        v-model:selected-keys="leftTargetId"
        :replace-fields="{
          children: 'ChildTreeNodeExInfos',
          title: 'TreeNodeName',
          key: 'TreeNodeID',
        }"
        :tree-data="sourceTree"
        search
        selectable
        checkable
        expand-on-search
      />
    </div>

    <div class="btns">
      <a-button type="primary" :icon="h(RightOutlined)" :disabled="!targetId.length" @click="cloneToRight" />
      <a-button type="primary" :icon="h(LeftOutlined)" :disabled="!leftTargetId.length" @click="cloneToLeft" />
    </div>

    <div class="right">
      <a-spin :spinning="rightLoading">
        <BasicTree
          v-model:selected-keys="targetId"
          v-model:checked-keys="rightCheckedKeys"
          :replace-fields="{
            children: 'ChildTreeNodeExInfos',
            title: 'TreeNodeName',
            key: 'TreeNodeID',
          }"
          :before-right-click="onBeforeRightClick"
          :tree-data="targetTree"
          search
          selectable
          checkable
          expand-on-search
        />
      </a-spin>
    </div>

    <BasicModal
      title="修改名称"
      wrap-class-name="DefaultModal"
      :can-fullscreen="false"
      ok-text="确定"
      cancel-text="取消"
      :confirm-loading="isLoading"
      @register="register"
      @ok="handleChangeRootName"
    >
      <div class="flex items-center p-6 gap-4">
        <span class="flex-shrink-0">节点名称:</span>
        <a-input v-model:value="rootNodeName" placeholder="请输入" />
      </div>
    </BasicModal>
  </div>
</template>

<style scoped lang="less">
[data-theme="dark"] .vben-basic-tree {
  background-color: transparent;
}

.box {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .left, .right {
    width: 48%;
    height: calc(100vh - 80px);
    overflow: auto;
    border: 1px solid #666;
  }

  .btns {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
}
</style>
