<script lang="ts">
import { defineComponent, onMounted, ref, watch } from 'vue'
import { AficationStore, SjKey } from '@/components/Application/src/AlarmDistribution'

export default defineComponent({
  setup() {
    const ISdisabledNotConfigSY = ref(false)
    const alarmlevel = ref() as any
    const alarmleveldata = ref(['紧急', '主要', '次要', '提示'])
    const SjKeysl = SjKey()
    const checked = ref(false) as any
    const NotConfigchecked = ref() as any
    const NotConfigSY = ref() as any
    const NotConfigVideo = ref() as any
    const AlarmNotfication = AficationStore()
    AlarmNotfication.$onAction(({ name, args }) => {
      if (name == 'setAlarmState') {
        setTimeout(() => {
          NotConfigchecked.value = AlarmNotfication.getAlarmState[0]
          NotConfigSY.value = AlarmNotfication.getAlarmState[1]
          NotConfigVideo.value = AlarmNotfication.getAlarmState[2]
          localStorage.setItem('IsTC', NotConfigchecked.value)
          localStorage.setItem('IsSY', NotConfigSY.value)
          localStorage.setItem('IsVideo', NotConfigVideo.value)
        }, 10)
      }
      if (name == 'setAlarmglobalconfig') {
        setTimeout(() => {
          checked.value = AlarmNotfication.getAlarmglobalconfig[0]
          alarmlevel.value = AlarmNotfication.getAlarmglobalconfig[1]
          localStorage.setItem('IsCC', checked.value)
          localStorage.setItem('IsAL', alarmlevel.value || '')
        }, 10)
      }
    })
    onMounted(() => {
      let NotAlarmInfo = [] as any
      let IsTC = localStorage.getItem('IsTC') == 'true' ? true : (false as any)
      let IsSY = localStorage.getItem('IsSY') == 'true' ? true : (false as any)
      let IsVideo = localStorage.getItem('IsVideo') == 'true' ? true : (false as any)
      if (IsTC !== '' && IsTC !== null) {
        NotAlarmInfo = [IsTC, IsSY, IsVideo]
        NotConfigchecked.value = IsTC
        NotConfigSY.value = IsSY
        NotConfigVideo.value = IsVideo
      }
      else {
        NotAlarmInfo = [NotConfigchecked.value, NotConfigSY.value, NotConfigVideo.value]
      }
      AlarmNotfication.setAlarmState(NotAlarmInfo)

      let NotAlarmInfo2 = [] as any
      let IsCC = localStorage.getItem('IsCC') == 'true' ? true : (false as any)
      let IsAL = localStorage.getItem('IsAL')
      if (IsCC !== '' && IsCC !== null) {
        NotAlarmInfo2 = [IsCC, IsAL]
        checked.value = IsCC
        alarmlevel.value = IsAL
      }
      else {
        NotAlarmInfo2 = [checked.value, alarmlevel.value]
      }
      AlarmNotfication.setAlarmglobalconfig(NotAlarmInfo2)
    })
    watch(
      () => checked.value,
      () => {
        if (checked.value == false) {
          alarmlevel.value = ''
        }
        else {
          if (alarmlevel.value == '') {
            alarmlevel.value = '紧急'
          }
        }
      },
    )
    watch(
      () => alarmlevel.value,
      () => {
        SjKeysl.createglobalconfig([checked.value, alarmlevel.value])
        let NotAlarmInfo2 = [checked.value, alarmlevel.value]
        AlarmNotfication.setAlarmglobalconfig(NotAlarmInfo2)
      },
    )
    // 告警通知
    watch(
      () => NotConfigchecked.value,
      (data) => {
        // localStorage.setItem('NotConfigchecked',data)
        let NotAlarmInfo = [data, NotConfigSY.value, NotConfigVideo.value]
        AlarmNotfication.setAlarmState(NotAlarmInfo)
        if (data == false) {
          ISdisabledNotConfigSY.value = true
        }
        else {
          ISdisabledNotConfigSY.value = false
        }
      },
    )
    // 告警声音
    watch(
      () => NotConfigSY.value,
      (data) => {
        // localStorage.setItem('NotConfigSY',data)
        let NotAlarmInfo = [NotConfigchecked.value, data, NotConfigVideo.value]
        AlarmNotfication.setAlarmState(NotAlarmInfo)
      },
    )
    // 告警视频
    watch(
      () => NotConfigVideo.value,
      (data) => {
        let NotAlarmInfo = [NotConfigchecked.value, NotConfigSY.value, data]
        AlarmNotfication.setAlarmState(NotAlarmInfo)
      },
    )
    return {
      ISdisabledNotConfigSY,
      alarmlevel,
      alarmleveldata,
      checked,
      NotConfigchecked,
      NotConfigSY,
      NotConfigVideo,
    }
  },
})
</script>

<template>
  <div class="lhx_globalcfgcfgglobal">
    <div
      class="NotConfig"
      style="width: 100%; height: 5%; display: flex; margin-top:3%"
    >
      <div style="width: 11%; height: 100%; min-width: 190px">
        <a-checkbox v-model:checked="NotConfigchecked">
          是否自动弹出告警通知
        </a-checkbox>
      </div>
      <div style="width: 11%; height: 100%; min-width: 190px">
        <a-checkbox v-model:checked="NotConfigSY" :disabled="ISdisabledNotConfigSY">
          是否发出告警声音
        </a-checkbox>
      </div>
      <!-- <div style="width: 11%; height: 100%; min-width: 190px">
        <a-checkbox v-model:checked="NotConfigVideo">
          是否弹出告警视频
        </a-checkbox>
      </div> -->
    </div>

    <div class="bg-[#40aeff] text-white w-[520px] flex justify-center">监控数据告警过滤设置</div>
    <div style="display:flex;align-items: center; margin-top: 3%;">
      <a-checkbox v-model:checked="checked" class="lhx_globalcfgcheckbox" />
      <div style="margin-left:2%">
        告警级别:
      </div>
      <a-select v-model:value="alarmlevel" class="lhx_globalcfgselect" :disabled="!checked">
        <a-select-option v-for="value in alarmleveldata" :value="value" />
      </a-select>
      <div>(显示大于等于当前告警级别的告警)</div>
    </div>
  </div>
</template>

<style scoped></style>
