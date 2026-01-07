<script setup lang="ts">
import { ProfileFilled } from '@ant-design/icons-vue'
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  visible: boolean
  selectedComponentData: any
  allComponentIds: any[]
  allComponents: any[]
  data: any
}>()
const emit = defineEmits(['update:visible', 'updateComponentProps', 'saveChanges'])
const localProps = ref<any>()
const rackList = computed(() => props.data.cabinetList)
const equipmentList = computed(() => props.data.deviceList)
const quantityList = computed(() => props.data.quantityList)
const componentName = computed(() => {
  if (!props.selectedComponentData) return ''
  switch (props.selectedComponentData.type) {
    case 'Wall':
      return '墙体'
    case 'Rack':
      return '机柜'
    case 'LeftDoor':
      return '左开门'
    case 'RightDoor':
      return '右开门'
    case 'DoubleDoor':
      return '双门'
    case 'AirConditioner':
      return '精密空调'
    case 'BatteryGroup':
      return '蓄电池组'
    case 'Floor':
      return '地板'
    case 'TextLabel':
      return '文字标签'
    case 'Window':
      return '窗户'
    case 'Staircase':
      return '楼梯口'
    case 'TempHumiditySensor':
      return '温湿度传感器'
    case 'SmokeSensor':
      return '烟雾传感器'
    case 'WaterSensor':
      return '水浸传感器'
    default:
      return '未知部件'
  }
})

const usedRackIds = computed(() => {
  if (!props.allComponents) return new Set()
  const used = new Set()
  props.allComponents.forEach((comp) => {
    if (comp.type === 'Rack' && comp.props && comp.props.rackId) {
      // 排除当前正在编辑的组件
      if (
        !props.selectedComponentData
        || comp.id !== props.selectedComponentData.id
      ) {
        used.add(comp.props.rackId)
      }
    }
  })
  return used
})

const usedEquipmentIds = computed(() => {
  if (!props.allComponents) return new Set()
  const used = new Set()
  props.allComponents.forEach((comp) => {
    // 收集所有使用equipmentId的组件（Rack, AirConditioner, BatteryGroup）
    if (comp.props) {
      if (comp.type === 'Rack' && comp.props.equipmentId) {
        if (
          !props.selectedComponentData
          || comp.id !== props.selectedComponentData.id
        ) {
          used.add(comp.props.equipmentId)
        }
      } else if (
        ['AirConditioner', 'BatteryGroup'].includes(comp.type)
        && comp.props.targetId
      ) {
        if (
          !props.selectedComponentData
          || comp.id !== props.selectedComponentData.id
        ) {
          used.add(comp.props.targetId)
        }
      }
    }
  })
  return used
})

const usedQuantityIds = computed(() => {
  if (!props.allComponents) return new Set()
  const used = new Set()
  props.allComponents.forEach((comp) => {
    // 收集量ID使用情况：门、传感器
    if (comp.props) {
      // 门类组件
      if (
        ['LeftDoor', 'RightDoor', 'DoubleDoor'].includes(comp.type)
        && comp.props.targetId
      ) {
        if (
          !props.selectedComponentData
          || comp.id !== props.selectedComponentData.id
        ) {
          used.add(comp.props.targetId)
        }
      }
      // 烟雾和水浸传感器
      if (
        ['SmokeSensor', 'WaterSensor'].includes(comp.type)
        && comp.props.quantityId
      ) {
        if (
          !props.selectedComponentData
          || comp.id !== props.selectedComponentData.id
        ) {
          used.add(comp.props.quantityId)
        }
      }
      // 温湿度传感器
      if (comp.type === 'TempHumiditySensor') {
        if (
          comp.props.tempQuantityId
          && (!props.selectedComponentData
            || comp.id !== props.selectedComponentData.id)
        ) {
          used.add(comp.props.tempQuantityId)
        }
        if (
          comp.props.humidityQuantityId
          && (!props.selectedComponentData
            || comp.id !== props.selectedComponentData.id)
        ) {
          used.add(comp.props.humidityQuantityId)
        }
      }
    }
  })
  return used
})

