<template>
<!-- v-model:selectedKeys="state.selectedKeys" -->
  <div class="ListCamera" ref="ListCamera" @mousemove="handleMouseMove" @mouseup="handleMouseUp">
    <div class="ListCameraL_div">
      <a-directory-tree
        v-model:expandedKeys="expandedKeys"
        v-model:selectedKeys="selectedKeys"
        :tree-data="treeData"
        @select="onSelect"
        @rightClick="treeRClick"
      >
      <template #switcherIcon></template>
      <template #title="{ data }">
        <a-dropdown :trigger="['contextmenu']">
          <span> {{ data.title}}</span>
          <template #overlay>
            <a-menu v-if="data.key !== 'root' && data.type !== 'device'">
              <a-menu-item @click="CtrolVideo(data,'关闭')">关闭</a-menu-item>
              <a-menu-item @click="CtrolVideo(data,'播放')">播放</a-menu-item>
              <a-menu-item @click="CtrolVideo(data,'主码流')"> 主码流 </a-menu-item>
              <a-menu-item @click="CtrolVideo(data,'子码流')"> 子码流</a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </template>
      </a-directory-tree>
    </div>

    <div class="ListCameraZ_div" id="ListCameraZ_div">
      <div class="ListCameraZ_div11">
        <div style="display:none">
          <div class="xgplayer">
            <video/>
          </div>
        </div>
        <div  v-if="ShowNum == 1" :class="CellClassName" id="ListCameraPlay1" @click="DivClick('ListCameraPlay1')">
        </div>
        <div  v-else v-for="n in ShowNum" :key="n" :class="CellClassName" :id="`ListCameraPlay${n}`" @click="DivClick(`ListCameraPlay${n}`)">
        </div>
      </div>
      <div class="ListCameraZ_div2">
         <a-button @click="ShowCell(1)" :style="BtnStyle1">1</a-button>
         <a-button @click="ShowCell(4)" :style="BtnStyle4">4</a-button>
         <a-button @click="ShowCell(9)" :style="BtnStyle9">9</a-button>
         <a-button type="primary" style="float:right" @click="toggleCollapsed">
            <MenuFoldOutlined v-if="collapsed" />
            <MenuUnfoldOutlined v-else />
          </a-button>
      </div>
    </div>
    <div class="ListCameraR_div" id="ListCameraR_div">
      <div class="ListCameraR_div1">
        <a-table
          :columns="YunTaiKzColumn1"
          :dataSource="YunTaiKzData1"
          :pagination="false"
          :row-selection="rowSelection"
          size="small"
          :bordered="false"
        > 
          <template #bodyCell="{ column,record }">
            <template v-if="column.dataIndex === 'p1'">
              <div class="direction" @mousedown="Svgmousedown(25,0)" @click="Svgmousedown(25,1)" v-if="record.p1 == 'CZ1'">
                <a-tooltip title="上仰和左转" color="cyan">
                  <SvgIcon name="ptzLup" class="directionSvg"/>
                </a-tooltip>
              </div>
              <div class="direction" @mousedown="Svgmousedown(23,0)" @click="Svgmousedown(23,1)" v-if="record.p1 == 'CZ4'">
                <a-tooltip title="左转" color="cyan">
                  <SvgIcon name="ptzL" class="directionSvg"/>
                </a-tooltip>
              </div>
              <div class="direction" @mousedown="Svgmousedown(27,0)" @click="Svgmousedown(27,1)" v-if="record.p1 == 'CZ7'">
                <a-tooltip title="下俯和左转 " color="cyan">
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
      <div class="ListCameraR_div2">
        <a-table
          :columns="YunTaiKzColumn2"
          :dataSource="YunTaiKzData2"
          :pagination="false"
          :row-selection="rowSelection"
          size="small"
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
              
              <div class="direction" @mousedown="Svgmousedown(13,0)" @click="Svgmousedown(13,1)" v-if="record.p2 == 'CZ5'">
                <a-tooltip color="cyan">
                  <template #title>聚焦+</template>
                  <SvgIcon name="Apertureplus" class="directionSvg"/>
                </a-tooltip>
              </div>
            </template>
            <template v-if="column.dataIndex=== 'p2'">
              <div class="direction" @mousedown="Svgmousedown(15,0)" @click="Svgmousedown(15,1)" v-if="record.p1 == 'CZ4'">
                <a-tooltip color="cyan">
                  <template #title>光圈+</template>
                    <SvgIcon name="Focusplus" class="directionSvg"/>
                </a-tooltip>
              </div>
              <div class="direction" @mousedown="Svgmousedown(12,0)" @click="Svgmousedown(12,1)" v-if="record.p2 == 'CZ2'">
                <a-tooltip color="cyan">
                  <template #title>焦距-</template>
                    <SvgIcon name="Focusreduction" class="directionSvg"/>
                </a-tooltip>
              </div>
            
            </template>
            <template v-if="column.dataIndex=== 'p3'">
             
              <div class="direction" @mousedown="Svgmousedown(14,0)" @click="Svgmousedown(14,1)" v-if="record.p3 == 'CZ3'">
                <a-tooltip color="cyan">
                  <template #title>聚焦-</template>
                    <SvgIcon name="Aperturereduction" class="directionSvg"/>
                </a-tooltip>
              </div>
              <div class="direction" @mousedown="Svgmousedown(16,0)" @click="Svgmousedown(16,1)" v-if="record.p3== 'CZ6'">
                <a-tooltip color="cyan">
                  <template #title>光圈-</template>
                    <SvgIcon name="Lowfocus" class="directionSvg"/>
                </a-tooltip>
              </div>
            </template>
          </template>
        </a-table>
      </div>
      <div class="ListCameraR_div3">
        <!-- <progress id="progress" :value="ProgressValue" max="100" ref="progress"></progress>
        <div id="probnt" class="progress_btn" @mousedown="handleMouseDown" ref="probnt"></div>
        <div class="progressNumber">{{ProgressNumber}}</div> -->
        <div style="width:100%;display:flex;justify-content: center;align-items: center;">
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
      <div class="ListCameraR_div4">
         <a-table
                :columns="TableColumn" 
                :data-source="TableData"
                bordered
                size="small"
                :pagination="false"
                :scroll="{y:400}"
                :customRow="rightClick"
              >
                <template #bodyCell="{ column,record}">
                    <template v-if="column.key === 'operation'"> 
                      <a @click="GoPTZPreset(record)">跳转</a>
                      <a-divider type="vertical" />
                      <a @click="SetPTZPreset(record)">设置</a>
                    </template>
                </template>
              </a-table>
      </div>
    </div>
  </div>
  <PTZPreatName @register="registerName" :Record_Preset="Record_Preset" @UpdateTable="UpdateTable"></PTZPreatName>
