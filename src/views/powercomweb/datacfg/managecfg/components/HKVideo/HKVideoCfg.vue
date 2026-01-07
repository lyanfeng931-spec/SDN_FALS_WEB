<template>
  <div class="HKVideoCfg" ref="HKVideoCfg">
    <div class="HKVideoCfg2">
      <!-- <div class="HKVideoCfg2div1">
        <div style="font-size:20px;color: #0960bd">设备信息</div>
          <a-dropdown :trigger="['contextmenu']">
            <div>
              <a-table
                :columns="TableColumn" 
                :data-source="TableData" 
                bordered
                size="small"
                @resizeColumn="handleResizeColumn"
                :customRow="rightClickInfo"
              >
                <template #bodyCell="{ column,record}">
                  <template v-if="column.key === 'operation'">
                      <a @click="RUNDEVICE(record)" :style="{'pointer-events':ISrun?'none':'auto', 'color': ISrun ? 'gray' : 'rgb(9, 96, 189)' }">运行</a>
                      <a-divider type="vertical" />
                      <a  @click="STOPEVICE(record)" :style="{'pointer-events':!ISrun?'none':'auto', 'color': !ISrun ? 'gray' : 'rgb(9, 96, 189)' }">停止</a>
                    </template>
                </template>
              </a-table>
            </div>
            <template #overlay>
              <a-menu>
                <a-menu-item key="1" @click="EditDeviceInfo" :disabled="ISrun">编辑设备信息</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
      </div> -->
      <div class="HKVideoCfg2div2">
        <div style="font-size:20px;color: #0960bd">通道信息</div>
         <a-dropdown :trigger="['contextmenu']">
          <div @contextmenu="handleTableContextmenu">
            <a-table
              :columns="TableDeviceChannelColumn" 
              :data-source="TableDeviceChannelData"
              style="height: calc(100vh - 200px);"
              bordered
              size="small"
              :customRow="rightClick"
              @resizeColumn="handleResizeColumn"
            >
            </a-table>
          </div>
            <!-- <template #overlay v-if="Ismenu"> -->
            <template #overlay v-if="Ismenu">
                <a-menu v-if="isRowRelated">
                  <a-menu-item key="1" @click="EditChannelInfo">编辑通道信息</a-menu-item>
                  <a-menu-item key="2" @click="SetPTZPreset" :disabled="ISYUNTControl">云台控制</a-menu-item>
                </a-menu>
            </template>
         </a-dropdown>
      </div>
     
    </div>
    <EditChannelInfo @register="registerEditChannelInfo" :RecordTableDeviceChannelData="RecordTableDeviceChannelData" :TableDeviceChannelData="TableDeviceChannelData" @UpdateChannel="UpdateChannel"></EditChannelInfo>
    <PTZPreset  @register="registerPTZPreset" :RecordTableDeviceChannelData="RecordTableDeviceChannelData"/>
  </div>
  <EditTreeNodeModal @register="registerMEditTreeNode" />
  