// 可用的选项列表（添加disabled标记）
const availableRackList = computed(() => {
  return rackList.value.map(item => ({
    ...item,
    disabled: usedRackIds.value.has(item.id),
  }))
})

const availableEquipmentList = computed(() => {
  return equipmentList.value.map(item => ({
    ...item,
    disabled: usedEquipmentIds.value.has(item.id),
  }))
})

const availableQuantityList = computed(() => {
  return quantityList.value.map(item => ({
    ...item,
    disabled: usedQuantityIds.value.has(item.id),
  }))
})

const bindingOptions = computed(() => {
  if (!props.selectedComponentData) return []
  const type = props.selectedComponentData.type
  if (['LeftDoor', 'RightDoor', 'DoubleDoor'].includes(type)) {
    return availableQuantityList.value
  }
  if (['AirConditioner', 'BatteryGroup'].includes(type)) {
    return availableEquipmentList.value
  }
  if (['AirConditioner', 'BatteryGroup'].includes(type)) {
    return availableEquipmentList.value
  }
  return []
})
// 🚀 [新增] 判断是否锁定
const isLocked = computed(() => !!props.selectedComponentData?.props?.locked)

watch(() => props.selectedComponentData, (newVal) => {
  if (newVal) {
    localProps.value = JSON.parse(JSON.stringify(newVal.props || {}))

    // 如果是 Floor 且没有 cameraSettings，则初始化默认值
    if (newVal.type === 'Floor' && !localProps.value.cameraSettings) {
      // 确保 cameraSettings 对象存在，防止模板读取出错
      localProps.value.cameraSettings = {
        distance: 25,
        polarAngle: 0.8,
        azimuthalAngle: -0.1,
      }
    }

    // 机柜：初始化双ID
    if (newVal.type === 'Rack') {
      if (localProps.value.rackId === undefined) {
        localProps.value.rackId = null
      }
      if (localProps.value.equipmentId === undefined) {
        localProps.value.equipmentId = null
      }
    }

    // 其他组件：单ID
    if (
      [
        'LeftDoor',
        'RightDoor',
        'DoubleDoor',
        'AirConditioner',
        'BatteryGroup',
      ].includes(newVal.type)
      && localProps.value.targetId === undefined
    ) {
      localProps.value.targetId = null
    }

    // 门类和烟雾/水浸传感器：单量ID
    if (
      [
        'LeftDoor',
        'RightDoor',
        'DoubleDoor',
        'SmokeSensor',
        'WaterSensor',
      ].includes(newVal.type)
      && localProps.value.quantityId === undefined
    ) {
      localProps.value.quantityId = null
    }

    // 温湿度传感器：双量ID
    if (newVal.type === 'TempHumiditySensor') {
      if (localProps.value.tempQuantityId === undefined) {
        localProps.value.tempQuantityId = null
      }
      if (localProps.value.humidityQuantityId === undefined) {
        localProps.value.humidityQuantityId = null
      }
    }
  } else {
    localProps.value = {}
  }
}, { immediate: true, deep: true })

function onClose() {
  emit('update:visible', false)
}

// 🚀 [修改] 扩展 onPropsChange 以处理嵌套的 cameraSettings
function onPropsChange(key, value) {
  const updatedProps = JSON.parse(JSON.stringify(localProps.value))

  // 检查 key 是否是嵌套的 cameraSettings 参数 (例如: 'cameraSettings.distance')
  if (key.startsWith('cameraSettings.')) {
    const parts = key.split('.')
    const objectKey = parts[0] // 'cameraSettings'
    const nestedKey = parts[1] // 'distance', 'polarAngle', etc.

    // 确保 cameraSettings 对象存在于 updatedProps 中
    if (!updatedProps[objectKey]) {
      updatedProps[objectKey] = JSON.parse(
        JSON.stringify(localProps.value[objectKey] || {}),
      )
    }

    // 更新嵌套属性
    updatedProps[objectKey][nestedKey] = value

    // 立即更新 localProps，保持内部状态同步，解决界面回跳问题
    localProps.value[objectKey] = updatedProps[objectKey]
  } else {
    // 处理 length, width, targetId 等非嵌套参数 (保持原样)
    updatedProps[key] = value
    localProps.value[key] = value
  }

  // 触发父组件的更新事件，将完整的 props 对象传回
  emit(
    'updateComponentProps',
    props.selectedComponentData.id,
    updatedProps,
  )
}