</template>
<script lang="ts">
import { nextTick,defineComponent ,ref,watch,onMounted,onBeforeUnmount,reactive} from 'vue'
import { QuestionCircleOutlined } from '@ant-design/icons-vue';
// import { BasicModal, useModalInner } from '@/components/Modal';
import { message,Modal } from 'ant-design-vue';
import {useEcameraStore} from '@/store/modules/VideoCfgStore'
import { SvgIcon } from '@/components/Icon';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,

} from '@ant-design/icons-vue';
import PTZPreatName from "@/views/powercomweb/datacfg/managecfg/components/HKVideo/PTZPreatName.vue"
import { BasicModal, useModalInner,useModal } from '@/components/Modal';
import{ ErrorHandle} from '@/common/common'
import { useUserStore } from '@/store/modules/user';
export default defineComponent({
  components:{QuestionCircleOutlined,SvgIcon, MenuFoldOutlined,
  MenuUnfoldOutlined,PTZPreatName},
  props:["recordVideo"],
  setup(props) {
    const userStore = useUserStore();
    //定义宫格数量
    const ShowNum = ref(4) as any;//默认4宫格
    const CellClassName = ref('ListCameracell4') as any;//默认选择4宫格样式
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
    //定义视频树 数据
    const expandedKeys = ref<string[]>(["root"]);
    const selectedKeys = ref<string[]>([]);
    const treeData = ref([]) as any;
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
        {title: '',dataIndex: 'p3',ellipsis:true,align:"center",},
      ]
    )
    const YunTaiKzData2 = ref(
      [
        {p1:'CZ1',p2:"CZ2",p3:'CZ3'},
        {p1:'CZ4',p2:"CZ5",p3:"CZ6"},
        
      ]
    )
    const cameraStore = useEcameraStore()
    const state = reactive({
      selectedKeys: [] as any,
    });
    const items = ref([]) as any;
    let RecordChannalInfo = ref([]) as any;
    const config = {
      "id": "",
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
    const probnt = ref(null) as any;
    let flag = false; //状态值，按下时才能拖拽
    const progress = ref(null) as any;
    let body = document.body;
    let offsetX;
    const ProgressNumber = ref(1) as any;
    const ProgressValue = ref(0) as any;

    let RecordVideo = [] as any;//记录所有设备下面 通道的主，子码流地址
    let RecordClickID = [] as any;

    const [registerName,{openModal:openPTZPnameModal}] = useModal();
    //获取所有视频设备的主码流 和子码流
    onMounted(()=>{

      
    })
    watch(
      ()=>props.recordVideo,
      (data)=>{
        ShowNum.value = 4
        if(data && data.length > 0){
          selectedKeys.value = [];
          expandedKeys.value = [];
          treeData.value = [{title: '视频设备',key: 'root',children: [],}] as any;
          FillTree(data)
          GetWS_YUNTAIControl();
          TableData.value = []
          for(let i=0;i<255;i++){
            TableData.value.push(
              {
                Yuzhiwei:'预置点'+(i+1),
                key:i+1,
                PresetName:''
              }
          )
          }  
        }
      },
      {deep:true}
    )
    //填充树
    function FillTree(data){
       items.value = []
        RecordVideo = []
        if(data.length>0){
          for(let i=0;i<data.length;i++){
            treeData.value[0].children.push(
              {
                title: data[i].TreeNodeName,
                key: data[i].TreeNodeID,
                children:[],
                DeviceID:data[i].TreeNodeResData?.TreeOlineVideoData?.V_ViedeoID,
                label: data[i].TreeNodeName,
                des:'',
                type:'device'
              }
            )
            if(data.length - 1 == i){
              state.selectedKeys = [data[0].TreeNodeID]
              GetAllCamera()
            }
          }
        }
    }
    watch(
      ()=>ShowNum.value,//RecordClickID
      (data,oldata)=>{
        if(data == 1){
          CellClassName.value = 'ListCameracell1';
        }else if(data == 4){
          CellClassName.value = 'ListCameracell4';
        }else if(data == 9){
          CellClassName.value = 'ListCameracell9';
        }
        nextTick(()=>{
          ChangeVideoByNum()
        })
       
      },
      {deep:true}
    )
    function ChangeVideoByNum(){
      Record_bfDiv = [];Record_bfDivID = []
      //按照顺序显示宫格数量的视频
      for(let i=0;i<ShowNum.value;i++){
        if(i < RecordVideo.length){
          if(RecordVideo[i] != undefined){
            expandedKeys.value.push(RecordVideo[i].parentkey);
            Record_bfDiv.push({
              key:RecordVideo[i].key,
              divID:"ListCameraPlay" + (i+1),
              mainUrl:RecordVideo[i].MainLiveVideoRtmpUrl,
              subUrl:RecordVideo[i].SubLiveVideoRtmpUrl,
            })
            Record_bfDivID.push(
              "ListCameraPlay" + (i+1),
            )
            if( RecordVideo[i].TDstate.indexOf('异常') === -1){
              config.autoplay = true
            }else{
              config.autoplay = false
            }
            config.id = "ListCameraPlay" + (i+1);
            if(!document.getElementById(config.id)) return
            config.url =RecordVideo[i].MainLiveVideoRtmpUrl;
            config.plugins.push(FlvPlayer)//注册插件
            let player = new Player(config)//创建播放器实例
          }
        }else{
          let PlayID = "ListCameraPlay" + (i+1)
          if(document.getElementById(PlayID) != undefined){
            document.getElementById(PlayID).innerHTML = ''
          }
        }
      }
    }
    //获取所有摄像设备
    function GetAllCamera(){
      if(props.recordVideo.length > 0 && props.recordVideo != undefined){
        if(cameraStore.GetCameraDeviceInfos.length === 0){
          cameraStore.getCameraDeviceInfos().then((res)=>{
          cameraStore.setCameraDeviceInfos(res?.result)
          }).catch((err)=>{
            ErrorHandle(err)
            //message.error({ content: ((err as any).message == "")?"视频设备获取失败":(err as any).message, key: '1' });
          })
        }else{
          FIllMenuItem()
        }
      }
    }
    cameraStore.$onAction(({ name, args }) => {
      if (name == 'setCameraDeviceInfos') {//填充菜单
        setTimeout(() => {
          FIllMenuItem()
        }, 100);
      }
    });
    //填充菜单
    function FIllMenuItem(){
      let CameraDeviceInfos = cameraStore.GetCameraDeviceInfos as any;
      for(let i=0;i<treeData.value[0]?.children.length;i++){
        for(let j=0;j<CameraDeviceInfos.length;j++){
          if(treeData.value[0].children[i].DeviceID === CameraDeviceInfos[j].DeviceID){
            if(CameraDeviceInfos[j].DeviceChannelInfos.length>0){
              if(CameraDeviceInfos[j].DeviceChannelInfos.length > 0){
                for(let m=0;m<CameraDeviceInfos[j].DeviceChannelInfos.length;m++){
                  treeData.value[0].children[i].children.push(
                    {
                      key: treeData.value[0].children[i].key + CameraDeviceInfos[j].DeviceChannelInfos[m].DeviceChannel,
                      label: CameraDeviceInfos[j].DeviceChannelInfos[m].ChannelName,
                      title: CameraDeviceInfos[j].DeviceChannelInfos[m].ChannelName,
                      DeviceID:treeData.value[0].children[i].DeviceID,
                      DeviceChannel:CameraDeviceInfos[j].DeviceChannelInfos[m].DeviceChannel,
                      des:'通道',
                      TDstate:CameraDeviceInfos[j].DeviceChannelInfos[m].ChannelState
                    }
                  )
                  RecordVideo.push(
                    {
                      key: treeData.value[0].children[i].key + CameraDeviceInfos[j].DeviceChannelInfos[m].DeviceChannel,
                      label: CameraDeviceInfos[j].DeviceChannelInfos[m].ChannelName,
                      title: CameraDeviceInfos[j].DeviceChannelInfos[m].ChannelName,
                      DeviceID:treeData.value[0].children[i].DeviceID,
                      DeviceChannel:CameraDeviceInfos[j].DeviceChannelInfos[m].DeviceChannel,
                      parentkey: treeData.value[0].children[i].key,
                      des:'通道',
                      TDstate:CameraDeviceInfos[j].DeviceChannelInfos[m].ChannelState
                    
                    }
                  )
                }
              }
              
            }
            
          }
        }
        if(i== treeData.value[0].children.length - 1){
          GetCameraInfo()
        }
      }
    }
    //点击菜单 查找对应视频信息
    function GetCameraInfo(){
     setTimeout(()=>{
      GetVideoUrl()
     },1000)
    }
    async function GetVideoUrl(){
      const requests = RecordVideo.map((video) => {
        let parpm = {
          "CUQuantityID": "", 
          "DeviceID": video.DeviceID, //CVR设备ID"
          "DeviceChannel": video.DeviceChannel //CVR设备通道ID
        };
        return cameraStore.getLiveVideoUrl(parpm).then((res) => {
          video.MainLiveVideoRtmpUrl = res?.result.MainLiveVideoRtmpUrl;
          video.SubLiveVideoRtmpUrl = res?.result.SubLiveVideoRtmpUrl;
        }).catch((err) => {
          ErrorHandle(err)
          //console.log(err);
        });
      });

      await Promise.all(requests); // 等待所有请求完成
      await showDefaultUrl(); // 等待所有请求完成后执行 showDefaultUrl
    }

    //初始展示视频在默认的4宫格里面
    let Record_bfDiv = [] as any;//记录播放的key 和 div
    let Record_bfDivID = [] as any;
    function showDefaultUrl(){
      expandedKeys.value = ['root'];
      Record_bfDiv = [];Record_bfDivID = []
      for(let i=0;i<RecordVideo.length;i++){
        if(i < ShowNum.value){//初始为4宫格 只记录前四个
          if(RecordVideo[i] != undefined){
            if( RecordVideo[i].TDstate.indexOf('异常') === -1){
              config.autoplay = true
            }else{
              config.autoplay = false
            }
            expandedKeys.value.push(RecordVideo[i].parentkey);
            Record_bfDiv.push({
              key:RecordVideo[i].key,
              divID:"ListCameraPlay" + (i+1),
              mainUrl:RecordVideo[i].MainLiveVideoRtmpUrl,
              subUrl:RecordVideo[i].SubLiveVideoRtmpUrl,
            })
            Record_bfDivID.push(
              "ListCameraPlay" + (i+1),
            )
            config.id = "ListCameraPlay" + (i+1);
            if(!document.getElementById(config.id)) return
            config.url =RecordVideo[i].MainLiveVideoRtmpUrl;
            config.plugins.push(FlvPlayer)//注册插件
            let player = new Player(config)//创建播放器实例
            // selectedKeys.value.push(
            //   RecordVideo[i].key
            // )
          }
        }
        if(i==RecordVideo.length - 1){
          //RemoveVideoClick()
        }
      }
    }
    //点击宫格设置  修改宫格个数(切换到1时 就显示第一个  切换到4或者9 就按照顺序显示 未完成)
    function ShowCell(num){
      if(num == "主码流"){
        MLStyle1.value.background = "#0960bd";
        MLStyle2.value.background = ""
      }else if(num == "子码流"){
        MLStyle2.value.background = "#0960bd";
        MLStyle1.value.background = ""
      }else{
        BtnStyle1.value.background = "";
        BtnStyle4.value.background = "";
        BtnStyle9.value.background = "";
        ShowNum.value = num
        if(num == 1){
          BtnStyle1.value.background = "#0960bd"
        }else if(num == 4){
          BtnStyle4.value.background = "#0960bd"
        }else if(num == 9){
          BtnStyle9.value.background = "#0960bd"
        }
      }
     
    }
    function DivClick(ID){//一次只记录一个ID
      // config.id = ID;
      if(RecordClickID.length === 0){
        RecordClickID.push(ID)
        document.getElementById(ID).style.border = '1px solid yellow';
        DivSelectTree(ID)
      }else{
        document.getElementById(RecordClickID[0]).style.border = '1px solid #0960bd';
        RecordClickID.splice(0,1);
        RecordClickID.push(ID);
        document.getElementById(ID).style.border = '1px solid yellow'
        DivSelectTree(ID)
        //还得更新预置点
      }
    }
    //点击div区域选中树节点 还得重新获取预置点名称
    function DivSelectTree(ID){
      //判断选中的div 是否有内容  如果有就可以控制云台
      if(document.getElementById(ID)?.innerHTML !== ''){
        let data = {};
        TableData.value = []
        //ID已经知道
        for(let i=0;i<Record_bfDiv.length;i++){
          if(Record_bfDiv[i].divID == RecordClickID[0]){
            selectedKeys.value = [Record_bfDiv[i].key]
            for(let j=0;j<RecordVideo.length;j++){
              if(RecordVideo[j].key == Record_bfDiv[i].key){
                RecordTreeNode ={title:RecordVideo[j].label,DeviceID:RecordVideo[j].DeviceID,DeviceChannel:RecordVideo[j].DeviceChannel}
                data={DeviceID:RecordVideo[j].DeviceID,DeviceChannel:RecordVideo[j].DeviceChannel}
                break;
              }
            }
            break;
          }
        }
        CreatDefaultYZD(data)
      }else{
        TableData.value = []
        for(let i=0;i<255;i++){
          TableData.value.push(
            {
              Yuzhiwei:'预置点'+(i+1),
              key:i+1,
              PresetName:''
            }
          )
        }
      }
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
    function Svgmousedown(nPTZCommand,nPTZStop){
        if(ws == null)
        {
          message.error({content: "云台控制WEBSOCKET 没有连接", key: 'disconnect'});
          return;
        }
        if(RecordTreeNode == ''){
          message.error({content:"云台控制失败,请先选中你要控制设备通道",key:'1'});
          return;
        }
	      const {DeviceID,DeviceChannel} = RecordTreeNode
        const json = JSON.stringify({
          FunctionName:"ECAMERA_PTZControl",
          FunctionDataInfos:{
          DeviceID: DeviceID,
          //DeviceID: '0001',//这里得更换为实际的设备ID
          DeviceChannel: Number(DeviceChannel),
          PTZCommand:nPTZCommand,
          PTZSpeed:Number(ProgressNumber.value),
          PTZStop:nPTZStop,
          //PTZDuration: 500
        }});
        ws.send(json); //将消息发送到服务端
    }
    //进度条控制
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
          probnt.value.style.marginLeft = '80%';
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
      //跳转预置位
    function GoPTZPreset(record){
      if(RecordTreeNode == ''){
       message.error({content:'请先选中你要要控制的视频设备通道',key:'1'})
       return 
      }
      if(record.Yuzhiwei.indexOf('(') === -1){
        message.error({content:'跳转失败，请先设置预置点',key:'1'})
        return;
      }
      let parpm = {
        DeviceID:RecordTreeNode.DeviceID,
        DeviceChannel:RecordTreeNode.DeviceChannel,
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
      if(RecordTreeNode == ''){
        return message.error({content:'请先选中你要要控制的视频设备通道',key:'1'})
      }
      Record_Preset.value = [record,RecordTreeNode]
      if(record.PresetName == '' || !record.PresetName){
        openPTZPnameModal(true)
      }else{
         Modal.confirm({
            title: '操作提示',
            content: `${RecordTreeNode.title}是否要重新设置预置点`,
            onOk() {
              openPTZPnameModal(true)
            },
            class:"DefaultConfirm",
        });
      }
      
     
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
    const collapsed = ref(false);
    const toggleCollapsed = () => {
      collapsed.value = !collapsed.value;
      if(collapsed.value){
        document.getElementById("ListCameraR_div").style.width = "0%";
        document.getElementById("ListCameraR_div").style.display = "none";
        document.getElementById("ListCameraZ_div").style.width = "88%";
      }else{
        document.getElementById("ListCameraR_div").style.width = "18%";
        document.getElementById("ListCameraZ_div").style.width = "70%";
        document.getElementById("ListCameraR_div").style.display = "block";
        
      }
    };
    //树右键点击
    function CtrolVideo(node,type){
      if(type == "关闭"){
        let num = 0;
        for(let i=0;i<Record_bfDiv.length;i++){
          if(node.key == Record_bfDiv[i].key){
            document.getElementById(Record_bfDiv[i].divID).innerHTML = '';
            document.getElementById(Record_bfDiv[i].divID).style.border = '1px solid #0960bd';
            //还需要删除记录的divID
            Record_bfDivID.splice(Record_bfDivID.indexOf(Record_bfDiv[i].divID),1)
            //同时 删除
            Record_bfDiv.splice(i,1)
          }else{
            num++
          }
        }
        // if(num == Record_bfDiv.length){
        //   message.info('关闭失败，当前通道视频没有播放')
        // }
      }else if(type == "播放"){
        //播放时候需要先判断是否选中div
          if(RecordClickID.length == 0 && ShowNum.value > 1){
            message.info('请先选中你要在哪一个位置播放');
            return;
          }
        //1.先判断 当前选中的div  是否正在播放内容  如果存在就清空备份记录
        if(document.getElementById(RecordClickID[0])?.innerHTML != ''){
          for(let i=0;i<Record_bfDiv.length;i++){
            if(Record_bfDiv[i].divID == RecordClickID[0]){
              Record_bfDivID.splice(Record_bfDivID.indexOf(RecordClickID[0]),1)
              Record_bfDiv.splice(i,1)
            }
          }
        }
        //2.播放的过程中还需要判断当前视频是否播放过 播放过需要删除之前的重新播放
        for(let i=0;i<Record_bfDiv.length;i++){
          if(node.key == Record_bfDiv[i].key){
            document.getElementById(Record_bfDiv[i].divID).innerHTML = '';
            //还需要删除记录的divID
            Record_bfDivID.splice(Record_bfDivID.indexOf(Record_bfDiv[i].divID),1)
            //同时 删除
            Record_bfDiv.splice(i,1)
            break;
          }
        }
        if(ShowNum.value == 1){
          config.id = 'ListCameraPlay1'
          RecordClickID[0] = 'ListCameraPlay1'
        }else{
          config.id = RecordClickID[0]
        }
        
        for(let i=0;i<RecordVideo.length;i++){
          if(node.key == RecordVideo[i].key){
            config.url =RecordVideo[i].MainLiveVideoRtmpUrl;
            config.plugins.push(FlvPlayer)//注册插件
            let player = new Player(config)
            //播放完成后 
            document.getElementById(RecordClickID[0]).style.border = '1px solid #0960bd';
           
            Record_bfDiv.push({
              key:node.key,
              divID:RecordClickID[0],
              mainUrl:RecordVideo[i].MainLiveVideoRtmpUrl,
              subUrl:RecordVideo[i].SubLiveVideoRtmpUrl,
            })
            Record_bfDivID.push(
              RecordClickID[0]
            )
            RecordClickID = []
            break;
          }
        }
        
      }else if(type == "主码流"){
        //得先判断视频是否播放
      const bfDiv= Record_bfDiv.some(item => item.key === node.key);
      if (!bfDiv) {
        message.info('主码流切换失败，当前通道视频没有播放')
        return;
      }
      let MainLiveVideoRtmpUrl = '' as any;
      for(let i=0;RecordVideo.length;i++){//找对应的视频流
        if(RecordVideo[i].key == node.key){
          MainLiveVideoRtmpUrl = RecordVideo[i].MainLiveVideoRtmpUrl
          break
        }
       }
       //找到对应的播放div 替换div
       for(let i=0;i<Record_bfDiv.length;i++){
        if(node.key == Record_bfDiv[i].key){
          config.id = Record_bfDiv[i].divID;
          config.url = MainLiveVideoRtmpUrl;
          config.plugins.push(FlvPlayer)
          let player = new Player(config)
          break;
        }
       }
      }else if(type == "子码流"){
           //得先判断视频是否播放
      const bfDiv= Record_bfDiv.some(item => item.key === node.key);
      if (!bfDiv) {
        message.info('主码流切换失败，当前通道视频没有播放')
        return;
      }
      let SubLiveVideoRtmpUrl = '' as any;
      for(let i=0;RecordVideo.length;i++){//找对应的视频流
        if(RecordVideo[i].key == node.key){
          SubLiveVideoRtmpUrl = RecordVideo[i].SubLiveVideoRtmpUrl
          break
        }
       }
       //找到对应的播放div 替换div
       for(let i=0;i<Record_bfDiv.length;i++){
        if(node.key == Record_bfDiv[i].key){
          config.id = Record_bfDiv[i].divID;
          config.url = SubLiveVideoRtmpUrl;
          config.plugins.push(FlvPlayer)
          let player = new Player(config)
          break;
        }
       }
      }
      if(Record_bfDiv.length > 0){
        Record_bfDiv.sort((a, b) => a.divID - b.divID);
      }
    }
    //树节点单击事件 目前不需要
    let RecordTreeNode = '' as any
    function onSelect(selectedKeys,info) {
      if(info.node.key == "root" || info.node.type == "device"){
        return;
      }
      selectedKeys.value = [info.node.key]
      RecordTreeNode = info.node;
      CreatDefaultYZD(RecordTreeNode)
    }
    //预置点加载
    function CreatDefaultYZD(RecordTreeNode){
       TableData.value = []
       for(let i=0;i<255;i++){
        TableData.value.push(
          {
            Yuzhiwei:'预置点'+(i+1),
            key:i+1,
            PresetName:""
          }
        )
        if( i == 254){
          GetPresetName(RecordTreeNode)
          if(ShowNum.value === 1){
            CtrolVideo(RecordTreeNode,'播放')
          }
        }

      }
    }
    //先获取预置点名称
    function GetPresetName(data){
      let parpm ={
        "DeviceID": data.DeviceID,
        "DeviceChannel": data.DeviceChannel
      }
      cameraStore.GetPTZPresetName(parpm).then((res)=>{
        let result = res?.result;
        if(result.length > 0){
          for(let i=0;i<TableData.value.length;i++){
            for(let j=0;j<result.length;j++){
              if(TableData.value[i].key == result[j].PresetIndex){
                TableData.value[i].Yuzhiwei = `预置点${i+1}(${result[j].PresetName})`
                TableData.value[i].PresetName = result[j].PresetName
                break;
              }
            }
          }
        }
      }).catch((err)=>{
        ErrorHandle(err)
        //message.error({content:`${err.response.data.message}`,key:'1'})
      })
      
    }
    function treeRClick({ node }) {
      if(node.key == "root" || node.type == "device"){
        return;
      }
      selectedKeys.value = [node.key]
      RecordTreeNode = node
    }
    //去掉video点击事件
    const ListCamera = ref(null) as any;
    function  RemoveVideoClick(){
      // const videos = ListCamera.value.querySelectorAll('video');
      // videos.forEach(video => {
      //     video.addEventListener("click", (event) => {
      //         // 阻止视频默认点击事件
      //         event.preventDefault();
      //     }, false);
      // });

    }
    return {
      ListCamera,
      state,
      items,
      RecordChannalInfo,
      ShowNum,
      ShowCell,
      CellClassName,
      DivClick,
      YunTaiKzData1,
      YunTaiKzColumn1,
      YunTaiKzData2,
      YunTaiKzColumn2,
      Svgmousedown,
      ProgressNumber,
      handleMouseDown,
      handleMouseMove,
      handleMouseUp,
      TableColumn,
      TableData ,
      GoPTZPreset,
      SetPTZPreset,
      progress,
      probnt,
      toggleCollapsed,
      collapsed,
      BtnStyle1,
      BtnStyle4,
      BtnStyle9,
      MLStyle1,
      MLStyle2,
      treeData,
      expandedKeys,
      selectedKeys,
      CtrolVideo,
      onSelect,
      treeRClick,
      registerName,
      Record_Preset,
      UpdateTable
    }
  },
})
</script>
<style scoped>
.ListCameraR_div .direction{
  /* float: left; */
  width: 32px;
  height: 32px;
  /* margin: 2px 4px 4px 5px; */
  cursor: pointer;
  background-color: #ffffff;
  
}
.ListCameraR_div .direction .directionSvg{
  margin-left: 2px;
  margin-top: 6px;
}
#progress {
  background: #ccc;
  width: 70%;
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
  margin-left: 90%;
  position: absolute;
  top: -1%;
  /* border: 1px solid white; */
}
</style>
