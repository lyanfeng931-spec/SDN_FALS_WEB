<script setup>
import {
  CheckCircleFilled,
  CloseCircleFilled,
  QuestionCircleFilled,
  WarningFilled, // 【新增点】：导入新的告警图标
} from '@ant-design/icons-vue'
import { computed, defineComponent, ref, watch } from 'vue'

const props = defineProps({
  visible: Boolean,
  trunkData: {
    type: Object,
    default: () => ({ containedCables: [], source_equipment: '' }),
  },
  allDevicesMap: {
    type: Map,
    default: () => new Map(),
  },
  allDcDevices: {
    type: Array,
    default: () => [],
  },
  allLoadCabinets: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['close'])

const VNodes = defineComponent({
  props: { vnodes: { type: Object, required: true } },
  render() {
    return this.vnodes
  },
})

const selectedSources = ref([])
const selectedTargets = ref([])

const sourceOptions = computed(() =>
  props.allDcDevices.map(d => ({ value: d.id, label: d.name })),
)

const targetOptions = computed(() =>
  props.allLoadCabinets.map(d => ({ value: d.id, label: d.name })),
)

const columns = [
  { title: '起点设备 (端口)', dataIndex: 'sourceName', key: 'sourceName', width: '25%' },
  { title: '所属机柜', dataIndex: 'parentLoadCabinetName', key: 'cabinetName', width: '20%' },
  { title: '终点设备 (端口)', dataIndex: 'targetName', key: 'targetName', width: '25%' },
  { title: '线缆类型', dataIndex: 'cable_type', key: 'type', align: 'center' },
  { title: '线缆规格 (mm²)', dataIndex: 'specifications', key: 'spec', align: 'center' },
  { title: '状态', dataIndex: 'status', key: 'status', align: 'center' },
]

const filteredCables = computed(() => {
  if (selectedSources.value.length === 0 || selectedTargets.value.length === 0) {
    return []
  }

  // 使用Set加速查找
  const sourceSet = new Set(selectedSources.value)
  const targetSet = new Set(selectedTargets.value)

  const baseCableList = []
  props.allDevicesMap.forEach((device) => {
    if (device.type === 'Cable' && device.parentLoadCabinetId) {
      // 直接在遍历时过滤，减少中间数组
      if (sourceSet.has(device.source_equipment) && targetSet.has(device.parentLoadCabinetId)) {
        baseCableList.push(device)
      }
    }
  })

  // 映射出包含状态的完整数据列表
  const mappedCables = baseCableList.map((cable) => {
    const sourceDevice = props.allDevicesMap.get(cable.source_equipment)
    const targetDevice = props.allDevicesMap.get(cable.end_equipment)
    return {
      id: cable.id,
      source_equipment: cable.source_equipment,
      end_equipment: cable.end_equipment,
      source_port: cable.source_port,
      end_port: cable.end_port,
      cable_type: cable.cable_type,
      specifications: cable.specifications,
      parentLoadCabinetId: cable.parentLoadCabinetId,
      sourceName: `${sourceDevice?.name || cable.source_equipment} (#${cable.source_port})`,
      parentLoadCabinetName:
          props.allDevicesMap.get(cable.parentLoadCabinetId)?.name || cable.parentLoadCabinetId,
      targetName: `${targetDevice?.name || cable.end_equipment} (#${cable.end_port})`,
      status: cable.currentState?.status ?? -1,
    }
  })

  // 对映射后的列表进行排序：异常状态排在前面
  return mappedCables.sort((a, b) => {
    const isANormal = a.status === 0
    const isBNormal = b.status === 0
    if (isANormal && !isBNormal) return 1
    if (!isANormal && isBNormal) return -1
    return 0
  })
})

watch(
  () => props.visible,
  (isVisible) => {
    if (isVisible) {
      if (props.trunkData && props.trunkData.source_equipment) {
        // 模式1：从DC设备查询 - 预选当前DC，终点选择所有相关机柜
        selectedSources.value = [props.trunkData.source_equipment]
        if (Array.isArray(props.trunkData.containedCables) && props.trunkData.containedCables.length > 0) {
          const targetCabinetIds = new Set(
            props.trunkData.containedCables.map(c => c.parentLoadCabinetId).filter(Boolean),
          )
          selectedTargets.value = Array.from(targetCabinetIds)
        } else {
          // 没有指定机柜时，全选所有机柜
          selectedTargets.value = props.allLoadCabinets.map(d => d.id)
        }
      } else if (props.trunkData && Array.isArray(props.trunkData.containedCables) && props.trunkData.containedCables.length > 0) {
        // 模式2：从机柜查询 - 起点全选，预选当前机柜
        selectedSources.value = props.allDcDevices.map(d => d.id)
        const targetCabinetIds = new Set(
          props.trunkData.containedCables.map(c => c.parentLoadCabinetId).filter(Boolean),
        )
        selectedTargets.value = Array.from(targetCabinetIds)
      } else {
        selectedSources.value = []
        selectedTargets.value = []
      }
    }
  },
)

const selectAllSources = () => {
  selectedSources.value = props.allDcDevices.map(d => d.id)
}
const clearAllSources = () => {
  selectedSources.value = []
}
const selectAllTargets = () => {
  selectedTargets.value = props.allLoadCabinets.map(d => d.id)
}
const clearAllTargets = () => {
  selectedTargets.value = []
}

// 【修改点】：修改 getStatusInfo 函数，适配新的状态码
const getStatusInfo = (status) => {
  switch (status) {
    case 0:
      return {
        text: '正常',
        className: 'status-normal',
        icon: CheckCircleFilled,
      }
    case 1:
      return {
        text: '停电', // 将 "告警" 改为 "停电"
        className: 'status-alarm',
        icon: CloseCircleFilled,
      }
    case 2: // 新增 case
      return {
        text: '过载',
        className: 'status-overload', // 使用新的 class
        icon: WarningFilled,
      }
    default:
      return {
        text: '未知',
        className: 'status-unknown',
        icon: QuestionCircleFilled,
      }
  }
}

const pagination = ref({
  current: 1,
  pageSize: 10,
  defaultPageSize: 10,
  pageSizeOptions: ['10', '20', '50', '100'],
  showSizeChanger: true,
  showTotal: total => `共 ${total} 条`,
})
const handleCancel = () => {
  emit('close')
  setTimeout(() => {
    pagination.value.current = 1
  }, 100)
}

function handleChange(p) {
  if (p.pageSize !== pagination.value.pageSize) {
    pagination.value.current = 1
  }
  else {
    pagination.value.current = p.current
  }
  pagination.value.pageSize = p.pageSize
}
</script>

<template>
  <a-modal
    :visible="visible"
    title="负载电源查询"
    width="80%"
    style="max-width: 1050px"
    wrap-class-name="DefaultModal"
    :mask-closable="false"
    @cancel="handleCancel"
  >
    <div class="modal-content">
      <div class="filter-form">
        <a-form layout="inline">
          <a-form-item label="直流屏 (起点)">
            <a-select
              v-model:value="selectedSources"
              mode="multiple"
              style="width: 300px"
              placeholder="可多选或全选"
              allow-clear
              show-search
              max-tag-count="responsive"
              option-filter-prop="label"
            >
              <a-select-option
                v-for="opt in sourceOptions"
                :key="opt.value"
                :value="opt.value"
                :label="opt.label"
              >
                {{ opt.label }}
              </a-select-option>

              <template #dropdownRender="{ menuNode: menu }">
                <VNodes :vnodes="menu" />
                <a-divider style="margin: 4px 0" />
                <div class="dropdown-footer" @mousedown.prevent>
                  <a-button type="link" size="small" @click.stop="selectAllSources">全选</a-button>
                  <a-button type="link" size="small" @click.stop="clearAllSources">清空</a-button>
                </div>
              </template>
            </a-select>
          </a-form-item>
          <a-form-item label="负载机柜 (终点)">
            <a-select
              v-model:value="selectedTargets"
              mode="multiple"
              style="width: 300px"
              placeholder="可多选或全选"
              allow-clear
              show-search
              max-tag-count="responsive"
              option-filter-prop="label"
            >
              <a-select-option
                v-for="opt in targetOptions"
                :key="opt.value"
                :value="opt.value"
                :label="opt.label"
              >
                {{ opt.label }}
              </a-select-option>

              <template #dropdownRender="{ menuNode: menu }">
                <VNodes :vnodes="menu" />
                <a-divider style="margin: 4px 0" />
                <div class="dropdown-footer" @mousedown.prevent>
                  <a-button type="link" size="small" @click.stop="selectAllTargets">全选</a-button>
                  <a-button type="link" size="small" @click.stop="clearAllTargets">清空</a-button>
                </div>
              </template>
            </a-select>
          </a-form-item>
        </a-form>
      </div>

      <a-table
        :columns="columns"
        :data-source="filteredCables"
        :pagination="pagination"
        row-key="id"
        bordered
        size="small"
        class="cable-table DefaultTable"
        @change="handleChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <div
              class="status-pill" :class="[getStatusInfo(record.status).className]"
              :title="getStatusInfo(record.status).text"
            >
              <component :is="getStatusInfo(record.status).icon" class="status-icon" />
              <span>{{ getStatusInfo(record.status).text }}</span>
            </div>
          </template>
        </template>
      </a-table>
    </div>

    <template #footer>
      <a-button key="back" type="primary" class="custom-close-btn" @click="handleCancel">
        关 闭
      </a-button>
    </template>
  </a-modal>
</template>

<style scoped lang="less">
/* 整体布局与筛选区样式 */
.modal-content {
  padding: 24px;

  .filter-form {
    padding: 12px;

    :deep(.ant-col.ant-form-item-label) {
      width: auto;
    }
  }
}

.dropdown-footer {
  padding: 4px 8px;
  display: flex;
  justify-content: space-between;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 12px;
  font-weight: 500;
  font-size: 12px;
  color: #fff;
  white-space: nowrap;
}
.status-icon {
  margin-right: 6px;
  font-size: 14px;
}
.status-normal {
  background-color: #18a058;
}
.status-alarm {
  background-color: #d03050;
}
/* 【新增点】：为过载状态添加样式 */
.status-overload {
  background-color: #d03050; /* 和停电使用一样的红色背景 */
}
.status-unknown {
  background-color: #909399;
}
</style>
