<script lang="ts">
import { message, Modal } from 'ant-design-vue'
import { computed, defineComponent, reactive, ref, watch } from 'vue'
import { getAllTreeNodes } from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'
import { Icon } from '@/components/Icon'
import { BasicModal, useModal, useModalInner } from '@/components/Modal'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { UsersInfoStore } from '@/store/modules/usersManage'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'
import DelTreeNodeModal from '@/views/powercomweb/datacfg/managecfg/components/DelTreeNodeModal.vue'
import EditTreeNodeModal from '@/views/powercomweb/datacfg/managecfg/components/EditTreeNodeModal.vue'
import Modal9 from './AddphotoModal.vue'

export default defineComponent({
  components: { BasicModal, Modal9, Icon, EditTreeNodeModal, DelTreeNodeModal },
  props: ['RecordData'],
  setup(props) {
    const datacfgInstance = datacfgStore()
    const UserStore = UsersInfoStore()
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    const [register, { closeModal }] = useModalInner()
    const [registerMDelTreeNode, { openModal: openModalDelTreeNode }] = useModal()
    const [registerMEditTreeNode, { openModal: openModalEditTreeNode }] = useModal()
    const loading = ref(true)
    const AdminTree = ref([]) as any
    const AdminTreexpandedKeys = ref([]) as any
    const AdminTreecheckedKeys = ref([]) as any
    let RecordAdminTreeNode = [] as any
    function AdminTreeCheck(checkedKeys, info) {
      // if(AdminTreecheckedKeys.value['checked'].length > 0){
      //   RecordAdminTreeNode.push(info.node)
      // }else{
      //   RecordAdminTreeNode = []
      // }

      let SelectKeys = checkedKeys.checked
      GetAdminTreeNodeInfoByKey(info.node, SelectKeys)// 也可以点击添加的时候再调用
    }
    async function GetAdminTreeNodeInfoByKey(node, SelectKeys) {
      if (SelectKeys.length > 0) {
        if (SelectKeys.includes(node.key)) {
          if (!RecordAdminTreeNode.some(item => item.key === node.key)) {
            RecordAdminTreeNode.push(node)
          }
          await SelectTreeChild(node, 'Select')
        } else { // 删除 RecordAdminTreeNode里面去掉勾选的 如果有子 把他下层子节点删除并且去掉选中
          for (let i = 0; i < RecordAdminTreeNode.length; i++) {
            if (RecordAdminTreeNode[i].key == node.key) {
              await SelectTreeChild(node, 'canSelect')
              RecordAdminTreeNode.splice(i, 1)
              break
            }
          }
        }
      } else {
        RecordAdminTreeNode = []
        AdminTreecheckedKeys.value.checked = []
      }
    }
    // 有子节点的把子节点也选中
    function SelectTreeChild(node, type) {
      const tempNodes = [] as any
      const tempKeys = [] as any
      const removeKeys = [] as any
      if (node.ChildTreeNodeExInfos?.length > 0) {
        const CurrentNode = node.ChildTreeNodeExInfos
        const TreeKeySet = new Set(RecordAdminTreeNode.map(item => item.key)) // 用Set来提高查找效率
        for (let i = 0; i < CurrentNode.length; i++) {
          const childNode = CurrentNode[i]
          if (type === 'Select') {
            // 批量记录选中节点
            if (!TreeKeySet.has(childNode.key)) {
              tempNodes.push(childNode)
              tempKeys.push(childNode.key)
            }
          } else {
            // 批量记录需要取消选中的节点
            if (TreeKeySet.has(childNode.key)) {
              removeKeys.push(childNode.key)
            }
          }
          // 递归处理当前子节点
          SelectTreeChild(childNode, type)
        }
        // 批量处理选中或取消选中的节点
        if (type === 'Select') {
          RecordAdminTreeNode.push(...tempNodes) // 批量添加新节点
          AdminTreecheckedKeys.value.checked.push(...tempKeys) // 批量添加 key
        } else {
          // 批量删除取消选中的节点
          RecordAdminTreeNode = RecordAdminTreeNode.filter(item => !removeKeys.includes(item.key))
          AdminTreecheckedKeys.value.checked = AdminTreecheckedKeys.value.checked.filter(key => !removeKeys.includes(key))
        }
      }
    }

    // 右边用户树
    const Tree = ref([]) as any
    const TreexpandedKeys = ref([]) as any
    const TreeselectedKeys = ref([]) as any
    let ReocrdTreeNode = null as any
    let FinallTree = [] as any
    function onTreeSelect(checkedKeys, info) {
      if (checkedKeys.length == 0) {
        ReocrdTreeNode = null
      } else {
        ReocrdTreeNode = info.node
      }
      // if(checkedKeys.length == 0){
      //   let parentKey = info.node?.parent?.key || info.node.key
      //   TreexpandedKeys.value = [parentKey]
      // }else{
      //   TreexpandedKeys.value = [info.node.key]
      // }
    }
    function treeRClick({ node }) {
      ReocrdTreeNode = node
      TreeselectedKeys.value = [node.key]
      // TreexpandedKeys.value = [node.key]
      datacfgInstance.createCurrentTreeNode(node)
    }

    function handleShow(visible: boolean) {
      if (visible == true) {
        AdminTreecheckedKeys.value = []
        TreexpandedKeys.value = []
        TreeselectedKeys.value = []
        RecordAdminTreeNode = []
        GetAdministratorGroupID()
      }
    }
    async function GetAdministratorGroupID() {
      let GroupInfo = UserStore.getGroup
      Tree.value = await GetTreeInfoByGroupID(props.RecordData.DataSetID)// 当前组ID树
      TreexpandedKeys.value = [Tree.value[0].key]
      for (const item of GroupInfo) {
        if (item.DataSetID == '0000') { // item.GroupName.indexOf('超级管理员') !== -1
          AdminTree.value = await GetTreeInfoByGroupID(item.DataSetID)// 管理员树
          AdminTreexpandedKeys.value = [AdminTree.value[0].key]
          break
        }
      }
    }
    async function GetTreeInfoByGroupID(DataSetID) {
      try {
        const res = await getAllTreeNodes(DataSetID)
        const TreeInfo = FinallManageTreeData(res.result)
        return TreeInfo
      } catch (err) {
        ErrorHandle(err)
      }
    }
    function FinallManageTreeData(TreeData, parentID = '') {
      TreeData.forEach((item) => {
        item.children = item.ChildTreeNodeExInfos
        item.title = item.TreeNodeName
        item.key = item.TreeNodeID
        item.PTreeNodeID = parentID
        if (item.ChildTreeNodeExInfos) {
          FinallManageTreeData(item.ChildTreeNodeExInfos, item.TreeNodeID)
        }
      })
      return TreeData
    }
    function SortKey(data, type) { // 最后点添加的时候排序
      if (type == 1) {
        return data.sort((a, b) => {
          // 将字符串按照 @ 符号分割为数组，并获取数组的长度
          let aLevels = a.split('@')
          let bLevels = b.split('@')

          // 比较数组长度（层级深度），长度短的在前
          if (aLevels.length !== bLevels.length) {
            return aLevels.length - bLevels.length
          } else {
            // 如果长度相同，比较字典序
            return a.localeCompare(b)
          }
        })
      } else {
        // 定义排序函数
        return data.sort((a, b) => {
          // 将路径按 @ 符号分割为数组，并获取数组的长度
          let aLevels = a.TreeNodeID.split('@')
          let bLevels = b.TreeNodeID.split('@')

          // 比较数组长度（层级深度），长度短的在前
          if (aLevels.length !== bLevels.length) {
            return aLevels.length - bLevels.length
          } else {
            // 如果长度相同，比较字典序
            return a.TreeNodeID.localeCompare(b.TreeNodeID)
          }
        })
      }
    }
    async function AddGroupTreeNode() {
      FinallTree = []
      if (!AdminTreecheckedKeys.value.checked || AdminTreecheckedKeys.value.checked.length === 0) { // RecordAdminTreeNode.length === 0
        message.info({ content: '请先在左侧选中你需要添加的节点', key: '1' })
      } else if (!ReocrdTreeNode) {
        message.info({ content: '请先在右侧选中一个节点', key: '1' })
      } else if (AdminTreecheckedKeys.value.checked.length > 0 && ReocrdTreeNode) {
        SortKey(AdminTreecheckedKeys.value.checked, 1)
        FinallTree = SortKey(RecordAdminTreeNode, 2)
        CloneTree()
        // let GroupFinallTree =  await buildTree(FinallTree) 先不使用
        // AddGroupTreeNodeByhttp(GroupFinallTree)
      } else {
        message.info({ content: '请先在左侧选中你需要添加的节点', key: '1' })
      }
    }
    function CloneTree() {
      message.loading({ content: '正在添加。。。', key: '1', duration: 80 })
      let parpm = {
        SourceGroupID: RecordAdminTreeNode[0].GroupID,
        SourceTreeNodeIDs: AdminTreecheckedKeys.value.checked,
        DestinGroupID: ReocrdTreeNode.GroupID,
        DestinParentTreeNodeID: ReocrdTreeNode.TreeNodeID,
      }
      TreeMenuRouteStore.CloneTreeNode(parpm).then(async (res) => {
        Tree.value = await GetTreeInfoByGroupID(props.RecordData.DataSetID)
        TreexpandedKeys.value = [Tree.value[0].key]
        message.success({ content: '添加成功', key: '1' })
        AdminTreecheckedKeys.value.checked = []
        RecordAdminTreeNode = []
        setTimeout(() => {
          message.destroy()
        }, 300)
      }).catch((err) => {
        ErrorHandle(err)
      })
    }
    function buildTree(data) {
      const tree = [] as any
      const map = {} // 存储节点的映射关系，便于快速查找

      // 首先将所有节点存入映射表中，并为每个节点初始化一个空的 children 数组
      data.forEach((node) => {
        node.children = []
        map[node.TreeNodeID] = node
      })

      // 遍历数据，将每个节点添加到其父节点的 children 数组中
      data.forEach((node) => {
        const parentID = node.PTreeNodeID
        if (parentID === '') {
          // 如果是根节点，则直接添加到 tree 数组中
          tree.push(node)
        } else {
          // 如果不是根节点，则将其添加到对应父节点的 children 数组中
          if (parentID in map) {
            map[parentID].children.push(node)
          } else {
            // 处理找不到父节点的情况，这里可以根据需求进行异常处理或忽略
            tree.push(node)
          }
        }
      })

      return tree
    }
    async function AddGroupTreeNodeByhttp(tree) {
      for (let i = 0; i < tree.length; i++) {
        let Parm = FillParm(tree[i], ReocrdTreeNode.key)
        try {
          let res = await TreeMenuRouteStore.AddTreeNode(Parm)
          let PID = res.result.TreeNodeID
          // 添加他们的子节点 AddGroupTreeNodeByhttpChild
          await AddGroupTreeNodeByhttpChild(tree[i], PID)
          if (i === tree.length - 1) {
            Tree.value = await GetTreeInfoByGroupID(props.RecordData.DataSetID)
            TreexpandedKeys.value = [Tree.value[0].key]
            message.success('添加成功')
          }
        } catch (err) {
          ErrorHandle(err) // 处理错误
        }
      }
    }
    async function AddGroupTreeNodeByhttpChild(tree, ID) {
      message.loading({ content: '正在添加请稍等...', key: '1' })
      for (let i = 0; i < tree.children.length; i++) {
        let child = tree.children[i]
        let Parm = FillParm(child, ID)
        try {
          let res = await TreeMenuRouteStore.AddTreeNode(Parm)
          let childID = res.result.TreeNodeID
          // 递归调用，将当前节点的 ID 作为下一个节点的父节点 ID
          await AddGroupTreeNodeByhttpChild(child, childID)
        } catch (err) {
          ErrorHandle(err)
        }
      }
    }
    function FillParm(nodeInfo, ID) {
      return {
        GroupID: ReocrdTreeNode.GroupID,
        DataSetID: ReocrdTreeNode.DataSetID,
        TreeNodeParentID: ID, /* 增加需要父ID，生成的ID在返回数据里面 */
        TreeNodeName: nodeInfo.TreeNodeName || '',
        TreeNodeType: nodeInfo.TreeNodeType || '',
        TreeNodeDisplayType: nodeInfo.TreeNodeDisplayType || '',
        TreeNodeDescribe: nodeInfo.TreeNodeDescribe || '',
        TreeNodeDisplayTypeData: nodeInfo.TreeNodeDisplayTypeData || {},
        TreeNodeResData: nodeInfo.TreeNodeResData || {},
        TreeNodeRegionData: nodeInfo.TreeNodeRegionData || [],
      }
    }
    function DelTreeNode() {
      datacfgInstance.createCurrentTreeNode(ReocrdTreeNode)
      setTimeout(() => {
        openModalDelTreeNode(true)
      }, 200)
      // let CUQuantityIDs = [] as any;
      // TreeMenuRouteStore.GetRelateQuantitys(ReocrdTreeNode.GroupID, ReocrdTreeNode.TreeNodeID).then((res)=>{
      //   CUQuantityIDs = res.result.CUQuantityIDs
      //   if(CUQuantityIDs.length > 0){
      //     DelNode('此节点已关联量，是否确认删除？')
      //   }else{
      //     DelNode('是否要删除当前节点！！！')
      //   }
      // }).catch((err)=>{
      //   //ErrorHandle(err)
      //   DelNode('是否要删除当前节点！！！')
      // })
    }
    function DelTNode() {
      AdminTreecheckedKeys.value.checked = []
      RecordAdminTreeNode = []
      ReocrdTreeNode = null
      GetAdministratorGroupID()
    }

    function Edittreenode() {
      openModalEditTreeNode(true)
    }
    function EidtSuccess() {
      GetAdministratorGroupID()
    }
    function close() {
      closeModal()
    }
    return {
      close,
      closeModal,
      loading,
      handleShow,
      register,
      AdminTree,
      AdminTreexpandedKeys,
      Tree,
      AdminTreeCheck,
      AdminTreecheckedKeys,
      AddGroupTreeNode,
      onTreeSelect,
      treeRClick,
      TreexpandedKeys,
      TreeselectedKeys,
      DelTreeNode,
      Edittreenode,
      registerMEditTreeNode,
      EidtSuccess,
      registerMDelTreeNode,
      DelTNode,
    }
  },
})
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="监控数据节点配置"
    :can-fullscreen="false"
    width="45%"
    :min-height="500"
    wrap-class-name="DefaultModal"
    :show-cancel-btn="false"
    :show-ok-btn="false"
    :centered="true"
    @register="register"
    @visible-change="handleShow"
  >
    <div style="display:flex;width:100%;height:500px">
      <div style="width:40%;height:100%;overflow: auto;min-height: 500px;border-right: 2px solid rgba(0, 185, 241, 1);">
        <a-tree
          v-model:expanded-keys="AdminTreexpandedKeys"
          v-model:checked-keys="AdminTreecheckedKeys"
          :tree-data="AdminTree"
          checkable
          :check-strictly="true"
          @check="AdminTreeCheck"
        />
      </div>
      <div style="width:10%;height:100%;display:   flex;align-items: center;justify-content: center;">
        <a-button type="primary" @click="AddGroupTreeNode">添加=>></a-button>
      </div>
      <div style="width:40%;height:100%;overflow: auto;min-height: 500px;border-left: 2px solid rgba(0, 185, 241, 1);">
        <a-directory-tree
          v-model:expanded-keys="TreexpandedKeys"
          v-model:selected-keys="TreeselectedKeys"
          :tree-data="Tree"
          :show-icon="false"
          @select="onTreeSelect"
          @right-click="treeRClick"
        >
          <template #switcherIcon />
          <template #title="{ data }">
            <a-dropdown :trigger="['contextmenu']">
              <div style="display: flex">
                <div v-if="data.TreeNodeType !== 'ntDevice'" style="width: 16px">
                  <Icon v-if="data.TreeNodeType == 'ntRoot'" icon="globe|svg" />
                  <Icon v-else-if="data.TreeNodeType == 'ntArea'" icon="map|svg" />
                  <Icon v-else-if="data.TreeNodeType == 'ntStation'" icon="folder|svg" />
                  <Icon v-else-if="data.TreeNodeType == 'ntRoom'" icon="站点|svg" />
                </div>
                <div v-else style="width: 16px">
                  <Icon v-if="data?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '700'" icon="电源|svg" />
                  <Icon v-else-if="data?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '701'" icon="电池|svg" />
                  <Icon v-else-if="data?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '800'" icon="空调|svg" />
                  <Icon v-else-if="data?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '801'" icon="视频|svg" />
                  <Icon v-else-if="data?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '802'" icon="电池|svg" />
                  <Icon v-else-if="data?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '803'" icon="环境|svg" />
                  <Icon v-else icon="其他|svg" />
                </div>
                <a-tooltip :title="data.title">
                  <div style="white-space:nowrap;text-overflow:ellipsis;overflow: hidden;max-width:150px">{{ data.title }}</div>
                </a-tooltip>
              </div>
              <!-- <span>{{ title }}</span> -->
              <template #overlay>
                <a-menu>
                  <a-menu-item @click="Edittreenode()">
                    <template #icon>
                      <Icon icon="修改节点|svg" />
                    </template> 编辑节点
                  </a-menu-item>
                  <a-menu-item style="width:100px" @click="DelTreeNode">
                    <template #icon>
                      <Icon icon="删除节点|svg" />
                    </template> 删除
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </template>
        </a-directory-tree>
      </div>
    </div>
    <!-- <template v-slot:footer >
      <div style="height:35px">
        <a-button type="error" style="position:absolute;right:20px" @click="close()">关闭</a-button>
      </div>
    </template> -->
  </BasicModal>
  <EditTreeNodeModal @register="registerMEditTreeNode" @eidt-success="EidtSuccess" />
  <DelTreeNodeModal @register="registerMDelTreeNode" @del-t-node="DelTNode" />
</template>

<style scoped>
:deep(.ant-tree .ant-tree-checkbox .ant-tree-checkbox-inner){
  border-color: white !important;
}
</style>
