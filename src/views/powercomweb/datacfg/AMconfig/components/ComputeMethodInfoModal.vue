<script lang="ts" setup>
import { message, Modal } from 'ant-design-vue'
import { ref } from 'vue'
import { setQuantityComputeMethodInfos } from '@/api/sys/AmConfig/Amcfg'
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'

const props = defineProps(['RecordClick', 'computeMethod', 'ackInfo'])

const [register, { closeModal }] = useModalInner()

const data = ref({
  ComputeMethod: '',
  ACoefficient: '',
  BCoefficient: '',
})
function handleShow(visible: boolean) {
  if (visible) {
    if (props.computeMethod) {
      data.value.ACoefficient = props.computeMethod.ACoefficient
      data.value.ComputeMethod = props.computeMethod.ComputeMethod
      data.value.BCoefficient = props.computeMethod.BCoefficient
    }
  }
}

function onCancel() {
  Modal.confirm({
    title: '确认关闭吗？',
    class: 'tips-modal',
    onOk: () => {
      closeModal()
    },
  })
}

async function onSave() {
  const param = props.ackInfo.map(item => ({
    CUID: item.CUID,
    DeviceID: item.DeviceID,
    QuantityID: item.QuantityID,
    ...data.value,
  }))

  await setQuantityComputeMethodInfos(param)
    .then(() => {
      message.success({ content: '计算量设置成功', key: '1' })
      closeModal()
    })
    .catch((err) => {
      ErrorHandle(err)
    })
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="设置计算量方法"
    wrap-class-name="DefaultModal"
    :centered="true"
    :can-fullscreen="false"
    @register="register"
    @visible-change="handleShow"
    @enter-confirm="onSave"
  >
    <div
      style="display: flex; width: 100%; height: 100%; flex-direction: column; align-items: center"
    >
      <div
        style="
          display: flex;
          width: 100%;
          align-items: center;
          justify-content: center;
          margin-top: 1%;
        "
      >
        <div style="width: 20%">
          计算方法
        </div>
        <a-select v-model:value="data.ComputeMethod" style="width: 50%">
          <a-select-option value="Mul1">
            MUL1
          </a-select-option>
          <a-select-option value="Mul2">
            MUL2
          </a-select-option>
          <a-select-option value="Log1">
            LOG1
          </a-select-option>
          <a-select-option value="Log2">
            LOG2
          </a-select-option>
          <a-select-option value="Div">
            DIV
          </a-select-option>
          <a-select-option value="Turn">
            TURN
          </a-select-option>
          <a-select-option value="None">
            NONE
          </a-select-option>
        </a-select>
      </div>
      <div
        style="
          display: flex;
          width: 100%;
          align-items: center;
          justify-content: center;
          margin-top: 1%;
        "
      >
        <div style="width: 20%">
          A系数
        </div>
        <a-input v-model:value="data.ACoefficient" style="width: 50%" />
      </div>
      <div
        style="
          display: flex;
          width: 100%;
          align-items: center;
          justify-content: center;
          margin-top: 1%;
        "
      >
        <div style="width: 20%">
          B系数
        </div>
        <a-input v-model:value="data.BCoefficient" style="width: 50%" />
      </div>
      <div style="width: 70%">
        MUL1:y=(x/204)*ACoef+BCoef<br>
        MUL2:y=x*ACoef+BCoef<br>
        LOG1:y=lg(x/204)*ACoef+BCoef<br>
        LOG2:y=lg(x)*ACoef+BCoef<br>
        DIV: y=x/ACoef+BCoef<br>
        TURN:y=!x<br>
        NONE:y=x<br>
      </div>
    </div>

    <template #footer>
      <a-button type="primary" @click="onSave()">
        保存
      </a-button>
      <a-button type="error" @click="onCancel">
        取消
      </a-button>
    </template>
  </BasicModal>
</template>

<style scoped></style>
