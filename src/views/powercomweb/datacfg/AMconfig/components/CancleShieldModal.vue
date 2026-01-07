<script lang="ts" setup>
import { computed, reactive, ref } from 'vue'
import { ErrorHandle } from '@/common/common'
import { SjKey } from '@/components/Application/src/AlarmDistribution'
import { BasicModal, useModal, useModalInner } from '@/components/Modal'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import QuantityShieldInfosMoadl from '@/views/powercomweb/datacfg/AMconfig/components/QuantityShieldInfosMoadl.vue'

const emit = defineEmits(['Upadtedata3'])
const SjKeysl = SjKey()
const [register, { closeModal }] = useModalInner()
const [registerQuantityShieldInfosMoadl, { openModal: openQuantityShieldInfosMoadl }] = useModal()
const RecordTableData = ref([]) as any
const TableData = ref([]) as any
const pagination = ref({
  current: 1,
  pageSize: 20,
  defaultPageSize: 20,
  pageSizeOptions: ['20', '50', '75', '100'],
  showSizeChanger: true,
})
function handleChange(p) {
  if (p.pageSize !== pagination.value.pageSize) {
    pagination.value.current = 1
  } else {
    pagination.value.current = p.current
  }
  pagination.value.pageSize = p.pageSize
}
const tableColumn = ref([
  {
    title: '序号',
    dataIndex: 'key',
    ellipsis: true,
    align: 'left',
    width: 50,
    customRender: (record) => {
      if (pagination.value.current > 1) {
        return record.index + 1 + (pagination.value.current - 1) * (pagination.value.pageSize)
      } else {
        return record.index + 1
      }
    },
  },
  {
    title: '量状态',
    dataIndex: 'QuantityStateString',
    ellipsis: true,
    align: 'left',
    width: 160,
  },
  {
    title: '量ID',
    dataIndex: 'QuantityID',
    ellipsis: true,
    align: 'left',
    width: 200,
  },
  {
    title: '量名称',
    dataIndex: 'QuantityName',
    ellipsis: true,
    align: 'left',
    width: 200,
  },
  {
    title: '量类型',
    dataIndex: 'QuantityType',
    ellipsis: true,
    align: 'left',
    width: 60,
  },
  {
    title: '量值',
    dataIndex: 'QuantityValue',
    customRender: ({ record }) => record.QuantityValueString + record.QuantityUnit,
    ellipsis: true,
    align: 'left',
    width: 100,
  },
])
const rightClick = computed(() => (record) => {
  return {
    onClick: () => {
      selectRow(record)
    },
  }
})
const state = reactive<{ selectedRowKeys: [] }>({ selectedRowKeys: [] }) as any
const rowSelection = computed(() => {
  return {
    // getCheckboxProps: () => ({
    //   style: { display: 'none' },
    // }),
    // hideSelectAll: true,
    columnWidth: 35,
    selectedRowKeys: state.selectedRowKeys,
    onChange: (selectedRowKeys, record) => {
      state.selectedRowKeys = selectedRowKeys
      RecordTableData.value = record
    },
  }
})

function selectRow(record) {
  if (state.selectedRowKeys.includes(record.key)) {
    // let index = state.selectedRowKeys.indexOf(record.key)
    // state.selectedRowKeys.splice(index,1)
    state.selectedRowKeys = state.selectedRowKeys.filter(item => item !== record.key)
    RecordTableData.value = RecordTableData.value.filter(item => item.key !== record.key)
  } else {
    state.selectedRowKeys.push(record.key)
    RecordTableData.value.push(record)
  }
}
function handleShow(visible: boolean) {
  if (visible) {
    FillTableData()
  }
}
function Qdclick() {
  openQuantityShieldInfosMoadl(true)
}
const amcfgStore = AmcfgStore()
function FillTableData() {
  TableData.value = []
  state.selectedRowKeys = []
  const list: any[] = SjKeysl.getlistdata
    .filter((item: any) => item.Block !== '' && item.QuantityTypeString !== '遥控' && item.QuantityTypeString !== '遥调')
  amcfgStore.GetRealDataInfo({ QuantityIDs: list.map((item: any) => item.QuantityID) }).then(({ result }) => {
    const map = new Map<string, any>(result.map(item => [item.QuantityID, item]))
    TableData.value = list.map(item => ({ ...item, ...map.get(item.QuantityID) }))
  }).catch((error) => {
    ErrorHandle(error)
  })
}
function Upadtedata3() {
  // 把选中的量从table中过滤出去
  let FilterKey = RecordTableData.value.map(item => item.key) || []
  TableData.value = TableData.value.filter(item => !FilterKey.includes(item.key))
  state.selectedRowKeys = []
  RecordTableData.value = []
  // 通知主页面刷新数据
  emit('Upadtedata3')
  // closeModal()
}
function close() {
  RecordTableData.value = []
  closeModal()
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="请选择你要取消屏蔽的量"
    wrap-class-name="DefaultModal"
    :centered="true"
    :can-fullscreen="false"
    width="50%"
    :min-height="500"
    @register="register"
    @visible-change="handleShow"
  >
    <div class="DefaultTable" style="width:100%;height:100%">
      <a-table
        :pagination="pagination"
        :columns="tableColumn"
        :data-source="TableData"
        :custom-row="rightClick"
        :row-selection="rowSelection"
        :scroll="{ y: 480 }"
        size="small"
        @change="handleChange"
      />
    </div>
    <template #footer>
      <a-button type="primary" :disabled="RecordTableData.length == 0" @click="Qdclick()">确定</a-button>
      <a-button type="error" @click="close()">关闭</a-button>
    </template>
  </BasicModal>
  <QuantityShieldInfosMoadl :AckInfo="RecordTableData" ShielTitle="取消屏蔽" @register="registerQuantityShieldInfosMoadl" @upadtedata3="Upadtedata3" />
</template>

<style scoped>

</style>