function handleSelectChange(value) {
  localProps.value.targetId = value
  // 🚀 [修改] 使用 onPropsChange
  onPropsChange('targetId', value)
}

function handleRackIdChange(key, value) {
  // 机柜专用：处理 rackId 或 equipmentId 的变化
  localProps.value[key] = value
  onPropsChange(key, value)
}
function handleSensorIdChange(key, value) {
  // 传感器专用：处理 tempQuantityId, humidityQuantityId 或 quantityId
  localProps.value[key] = value
  onPropsChange(key, value)
}
function handleSensorSelectChange(value) {
  localProps.value.quantityId = value
  onPropsChange('quantityId', value)
}
function handleUnbindFromList(propertyKey, targetIdToUnbind) {
  // 从下拉列表中解绑其他组件使用的ID
  // 找到使用这个ID的组件并解绑
  if (!props.allComponents) return

  props.allComponents.forEach((comp) => {
    // 跳过当前正在编辑的组件
    if (
      props.selectedComponentData
      && comp.id === props.selectedComponentData.id
    ) {
      return
    }

    // 检查并解绑
    let needsUpdate = false
    const updatedProps = { ...comp.props }

    if (
      propertyKey === 'rackId'
      && comp.type === 'Rack'
      && comp.props.rackId === targetIdToUnbind
    ) {
      updatedProps.rackId = ''
      needsUpdate = true
    } else if (propertyKey === 'equipmentId') {
      if (
        comp.type === 'Rack'
        && comp.props.equipmentId === targetIdToUnbind
      ) {
        updatedProps.equipmentId = ''
        needsUpdate = true
      } else if (
        ['AirConditioner', 'BatteryGroup'].includes(comp.type)
        && comp.props.targetId === targetIdToUnbind
      ) {
        updatedProps.targetId = ''
        needsUpdate = true
      }
    } else if (propertyKey === 'targetId') {
      if (
        ['LeftDoor', 'RightDoor', 'DoubleDoor'].includes(comp.type)
        && comp.props.targetId === targetIdToUnbind
      ) {
        updatedProps.targetId = ''
        needsUpdate = true
      } else if (
        ['AirConditioner', 'BatteryGroup'].includes(comp.type)
        && comp.props.targetId === targetIdToUnbind
      ) {
        updatedProps.targetId = ''
        needsUpdate = true
      }
    } else if (propertyKey === 'tempQuantityId') {
      if (
        comp.type === 'TempHumiditySensor'
        && comp.props.tempQuantityId === targetIdToUnbind
      ) {
        updatedProps.tempQuantityId = ''
        needsUpdate = true
      }
    } else if (propertyKey === 'humidityQuantityId') {
      if (
        comp.type === 'TempHumiditySensor'
        && comp.props.humidityQuantityId === targetIdToUnbind
      ) {
        updatedProps.humidityQuantityId = ''
        needsUpdate = true
      }
    } else if (propertyKey === 'quantityId') {
      if (
        ['SmokeSensor', 'WaterSensor'].includes(comp.type)
        && comp.props.quantityId === targetIdToUnbind
      ) {
        updatedProps.quantityId = ''
        needsUpdate = true
      } else if (
        ['LeftDoor', 'RightDoor', 'DoubleDoor'].includes(comp.type)
        && comp.props.targetId === targetIdToUnbind
      ) {
        updatedProps.targetId = ''
        needsUpdate = true
      }
    }

    if (needsUpdate) {
      // 触发更新
      emit('updateComponentProps', comp.id, updatedProps)
    }
  })
}
</script>

