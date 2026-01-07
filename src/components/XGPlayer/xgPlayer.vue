<script setup lang="ts">
import { nanoid } from 'nanoid'
import { onMounted, ref } from 'vue'

const props = defineProps<{
  url: string
}>()
const videoId = ref(`video-${nanoid(10)}`)

const config = {
  width: '100%',
  height: '100%',
  plugins: [window.FlvPlayer],
  isLive: true,
  autoplayMuted: true,
  autoplay: true,
  fluid: false,
  closeVideoClick: true,
  closeVideoDblclick: true,
  closeVideoTouch: true,
}

const createPlayer = () => {
  const _ = new window.Player(Object.assign({ id: videoId.value, url: props.url }, config))
}

onMounted(() => {
  createPlayer()
})
</script>

<template>
  <div :id="videoId" class="w-full min-h-400px" />
</template>
