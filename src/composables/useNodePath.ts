// useNodePath.ts
import { useTreeNode } from './useTreeNode'

export function useNodePath() {
  const { treeNodeMap, getParentId } = useTreeNode()

  /**
   * 获取所有父节点（排除 ntRoot）
   */
  const getParentNodes = (id: string) => {
    const parents: any[] = []
    let currentId = getParentId(id)
    let node = treeNodeMap.value.get(currentId)

    while (node) {
      if (node.TreeNodeType !== 'ntRoot') {
        parents.push(node)
      }
      currentId = getParentId(currentId)
      node = treeNodeMap.value.get(currentId)
    }

    return parents.reverse()
  }

  const getFullPathNames = (id: string, separator = '-') => {
    const node = treeNodeMap.value.get(id)
    if (!node) return ''

    const parents = getParentNodes(id)
    const names = parents.map(n => n.TreeNodeName)

    // 加上当前节点名称
    names.push(node.TreeNodeName)

    return names.join(separator)
  }

  return {
    getParentNodes,
    getFullPathNames,
  }
}
