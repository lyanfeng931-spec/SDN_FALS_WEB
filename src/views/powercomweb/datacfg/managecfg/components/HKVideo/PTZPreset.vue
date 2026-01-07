<script lang="ts">
  import { defineComponent, ref, watch ,} from 'vue';
  import { BasicModal, useModalInner,useModal } from '@/components/Modal';
  import { message,Modal } from 'ant-design-vue';
  import {useEcameraStore} from '@/store/modules/VideoCfgStore'
  import { SvgIcon } from '@/components/Icon';
  import YZDQualtityGl from "./PTZQualtityGl.vue"
  import PTZPreatName from "./PTZPreatName.vue"
  import{ ErrorHandle} from '@/common/common'
  import { useUserStore } from '@/store/modules/user';
  import DelPtzindex from './DelPtzindex.vue';
  export default defineComponent({
    props:['RecordTableDeviceChannelData'],
    components: {DelPtzindex, BasicModal ,SvgIcon,YZDQualtityGl,PTZPreatName},
    setup(props,context) { 
      const [register, { setModalProps, closeModal }] = useModalInner();
      const [registerYZDQualtityGl, { openModal}] = useModal();
      const [registerName,{openModal:openPTZPnameModal}] = useModal();
      const [registerMDelPtzindex, { openModal: openModalDelTreeNode }] = useModal();
      const Qinfo = ref([]) as any;
      const userStore = useUserStore();
      let DeviceChannelData = null as any;
      const cameraStore = useEcameraStore()
      cameraStore.$onAction(({ name, args }) => {//告警监听
        if (name == 'SetPTZPresetName') { 
          setTimeout(() => {
            let result = cameraStore.GetPresetName
            if(result.length > 0){
              for(let i=0;i<TableData.value.length;i++){
                for(let j=0;j<result.length;j++){
                  if(TableData.value[i].key == result[j].PresetIndex){
                    if(result[j].PresetName != ''){
                      TableData.value[i].Yuzhiwei = `预置点${i+1}(${result[j].PresetName})`
                      TableData.value[i].PresetName = result[j].PresetName
                    }
                    break;
                  }
                }
              }
            }
          },50);
        }
      });
      const ISYZDQGL = ref(true)
       //定义表格数据
      const TableColumn = ref([
        {
          title: '预置位',
          dataIndex: 'Yuzhiwei',
          ellipsis:true,
          align:"center",
        },
        {
          title: '操作',
          dataIndex: 'operation',
          key: 'operation',
          align:"center",
        },
      ])
      const TableData = ref([]) as any;
      const YunTaiKzColumn1 = ref(
        [
          {title: '',dataIndex: 'p1',ellipsis:true,align:"center",},
          {title: '',dataIndex: 'p2',ellipsis:true,align:"center",},
          {title: '',dataIndex: 'p3',ellipsis:true,align:"center",},
        ]
      )
      const YunTaiKzData1 = ref(
        [
          {p1:'CZ1',p2:"CZ2",p3:"CZ3",},
          {p1:'CZ4',p2:"CZ5",p3:"CZ6",},
          {p1:'CZ7',p2:"CZ8",p3:"CZ9",}, 
        ]
      )
      const YunTaiKzColumn2 = ref(
        [
          {title: '',dataIndex: 'p1',ellipsis:true,align:"center",},
          {title: '',dataIndex: 'p2',ellipsis:true,align:"center",},
        ]
      )
      const YunTaiKzData2 = ref(
        [
          {p1:'CZ1',p2:"CZ2"},
          {p1:'CZ3',p2:"CZ4"},
          {p1:'CZ5',p2:"CZ6"}, 
        ]
      )
      
     
      function handleShow(visible: boolean) {
        TableData.value = []
        if (visible) {
          ProgressNumber.value = 1
          GetWS_YUNTAIControl()
          for(let i=0;i<255;i++){
            TableData.value.push(
              {
                Yuzhiwei:'预置点'+(i+1),
                key:i+1,
                PresetName:''
              }
            )
          }
          let parpm = {
            "CUQuantityID": "", 
            "DeviceID": "0004", 
            "DeviceChannel": 1 
          }
          GetPresetName(props.RecordTableDeviceChannelData)
         
        }else{//关闭ws
          // ProgressNumber.value = 1
          // ProgressValue.value=18.175
          if(ws != null){
            ws.close()
          }
        }
      }
      watch(
        ()=>props.RecordTableDeviceChannelData,
        (data)=>{
          DeviceChannelData = data;
         
        },
        {deep:true}
      )
      //获取预置点名称
      function GetPresetName(data){
        let parpm ={
          "DeviceID": data.DeviceID,
	        "DeviceChannel": data.DeviceChannel
        }
        cameraStore.GetPTZPresetName(parpm)
      }
      function tjclick(){
       closeModal()
      }
      //跳转预置位
      function GoPTZPreset(record){
        if(record.Yuzhiwei.indexOf('(') === -1 ){
          message.error('跳转失败，该预置点未设置')
          return;
        }
        let parpm = {
          DeviceID:DeviceChannelData.DeviceID,
          DeviceChannel:DeviceChannelData.DeviceChannel,
          PresetIndex:record.key
        }
        cameraStore.goPTZPrest(parpm).then((res)=>{
          setTimeout(()=>{
            message.success({content:record.Yuzhiwei+'跳转成功',key:'1'})
          },2000)
        }).catch((err)=>{
          ErrorHandle(err)
          //message.error({content:`${record.Yuzhiwei}跳转失败${err.response.data.message}`,key:'1'})
        })
      }
      //设置预置位
      const Record_Preset = ref('') as any;
     
      function SetPTZPreset(record){
        Record_Preset.value = [record,DeviceChannelData]
        if(record.PresetName == '' || !record.PresetName){
          openPTZPnameModal(true)
        }else{
          Modal.confirm({
            title: '操作提示',
            content: `${record.Yuzhiwei}是否要重新设置预置点`,
            onOk() {
              openPTZPnameModal(true)
            },
            class:"DefaultConfirm",
          });
          //弹出对画框填写预置点名称
        }
      }
      
      

      //删除预置位
      let RecordTable = null as any;
      function DelPTZPreset(record){
        RecordTable = record
        Qinfo.value = []
        let YZDRelateQuantitys = cameraStore.GetYZDRelateQuantitys;
        if(YZDRelateQuantitys.length === 0){
          DelPtz()
          return;
        }
        for(let i= 0;i<YZDRelateQuantitys.length;i++){
          const item = YZDRelateQuantitys[i]
          if(item.PTZPreset.PresetIndex == record.key &&
           props.RecordTableDeviceChannelData.DeviceChannel == item.PTZPreset.DeviceChannel 
            && item.PTZPreset.DeviceID == props.RecordTableDeviceChannelData.DeviceID){
              Qinfo.value = item.CUQuantityRelationInfos || []
              openModalDelTreeNode(true)
            }else{
              openModalDelTreeNode(true)
          }
        }
      }
      function DelPtz(){
        if(!RecordTable) return
        let parpm = {
          DeviceID:DeviceChannelData.DeviceID,
          DeviceChannel:DeviceChannelData.DeviceChannel,
          PresetIndex:RecordTable.key
        }
         cameraStore.clePTZPreset(parpm).then((res)=>{//删除之后预置点如果存在名称的话需要删除预置点名称
          message.success({content:RecordTable.Yuzhiwei+'删除成功',key:'1'})
          DelUpdateTable(RecordTable)
        }).catch((err)=>{
          ErrorHandle(err)
        })
      }

      //删除之后更新表格
      function DelUpdateTable(record){
        if(cameraStore.PTZPresetName.length > 0){
          for(let i=0;i<cameraStore.PTZPresetName.length;i++){
            if(cameraStore.PTZPresetName[i].PresetIndex == record.key){
              cameraStore.PTZPresetName.splice(i,1)
              break;
            }
          }
        }
        cameraStore.SetPTZPresetName(cameraStore.GetPresetName)
        TableData.value[record.key-1].Yuzhiwei = "预置点" + record.key
        TableData.value[record.key-1].PresetName = ''
      }
      //进度条控制
      const probnt = ref(null) as any;
      let flag = false; //状态值，按下时才能拖拽
      const progress = ref(null) as any;
      let body = document.body;
      let offsetX;
      const ProgressNumber = ref(1) as any;
      const ProgressValue = ref(0) as any;

      function handleMouseDown(e){
        flag = true;
        //获取鼠标按下时的位置坐标
        offsetX = e.offsetX;
      }
      //鼠标移动事件
      function handleMouseMove(e){
        if (flag) {
        //获取当前鼠标的位置
        let X = e.clientX;
        let cl = X - offsetX;
        const { left, width } = progress.value.getBoundingClientRect();//获取进度条的宽高
        let ml = cl - left;
          if (ml <= 0) {
            //probnt.value.style.marginLeft = 51 + "px"; //这里的51是progress的left值
            probnt.value.style.marginLeft = '13%';
          } else if (ml >= width) {
            //probnt.value.style.marginLeft = width + 40 + "px"; //这里的51是progress的left值
            probnt.value.style.marginLeft = '70%';
          } else {
            probnt.value.style.marginLeft = 51 + ml + "px"; //这里的51是progress的left值
          }
          progress.value.value = ((X - left) / (width - 6)) * 100;
          ProgressValue.value = progress.value.value
          if(progress.value.value > 0 &&  progress.value.value < 18.175){//1
            ProgressNumber.value = 2
          }else if(progress.value.value >= 18.175 &&  progress.value.value < 36.35){//2
            ProgressNumber.value = 3
          }else if(progress.value.value >= 36.35 &&  progress.value.value < 54.525){//3
            ProgressNumber.value = 4
          }else if(progress.value.value >= 54.525 &&  progress.value.value < 72.7){//4
            ProgressNumber.value = 5
          }else if(progress.value.value >= 72.7 &&  progress.value.value <90.875){//5
            ProgressNumber.value = 6
          }else if(progress.value.value >= 90.875 &&  progress.value.value <= 100){//6
            ProgressNumber.value = 7
          }else{
            ProgressNumber.value = 1
          }
        }
      }
      //鼠标抬起事件
      function handleMouseUp(e){
        flag = false;
      }
      //摄像头云台控制
      function Svgmousedown(nPTZCommand,nPTZStop){
        if(ws == null)
        {
          message.error("云台控制WEBSOCKET 没有连接");
          return;
        }
	      const {DeviceID,DeviceChannel} = props.RecordTableDeviceChannelData
        const json = JSON.stringify({
          FunctionName:"ECAMERA_PTZControl",
          FunctionDataInfos:{
            DeviceID: DeviceID,
            DeviceChannel: Number(DeviceChannel),
            PTZCommand:nPTZCommand,
            PTZSpeed:Number(ProgressNumber.value),
            PTZStop:nPTZStop,
            //PTZDuration: 500
          }
        });
        ws.send(json); //将消息发送到服务端
      }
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
      //连接 云台控制的websocket
      function ConCent_YUNTAIControl(){
        //创建一个webSocket实例，执行后，客户端就会与服务端连接
        ws = new WebSocket(EcameraWebSocket); 
        //当WebSocket创建成功时，触发onopen事件
        ws.onopen = function(){
          message.success({content:'云台控制连接成功',key:'1'})
          const json = JSON.stringify({
            FunctionName:"ECAMERA_SET_TOKEN",
            FunctionDataInfos:{
            Token: userStore.getToken
          }});
          ws.send(json); //将消息发送到服务端
          ShowCamera()
        }
        //当客户端收到服务端发来的消息时，触发onmessage事件
        ws.onmessage = function(e){
        }
          //当客户端收到服务端发送的关闭连接请求时，触发onclose事件
        ws.onclose = function(e){
          ws = null
        }
          //如果出现连接、处理、接收、发送数据失败的时候触发onerror事件
        ws.onerror = function(e){
          ws = null
          message.error({content:'云台控制连接失败,请检查config.json文件的ECAMERAWEBSOCKET是否正确以及视频管理服务是否启动',key:'1'})
        }
      }
      //摄像头云台控制
      function ShowCamera(){
        const config = {
          "id": "YunTaiCamera",
          "url": "http://10.10.25.251:81/D0004C1/main.live.flv",
          "playsinline": true,
          "poster": "",
          "plugins": [],
          "isLive": true,
          "autoplay": true,
          "closeVideoClick": true,
          "closeVideoDblclick": true,
          "closeVideoTouch": true
        }
        let parpm = {
          "CUQuantityID": "", 
          "DeviceID": props.RecordTableDeviceChannelData.DeviceID, //CVR设备ID"
          "DeviceChannel": props.RecordTableDeviceChannelData.DeviceChannel //CVR设备通道ID
        }
        if(props.RecordTableDeviceChannelData.ChannelState.indexOf('异常') !== -1){
          config.autoplay = false
        }else{
          config.autoplay = true
        }
        cameraStore.getLiveVideoUrl(parpm).then((res)=>{
          config.url = res?.result.MainLiveVideoRtmpUrl
          config.plugins.push(FlvPlayer)//注册插件
          let player = new Player(config)//创建播放器实例
        }).catch((err)=>{
           ErrorHandle(err)
        }) 
      }
      //打开预置点和量关联
      const RecordPTZPreset = ref([]) as any;
      function rightClick(record){
        return {
          onContextmenu: (event) => {
              if(record.Yuzhiwei.indexOf('(') === -1){
                ISYZDQGL.value = true
                message.error('预置点量关联之前，请先设置预置点')
              }else{
                ISYZDQGL.value = false
              }
            RecordPTZPreset.value = [props.RecordTableDeviceChannelData,record]
          },
          onClick: () => {
            
            RecordPTZPreset.value = [props.RecordTableDeviceChannelData, record]
          },
        };
      }
      function OpenYZDQGL(record){
        openModal(true)
      }
      function UpdateTable(data){
        for(let i=0;i<TableData.value.length;i++){
          if(TableData.value[i].key == data.key){
            TableData.value[i].Yuzhiwei = data.name 
            TableData.value[i].PresetName = data.PresetName 
            break;
          }
        }
      }
      
      return {
        DelPtz,
        Qinfo,
        DelPtzindex,
        register,
        handleShow,
        closeModal,
        tjclick,
        TableColumn,
        TableData,
        pagination: {
          defaultPageSize: 100,
          pageSizeOptions: ['100', '200','300'],
        },
        GoPTZPreset,
        SetPTZPreset,
        DelPTZPreset,
        handleMouseDown,
        progress,
        probnt,
        handleMouseMove,
        handleMouseUp,
        ProgressNumber,
        ProgressValue,
        Svgmousedown,
        YunTaiKzData1,
        YunTaiKzColumn1,
        YunTaiKzData2,
        YunTaiKzColumn2,
        OpenYZDQGL,
        registerYZDQualtityGl,
        rightClick,
        RecordPTZPreset,
        registerName,
        Record_Preset,
        UpdateTable,
        ISYZDQGL,
        registerMDelPtzindex,
      };
    },
  });
