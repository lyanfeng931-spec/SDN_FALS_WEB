<template>
  <BasicModal
    v-bind="$attrs"
    centered
    @register="register"
    :canFullscreen="false"
    @visible-change="handleShow"
    :title="title"
    wrapClassName="DefaultModal"
  >
    <div v-if="ispassword" class="wk_verificationPclass">
      <span class="wk_verificationPspan">密码</span>
      <a-input-password
        v-model:value="Pvalue"
        placeholder="请输入密码"
        :key="inputKey"
        :visibilityToggle="true"
        class="wk_verificationPtext"
        @pressEnter="okButton"
      />
    </div>
    <div v-if="isface" class="wk_verificationfclass">
      <a-button type="primary" class="wk_verificationfbtn" @click="openCamera">开启摄像头</a-button>
      <video id="video" autoplay muted ref="video" class="wk_verificationvideo"></video>
      <div class="wk_verificationVclass">
        <canvas id="canvas" width="200" height="200" ref="canvas" class="wk_verificationdivcanvas"
          >您的浏览器不支持H5 ,请更换或升级!</canvas
        >
      </div>
    </div>
    <template #footer>
      <div v-if="diffYZ">
        <a-button type="primary" @click="okButton">确定</a-button>
        <a-button type="error" @click="cnButton">取消</a-button>
      </div>
      <div v-if="!diffYZ">
        <a-button type="error" @click="cnButton">取消</a-button>
      </div>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, watch, ref, createVNode } from 'vue'
  import { BasicModal, useModalInner } from '@/components/Modal'
  import { message, Modal } from 'ant-design-vue'
  import { ExclamationCircleOutlined } from '@ant-design/icons-vue'
  import { LoginImage } from '@/api/sys/user'
  // import { ErrorHandle } from '@/common/common'
  export default defineComponent({
    components: { BasicModal },
    props: ['YZ'],
    setup(props, context) {
      const inputKey = ref(0)
      let mediaStreamTrack
      const Pvisible = ref<boolean>(true)
      const video = ref(null)
      const canvas = ref(null)
      let timer = null as any
      let Logintimer = null as any
      let loginNum = 0
      const ispassword = ref(true)
      const isface = ref(false)
      const title = ref(null) as any
      const Pvalue = ref<string>('')
      const [register, { closeModal }] = useModalInner()
      const diffYZ = ref(true)

      watch(
        () => props.YZ,
        (newData) => {
          if (newData == 'passwprd') {
            ispassword.value = true
            isface.value = false
            title.value = '密码验证'
            diffYZ.value = true
          } else if (newData == 'face') {
            ispassword.value = false
            isface.value = true
            title.value = '脸部验证'
            diffYZ.value = false
          }
        },
        { deep: true }
      )
      function okButton() {
        if (localStorage.getItem('UserPass') == Pvalue.value) {
          context.emit('emitYZ', { name: 'P', value: Pvalue.value })
          closeModal()
          Pvalue.value = ''
        } else {
          message.error('密码错误请重新输入')
        }
      }
      function cnButton() {
        if (diffYZ.value == false) {
          clearInterval(timer)
          clearInterval(Logintimer)
          if (video.value?.srcObject != undefined) {
            const ctx = canvas.value?.getContext('2d')
            ctx?.clearRect(0, 0, canvas.value.width, canvas.value.height)
            video.value?.srcObject.getTracks()[0].stop()
          }
          closeModal()
        }
        if (diffYZ.value) {
          // 密码初始为空
          closeModal('', Pvalue.value).then((res) => {
            if (!res) {
              Pvalue.value = ''
              context.emit('emitBack')
            }
          })
        }
      }
      //脸部认证
      function openCamera() {
        Modal.confirm({
          title: '温馨提示',
          icon: createVNode(ExclamationCircleOutlined),
          okText: '确认',
          cancelText: '取消',
          centered: true,
          content: createVNode('div', { style: 'color:black;' }, '是否打开摄像头'),
          onOk() {
            openVideo()
          },
          onCancel() {},
          class: 'DefaultConfirm',
        })
      }
      function openVideo() {
        timer = null
        loginNum = 0
        if (!timer) {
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
              message.error('未发现摄像头,请先连接摄像头!!!')
            })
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
            canvas.value.height
          )
        }, 15)
        if (Logintimer) {
          clearInterval(Logintimer)
        }
        Logintimer = setInterval(() => {
          if (video.value.srcObject != null) {
            canvas.value?.toBlob(
              (blob) => {
                blob.name = 'blob.jpeg'
                let fd = new FormData()
                fd.append('file', blob, 'blob_login.jpeg')
                loginNum++
                YZImage(fd)
              },
              'image/jpeg',
              0.95
            )
          }
        }, 2000)
      }
      function YZImage(params) {
        LoginImage(params)
          .then((info) => {
            if (info != null) {
              context.emit('emitYZ', { name: 'F', value: info })
              closeModal()
              const ctx = canvas.value?.getContext('2d')
              ctx?.clearRect(0, 0, canvas.value.width, canvas.value.height)
              clearInterval(Logintimer)
              clearInterval(timer)
              mediaStreamTrack.getTracks()[0].stop()
              mediaStreamTrack.getTracks()[1].stop()
              video.value.srcObject = null
            }
          })
          .catch((err) => {
            if (loginNum > 5) {
              const ctx = canvas.value?.getContext('2d')
              ctx?.clearRect(0, 0, canvas.value.width, canvas.value.height)
              video.value?.srcObject.getTracks()[0].stop()
              video.value.srcObject = null
              clearInterval(Logintimer)
              clearInterval(timer)
              message.error('由于长时间未验证成功,摄像头将自动关闭,请更换其他方式进行验证')
            }
          })
      }
      function handleShow(visible: boolean) {
        // Pvisible.value = false
        if (visible == false) {
          //window.removeEventListener('keydown', handleEnter);
          if (diffYZ.value == false) {
            clearInterval(timer)
            clearInterval(Logintimer)
            if (video.value?.srcObject != undefined) {
              const ctx = canvas.value?.getContext('2d')
              ctx?.clearRect(0, 0, canvas.value.width, canvas.value.height)
              video.value?.srcObject.getTracks()[0].stop()
            }
          }
        } else {
          Pvalue.value = ''
          inputKey.value += 1
          //window.addEventListener('keydown', handleEnter);
        }
      }
      function handleEnter(e) {
        //if( e.key == 'Enter'){
        okButton()
        //e.preventDefault();
        //}
      }
      return {
        inputKey,
        Pvisible,
        handleShow,
        video,
        canvas,
        openCamera,
        diffYZ,
        register,
        okButton,
        cnButton,
        ispassword,
        isface,
        title,
        Pvalue,
        YZImage,
      }
    },
  })
</script>
<style scoped></style>
