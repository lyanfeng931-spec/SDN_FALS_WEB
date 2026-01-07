<script setup lang="ts">
import type { TreeNode } from './types'
import type { FormActionType, FormProps, FormSchema, UseFormReturnType } from '@/components/Form'
import { message, Modal } from 'ant-design-vue'
import dayjs from 'dayjs'
import { omit } from 'es-toolkit'
import { get } from 'es-toolkit/compat'
import { computed, nextTick, ref } from 'vue'
import { editMultiTreeNodeResData } from '@/api/sys/graphtree'
import { DeviceTypeMap, ErrorHandle, MangeDeviceTmsType, MangeDeviceType } from '@/common/common'
import { BasicForm, useForm } from '@/components/Form'
import { BasicModal, useModalInner } from '@/components/Modal'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'

interface TabsFormType {
  key: string
  tab: string
  forceRender?: boolean
  Form: UseFormReturnType
}

const props = defineProps<{ nodes: TreeNode[] }>()

const baseFormConfig: Partial<FormProps> = {
  showActionButtonGroup: false,
  labelWidth: 150,
}

let defaultValue: Recordable = {}
const activeKey = ref<string>()
const colProps = { span: 12 }
const getDeviceType = (values: Recordable) => get(values, 'TreeNodeResData.EpolicyResourceinfo.DeviceType')
const isType700 = (values: Recordable) => getDeviceType(values) === '700'
const isType701 = (values: Recordable) => getDeviceType(values) === '701'
const schemas: FormSchema[] = [
  {
    field: 'GroupID',
    component: 'Input',
    label: '',
    ifShow: false,
  },
  {
    field: 'TreeNodeID',
    component: 'Input',
    label: '',
    ifShow: false,
  },
  {
    field: 'TreeNodeType',
    component: 'Input',
    label: '',
    ifShow: false,
  },
  {
    field: 'TreeNodeName',
    component: 'Input',
    label: '节点名称',
    colProps,
    required: true,
  },
  {
    field: 'TreeNodeDescribe',
    component: 'Input',
    label: '节点描述',
    colProps,
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.DeviceType',
    component: 'Select',
    label: '设备类型',
    colProps,
    required: true,
    componentProps: { options: MangeDeviceType },
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.DeviceTypeTms',
    component: 'Select',
    label: '设备类型tms',
    colProps,
    required: true,
    componentProps: { options: MangeDeviceTmsType },
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.DeviceBand',
    component: 'Input',
    label: '设备厂家',
    colProps,
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.DeviceRunTime',
    component: 'DatePicker',
    label: '投运时间',
    colProps,
    componentProps: {
      showTime: true,
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
    },
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.recCount',
    component: 'InputNumber',
    label: '整流模块数量',
    colProps,
    ifShow: ({ values }) => isType700(values),
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.batCount',
    component: 'InputNumber',
    label: '蓄电池数量',
    colProps,
    ifShow: ({ values }) => isType700(values),
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.DCOutputBranchCount',
    component: 'InputNumber',
    label: '直流输出支路数量',
    colProps,
    componentProps: {
      min: 1,
      max: 4,
    },
    ifShow: ({ values }) => isType700(values),
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.ACOutputBranchCount',
    component: 'InputNumber',
    label: '交流输出支路数量',
    colProps,
    ifShow: ({ values }) => isType700(values),
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.PowerKey',
    component: 'Input',
    label: '电源组号',
    colProps,
    ifShow: ({ values }) => isType700(values),
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.outsideATS',
    component: 'Select',
    label: 'ATS类型',
    colProps,
    componentProps: {
      options: [
        { value: 0, label: '内置ATS' },
        { value: 1, label: '外置单ATS' },
        { value: 2, label: '外置双ATS' },
      ],
    },
    ifShow: ({ values }) => isType700(values),
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.DeviceModal',
    component: 'Input',
    label: '电池型号',
    colProps,
    ifShow: ({ values }) => isType701(values),
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.DeviceBatteryVlevel',
    component: 'Input',
    label: '电压等级',
    colProps,
    ifShow: ({ values }) => isType701(values),
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.DeviceBatteryCapacity',
    component: 'Input',
    label: '标称容量',
    colProps,
    ifShow: ({ values }) => isType701(values),
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.DeviceProductionDate',
    component: 'DatePicker',
    label: '生产日期',
    colProps,
    componentProps: {
      showTime: true,
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
    },
    ifShow: ({ values }) => isType701(values),
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.MaintenanceCycle',
    component: 'InputNumber',
    label: '维护周期(月)',
    colProps,
    ifShow: ({ values }) => isType701(values),
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.DeviceBatteryGroup',
    component: 'Input',
    label: '电池组组号',
    colProps,
    ifShow: ({ values }) => isType701(values),
  },
  {
    field: 'TreeNodeResData.EpolicyResourceinfo.DeviceBatteryDischargeRate',
    component: 'Input',
    label: '放电率',
    colProps,
    ifShow: ({ values }) => isType701(values),
  },
  {
    field: 'TreeNodeResData.TreeOlineVideoData.V_ViedeoID',
    component: 'Input',
    label: '',
    ifShow: false,
  },
]

