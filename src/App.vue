<script lang="ts" setup>
import { AppProvider } from '@/components/Application'
import { useTitle } from '@/hooks/web/useTitle'
import { useLocale } from '@/locales/useLocale'
import { ConfigProvider } from 'ant-design-vue'

// support Multi-language
const { getAntdLocale } = useLocale()

// Listening to page changes and dynamically changing site titles
useTitle()
</script>

<template>
  <ConfigProvider :locale="getAntdLocale">
    <AppProvider>
      <RouterView />
    </AppProvider>
  </ConfigProvider>
</template>
