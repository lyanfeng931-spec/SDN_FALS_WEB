<script lang="ts" setup>
import { useDrawer } from '@/components/Drawer'
import Icon from '@/components/Icon'

import SettingDrawer from './SettingDrawer'

defineOptions({
  name: 'SettingButton',
})
const [register, { openDrawer }] = useDrawer()
</script>

<template>
  <div @click="openDrawer()">
    <a-tooltip title="设置">
      <Icon icon="settings|svg" style="width:35px; height:30px" />
    </a-tooltip>
    <SettingDrawer @register="register" />
  </div>
</template>
