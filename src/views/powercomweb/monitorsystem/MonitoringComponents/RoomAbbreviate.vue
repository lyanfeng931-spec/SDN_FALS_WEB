<script lang="ts" setup>
import type { TreeNodeDTO } from '@/api/econf/types/tree'
import { CompressOutlined, ExpandOutlined } from '@ant-design/icons-vue'
import { computed, provide, ref } from 'vue'
import { ROOM_LAYOUT_KEY } from '@/components/DashboardLayout/src/useDashboardLayoutContext'
import { router } from '@/router'
import { isNumber } from '@/utils/is'
import { transformIdToPath } from '@/utils/pathIdTransform'
import RoomMapContainer from '@/views/powercomweb/monitorsystem/components/RoomMapContainer/RoomMapContainer.vue'

const props = defineProps<{
  nodeInfo: TreeNodeDTO
  QINFO: any
}>()

function getRooms(nodes: TreeNodeDTO[]): TreeNodeDTO[] {
  const result: TreeNodeDTO[] = []

  nodes.forEach((node) => {
    if (node.TreeNodeType === 'ntRoom') {
      result.push(node)
    }
    if (node.ChildTreeNodeExInfos?.length) {
      result.push(...getRooms(node.ChildTreeNodeExInfos))
    }
  })

  return result
}

const rooms = computed(() => {
  return props.nodeInfo.ChildTreeNodeExInfos?.length ? getRooms(props.nodeInfo.ChildTreeNodeExInfos) : []
})

const pageIndex = ref(1)
const pageSize = ref(6)
const total = computed(() => rooms.value.length)

const roomsByPage = computed(() => {
  const start = (pageIndex.value - 1) * pageSize.value
  return rooms.value.slice(start, start + pageSize.value)
})

const handleClick = (node: any) => {
  router.push({ path: transformIdToPath(node.TreeNodeID) })
}

const isExpanded = ref(false)
const expandedIndex = ref<number | null>(null)
function expand(index: number) {
  expandedIndex.value = (pageIndex.value - 1) * pageSize.value + index
  isExpanded.value = true
}
function shrink() {
  if (expandedIndex.value !== null) {
    pageIndex.value = Math.floor(expandedIndex.value / pageSize.value) + 1
  }
  isExpanded.value = false
}

const displayRooms = computed(() => {
  if (!isExpanded.value) return roomsByPage.value
  return isNumber(expandedIndex.value) ? [rooms.value[expandedIndex.value]] : []
})
</script>

<template>
  <div class="box">
    <div :class="isExpanded ? 'expanded' : 'normal'">
      <div v-for="(room, index) in displayRooms" :key="index" :class="isExpanded ? 'expanded-room' : 'room'">
        <RoomMapContainer
          :node-info="room"
          :show-layout-setting="false"
        />
        <span class="title" @click="room && handleClick(room)">
          {{ room?.TreeNodeName }}{{ room ? '(进入)' : '无' }}
        </span>

        <div
          class="toolbar"
          @click.stop="isExpanded ? shrink() : expand(index)"
        >
          <component :is="isExpanded ? CompressOutlined : ExpandOutlined" class="text-20px" />
        </div>
      </div>
    </div>
    <div v-show="!isExpanded" class="text-right">
      <a-pagination
        v-model:current="pageIndex"
        v-model:page-size="pageSize"
        :total="total"
        show-less-items
      />
    </div>
  </div>
</template>

<style scoped>
.box {
  height: 100%;
  display: flex;
  flex-flow: column;
}
.normal {
  width: 100%;
  height: 100%;
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: repeat(3, 30%);
  grid-template-rows: repeat(2, 45%);
  justify-content: space-evenly;
  align-content: space-evenly;
  gap: 5% 2%;
}

.room {
  position: relative;
  display: flex;
  background-color: transparent;
  border-radius: 5px;
  justify-content: space-around;
  align-items: space-around;
  flex-direction: column;
  border: 1px solid #40aeff;
  transition: All 0.4s ease-in-out;
  -webkit-transition: AlL 0.4s ease-in-out;
}

.toolbar {
  position: absolute;
  top: 0;
  right: 0;
  background-color: rgba(0, 0, 0, 0.4);
  padding: 5px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  cursor: pointer;
  padding: 6px;
}

.expanded {
  width: 100%;
  height: 100%;
}

.expanded-room {
  width: 100%;
  height: 100%;
  display: flex;
  background-color: transparent;
  border-radius: 5px;
  justify-content: space-around;
  align-items: space-around;
  flex-direction: column;
  border: 1px solid #40aeff;
}

.room:hover {
  border: 1px solid #fff;
  transform: rotate(1deg) scale(1.2);
  -webkit-transform: rotate(1deg) scale(1.05);
}

.title {
  color: #fff;
  text-align: center;
  cursor: pointer;
}
</style>
