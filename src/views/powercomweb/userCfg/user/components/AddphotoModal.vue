<script lang="ts">
import { defineComponent, ref } from 'vue';
import { BasicModal, useModalInner } from '@/components/Modal';
import { UsersInfoStore } from '@/store/modules/usersManage';
import { message,Modal } from 'ant-design-vue';
import { useModal } from '@/components/Modal';
import{ ErrorHandle} from '@/common/common'
import {
  DeleteOutlined,
  CheckOutlined
} from '@ant-design/icons-vue';

export default defineComponent({
  components: { BasicModal,DeleteOutlined,CheckOutlined},
  props:['RecordData'],
  setup(props,context) {
    const ModalTile = ref('编辑照片')
    const ISaginUP = ref(false)
    const loading = ref(true);
    let lastModifiedMap = [] as any
    const [register, { setModalProps, closeModal }] = useModalInner();
    let username;
    let timer = null as any;
    const srcImage = ref([]);//记录src图片的数量
    const srcLoad = ref([]) as any;
    let filesz;
    const UserStore = UsersInfoStore();
    var image;
    const phgnpd = ref(false);//初始状态未打开摄像头
    const phaddpd = ref(false);//拍摄照片按钮是否可以点击
    const photoln = ref();
    let mediaStreamTrack = null as any;
    function handleShow(visible: boolean) {
      if (visible) {
        ModalTile.value = props.RecordData.UserName  + '---照片编辑'
        lastModifiedMap  = []
        loading.value = true;
        setModalProps({ loading: true, confirmLoading: true });
        setTimeout(() => {
          srcLoad.value = []
          timer = null
          mediaStreamTrack = null
          phgnpd.value = false;
          phaddpd.value = false;
          srcImage.value = [];
          filesz = [];
          (photoln as any).value = [];
          loading.value = false;
          setModalProps({ loading: false, confirmLoading: false });
        }, 10);
      }else{
        clearInterval(timer)
        context.emit('UpdateImage');
      }
    }
    let KqTimer = false
    function openclick() {//打开摄像头
      let canvas = document.getElementById('canvas');
      let video = document.getElementById('video');
      if (!timer) {
        if (navigator.mediaDevices == undefined) {
          KqTimer = false
          message.error({content:'打开摄像头失败，请开启浏览器权限',key:'1'});
          timer = null
        } else {
          navigator.mediaDevices.getUserMedia({video: { width: 240, height: 240 },}).then(function (stream) {
            KqTimer = true;
            (video as any).srcObject = stream;
            (video as any).onloadedmetadata = function () {
              (video as any).play();
              phgnpd.value = true;
            };
            mediaStreamTrack = stream
          }).catch(function () {
            KqTimer = false
            timer = null
            message.error({content:'打开摄像头失败，请开启浏览器权限,请检测摄像头是否正常',key:'1'});
          });
        }
      }
      if (timer) {
        clearInterval(timer);
      }
      if(KqTimer){
        (timer as any) = setInterval(function () {
          const ctx = (canvas as any).getContext('2d');
          ctx?.clearRect(0, 0, (canvas as any).width, (canvas as any).height);
          ctx.drawImage(
            video,
            ((canvas as any).width - (canvas as any).width * (240 / 240)) / 2,
            0,
            (canvas as any).width * (240 / 240),
            (canvas as any).height,
          );
        },25);
      }
    }
    function offclick() {//关闭摄像头
      let video = document.getElementById('video') as any;
      // (video as any)?.srcObject.getTracks()[0].stop();
      // (video as any).srcObject = null;
      if (mediaStreamTrack) {
        mediaStreamTrack.getVideoTracks().forEach(track => track.stop());
        // 停止所有音频轨道（如果有）
        mediaStreamTrack.getAudioTracks().forEach(track => track.stop());
        // 将 srcObject 设置为 null
        video.srcObject = null;
        mediaStreamTrack = null;
      }
      phgnpd.value = false;
      timer = null
    }

    const capturedImage = ref<Blob | null>(null)
      const capturedUrl = ref<string>('')
    function screenshot() {//拍摄照片
      let canvas = document.getElementById('canvas') as HTMLCanvasElement;
      // image = (canvas as any).toDataURL('jpeg');

      canvas.toBlob((blob) => {
        if (!blob) return

          capturedImage.value = blob
          
        const url = URL.createObjectURL(blob);
        capturedUrl.value = URL.createObjectURL(blob);
        (document as any).getElementById('show').innerHTML
          = '<img src="' + url + '" style="width:220px;height:220px;transform: translate(-50%, -50%);left:50%;top:50%;border:1px solid #40aeff;position: absolute" />';
        phaddpd.value = true;
      }, 'image/jpeg')
    }
    function addimage() {//添加到列表
      if(srcImage.value.length >= 1){
        message.info('添加失败,最多同时上传1张照片')
        return;
      }
      // let arr = image.split(',');
      // let mime = arr[0].match(/:(.*?);/)[1];
      // let bytes = atob(arr[1]);
      // let n = bytes.length;
      // let ia = new Uint8Array(n);
      // while (n--) {
      //   ia[n] = bytes.charCodeAt(n);
      // }
        const file = new File([capturedImage.value], 'photo.jpeg', { type: 'image/jpeg' });
      (srcImage.value as any).push(capturedUrl.value);
      filesz.push(file)
    }
    const fileRef = ref('') as any
    function photoclick(this: any) {//打开文件
      message.success({content:"支持上传.jpg、.gif、.png三种格式的照片,照片要求单张小于5MB",key:"1"});
      this.$refs.fileRef.dispatchEvent(new MouseEvent('click'));
    }
    function fileChange(e) {
      const maxSizeInBytes = 5 * 1024 * 1024;
      if(srcImage.value.length >= 1){
        resetInput(); // 重置 input
        message.info({content:'添加失败,最多同时上传1张照片',key:'1'})
        return;
      }
      var file = e.target.files[0];
      if(file.size > maxSizeInBytes){
        resetInput();
        message.error({content:'添加失败,图片大小超过5MB',key:'1'})
        return
      }
      if (!e || !window.FileReader) return;
      let reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = function () {
        if(lastModifiedMap.includes(file.lastModified)){
          message.info('添加失败,该照片已经添加')
          resetInput(); // 重置 input
          return  
        }
        (srcImage.value as any).push(this.result);
        filesz.push(file);
        lastModifiedMap.push(file.lastModified)
        resetInput()
      }; 
    }
    const resetInput = () => {
      // 清空文件选择器的值
      if(fileRef.value) {
        fileRef.value.value = "";
      }
    };
    function qdclick() {
      let CurrentUserInfo = JSON.parse(localStorage.getItem('LoginUserInfo'))
      if(CurrentUserInfo[0].GroupInfo.GroupFunctionTypeInfos){
        let GroupFunctionTypeInfos = CurrentUserInfo[0].GroupInfo.GroupFunctionTypeInfos.map((item)=>item.FunctionType)
        if(!GroupFunctionTypeInfos.includes('W')){
          message.error({content:'该用户没有[W]添加照片的权限',key:'1'})
          return
        }
      }
      ISaginUP.value = true
      let successNum = 0;
      if (srcImage.value.length > 0) {
        message.loading({ content: "正在上传请稍等。。。。",duration:30,key:'1' });
        const uploadPromises = [] as any;
        const indexesToDelete = [] as any; // 保存成功上传的索引
        for (let i = 0; i < srcImage.value.length; i++) {
          const uploadPromise = new Promise((resolve) => {
            // const blob = new Blob([filesz[i]], { type: filesz[i].type })
            // blob.name = 'blob' + (i + 1) + '.jpeg';
            // let fd = new FormData();
            // fd.append('file', blob, 'blob_addimage.jpeg');
            UserStore.AddFace({name: 'file', file: filesz[i]}, props.RecordData.UserName).then((res) => {
                successNum++;
                message.success({ content: `照片添加成功`,key:'1'});
                srcLoad.value.push(srcImage.value[i]);
                indexesToDelete.push(i); // 记录成功上传的索引
                resolve({ success: true, res });
              }).catch((err) => {
                resolve({ success: false, err });
              });
          });
          uploadPromises.push(uploadPromise);
        }
        Promise.allSettled(uploadPromises).then((results) => {
          for (let j = indexesToDelete.length - 1; j >= 0; j--) {
            const index = indexesToDelete[j];
            srcImage.value.splice(index, 1);
            filesz.splice(index, 1);
          }
          const failedUploads = results.filter(result => !result.value?.success);
          if (failedUploads.length > 0) {
            ErrorHandle(failedUploads[0]?.value?.err);
          }
          ISaginUP.value = false
        });
      } else {
        message.error({content:'照片列表无照片，请选择照片或拍摄照片后再添加！',key:'1'});
        ISaginUP.value = false
      }




      // ISaginUP.value = true
      // let successNum = 0;
      // if (srcImage.value.length > 0) {
      //   message.loading({ content: "正在上传请稍等。。。。",duration:30,key:'1' });
      //   const uploadPromises = [] as any;
      //   const indexesToDelete = [] as any; // 保存成功上传的索引
      //   for (let i = 0; i < srcImage.value.length; i++) {
      //     const uploadPromise = new Promise((resolve) => {
      //       const blob = new Blob([filesz[i]], { type: filesz[i].type }) as any;
      //       blob.name = 'blob' + (i + 1) + '.jpeg';
      //       let fd = new FormData();
      //       fd.append('file', blob, 'blob_addimage.jpeg');
      //       UserStore.AddFace(fd, props.RecordData.UserName).then((res) => {
      //           successNum++;
      //           message.success({ content: `第${successNum} 张照片添加成功`,key:'1'});
      //           srcLoad.value.push(srcImage.value[i]);
      //           indexesToDelete.push(i); // 记录成功上传的索引
      //           resolve({ success: true, res });
      //         }).catch((err) => {
      //           resolve({ success: false, err });
      //         });
      //     });
      //     uploadPromises.push(uploadPromise);
      //   }
      //   // 在所有请求结束后统一处理
      //   Promise.allSettled(uploadPromises).then((results) => {
      //     // 从后往前删除成功上传的项
      //     for (let j = indexesToDelete.length - 1; j >= 0; j--) {
      //       const index = indexesToDelete[j];
      //       srcImage.value.splice(index, 1);
      //       filesz.splice(index, 1);
      //     }
      //     // message.success({ content: `共 ${successNum} 张照片添加成功`, key: '1' });
      //     // context.emit('UpdateImage');
      //     // 检查是否有失败的请求
      //     const failedUploads = results.filter(result => !result.value?.success);
      //     if (failedUploads.length > 0) {
      //       ErrorHandle(failedUploads[0]?.value?.err);
      //     }
      //     ISaginUP.value = false
      //   });
      // } else {
      //   message.error({content:'照片列表无照片，请选择照片或拍摄照片后再添加！',key:'1'});
      //   ISaginUP.value = false
      // }
    }

    function qxclick() {
      if(srcImage.value.length> 0){
        Modal.confirm({
          title: '还有未上传的照片是否关闭该页面',
          onOk(){
            offclick();
            (document as any).getElementById('show').innerHTML = '';
            srcImage.value = [];
            filesz = [];
            closeModal();
          },
          class:"DefaultConfirm",
        })
      }else{
        offclick();
        (document as any).getElementById('show').innerHTML = '';
        srcImage.value = [];
        filesz = [];
        closeModal();
      }
    }
    function DeleteImage(index){
      srcImage.value.splice(index,1)
      filesz.splice(index,1)
    } 

    return {
      register,
      loading,
      handleShow,
      closeModal,
      openclick,
      offclick,
      screenshot,
      addimage,
      photoclick,
      fileChange,
      qdclick,
      qxclick,
      srcImage,
      phgnpd,
      photoln,
      phaddpd,
      DeleteImage,
      srcLoad,
      fileRef,
      ISaginUP,
      ModalTile,
    };
  },
});
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    :title="ModalTile"
    @visible-change="handleShow"
    width="55%"
    :closable="false"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
    <template v-if="!loading">
      <div id="sjpzuser" class="sjpzuser DefaultTable">
        <div class="lhx_AddphotoModalpart1">
          <div class="Screenshot"  style="height:320px;width:100%;border-bottom: 1px solid #40aeff;position: relative;">
            <video id="video" autoplay  muted style="width: 220px; height: 220px;transform: translate(-50%, -50%);left:50%;top:50%;border:1px solid #40aeff;position: absolute"></video>
            <canvas  id="canvas"  style=" display: none;" >  您的浏览器不支持H5 ,请更换或升级! </canvas>
            <div v-if="!phgnpd" style="line-height: 220px;text-align: center;width:220px; height: 220px;transform: translate(-50%, -50%);left:50%;top:50%;position: absolute;border:1px solid #40aeff">
              未打开摄像头
            </div>
          </div>
          <div style="width:100%; height:240px;position: relative;" id="show"></div>
        </div>
        <div class="lhx_AddphotoModalpart2">
          <div style="height: 560px;display:flex;flex-direction: column;">
            <div class="photo" style="width:100%;height:320px;overflow: auto;border-bottom: 1px solid #40aeff;">
              <div style="margin-top:5%;margin-left:3%;width:100px;height:100px;float: left" v-for="(image, index) in srcLoad" :key="index">
                <img :src="image"  style="width:100%;height:100%;"/>
              </div>
            </div>
            <div style="width:100%;height:240px;overflow: auto">
              <div style="margin-top:5%;margin-left:5%;width:180px;height:180px;float: left"  v-for="(image, index) in srcImage" :key="index">
                <img :src="image" style="width:100%;height:100%;" />
                <delete-outlined two-tone-color="#eb2f96" style="position:relative;top:-105%;margin-left:95%;color:red" @click="DeleteImage(index)" />
              </div>

            </div>
          </div>

          <input
            v-show="false"
            ref="fileRef"
            type="file"
            accept=".jpg,.gif,.png"
            @change="fileChange"
          />
        </div>
      </div>
    </template>
    <template v-slot:footer>
      <div style="border: 0px" v-if="phgnpd">
        <a-button class="lhx_AddphotoModalczbtn1" disabled>打开摄像头</a-button>
        <a-button class="lhx_AddphotoModalczbtn2" @click="offclick()">关闭摄像头</a-button>
        <a-button class="lhx_AddphotoModalczbtn3" @click="screenshot()">拍摄照片</a-button>
        <a-button class="lhx_AddphotoModalczbtn4" @click="addimage()" :disabled="!phaddpd">添加到列表</a-button>
        <a-button class="lhx_AddphotoModalczbtn5" @click="photoclick()">打开文件</a-button>
        <a-button type="primary"  @click="qdclick()" :disabled="ISaginUP">上传照片</a-button>
        <a-button type="error" @click="qxclick()">关闭</a-button>
      </div>
      <div  style="border: 0px" v-else>
        <a-button class="lhx_AddphotoModalczbtn1" @click="openclick()">打开摄像头</a-button>
        <a-button class="lhx_AddphotoModalczbtn2" disabled>关闭摄像头</a-button>
        <a-button class="lhx_AddphotoModalczbtn3" disabled>拍摄照片</a-button>
        <a-button class="lhx_AddphotoModalczbtn4" @click="addimage()" :disabled="!phaddpd">添加到列表</a-button>
        <a-button class="lhx_AddphotoModalczbtn5" @click="photoclick()">打开文件</a-button>
        <a-button type="primary"  @click="qdclick()" :disabled="ISaginUP">上传照片</a-button>
        <a-button type="error" @click="qxclick()">关闭</a-button>
      </div>
    </template>
  </BasicModal>
</template>

<style scoped>
  .sjpzuser{
    display: flex;
    width:100%;
  }
</style>
