import type { ComputedRef, MaybeRef } from 'vue'
import type { TreeNodeDTO } from '@/api/econf/types/tree'
import { computed, unref } from 'vue'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'

export type TreeNodeType = 'ntRoot' | 'ntArea' | 'ntStation' | 'ntRoom' | 'ntDevice'

export const useTreeNode = () => {
  const treeNodeStore = getTreeMenuRouteStore()

  const treeNodeMap = computed<Map<string, TreeNodeDTO>>(() => {
    const map = new Map()

    const traverse = (node: any) => {
      map.set(node.TreeNodeID, node)
      if (node.ChildTreeNodeExInfos) {
        node.ChildTreeNodeExInfos.forEach(traverse)
      }
    }

    treeNodeStore.getMengageTreeNodeInfos.forEach(traverse)
    return map
  })

  const getParentId = (id: MaybeRef<string> | ComputedRef<string>) => {
    return unref(id).slice(0, unref(id).lastIndexOf('@'))
  }

  const getParentNode = (id: MaybeRef<string> | ComputedRef<string>) => {
    const parentId = getParentId(unref(id))
    return treeNodeMap.value.get(parentId)
  }

  const getChildNodesByType = (id: MaybeRef<string> | ComputedRef<string>, type: TreeNodeType) => {
    const node = treeNodeMap.value.get(unref(id))
    if (!node || !node.ChildTreeNodeExInfos) return []
    const result: TreeNodeDTO[] = []
    node.ChildTreeNodeExInfos.forEach((child) => {
      if (child.TreeNodeType === type) {
        result.push(child)
      }
      if (child.ChildTreeNodeExInfos) {
        const childResults = getChildNodesByType(child.TreeNodeID, type)
        result.push(...childResults)
      }
    })
    return result
  }

  return {
    treeNodeMap,
    getParentId,
    getParentNode,
    getChildNodesByType,
  }
}