</script>

<template>
 <div ref="YunTai_Control" class="YunTai_Control" @mousemove="handleMouseMove" @mouseup="handleMouseUp">
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="云台控制"
    @visible-change="handleShow"
    width="95%"
    :getContainer="() => $refs.YunTai_Control"
    :canFullscreen="false"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
  <!-- :closable="false" -->
    <div style="display:flex;height:700px">
      <div style="border-right: 2px solid #333;width:78%">
        <div id="YunTaiCamera"></div>
      </div>
      <div style="width:22%;display:flex;flex-direction: column;">
        <div style="width:100%;height:30%;">
          <div style="width:90%;height:80%;display:flex;margin-left:10%">
            <div style="width:40%;">
               <a-table
                :columns="YunTaiKzColumn1"
                :dataSource="YunTaiKzData1"
                :pagination="false"
                :row-selection="rowSelection"
                size="middle"
                :bordered="false"
              > 
              <template #bodyCell="{ column,record }">
                <template v-if="column.dataIndex === 'p1'">
                  <div class="direction" @mousedown="Svgmousedown(25,0)" @click="Svgmousedown(25,1)" v-if="record.p1 == 'CZ1'">
                   <a-tooltip title="上仰和左转"  color="cyan">
                      <SvgIcon name="ptzLup" class="directionSvg"/>
                   </a-tooltip>
                  </div>
                  <div class="direction" @mousedown="Svgmousedown(23,0)" @click="Svgmousedown(23,1)" v-if="record.p1 == 'CZ4'">
                    <a-tooltip title="左转"  color="cyan">
                      <SvgIcon name="ptzL" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                  <div class="direction" @mousedown="Svgmousedown(27,0)" @click="Svgmousedown(27,1)" v-if="record.p1 == 'CZ7'">
                    <a-tooltip title="下俯和左转 "  color="cyan">
                      <SvgIcon name="ptzLun" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                </template>
                <template v-if="column.dataIndex=== 'p2'">
                  <div class="direction" @mousedown="Svgmousedown(21,0)" @click="Svgmousedown(21,1)" v-if="record.p2 == 'CZ2'">
                    <a-tooltip title="上仰"  color="cyan"> 
                      <SvgIcon name="ptzUp" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                  <div class="direction" @mousedown="Svgmousedown(29,0)" @click="Svgmousedown(29,1)" v-if="record.p2 == 'CZ5'">
                    <a-tooltip title="左右自动扫描 "  color="cyan"> 
                      <SvgIcon name="ptzRefresh" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                  <div class="direction" @mousedown="Svgmousedown(22,0)" @click="Svgmousedown(22,1)" v-if="record.p2 == 'CZ8'">
                    <a-tooltip title="下俯"  color="cyan">
                     <SvgIcon name="ptzUn" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                </template>
                <template v-if="column.dataIndex=== 'p3'">
                  <div class="direction" @mousedown="Svgmousedown(26,0)" @click="Svgmousedown(26,1)" v-if="record.p3 == 'CZ3'">
                    <a-tooltip title="上仰和右转"  color="cyan">
                      <SvgIcon name="ptzRup" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                  <div class="direction" @mousedown="Svgmousedown(24,0)" @click="Svgmousedown(24,1)" v-if="record.p3 == 'CZ6'">
                    <a-tooltip title="右转"  color="cyan"> 
                      <SvgIcon name="ptzR" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                  <div class="direction" @mousedown="Svgmousedown(28,0)" @click="Svgmousedown(28,1)" v-if="record.p3 == 'CZ9'">
                    <a-tooltip title="下俯和右转 "  color="cyan">
                      <SvgIcon name="ptzRun" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                </template>
              </template>
              </a-table>
              
            </div>
            <div style="width:30%;margin-left:10%;">
              <a-table
                :columns="YunTaiKzColumn2"
                :dataSource="YunTaiKzData2"
                :pagination="false"
                :row-selection="rowSelection"
                size="middle"
                :bordered="false"
              > 
              <template #bodyCell="{ column,record }">
                <template v-if="column.dataIndex === 'p1'">
                  <div class="direction" @mousedown="Svgmousedown(11,0)" @click="Svgmousedown(11,1)" v-if="record.p1 == 'CZ1'">
                    <a-tooltip color="cyan">
                      <template #title>焦距+</template>
                        <SvgIcon name="Focusingplus" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                  <div class="direction" @mousedown="Svgmousedown(13,0)" @click="Svgmousedown(13,1)" v-if="record.p1 == 'CZ3'">
                    <a-tooltip color="cyan">
                      <template #title>聚焦+</template>
                      <SvgIcon name="Apertureplus" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                  <div class="direction" @mousedown="Svgmousedown(15,0)" @click="Svgmousedown(15,1)" v-if="record.p1 == 'CZ5'">
                    <a-tooltip color="cyan">
                      <template #title>光圈+</template>
                        <SvgIcon name="Focusplus" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                </template>
                <template v-if="column.dataIndex=== 'p2'">
                  <div class="direction" @mousedown="Svgmousedown(12,0)" @click="Svgmousedown(12,1,$event)" v-if="record.p2 == 'CZ2'">
                    <a-tooltip color="cyan">
                      <template #title>焦距-</template>
                        <SvgIcon name="Focusreduction" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                  <div class="direction" @mousedown="Svgmousedown(14,0)" @click="Svgmousedown(14,1)" v-if="record.p2 == 'CZ4'">
                    <a-tooltip color="cyan">
                      <template #title>聚焦-</template>
                        <SvgIcon name="Aperturereduction" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                  <div class="direction" @mousedown="Svgmousedown(16,0)" @click="Svgmousedown(16,1)" v-if="record.p2 == 'CZ6'">
                    <a-tooltip color="cyan">
                      <template #title>光圈-</template>
                        <SvgIcon name="Lowfocus" class="directionSvg"/>
                    </a-tooltip>
                  </div>
                </template>
              </template>
              </a-table>
            </div>
          </div>
          <div style="width:100%;height:10%;position: relative;top:3%">
            <!-- <a-tooltip title="转动速度"  color="cyan">
              <progress id="progress" :value="ProgressValue" max="100" ref="progress"></progress>
              <div id="probnt" class="progress_btn" @mousedown="handleMouseDown" ref="probnt"></div>
              <div class="progressNumber">{{ProgressNumber}}</div>
            </a-tooltip> -->
            <div style="width:75%;display:flex;justify-content: center;align-items: center;">
              <div>转动速度：</div>
              <a-select
                ref="select"
                v-model:value="ProgressNumber"
                style="width:50%;border: 1px solid #40aeff;"
              >
                <a-select-option :value="1">1</a-select-option>
                <a-select-option :value="2">2</a-select-option>
                <a-select-option :value="3">3</a-select-option>
                <a-select-option :value="4">4</a-select-option>
                <a-select-option :value="5">5</a-select-option>
                <a-select-option :value="6">6</a-select-option>
                <a-select-option :value="7">7</a-select-option>
              </a-select>
            </div>
            
          </div>
        </div>
        <div style="width:100%;height:70%">
          <a-dropdown :trigger="['contextmenu']">
            <div>
              <a-table
                :columns="TableColumn" 
                :data-source="TableData"
                bordered
                size="small"
                :pagination="false"
                :scroll="{y:485}"
                :customRow="rightClick"
              >
                <template #bodyCell="{ column,record}">
                    <template v-if="column.key === 'operation'"> 
                      <a @click="GoPTZPreset(record)">跳转</a>
                      <a-divider type="vertical" />
                      <a @click="SetPTZPreset(record)">设置</a>
                      <a-divider type="vertical" />
                      <a @click="DelPTZPreset(record)">删除</a>
                    </template>
                </template>
              </a-table>
            </div>
            <template #overlay>
                <a-menu>
                  <a-menu-item key="1" @click="OpenYZDQGL(record)" :disabled="ISYZDQGL">预置点量关联</a-menu-item>
                </a-menu>
            </template>
          </a-dropdown>
        </div>
      </div>
    </div>
    <template v-slot:footer>
      <!-- <a-button type="primary" @click="tjclick()">确定</a-button> -->
      <a-button  type="error" @click="closeModal()">关闭</a-button>
    </template>
    </BasicModal>
  <YZDQualtityGl  @register="registerYZDQualtityGl" :RecordPTZPreset="RecordPTZPreset"></YZDQualtityGl>
  <PTZPreatName @register="registerName" :Record_Preset="Record_Preset" @UpdateTable="UpdateTable"></PTZPreatName>
 
 </div>
 <DelPtzindex @register="registerMDelPtzindex" @DelPtz="DelPtz" :Qinfo="Qinfo" />
