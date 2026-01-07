<template>
  <div class="Camera" ref="Camera">
    <div class="ListCameraZ_div1">
        <div style="display:none">
          <div class="xgplayer">
            <video/>
          </div>
        </div>
        <div  v-if="ShowNum == 1" :class="CellClassName" id="ListCameraPlay1">
        </div> 
        <div  v-else v-for="n in ShowNum" :key="n + Date.now()" :class="CellClassName" :id="`ListCameraPlay${n}`">
        </div>
    </div>
    <div class="ListCameraZ_div2">
        <a-button @click="ShowCell(1)" :style="BtnStyle1">1</a-button>
        <a-button @click="ShowCell(4)" :style="BtnStyle4">4</a-button>
        <a-button @click="ShowCell(9)" :style="BtnStyle9">9</a-button>
        <span style="margin-left:1%" v-if="ShowNum == 1">通道切换</span>
        <a-select style="width:120px" v-if="ShowNum == 1" v-model:value="SelectChannel" :options="ChannelOPtion" @change="ChannelSelectChange"></a-select>
    </div>
  </div>
  
</template>
<script lang="ts">
import { defineComponent ,ref,watch,onMounted,onBeforeUnmount, nextTick} from 'vue'
import { QuestionCircleOutlined } from '@ant-design/icons-vue';
// import { BasicModal, useModalInner } from '@/components/Modal';
import { useModal,BasicModal } from '@/components/Modal';
import { message } from 'ant-design-vue';
import {useEcameraStore} from '@/store/modules/VideoCfgStore'
import{ ErrorHandle} from '@/common/common'
export default defineComponent({
  components:{QuestionCircleOutlined,BasicModal},
  props:["CameraInfo"],
  setup(props) {
    const ChannelOPtion = ref([]) as any;
    const SelectChannel = ref('') as any;
    const ShowNum = ref(4) as any;//宫格个数设置
    const CellClassName = ref('ListCameracell4') as any;
    //定义宫格按钮选中颜色
    const BtnStyle1 = ref({
      "background":""
    })
    const BtnStyle4 = ref({
      "background":"#0960bd"
    })
    const BtnStyle9 = ref({
      "background":""
    })
    //定义码流按钮颜色
    const MLStyle1= ref({
      "background":"#0960bd"
    })
    const MLStyle2= ref({
      "background":""
    })
    const cameraStore = useEcameraStore()
    const config = {
      "id": "ListCameraPlay1",
      "url": "",
      "playsinline": true,
      "poster": "",
      "plugins": [],
      "isLive": true,
      "autoplay": true,
      "fluid": false,
      "closeVideoClick": true,
      "closeVideoDblclick": true,
      "closeVideoTouch": true
    };
    let timer = null as any;
    onMounted(()=>{
      ShowNum.value = 4
      GetVideoDevice()
      //GetWS_YUNTAIControl()
    })
    onBeforeUnmount(()=>{
     //断开websocket的连接
      if(ws != null){
        ws.onclose()
        clearTimeout(timer)
      }
    })
   
    //连接 云台控制的websocket
    let ws = null as any;
    let EcameraWebSocket = '' as any;
    function GetWS_YUNTAIControl(){
        let xhr = new XMLHttpRequest();
        xhr.open('GET', './config.json', true);
        xhr.send(null);
        xhr.onreadystatechange = function () {
          if (xhr.status === 200 && xhr.readyState === 4) {
            EcameraWebSocket = JSON.parse(xhr.responseText).EcameraWebSocket;
            if(EcameraWebSocket == ''){
              message.error({content:'云台控制连接失败,请检查config.json文件的ECAMERAWEBSOCKET是否正确以及视频管理服务是否启动',key:'1'})
            }else{
              ConCent_YUNTAIControl()
            }
          }
        };
    }
    function ConCent_YUNTAIControl(){
      //创建一个webSocket实例，执行后，客户端就会与服务端连接
      ws = new WebSocket(EcameraWebSocket); 
      //当WebSocket创建成功时，触发onopen事件
      ws.onopen = function(){
        clearTimeout(timer)
        message.success({content:'云台控制连接成功',key:'1'})
      }
      //当客户端收到服务端发来的消息时，触发onmessage事件
      ws.onmessage = function(e){
      }
        //当客户端收到服务端发送的关闭连接请求时，触发onclose事件
      ws.onclose = function(e){
        // ws = null
      }
        //如果出现连接、处理、接收、发送数据失败的时候触发onerror事件
      ws.onerror = function(e){
        message.error({content:'云台控制连接失败,请检查config.json文件的ECAMERAWEBSOCKET是否正确以及视频管理服务是否启动',key:'1'})
        timer = setTimeout(()=>{
          ConCent_YUNTAIControl()
        },5000)
      }
    }
    // 获取所有摄像设备
    function GetVideoDevice(){
      //判断 视频设备存储是否为空为空 就请求  
      if(cameraStore.GetCameraDeviceInfos.length === 0){
        cameraStore.getCameraDeviceInfos().then((res)=>{
          cameraStore.setCameraDeviceInfos(res?.result)
          setTimeout(()=>{
            GetFinallCameraDevice()
          },200)
        }).catch((err)=>{
          ErrorHandle(err)
          //message.error({ content: ((err as any).message == "")?"视频设备获取失败":(err as any).message, key: '1' });
        })
      }else{
        //找到 设备ID 相同的 获取 通道  去请求视频地址
        GetFinallCameraDevice()
      }
    }
    //查找设备ID 相同的设备
    let RecordVideo = [] as any;
    function GetFinallCameraDevice(){
      RecordVideo = [] 
      ChannelOPtion.value = []
      let DeviceID = props.CameraInfo.TreeNodeResData.TreeOlineVideoData?.V_ViedeoID;
      let CameraDeviceInfos = cameraStore.GetCameraDeviceInfos as any;
      for(let i=0;i<CameraDeviceInfos.length;i++){
        if(DeviceID == CameraDeviceInfos[i].DeviceID){
          if(CameraDeviceInfos[i].DeviceChannelInfos.length > 0){
            RecordVideo = CameraDeviceInfos[i].DeviceChannelInfos
            GetVideoUrl()
          }
          break;
        }
      }
    }
    async function GetVideoUrl(){
      let parpm  = {} as any
      if(RecordVideo.length === 0) return
      for(let i=0;i<RecordVideo.length;i++){
        if(RecordVideo[i]){
          ChannelOPtion.value.push({
            value:RecordVideo[i].DeviceChannel,
            label:RecordVideo[i].ChannelName,
          })
          parpm = {
            "CUQuantityID": "", 
            "DeviceID":RecordVideo[i].DeviceID, //CVR设备ID"
            "DeviceChannel":RecordVideo[i].DeviceChannel //CVR设备通道ID
          }
          await cameraStore.getLiveVideoUrl(parpm).then((res)=>{
            RecordVideo[i].mainUrl = res?.result.MainLiveVideoRtmpUrl
            RecordVideo[i].subUrl =  res?.result.SubLiveVideoRtmpUrl;
          }).catch((err)=>{
            ErrorHandle(err)
          })
          if(i == RecordVideo.length - 1 ){
            SelectChannel.value = ChannelOPtion.value[0].value || ''
            await ChangeVideoUrl()
          }
        }
        
      }
    }
    function ChangeVideoUrl(){//需要记录修一下视频地址防止重复调用
      if(RecordVideo.length === 0) return
      for(let i=0;i<ShowNum.value;i++){
        if(ShowNum.value == 1){
          let item = RecordVideo.filter((it)=>it.DeviceChannel == SelectChannel.value)[0]
          if(item){
            let config = createConfig("ListCameraPlay" + (i+1))
            if(item.ChannelState.indexOf('异常') !== -1){
              config.autoplay = false
            }else{
              config.autoplay = true
            }
            if(!document.getElementById(config.id)) return
            config.url = item.mainUrl
            config.plugins.push(FlvPlayer)//注册插件
            let player = new Player(config)//创建播放器实例
          }
        }else{
          if(RecordVideo[i]){
            let config = createConfig("ListCameraPlay" + (i+1))
            if(RecordVideo[i].ChannelState.indexOf('异常') !== -1){
              config.autoplay = false
            }else{
              config.autoplay = true
            }
            if(!document.getElementById(config.id)) return
            config.url = RecordVideo[i].mainUrl
            config.plugins.push(FlvPlayer)//注册插件
            let player = new Player(config)//创建播放器实例
          }
        }
        
      }
    }
    function createConfig(id) {
      return {
        id: id,
        url: "",
        playsinline: true,
        poster: "",
        plugins: [],
        isLive: true,
        autoplayMuted: true,
        autoplay: true,
        fluid: false,
        closeVideoClick: true,
        closeVideoDblclick: true,
        closeVideoTouch: true
      };
    }
    function ShowCell(num){
      ShowNum.value = num
      BtnStyle1.value.background = "";
      BtnStyle4.value.background = "";
      BtnStyle9.value.background = "";
      if(num == 1){
        BtnStyle1.value.background = "#0960bd"
        CellClassName.value = 'ListCameracell1';

      }else if(num == 4){
        BtnStyle4.value.background = "#0960bd"
        CellClassName.value = 'ListCameracell4';
      }else if(num == 9){
        BtnStyle9.value.background = "#0960bd"
        CellClassName.value = 'ListCameracell9';
      }
      //切换视频
      nextTick(()=>{
        setTimeout(()=>{
          ChangeVideoUrl()
        },100)
      })
    }
    function ChannelSelectChange(value){
      nextTick(()=>{
        setTimeout(()=>{
          ChangeVideoUrl()
        },100)
      })
    }
    return {
      ShowNum,
      CellClassName,
      BtnStyle1,
      BtnStyle4,
      BtnStyle9,
      MLStyle1,
      MLStyle2,
      ShowCell,
      ChannelOPtion,
      SelectChannel,
      ChannelSelectChange,
    }
  },
})
</script>