</template>
<script lang="ts">
import { message } from 'ant-design-vue'
import {ErrorHandle,VideoType} from '@/common/common'
import { defineComponent,ref,onMounted,watch } from 'vue'
import {useEcameraStore} from '@/store/modules/VideoCfgStore'
import EditChannelInfo from './EditChannelInfo.vue'
import PTZPreset from './PTZPreset.vue'
import { useModal } from '@/components/Modal';
import EditTreeNodeModal from '../EditTreeNodeModal.vue';
export default defineComponent({
  props:["RecordVideoDeviceInfo"],
  components:{
    EditChannelInfo,
    PTZPreset,
    EditTreeNodeModal
  },
  setup(props,context) {
    const ISYUNTControl = ref(false)
    const [registerMEditTreeNode, { openModal: openModalEditTreeNode }] = useModal();
    const [registerEditChannelInfo, { openModal: openModalEditChannelInfo }] = useModal();
    const [registerPTZPreset, { openModal: openModalPTZPreset}] = useModal();
    const cameraStore = useEcameraStore()
    //定义表格数据
    const TableColumn = ref([
      {
        title: '设备名称',
        dataIndex: 'DeviceName',
        ellipsis:true,
        align:"center",
        resizable: true,
      },
      {
        title: '设备类型',
        dataIndex: 'DeviceType',
        ellipsis:true,
        align:"center",
        resizable: true,
      },
      {//DeviceEnable
        title: '设备是否启用',
        dataIndex: 'DeviceEnable',
        ellipsis:true,
        align:"center",resizable: true,
        
      },
      {
        title: '设备IP',
        dataIndex: 'DeviceIPAddress',
        ellipsis:true,
         align:"center",resizable: true,
      },
      {
        title: '设备端口',
        dataIndex: 'DevicePort',
        ellipsis:true,
        align:"center",resizable: true,
      },
      {
        title: '用户名',
        dataIndex: 'DeviceUsername',
        ellipsis:true,
         align:"center",resizable: true,
      },
      {
        title: '密码',
        dataIndex: 'DevicePassword',
        ellipsis:true,
        align:"center",resizable: true,
      },
      // {
      //   title: '实时流协议端口',
      //   dataIndex: 'DeviceRtspPort',
      //   ellipsis:true,
      //   align:"center",resizable: true,
      // },
      {
        title: '设备描述',
        dataIndex: 'DeviceDescribe',
        ellipsis:true,
        align:"center",resizable: true,
      },
      {
        title: '设备运行状态',
        dataIndex: 'DeviceRunState',
        ellipsis:true,
        align:"center",resizable: true,
      },
      {
        title: '设备错误信息',
        dataIndex: 'DeviceErrorInfo',
        ellipsis:true,
         align:"center",resizable: true,
      },
      {
        title:"设备ID",
        dataIndex:'DeviceID',
        width:'0px',
        ellipsis:true,
        align:"center",resizable: true,

      },
      {
        title: '操作',
        dataIndex: 'operation',
        key: 'operation',
         align:"center",resizable: true,
      },
    ])
    const TableData = ref([]) as any;
    function rightClickInfo(record){
      return {
        onContextmenu: (event) => {
        },
        onClick: () => {
        },
      };
    }
    const activeKey = ref('1') as any;
    const activeKeyC = ref('1') as any;
    //视频通道table信息
    const TableDeviceChannelColumn = ref(
      [  
        {
          title: '视频设备名称',
          dataIndex: 'DeviceName',
          ellipsis:true,
          align:"center",
          resizable: true,
        },
        {
          title: '通道号',
          dataIndex: 'DeviceChannel',
          ellipsis:true,
           align:"center",resizable: true,
        },
        {
          title: '通道名称',
          dataIndex: 'ChannelName',
          ellipsis:true,
           align:"center",resizable: true,
        },
        {
          title: '通道描述',
          dataIndex: 'ChannelDescribe',
          ellipsis:true,
          align:"center",resizable: true,
        },
        {
          title: '通道状态',
          dataIndex: 'ChannelState',
          ellipsis:true,
          align:"center",resizable: true,
        },
        {
        title:"设备ID",
        dataIndex:'DeviceID',
        width:'0px',
        ellipsis:true,
         align:"center",resizable: true,
        },
      ]
    )
    const TableDeviceChannelData = ref([]) as any;
    const RecordTableDeviceChannelData = ref(null) as any;
    const Ismenu = ref(false) as any;
    const ISrun = ref(false);
    //数据监听
    watch(
      ()=>props.RecordVideoDeviceInfo,
      (newdata,oldata)=>{
        if(newdata != null && newdata != undefined ){
          TableData.value = [];
          TableDeviceChannelData.value = [];
          FillTable(newdata)
        }
      },
      { immediate: true,deep:true}
    )
    //填充Table

    function FillTable(data){
      cameraStore.SetCameraDeviceID(data.DeviceID)
      let {
      DeviceName,DeviceType,DeviceIPAddress,DevicePort,DeviceEnable,
      DeviceUsername,DevicePassword,DeviceRtspPort,DeviceDescribe,
      DeviceRunState,DeviceErrorInfo,DeviceID} = data
      if(DeviceRunState == "DeviceStateStoped"){
        DeviceRunState = '未运行'
        ISrun.value = false;
      }else if(DeviceRunState == "DeviceStateRunning"){
        DeviceRunState = '运行'
        ISrun.value = true;
      }else{
        DeviceRunState = '运行失败'
        ISrun.value = true;
      }
      if(DeviceEnable == true){
        DeviceEnable = '是'
      }else{
        DeviceEnable = '否'
      }
      TableData.value.push(
        {
          DeviceName,
          DeviceType:VideoType[DeviceType],
          DeviceIPAddress,
          DevicePort,
          DeviceEnable,
          DeviceUsername,
          DevicePassword,
          DeviceRtspPort,
          DeviceDescribe,
          DeviceRunState,
          DeviceErrorInfo,
          DeviceID
        }
      )
      if(data.DeviceChannelInfos !=undefined && data.DeviceChannelInfos.length > 0){
        for(let i=0;i<data.DeviceChannelInfos.length;i++){
          TableDeviceChannelData.value.push(
            {
              DeviceName:`[${data.DeviceID}][${data.DeviceName}]` ,
              DeviceChannel: data.DeviceChannelInfos[i].DeviceChannel,
              ChannelName:data.DeviceChannelInfos[i].ChannelName,
              ChannelDescribe:data.DeviceChannelInfos[i].ChannelDescribe,
              ChannelState:data.DeviceChannelInfos[i].ChannelState,
              DeviceID:data.DeviceChannelInfos[i].DeviceID,
              key:i+1
            }
          )
        }
        //context.emit('CloseTimer',true)
      }
    }
    function handleTabClick(tab){
      activeKey.value = tab;
    }
    function handleTabClickC(tab){
      activeKeyC.value = tab;
    }
    //运行设备 记得修改树节点下拉框内容 以及table的内容
    function RUNDEVICE(record){
      const {DeviceID} = record
      // 先判断设备是否运行  配置了运行才能调用接口运行该设备
      cameraStore.runDevice({DeviceID}).then((res)=>{
        //如果运行成功  修改表格的设备运行状态  
        message.success({content:'设备运行成功',key:'1'})
        context.emit('DeviceState',true)
        ISrun.value = true;
        
      }).catch((err)=>{
        //message.error({content:err.response.data.message,key:'1'})
        ErrorHandle(err,'/ecamera/runDevice')
      })
    }
    //停止设备
    function STOPEVICE(record){
      const {DeviceID} = record
      // 先判断设备是否运行  配置了运行才能调用接口运行该设备
      cameraStore.stopDevice({DeviceID}).then((res)=>{
        //如果运行成功  修改表格的设备运行状态  
        message.success({content:'设备停止成功',key:'1'})
        context.emit('DeviceState',false)
        ISrun.value = false;
      }).catch((err)=>{
        //message.error({content:err.response.data.message,key:'1'})
        ErrorHandle(err,'/ecamera/stopDevice')
      })
      
    }
    function rightClick(record){
      return {
        onContextmenu: (event) => {
          RecordTableDeviceChannelData.value = record
          Ismenu.value = true;
          if(record.ChannelState.indexOf('无效') === -1){
            ISYUNTControl.value  = false
          }else{
            ISYUNTControl.value  = true
          }
        },
        onClick: () => {
          RecordTableDeviceChannelData.value = record
          Ismenu.value = false;
          if(record.ChannelState.indexOf('无效') === -1){
            ISYUNTControl.value  = false
          }else{
            ISYUNTControl.value  = true
          }
        },
      };
    }
    function EditDeviceInfo(){
      openModalEditTreeNode(true)
    }
    function EditChannelInfo(){
      openModalEditChannelInfo(true)
    }
    function UpdateChannel(data){
     Ismenu.value = false;
     for(let i=0;i<TableDeviceChannelData.value.length;i++){
      if(TableDeviceChannelData.value[i].key == data.TableIndex){
        TableDeviceChannelData.value[i].ChannelName = data.ChannelName;
        TableDeviceChannelData.value[i].ChannelDescribe = data.ChannelDescribe;
        TableDeviceChannelData.value[i].DeviceChannel = data.DeviceChannel;
        //更新设备信息
        let CameraDeviceInfos = cameraStore.GetCameraDeviceInfos as any;
        for(let j=0;j<CameraDeviceInfos.length;j++){
          if(TableDeviceChannelData.value[i].DeviceID == CameraDeviceInfos[j].DeviceID){
            for(let k=0;k<CameraDeviceInfos[j].DeviceChannelInfos.length;j++){
              if(TableDeviceChannelData.value[i].DeviceChannel == CameraDeviceInfos[j].DeviceChannelInfos[k].DeviceChannel){
                CameraDeviceInfos[j].DeviceChannelInfos[k].ChannelName = data.ChannelName;
                CameraDeviceInfos[j].DeviceChannelInfos[k].ChannelDescribe = data.ChannelDescribe;
                CameraDeviceInfos[j].DeviceChannelInfos[k].DeviceChannel = data.DeviceChannel;
                cameraStore.setCameraDeviceInfos(CameraDeviceInfos)
                break;
              }
            }
          }
        }
        break;
      }
     }
    }
    //设置预置位
    function SetPTZPreset(){
     openModalPTZPreset(true)
    }
    //云台控制
    function handleResizeColumn(w, col) {
      col.width = w;
    }

    const isRowRelated = ref (true) as any
    const handleTableContextmenu = (event) => {
      const target = event.target
      if (target.closest('td')) {
        isRowRelated.value = true
      }
      else {
        isRowRelated.value = false
      }
      event.preventDefault()
      event.stopPropagation()
    }

    return{
      isRowRelated,
      handleTableContextmenu,
      TableData,
      TableColumn,
      activeKey,
      activeKeyC,
      handleTabClick,
      TableDeviceChannelColumn,
      TableDeviceChannelData,
      RUNDEVICE,
      STOPEVICE,
      EditChannelInfo,
      rightClick,
      Ismenu,
      registerEditChannelInfo,
      openModalEditChannelInfo,
      UpdateChannel,
      SetPTZPreset,
      RecordTableDeviceChannelData,
      registerPTZPreset,
      handleTabClickC,
      handleResizeColumn,
      ISYUNTControl,
      ISrun,
      rightClickInfo,
      EditDeviceInfo,
      registerMEditTreeNode,
      
    }
  },
})
</script>
