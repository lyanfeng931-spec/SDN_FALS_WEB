import { message } from 'ant-design-vue'
import { ref } from 'vue'
import { ErrorHandle } from '@/common/common'

export function useFace(validateFn: (file: File | Blob) => Promise<boolean>) {
  const videoRef = ref<HTMLVideoElement | null>(null)
  const canvasRef = ref<HTMLCanvasElement | null>(null)
  const faceValid = ref(false)

  let mediaStream: MediaStream | null = null
  let uploadTimer: number | null = null
  let drawTimer: number | null = null
  let loginAttempts = 0

  const DRAW_INTERVAL = 30
  const UPLOAD_INTERVAL = 2000
  const MAX_ATTEMPTS = 100
  const ERROR_TIP_STEP = 40

  const resetFaceValid = () => {
    faceValid.value = false
  }

  const startCamera = async () => {
    mediaStream = await navigator.mediaDevices.getUserMedia({ video: true })
    if (videoRef.value) {
      videoRef.value.srcObject = mediaStream
      await videoRef.value.play()
    }
  }

  const stopCamera = () => {
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop())
      mediaStream = null
    }
    if (videoRef.value) {
      videoRef.value.pause()
      videoRef.value.srcObject = null
    }
  }

  const startDrawing = () => {
    const video = videoRef.value
    const canvas = canvasRef.value

    if (!video || !canvas) return

    drawTimer = window.setInterval(() => {
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    }, DRAW_INTERVAL)
  }

  const stopDrawing = () => {
    if (drawTimer) {
      clearInterval(drawTimer)
      drawTimer = null
    }
    const canvas = canvasRef.value
    const ctx = canvas?.getContext('2d')
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }

  const stopUploading = () => {
    if (uploadTimer) {
      clearInterval(uploadTimer)
      uploadTimer = null
    }
  }

  const stopAll = () => {
    stopCamera()
    stopDrawing()
    stopUploading()
  }

  const startUploading = () => {
    const canvas = canvasRef.value
    if (!canvas) return

    loginAttempts = 0

    uploadTimer = window.setInterval(() => {
      canvas.toBlob(async (blob) => {
        if (!blob) return

        loginAttempts++

        try {
          const file = new File([blob], 'face.jpeg', { type: 'image/jpeg' })

          const res = await validateFn(file)

          if (res) {
            faceValid.value = true
            // 这里暂时只需要停止上传和绘制，后续如有需要可传入一个 afterSuccess 函数
            stopUploading()
            stopDrawing()
          } else {
            if (loginAttempts % ERROR_TIP_STEP === 0) {
              message.error('登录失败,未在系统中找到您的相关信息,请尝试使用账号密码登陆')
            }

            if (loginAttempts >= MAX_ATTEMPTS) {
              stopAll()
              message.info('由于长时间未识别成功，摄像头将自动关闭，请改用其他方式登录')
            }
          }
        } catch (error) {
          ErrorHandle(error)
        }
      }, 'image/jpeg', 0.95)
    }, UPLOAD_INTERVAL)
  }

  const startAll = async () => {
    await startCamera()
    startDrawing()
    startUploading()
  }

  return {
    videoRef,
    canvasRef,
    faceValid,
    startCamera,
    stopCamera,
    startAll,
    stopAll,
    startUploading,
    stopUploading,
    resetFaceValid,
  }
}
