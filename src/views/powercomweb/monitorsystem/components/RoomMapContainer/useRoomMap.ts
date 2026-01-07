import type { ComputedRef, MaybeRef } from 'vue'
import type { Equipment } from '@/views/powerMap/type'
import { computed, ref, unref, watch } from 'vue'
import { fetchTreeNode } from '@/api/econf/econf'
import { getQuantityInfosFormIDs } from '@/api/sys/AmConfig/Amcfg'
import { getRelateQuantity } from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'
import { useTreeNode } from '@/composables/useTreeNode'
import { QuantityTypeLabelMap } from '@/config/config'

export interface Cabinet {
  id: string
  name: string
  type: string
  equipment: Equipment[]
  unit_count: number
}

export interface Device {
  id: string
  name: string
}

export interface Quantity {
  id: string
  name: string
}

export function useRoomMap(TreeNodeID: MaybeRef<string> | ComputedRef<string>) {
  const DataSetID = localStorage.getItem('DataSetID') || ''

  const { treeNodeMap, getParentId } = useTreeNode()

  const nodeInfo = computed(() => treeNodeMap.value.get(unref(TreeNodeID)))

  const getParentStation = () => {
    let id = getParentId(unref(TreeNodeID))
    let node = treeNodeMap.value.get(id)

    while (node && node.TreeNodeType !== 'ntStation') {
      id = getParentId(id)
      node = treeNodeMap.value.get(id)
    }

    return node
  }

  // 当前节点下所有的设备
  const deviceList = ref<Device[]>([])
  const getDeviceList = (node: any) => {
    const x: Device[] = []
    const y = (n: any) => {
      if (n.TreeNodeType === 'ntDevice') {
        x.push({ id: n.TreeNodeID, name: n.TreeNodeName })
      }
      if (n.ChildTreeNodeExInfos) {
        n.ChildTreeNodeExInfos.forEach(y)
      }
    }
    y(node)
    return x
  }
  const cabinetList = ref<Cabinet[]>([])
  // 查询机柜列表，需要从父级站节点的资源数据中获取
  const queryCabinetList = async () => {
    try {
      const { result } = await fetchTreeNode({ DataSetID, TreeNodeID: getParentStation().TreeNodeID })
      cabinetList.value = result.TreeNodeResData.ResourceData.filter(item => item.type === 'DeviceLoad')
    } catch (err) {
      ErrorHandle(err)
    }
  }

  const quantityList = ref<Quantity[]>([])
  // 查询当前节点关联的量
  const queryQuantityList = async () => {
    try {
      const { result: { CUQuantityIDs } } = await getRelateQuantity(DataSetID, unref(TreeNodeID))
      const ids: string[] = CUQuantityIDs.map(item => item.QuantityID)
      if (!ids.length) return
      const { result } = await getQuantityInfosFormIDs({ QuantityIDs: ids })
      quantityList.value = result.map(item => ({ id: item.QuantityID, name: item.QuantityName, type: QuantityTypeLabelMap[item.QuantityType] }))
    } catch (err) {
      ErrorHandle(err)
    }
  }

  watch(() => unref(TreeNodeID), () => {
    queryCabinetList()
    queryQuantityList()
    deviceList.value = getDeviceList(nodeInfo.value)
  }, { immediate: true })

  return {
    cabinetList,
    nodeInfo,
    deviceList,
    quantityList,
  }
}