</template>

<style scoped>
.YunTai_Control .direction{
  /* float: left; */
  width: 32px;
  height: 32px;
  /* margin: 2px 4px 4px 5px; */
  cursor: pointer;
  background-color: #ffffff;
  
}
.YunTai_Control .direction .directionSvg{
  margin-left: 2px;
  margin-top: 6px;
  fill: #000;
}
#progress {
  background: #ccc;
  width: 60%;
  height: 8px;
  left: 13%;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
}
/* 表示已完成进度背景色,仅兼容谷歌浏览器 */
#progress::-webkit-progress-value {
  background: #e83e8c;
  height: 15px;
  border-radius: 6px 0 0 6px;
  position: absolute;
  /* top: -1px; */
}
/* 表示总任务的背景色 ，仅兼容谷歌浏览器 */
#progress::-webkit-progress-bar {
  background: #ccc;
}
.progress_btn {
  /* margin-left: 82px; */
  /* margin-left: 51px; */
  margin-left:13%;
  width: 15px;
  height: 15px;
  background: #ffffff;
  border: 1px solid #ccc;
  box-shadow: 0 0 5px 0 #000 0.27;
  border-radius: 50%;
  position: absolute;
  top: 5px;
  cursor: pointer;
}
.progressNumber{
  margin-left: 80%;
  position: absolute;
  top: 1px;
  /* border: 1px solid white; */
}
</style>
