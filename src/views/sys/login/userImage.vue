<script lang="ts" setup>
import { ExclamationCircleOutlined } from '@ant-design/icons-vue'
import { Button, message, Modal } from 'ant-design-vue'
import { computed, createVNode, onBeforeUnmount, onMounted, ref, unref, watch } from 'vue'
import { useI18n } from '@/hooks/web/useI18n'
import { useSystemStore } from '@/store/modules/system'
import { useUserStore } from '@/store/modules/user'
import LoginFormTitle from './LoginFormTitle.vue'
import { LoginStateEnum, useLoginState } from './useLogin'

const { t } = useI18n()
const { getLoginState, setLoginState } = useLoginState()
const video = ref(null) as any
const canvas = ref(null) as any
const getShow = computed(() => unref(getLoginState) === LoginStateEnum.FACEIMAGE)
const userStore = useUserStore()
let loginNum = 0
let mediaStreamTrack
let timer = null as any
let Logintimer = null as any
const isOpen = ref(true)
watch(
  // 界面出现开启摄像头
  () => getShow.value,
  (newdata) => {
    if (newdata == true) {
      Infotip()
    }
  },
)
onMounted(() => {
  if (getShow.value == true && LoginStateEnum.FACEIMAGE == 4) {
    Infotip()
  }
})
onBeforeUnmount(() => {
  clearInterval(timer)
  clearInterval(Logintimer)
})
// 方法处理
function openCamera() {
  if (video.value?.srcObject == null) {
    openVideo()
  }
}
function openVideo() {
  timer = null
  loginNum = 0
  if (!timer) {
    if (navigator.mediaDevices != undefined) {
      navigator.mediaDevices
        .getUserMedia({
          video: { width: 320, height: 240 },
        })
        .then((stream) => {
          video.value.srcObject = stream
          video.value.onloadedmetadata = function (e) {
            video.value?.play()
          }
          mediaStreamTrack = stream
        })
        .catch((err) => {
          message.error('摄像头打开失败,请先确认摄像头是否连接,浏览器摄像头权限是否打开,再查看是否配置服务IP')
          isOpen.value = false
        })
    } else {
      message.error('摄像头打开失败,请先确认摄像头是否连接,浏览器摄像头权限是否打开,再查看是否配置服务IP')
      isOpen.value = false
    }
  }
  if (timer) {
    clearInterval(timer)
  }
  timer = setInterval(() => {
    const ctx = canvas.value?.getContext('2d')
    ctx?.clearRect(0, 0, canvas.value.width, canvas.value.height)
    ctx.drawImage(
      video.value,
      (canvas.value.width - canvas.value.width * (320 / 240)) / 2,
      0,
      canvas.value.width * (320 / 240),
      canvas.value.height,
    )
  }, 15)
  if (Logintimer) {
    clearInterval(Logintimer)
  }
  Logintimer = setInterval(() => {
    if (video.value.srcObject != null) {
      canvas.value?.toBlob((blob) => {
        blob.name = 'blob.jpeg'
        let fd = new FormData()
        fd.append('file', blob, 'blob_login.jpeg')
        loginNum++
        LoginImage(fd)
      }, 'image/jpeg', 0.95)
    }
  }, 2000)
}
const systemStore = useSystemStore()
function LoginImage(params) {
  userStore.loginImage(params).then((userInfo) => {
    if (userInfo) {
      const ctx = canvas.value?.getContext('2d')
      ctx?.clearRect(0, 0, canvas.value.width, canvas.value.height)
      clearInterval(Logintimer)
      clearInterval(timer)
      CloseVideo()
      // mediaStreamTrack.getTracks()[0].stop();
      // mediaStreamTrack.getTracks()[1].stop();
      // video.value.srcObject = null;
      systemStore.getSystemColorConfig()
    }
  }).catch((err) => {
    if (loginNum % 40 == 0) {
      message.error('登录失败,未在系统中找到您的相关信息,请尝试使用账号密码登陆')
      isOpen.value = false
    } else if (loginNum > 100) {
      const ctx = canvas.value?.getContext('2d')
      ctx?.clearRect(0, 0, canvas.value.width, canvas.value.height)
      CloseVideo()
      // video.value?.srcObject.getTracks()[0].stop();
      // video.value.srcObject = null;
      isOpen.value = false
      clearInterval(Logintimer)
      clearInterval(timer)
      message.info('由于长时间未成功登录,摄像头将自动关闭,请更换其他方式登录')
    }
  })
}
function CloseVideo() {
  if (mediaStreamTrack) {
    mediaStreamTrack.getVideoTracks().forEach(track => track.stop())
    // 停止所有音频轨道（如果有）
    mediaStreamTrack.getAudioTracks().forEach(track => track.stop())
    // 将 srcObject 设置为 null
    video.value.srcObject = null
  }
}
function BackLogin() {
  setLoginState(LoginStateEnum.LOGIN)
  isOpen.value = true
  clearInterval(timer)
  clearInterval(Logintimer)

  if (video.value?.srcObject != undefined) {
    video.value?.srcObject.getTracks()[0].stop()
  }
}
// 消息提示
function Infotip() {
  // Modal.confirm({
  //   title: '温馨提示',
  //   icon: createVNode(ExclamationCircleOutlined),
  //   okText: '确认',
  //   cancelText: '取消',
  //   centered: true,
  //   content: createVNode('div', { class:'wk_userImage'}, '是否打开摄像头'),
  //   onOk() {
  //     openVideo();
  //   },
  //   onCancel() {
  //     isOpen.value = false;
  //   },
  //   class: 'test',
  // });
  openVideo()
}
</script>

<template>
  <template v-if="getShow">
    <video
      id="video"
      ref="video"
      autoplay
      muted
      style="background-color: #ccc; display: none"
    />
    <canvas
      id="canvas"
      ref="canvas"
      width="180"
      height="180"
      class="divcanvas"
    >您的浏览器不支持H5 ,请更换或升级!</canvas>

    <!-- <div style="width: 100%; height: 25%">
        <Button
          type="primary"
          size="large"
          block
          @click="openCamera"
          :loading="loading"
          :disabled="isOpen"
        >
          {{ '开启' }}
        </Button>
        <Button size="large" block class="mt-4 enter-x" @click="BackLogin">
          {{ t('sys.login.backSignIn') }}
        </Button>
      </div> -->
    <div style="width:50% ;height:100%;margin-top:5%;margin-left:30%">
      <a-button type="primary" style="background-color: rgb(0, 101, 105); color: #fff;border-radius:5px;" :disabled="isOpen" @click="openCamera">开启</a-button>
      <a-button type="primary" style="background-color: #1677ff; color: #fff;margin-left:20%;border-radius:5px;" @click="BackLogin">返回</a-button>
    </div>
  </template>
</template>

<style scoped>
.divcanvas{
  border: 1px solid;
  border-image: linear-gradient(to right,#000,#000) 1;
  margin-left: 27%

 }
</style>
