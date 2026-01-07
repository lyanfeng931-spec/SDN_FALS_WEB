<!--
 * @Author: hzxOnlineOk
 * @Date: 2025-01-07 10:06:46
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2025-03-11 15:19:24
 * @Description: 请填写简介
 * @FilePath: \冀北版本\src\views\powercomweb\datacfg\AMconfig\components\QuantityShieldInfosMoadl.vue
-->
<script lang="ts">
import { ErrorHandle } from '@/common/common'
import { BasicModal, useModalInner } from '@/components/Modal'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { message } from 'ant-design-vue'
import { defineComponent, ref } from 'vue'

export default defineComponent({
  components: { BasicModal },
  props: ['AckInfo', 'ShielTitle'],
  setup(props, { emit }) {
    const [register, { setModalProps, closeModal }] = useModalInner()
    const amcfgStore = AmcfgStore()

    function handleShow(visible: boolean) {
      if (visible) {
        // console.log(props.ShielTitle)
      }
    }
    function Qdclick() {
      if (props.ShielTitle == '量屏蔽') {
        message.loading({ content: '正在屏蔽请稍等。。。。。。', key: '1', duration: 20 })
      } else {
        message.loading({ content: '正在取消屏蔽请稍等。。。。。。', key: '1', duration: 20 })
      }
      let QuantityIDs = [] as any
      props.AckInfo.forEach((item) => {
        const { CUID, DeviceID, QuantityID } = item
        QuantityIDs.push({ CUID, DeviceID, QuantityID })
      })

      let parpm = {
        ShieldState: props.ShielTitle == '量屏蔽',
        QuantityIDs,
      }
      amcfgStore.SetQuantityShieldInfos(parpm).then((res) => {
        message.success({ content: '设置成功', key: '1' })
        emit('Upadtedata3')
        closeModal()
      }).catch((err) => {
        ErrorHandle(err)
      })
    }

    return {
      Qdclick,
      register,
      handleShow,
      closeModal,
    }
  },
})
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    :title="ShielTitle == '量屏蔽' ? '是否要屏蔽以下量' : '是否要取消屏蔽以下量'"
    wrap-class-name="DefaultModal"
    :centered="true"
    :can-fullscreen="false"
    width="40%"
    @register="register"
    @visible-change="handleShow"
  >
    <div style="width:100%;height:400px;max-height: 380px;overflow-y: auto;padding: 12px;">
      <div style="display:flex;flex-direction: column;color:red;gap:1%">
        <div v-for="(item, index) in AckInfo" :key="index" style="display:flex;gap: 15px">
          <div style="flex: none;">
            量ID:{{ item.QuantityID }}
          </div>
          <a-tooltip :title="item.ASRIName || item.QuantityName" color="cyan" :destroy-tooltip-on-hide="true">
            <div>
              量名称:{{ item.ASRIName || item.QuantityName }}
            </div>
          </a-tooltip>
        </div>
      </div>
    </div>

    <template #footer>
      <a-button type="primary" @click="Qdclick()">
        确定
      </a-button>
      <a-button type="error" @click="closeModal()">
        关闭
      </a-button>
    </template>
  </BasicModal>
</template>

<style scoped>

</style>