const tabsFormSchema = ref<TabsFormType[]>([])

const TIME_FIELD = ['TreeNodeResData.EpolicyResourceinfo.DeviceProductionDate', 'TreeNodeResData.EpolicyResourceinfo.DeviceRunTime']
const show = ref(false)
async function onVisibleChange(visible: boolean) {
  await nextTick()
  if (visible) {
    tabsFormSchema.value = []
    defaultValue = {}
    show.value = true
    activeKey.value = props.nodes[0].TreeNodeID
    for (const node of props.nodes) {
      const row: Recordable = {}

      schemas.forEach((schema) => {
        if (TIME_FIELD.includes(schema.field) && (typeof schema.ifShow === 'function' ? schema.ifShow(node as any) : schema.ifShow)) {
          row[schema.field] = dayjs(get(node, schema.field))
        } else {
          row[schema.field] = get(node, schema.field)
        }
      })

      defaultValue[node.TreeNodeID] = row

      tabsFormSchema.value.push({
        key: node.TreeNodeID,
        tab: node.TreeNodeName,
        forceRender: true,
        Form: useForm({ ...baseFormConfig, schemas } as FormProps),
      })
    }
  } else {
    show.value = false
  }
}

function registerForm(form: FormActionType, item: TabsFormType) {
  item.Form[0](form)
  nextTick(() => {
    form.setFieldsValue(defaultValue[item.key])
  })
}

const [registerModal, { closeModal }] = useModalInner()
const TreeMenuRouteStore = getTreeMenuRouteStore()

async function onSave() {
  const result: Recordable[] = []
  for (const item of tabsFormSchema.value) {
    const { getFieldsValue } = item.Form[1]
    result.push(getFieldsValue())
  }

  try {
    await editMultiTreeNodeResData(result)
    message.success({ content: '保存成功', key: '1' })
    for (const v of result) {
      TreeMenuRouteStore.EditLocalMenageTreeInfo(v, 'Edit', v.TreeNodeID)
      for (let i = 0; i < TreeMenuRouteStore.getalarmList.length; i++) {
        const item = TreeMenuRouteStore.getalarmList[i]
        if (item.TreeNodeID === v.TreeNodeID) {
          item.deviceType = DeviceTypeMap[v.TreeNodeResData.EpolicyResourceinfo.DeviceType]
          TreeMenuRouteStore.setAlarmlist(TreeMenuRouteStore.getalarmList)
        }
      }
    }
    closeModal()
  } catch (err) {
    ErrorHandle(err)
  }
}

function close() {
  Modal.confirm({
    title: '确认关闭吗？',
    class: 'tips-modal',
    onOk: () => {
      closeModal()
    },
  })
}

const showPrev = computed(() => activeKey.value !== tabsFormSchema.value.at(0)?.key)
const showNext = computed(() => activeKey.value !== tabsFormSchema.value.at(-1)?.key)
const currentTabIndex = computed(() => tabsFormSchema.value.findIndex(item => item.key === activeKey.value))
function prevTab() {
  activeKey.value = tabsFormSchema.value[currentTabIndex.value - 1].key
}
function nextTab() {
  activeKey.value = tabsFormSchema.value[currentTabIndex.value + 1].key
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="批量编辑"
    wrap-class-name="DefaultModal"
    width="70%"
    :min-height="500"
    @register="registerModal"
    @enter-confirm="showNext ? nextTab() : onSave()"
    @visible-change="onVisibleChange"
  >
    <div class="p-2">
      <a-tabs v-model:active-key="activeKey" style="height: 500px">
        <a-tab-pane v-for="item in tabsFormSchema" :key="item.key" v-bind="omit(item, ['Form', 'key'])">
          <BasicForm v-if="show" @register="(form) => registerForm(form, item)" />
        </a-tab-pane>
      </a-tabs>
    </div>
    <template #footer>
      <a-button v-show="showPrev" type="primary" @click="prevTab">
        上一个
      </a-button>
      <a-button v-show="showNext" type="primary" @click="nextTab">
        下一个
      </a-button>
      <a-button type="primary" @click="onSave">
        保存
      </a-button>
      <a-button type="error" @click="close">
        取消
      </a-button>
    </template>
  </BasicModal>
</template>
