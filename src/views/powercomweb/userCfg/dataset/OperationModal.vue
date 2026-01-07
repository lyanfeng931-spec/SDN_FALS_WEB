<script setup lang="ts">
import type { Dataset, Props } from './type'
import type { FormSchema, Rule } from '@/components/Form'
import { Modal } from 'ant-design-vue'
import { computed, ref } from 'vue'
import { BasicForm, useForm } from '@/components/Form'
import { BasicModal, useModalInner } from '@/components/Modal'

const props = defineProps<{ onSave: (data: Props) => Promise<void> }>()

const mode = ref<Props['mode']>('ADD')
const modalTitle = computed(() => mode.value === 'ADD' ? '添加数据集' : '修改数据集')
const allList = ref<Dataset[]>([])
const selectedDataset = ref<Dataset>()

function isDuplicateName(name: string, mode: Props['mode'], list: Dataset[], currentId: string) {
  const n = name.trim()
  return list.some(item =>
    item.DataSetName === n
    && (mode === 'ADD' || item.DataSetID !== currentId),
  )
}

function validateName(_rule: Rule, value: string) {
  if (!value) return Promise.reject('请输入数据集名称')

  const duplicate = isDuplicateName(
    value,
    mode.value,
    allList.value,
    selectedDataset.value?.DataSetID ?? '',
  )

  return duplicate
    ? Promise.reject('重复的数据集名称')
    : Promise.resolve()
}

const schemas: FormSchema[] = [
  {
    field: 'DataSetID',
    component: 'Input',
    label: '数据集ID',
    ifShow: false,
  },
  {
    field: 'DataSetName',
    label: '数据集名称',
    component: 'Input',
    rules: [{ required: true, trigger: 'blur', validator: validateName }],
  },
  {
    field: 'DataSetDescribe',
    label: '数据集描述',
    component: 'Input',
  },
]

const [registerForm, { validate, setFieldsValue, getFieldsValue, resetFields }] = useForm({ schemas })

const [registerModal, { closeModal }] = useModalInner((data: Props) => {
  selectedDataset.value = data.dataset
  data.mode === 'EDIT' && setFieldsValue(data.dataset)
  allList.value = data.allList
  mode.value = data.mode
})

function handleVisibleChange(visible: boolean) {
  if (!visible) {
    resetFields()
  }
}

const okLoading = ref(false)

async function onOk() {
  okLoading.value = true
  try {
    await validate()
    await props.onSave({ dataset: getFieldsValue() as Dataset, mode: mode.value } as any)
  } finally {
    okLoading.value = false
  }
}

function onCancel() {
  Modal.confirm({
    title: '确认取消吗？',
    class: 'tips-modal',
    onOk: closeModal,
  })
}
</script>

<template>
  <BasicModal
    :title="modalTitle"
    v-bind="$attrs"
    wrap-class-name="DefaultModal"
    :can-fullscreen="false"
    @register="registerModal"
    @visible-change="handleVisibleChange"
  >
    <div class="pt-5">
      <BasicForm
        :show-action-button-group="false"
        :label-width="100"
        colon
        auto-submit-on-enter
        :wrapper-col="{ span: 18 }"
        :submit-func="onOk"
        @register="registerForm"
      />
    </div>
    <template #footer>
      <a-button @click="onCancel">取消</a-button>
      <a-button type="primary" :loading="okLoading" @click="onOk">确定</a-button>
    </template>
  </BasicModal>
</template>