<template>
  <a-drawer
    placement="right"
    :visible="visible"
    :closable="false"
    :mask="false"
    :width="250"
    :z-index="19"
    wrap-class-name="drawer-no-mask"
    @close="onClose"
  >
    <template #title> <ProfileFilled /> 部件属性 </template>
    <a-form v-if="selectedComponentData" layout="vertical">
      <a-divider>{{ componentName }}</a-divider>

      <template v-if="selectedComponentData.type === 'Floor'">
        <a-form-item label="地板长度">
          <a-input-number
            v-model:value="localProps.length"
            :min="1.0"
            :step="1.0"
            style="width: 100%"
            :disabled="isLocked"
            @change="onPropsChange('length', localProps.length)"
          />
        </a-form-item>
        <a-form-item label="地板宽度">
          <a-input-number
            v-model:value="localProps.width"
            :min="1.0"
            :step="1.0"
            style="width: 100%"
            :disabled="isLocked"
            @change="onPropsChange('width', localProps.width)"
          />
        </a-form-item>
      </template>

      <template v-else>
        <a-form-item
          v-if="selectedComponentData.type === 'Wall'"
          label="墙体长度"
        >
          <a-input-number
            v-model:value="localProps.floorDepth"
            :min="1.0"
            :step="0.1"
            style="width: 100%"
            :disabled="isLocked"
            @change="onPropsChange('floorDepth', localProps.floorDepth)"
          />
        </a-form-item>

        <a-form-item
          v-if="selectedComponentData.type === 'TextLabel'"
          label="标签内容"
        >
          <a-input
            v-model:value="localProps.text"
            placeholder="输入文字"
            style="width: 100%"
            :disabled="isLocked"
            @change="onPropsChange('text', localProps.text)"
          />
        </a-form-item>

        <!-- 机柜特殊处理：绑定两个ID -->
        <template v-if="selectedComponentData.type === 'Rack'">
          <a-form-item label="机柜ID（获取资源）">
            <a-select
              :value="localProps.rackId"
              placeholder="选择机柜ID"
              style="width: 100%"
              :show-arrow="true"
              :filter-option="true"
              :not-found-content="null"
              :dropdown-style="{ maxHeight: '400px', overflowY: 'auto' }"
              autocomplete="off"
              :disabled="isLocked"
              @change="(value) => handleRackIdChange('rackId', value)"
            >
              <a-select-option
                v-for="item in availableRackList"
                :key="item.id"
                :value="item.id"
                :disabled="item.disabled"
              >
                <div
                  style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    width: 100%;
                  "
                >
                  <span
                    style="
                      flex: 1;
                      overflow: hidden;
                      text-overflow: ellipsis;
                      white-space: nowrap;
                    "
                    :title="`${item.name} (${item.id})`"
                  >
                    {{ item.name }} ({{ item.id }})
                  </span>
                  <a-button
                    v-if="item.disabled"
                    size="small"
                    danger
                    type="link"
                    style="margin-left: 8px"
                    @click.stop="handleUnbindFromList('rackId', item.id)"
                  >
                    解绑
                  </a-button>
                </div>
              </a-select-option>
            </a-select>
          </a-form-item>

          <a-form-item label="设备ID（获取告警）">
            <a-select
              :value="localProps.equipmentId"
              placeholder="选择设备ID"
              style="width: 100%"
              :show-arrow="true"
              :filter-option="true"
              :not-found-content="null"
              :dropdown-style="{ maxHeight: '400px', overflowY: 'auto' }"
              autocomplete="off"
              :disabled="isLocked"
              @change="(value) => handleRackIdChange('equipmentId', value)"
            >
              <a-select-option
                v-for="item in availableEquipmentList"
                :key="item.id"
                :value="item.id"
                :disabled="item.disabled"
              >
                <div
                  style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    width: 100%;
                  "
                >
                  <span
                    style="
                      flex: 1;
                      overflow: hidden;
                      text-overflow: ellipsis;
                      white-space: nowrap;
                    "
                    :title="`${item.name} (${item.id})`"
                  >
                    {{ item.name }} ({{ item.id }})
                  </span>
                  <a-button
                    v-if="item.disabled"
                    size="small"
                    danger
                    type="link"
                    style="margin-left: 8px"
                    @click.stop="handleUnbindFromList('equipmentId', item.id)"
                  >
                    解绑
                  </a-button>
                </div>
              </a-select-option>
            </a-select>
          </a-form-item>
        </template>

        <!-- 其他组件：单个ID绑定 -->
        <a-form-item
          v-else-if="
            [
              'LeftDoor',
              'RightDoor',
              'DoubleDoor',
              'AirConditioner',
              'BatteryGroup',
            ].includes(selectedComponentData.type)
          "
          label="关联ID"
        >
          <a-select
            :value="localProps.targetId"
            placeholder="选择ID"
            style="width: 100%"
            :show-arrow="true"
            :filter-option="true"
            :not-found-content="null"
            :dropdown-style="{ maxHeight: '400px', overflowY: 'auto' }"
            autocomplete="off"
            :disabled="isLocked"
            @change="handleSelectChange"
          >
            <a-select-option
              v-for="item in bindingOptions"
              :key="item.id"
              :value="item.id"
              :disabled="item.disabled"
            >
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  width: 100%;
                "
              >
                <span
                  style="
                    flex: 1;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                  "
                  :title="`${item.name} (${item.id})`"
                >
                  {{ item.name }} ({{ item.id }})
                </span>
                <a-button
                  v-if="item.disabled"
                  size="small"
                  danger
                  type="link"
                  style="margin-left: 8px"
                  @click.stop="handleUnbindFromList('targetId', item.id)"
                >
                  解绑
                </a-button>
              </div>
            </a-select-option>
          </a-select>
        </a-form-item>

        <!-- 🚀 温湿度传感器：双量ID绑定 -->
        <template v-if="selectedComponentData.type === 'TempHumiditySensor'">
          <a-form-item label="温度量ID">
            <a-select
              :value="localProps.tempQuantityId"
              placeholder="选择温度ID"
              style="width: 100%"
              :show-arrow="true"
              :filter-option="true"
              :not-found-content="null"
              :dropdown-style="{ maxHeight: '400px', overflowY: 'auto' }"
              autocomplete="off"
              :disabled="isLocked"
              @change="(value) => handleSensorIdChange('tempQuantityId', value)"
            >
              <a-select-option
                v-for="item in availableQuantityList.filter(item => item.name.includes('温度'))"
                :key="item.id"
                :value="item.id"
                :disabled="item.disabled"
              >
                <div
                  style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    width: 100%;
                  "
                >
                  <span
                    style="
                      flex: 1;
                      overflow: hidden;
                      text-overflow: ellipsis;
                      white-space: nowrap;
                    "
                    :title="`${item.name} (${item.id})`"
                  >
                    {{ item.name }} ({{ item.id }})
                  </span>
                  <a-button
                    v-if="item.disabled"
                    size="small"
                    danger
                    type="link"
                    style="margin-left: 8px"
                    @click.stop="
                      handleUnbindFromList('tempQuantityId', item.id)
                    "
                  >
                    解绑
                  </a-button>
                </div>
              </a-select-option>
            </a-select>
          </a-form-item>

          <a-form-item label="湿度量ID">
            <a-select
              :value="localProps.humidityQuantityId"
              placeholder="选择湿度ID"
              style="width: 100%"
              :show-arrow="true"
              :filter-option="true"
              :not-found-content="null"
              :dropdown-style="{ maxHeight: '400px', overflowY: 'auto' }"
              autocomplete="off"
              :disabled="isLocked"
              @change="
                (value) => handleSensorIdChange('humidityQuantityId', value)
              "
            >
              <a-select-option
                v-for="item in availableQuantityList.filter(item => item.name.includes('湿度'))"
                :key="item.id"
                :value="item.id"
                :disabled="item.disabled"
              >
                <div
                  style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    width: 100%;
                  "
                >
                  <span
                    style="
                      flex: 1;
                      overflow: hidden;
                      text-overflow: ellipsis;
                      white-space: nowrap;
                    "
                    :title="`${item.name} (${item.id})`"
                  >
                    {{ item.name }} ({{ item.id }})
                  </span>
                  <a-button
                    v-if="item.disabled"
                    size="small"
                    danger
                    type="link"
                    style="margin-left: 8px"
                    @click.stop="
                      handleUnbindFromList('humidityQuantityId', item.id)
                    "
                  >
                    解绑
                  </a-button>
                </div>
              </a-select-option>
            </a-select>
          </a-form-item>
        </template>

        <!-- 🚀 烟雾和water传感器：单个量ID绑定 -->
        <a-form-item
          v-else-if="
            ['SmokeSensor', 'WaterSensor'].includes(selectedComponentData.type)
          "
          label="关联量ID"
        >
          <a-select
            :value="localProps.quantityId"
            placeholder="选择量ID"
            style="width: 100%"
            :show-arrow="true"
            :filter-option="true"
            :not-found-content="null"
            :dropdown-style="{ maxHeight: '400px', overflowY: 'auto' }"
            autocomplete="off"
            :disabled="isLocked"
            @change="handleSensorSelectChange"
          >
            <a-select-option
              v-for="item in availableQuantityList.filter(item => /烟雾|水浸/.test(item.name))"
              :key="item.id"
              :value="item.id"
              :disabled="item.disabled"
            >
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  width: 100%;
                "
              >
                <span
                  style="
                    flex: 1;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                  "
                  :title="`${item.name} (${item.id})`"
                >
                  {{ item.name }} ({{ item.id }})
                </span>
                <a-button
                  v-if="item.disabled"
                  size="small"
                  danger
                  type="link"
                  style="margin-left: 8px"
                  @click.stop="handleUnbindFromList('quantityId', item.id)"
                >
                  解绑
                </a-button>
              </div>
            </a-select-option>
          </a-select>
        </a-form-item>
      </template>
    </a-form>

    <AEmpty v-else description="请在场景中选中一个部件进行配置" />

    <template
      v-if="selectedComponentData && selectedComponentData.type === 'Floor'"
    >
      <ADivider>视角控制</ADivider>
      <AForm layout="vertical">
        <a-form-item label="摄像机距离">
          <a-input-number
            v-model:value="localProps.cameraSettings.distance"
            :min="1.0"
            :step="0.1"
            style="width: 100%"
            @change="
              onPropsChange(
                'cameraSettings.distance',
                localProps.cameraSettings.distance,
              )
            "
          />
        </a-form-item>
        <a-form-item label="俯仰角[0.1 - 1.57]">
          <a-input-number
            v-model:value="localProps.cameraSettings.polarAngle"
            :min="0.1"
            :max="1.57"
            :step="0.01"
            style="width: 100%"
            @change="
              onPropsChange(
                'cameraSettings.polarAngle',
                localProps.cameraSettings.polarAngle,
              )
            "
          />
        </a-form-item>
        <a-form-item label="方位角[-3.14 - 3.14]">
          <a-input-number
            v-model:value="localProps.cameraSettings.azimuthalAngle"
            :min="-3.14"
            :max="3.14"
            :step="0.01"
            style="width: 100%"
            @change="
              onPropsChange(
                'cameraSettings.azimuthalAngle',
                localProps.cameraSettings.azimuthalAngle,
              )
            "
          />
        </a-form-item>
      </AForm>
    </template>
  </a-drawer>
</template>

<style scoped>
/* 确保抽屉没有遮罩，且 z-index 正确 */
.drawer-no-mask :deep(.ant-drawer-mask) {
  display: none;
}
.drawer-no-mask :deep(.ant-drawer-wrapper-body) {
  z-index: 15;
}
</style>
