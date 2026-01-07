<template>
    <div style="width:100%;" class="DefaultTable" id="table" ref="defaultTableRef">
      <div style="color:yellow;font-size:18px;height: 28px; text-align: center;">
          <a-dropdown :trigger="['contextmenu']" >
            <div>
              {{infotitle}}
            </div>
            <template #overlay>
                <a-menu>
                  <a-menu-item @click="gopacfg"><template #icon>
                      <Icon  icon="配置管理|svg"/>
                    </template>配置管理</a-menu-item>
                </a-menu>
            </template>
          </a-dropdown>
      </div>
      <div style="width:99%;display:flex;overflow: auto;">
        <div v-for="(item, index) in Tabledata" :key="index" :style="(index==0)?TableStyle:TabledefaultStyle">
          <a-dropdown :trigger="['contextmenu']" >
            <div>
              <a-table 
                :pagination="false" 
                 
                :columns="tableColumn" 
                :data-source="Tabledata[index]" 
                :customRow="rightClick"
                size="small"
                
              />
            </div>
            <template #overlay>
                <a-menu>
                  <a-menu-item @click="Threshold"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>详细数据</a-menu-item>
                   <a-menu-item @click="SetQuantityComputeMethodInfo()" v-if="!RecordQ_Data.QuantityID.startsWith('EPOLICY_')" :disabled="RecordQ_Data.QuantityTypeString !== '遥测'"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>设置量计算方法</a-menu-item>
                  <a-menu-item @click="setQuantityShieldInfos()" :disabled="RecordQ_Data.QuantityTypeString == '遥控' || RecordQ_Data.QuantityTypeString == '遥调'"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>{{ShielTitle}}</a-menu-item>
                  <!-- <a-menu-item @click="CancleQuantityShieldInfos()" :disabled="IshowCancleS"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>批量取消屏蔽</a-menu-item> -->
                  <a-menu-item @click="historydata" v-if="IShowMenu" :disabled="showHisAlarm"><template #icon>
                    <Icon  icon="历史告警|svg"/>
                  </template>历史告警</a-menu-item>
                  <!-- <a-menu-item @click="GetBlockQAInfos()"><template #icon>
                    <Icon  icon="详细信息|svg"/>
                  </template>当前屏蔽量</a-menu-item>   -->
                  <a-menu-item  @click="HistoryShieldInfos()" :disabled="RecordQ_Data.QuantityTypeString == '遥控' || RecordQ_Data.QuantityTypeString == '遥调'"><template #icon>
                    <Icon  icon="历史告警|svg"/>
                    </template>历史屏蔽量</a-menu-item>
                  <a-menu-item key="7" @click="lsgjSpclick()" :disabled="showlsgjSp"><template #icon>
                     <Icon  icon="告警视频|svg" />
                  </template>历史告警视频</a-menu-item>
                  <a-menu-item @click="historyline" v-if="IShowMenu" :disabled="menuHline" ><template #icon>
                    <Icon  icon="历史曲线|svg"/>
                  </template>历史曲线</a-menu-item>
                   <a-menu-item
                    @click="RemoteYTTK('YK')"
                    :disabled="YKYType !== 'YK' || !YTYKInfo.QuantityValid"
                    ><template #icon>
                    <Icon  icon="遥控|svg"/>
                  </template>远程遥控</a-menu-item
                  >
                  <a-menu-item
                    @click="RemoteYTTK('YT')"
                    :disabled="YKYType !== 'YT' || !YTYKInfo.QuantityValid"
                    ><template #icon>
                    <Icon  icon="遥调|svg"/>
                   </template>远程遥调</a-menu-item
                  >
                  <a-menu-item  @click="qrsyclick()" :disabled="shwogjQr">
                    <template #icon>
                      <Icon  icon="告警确认|svg"/>
                    </template>
                    告警确认
                  </a-menu-item>
                  <a-menu-item @click="GoPage" v-if="IShowMenu"><template #icon>
                    <Icon  icon="采集管理|svg"/>
                  </template>跳转采集管理</a-menu-item>
                  <a-menu-item @click="gopacfg" v-if="IShowMenu"><template #icon>
                    <Icon  icon="配置管理|svg"/>
                  </template>跳转配置管理</a-menu-item>
                  </a-menu>
            </template>
          </a-dropdown>
        </div>
      </div>
    </div>
  <AMhistroyCurve
    @register="registerAMhistroyCurve"
    :HStationName="HStationName"
    :HQuantityid="HQuantityid"
  ></AMhistroyCurve>
  <AMhistroyAlarmInfos
    @register="registerAMhisAlarmInfos"
    :HAlarmInfo="HAlarmInfo"
  ></AMhistroyAlarmInfos>
  <AMHisQuantityShieldInfos 
    @register="registerAMHisQuantityShieldInfos"
    :HAlarmInfo="HAlarmInfo"
    :IShieldparm="true"
  ></AMHisQuantityShieldInfos>
  <AMRemoteYTYK
    @register="registerAMRemoteYTYK"
    :YTYKInfo="YTYKInfo"
    :YKYType="YKYType"
    :node-info="nodeInfo"
    @Upadtedata3="Upadtedata3"
  ></AMRemoteYTYK>
  <ThresholdModal @register="registerMThreshold" :AckInfo="AckInfo"  @Upadtedata3="Upadtedata3"/> 
  <ComputeMethodInfoModal @register="registerComputeMethodInfoModal" :ack-info="[RecordQ_Data]" :compute-method="computeMethod" :RecordClick="RecordQ_Data"></ComputeMethodInfoModal>
  <QuantityShieldInfosMoadl @register="registerQuantityShieldInfosMoadl" :AckInfo="AckInfo" :ShielTitle="ShielTitle" @Upadtedata3="Upadtedata3"></QuantityShieldInfosMoadl>   
  <CancleShieldModal @register="registerCancleShieldModal"  @Upadtedata3="Upadtedata3"></CancleShieldModal>
  <AMAckQuantityAlarms @register="registerMConfirm" :AckInfo="AckInfo" @UpdateTable="Upadtedata3"/>
  <HistoryAlarmVideo @register="registerHistoryAlarmVideo" :lsgjSpInfo="lsgjSpInfo"></HistoryAlarmVideo>
  <GetBlockQAInfoModal @register="registerMGetBlockQAInfo" :JKSJ_Data="JKSJ_Data"/>
  <VerifyModal @register="registerVerifyModal" @verified="openAMRemoteYTYK" />
  <!-- </div> -->
</template>
<script lang="ts">
  import { defineComponent, ref ,onMounted,computed,watch,h} from 'vue';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
  import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg';
  import { useModal } from '@/components/Modal';
  import { router } from '@/router';
  import { message, Modal } from 'ant-design-vue';
  import AMAckQuantityAlarms from '@/views/powercomweb/datacfg/AMconfig/components/AMAckQuantityAlarms.vue';
  import AMhistroyAlarmInfos from '@/views/powercomweb/datacfg/AMconfig/components/AMhistroyAlarmInfos.vue';
  import AMhistroyCurve from '@/views/powercomweb/datacfg/AMconfig/components/AMhistroyCurve.vue';
  import {ErrorHandle,HanlldeIP} from '@/common/common'
  import ThresholdModal from '@/views/powercomweb/datacfg/AMconfig/components/ThresholdModal.vue';
  import AMRemoteYTYK from '@/views/powercomweb/datacfg/AMconfig/components/AMRemoteYTYK.vue';
  import { Icon } from '@/components/Icon';
  import HistoryAlarmVideo from '@/components/Application/src/HistoryAlarmVideo.vue'
  import AMHisQuantityShieldInfos from '@/views/powercomweb/datacfg/AMconfig/components/AMHisQuantityShieldInfos.vue'
  import ComputeMethodInfoModal from '@/views/powercomweb/datacfg/AMconfig/components/ComputeMethodInfoModal.vue'
  import QuantityShieldInfosMoadl from '@/views/powercomweb/datacfg/AMconfig/components/QuantityShieldInfosMoadl.vue'
  import GetBlockQAInfoModal from '@/views/powercomweb/datacfg/AMconfig/components/GetBlockQAInfoModal.vue';
  import CancleShieldModal from '@/views/powercomweb/datacfg/AMconfig/components/CancleShieldModal.vue'
  import VerifyModal from '../BatteryCapacityCompoent/VerifyModal.vue';
import { AmcfgStore } from '@/store/modules/amconfigStore';

  export default defineComponent({ 
    props:["ListInfo", 'nodeInfo'],
    components:{
        AMHisQuantityShieldInfos,
        AMAckQuantityAlarms,
        HistoryAlarmVideo,
        Icon,
        AMhistroyCurve,
        AMhistroyAlarmInfos,
        ThresholdModal,
        AMRemoteYTYK,
        ComputeMethodInfoModal,
        QuantityShieldInfosMoadl,
        GetBlockQAInfoModal,
        CancleShieldModal,
        VerifyModal
      },
    setup(props) {
      const ShielTitle = ref('量屏蔽')
      const [registerMGetBlockQAInfo, { openModal: openModalGetBlockQAInfo }] = useModal();
      const [registerAMHisQuantityShieldInfos, { openModal: openAMHisQuantityShieldInfos }] = useModal();
      const [registerHistoryAlarmVideo, { openModal:openAlarmVideo}] = useModal();
      const [registerAMRemoteYTYK, { openModal: openAMRemoteYTYK }] = useModal();
      const [registerMConfirm, { openModal: openModalConfirm }] = useModal();
      const [registerComputeMethodInfoModal,{openModal: openComputeMethodInfoModal}] = useModal();
      const [registerQuantityShieldInfosMoadl,{openModal: openQuantityShieldInfosMoadl}] = useModal();
      const [registerCancleShieldModal,{openModal:openCancleShieldModal}] = useModal();
      const showHisAlarm = ref(false)
      const showlsgjSp = ref(false)
      const shwogjQr = ref(false)
      const lsgjSpInfo = ref('') as any;
      const YKYType = ref('') as any;
      const YTYKInfo =ref(null) as any;
      const IShowMenu = ref(false)
      const IshowCancleS = ref(true)
      const defaultTableRef = ref<HTMLElement | null>(null)
      const tableColumn = ref([
        {
          title: '序号',
          dataIndex: 'key',
          ellipsis: true,
          align: 'center',
          width:50,
        },
        {
          title: '量名',
          dataIndex: 'CLNodesName',
          ellipsis: true,
          align: 'center',
          width:200,
        },
        {
          title: '量值',
          dataIndex: 'QuantityValueUnit',
          ellipsis: true,
          align: 'center',
          width:100,
          customRender:function({record}){
            if(record.NodeType === '遥调' && record.QuantityName.indexOf('设定') !== -1 &&  record.QuantityValid){
              return h(
                h(
                  'span',
                  {
                    style: {
                      // color:classcolor,
                      marginLeft: '8px',
                    }
                  },
                  HanlldeIP(record)
                )
              
            );
              } else if (record.NodeType === '遥测') {
                return h('span', record.NodesValue + (record.QuantityValid ? record.QuantityUnit : ''))
              }else{
                return h(
                  h(
                    'span',
                    {
                      style: {
                        // color:classcolor,
                        marginLeft: '8px',
                      }
                    },
                    record.NodesValue + (record.QuantityValid ? record.QuantityUnit : '')
                  )
                
              );
            }
          }
        },
        {
          title: '状态',
          dataIndex: 'QuantityStateString',
          ellipsis: true,
          align: 'center',
          width:160,
        },
        {
          title: '类型',
          dataIndex: 'NodeType',
          ellipsis: true,
          align: 'center',
          width:60,
        },
        {
          title: '量ID',
          dataIndex: 'NodesID',
          ellipsis: true,
          align: 'center',
          width:200,
        },
      ])
      const Tabledata = ref([]) as any;
      const showType = ref('') as any;
      const TableStyle = ref(//如果分割开的组数小于4 就重新设置第一个表格左侧距离
        {
          width:'770px',
          minWidth:'780px',
          marginLeft:'1%',
        }
      )
      const TableStyle1 = ref(//如果分割开的组数小于4 就重新设置第一个表格左侧距离
        {
          width:'500px',
          minWidth:'500px',
          marginLeft:'1%',
        }
      )
      const TabledefaultStyle = ref(//除了第一个table的其余默认样式
        {
          width:'770px',
          minWidth:'780px',
          marginLeft:'3%',
        }
      )

      const menuHline = ref(false) as any
      const QID = ref([]) as any;//记录量ID
      const TreeNodeID = ref([]) as any;
      let AMpath = '' as any
      const HStationName = ref(null) as any;
      const HQuantityid = ref(null) as any;
      const HAlarmInfo = ref('') as any;
      const [registerAMhistroyCurve, { openModal: openAMhistroyCurve }] = useModal();
      const [registerAMhisAlarmInfos, { openModal: openAMhisAlarmInfos }] = useModal();
      const [registerMThreshold, { openModal: openModalThreshold }] = useModal();
      const minWidth = ref("width:100%");
      const SjKeysl = SjKey();
      const TreeMenuRouteStore = getTreeMenuRouteStore();
      const datacfgInstance = datacfgStore();
      const infotitle = ref();
      const Colors = ref([]) as any;
      datacfgInstance.$onAction(({ name, args }) => {
        if (name == 'setSystemConfigInfos' && args.length == 1) {
          setTimeout(() => {
            SystemConfigfz();
          },50);
        }
      });
      let colorMap = null as any;
      async function SystemConfigfz() {
        let StationState = await datacfgInstance.getSystemConfigInfos
        Colors.value = StationState?.result?.Colors;
        colorMap = {
          '未知/无效': { background:(Colors.value !== undefined)?Colors.value[0].TreeNodeStateColor:"white" },
          '屏蔽':{background: Colors.value[2].TreeNodeStateColor },
          '有效': {
              '正常': { background: (Colors.value !== undefined)?Colors.value[1].TreeNodeStateColor :"white"},
              '提示告警/已确认': { background: (Colors.value !== undefined)?Colors.value[3].TreeNodeStateColor:"white"},
              '次要告警/已确认': { background: (Colors.value !== undefined)?Colors.value[4].TreeNodeStateColor :"white"},
              '主要告警/已确认': { background: (Colors.value !== undefined)?Colors.value[5].TreeNodeStateColor :"white"},
              '紧急告警/已确认': { background: (Colors.value !== undefined)?Colors.value[6].TreeNodeStateColor :"white"},
              '提示告警': { background: (Colors.value !== undefined)?Colors.value[7].TreeNodeStateColor :"white"},
              '次要告警': { background: (Colors.value !== undefined)?Colors.value[8].TreeNodeStateColor:"white"},
              '主要告警': { background: (Colors.value !== undefined)?Colors.value[9].TreeNodeStateColor:"white"},
              '紧急告警': { background: (Colors.value !== undefined)?Colors.value[10].TreeNodeStateColor:"white"},
          },
        };
      }
      function getDisplayCount() {
        return Math.floor((document.documentElement.clientHeight - 80 - 28 - 32 - 38) / 38)
      }

      // const pageSize = computed(() => Math.floor((defaultTableRef.value?.clientHeight - 32 - 38) / 38))
      SjKeysl.$onAction(({ name, args }) => {
        if (name == 'setlistdata' && args.length == 1) {
          setTimeout(() => {
            QID.value = []
            Tabledata.value = splitArr(SjKeysl.getlistdata, getDisplayCount())
            minWidth.value = "width:100%";
            if(Tabledata.value.length == 3){
              TableStyle.value.marginLeft ="8%"
            }else if(Tabledata.value.length > 3){
              TableStyle.value.marginLeft ="1%"
            }else if(Tabledata.value.length == 1){
              TableStyle.value.marginLeft ="5%"
            }else if(Tabledata.value.length == 2){
              TableStyle.value.marginLeft ="0px"
            }
          }, 400);
        }else if(name == 'setcuIDmenukey'){
          setTimeout(()=>{
            if(SjKeysl.getcuIDmenukey[1] == 'CancleCancleQuantityShieldInfos'){
              setTimeout(()=>{
                openCancleShieldModal(true)
              },200)
            }else if(SjKeysl.getcuIDmenukey[1] == 'GetCurrentShieldInfos'){
              //GetBlockQAInfos()
            } 
          },200)
            
        }
        
      });
      onMounted(()=>{
        Initdata()
      })
      async function Initdata(){
        await SystemConfigfz();
        infotitle.value = SjKeysl.getinfotitle;
        QID.value = []
        Tabledata.value = splitArr(SjKeysl.getlistdata, getDisplayCount())
        minWidth.value = "width:100%";
        if(Tabledata.value.length == 3){
          TableStyle.value.marginLeft ="8%"
        }else if(Tabledata.value.length > 3){
          TableStyle.value.marginLeft ="1%"
        }else if(Tabledata.value.length == 1){
          TableStyle.value.marginLeft ="5%"
        }else if(Tabledata.value.length == 2){
          TableStyle.value.marginLeft ="20%"
        }
      }
      //查找子节点是否存在 视频设备 并且 记录视频设备信息
      const recordVideo = ref([])as any;
      const ListDiv2 = ref('ListDiv22') as any;
   
      let HisTreeID = '' as any;
      function GoPage(){
        let INFO = {QuantityLocationDescription:RecordQ_Data.value.QuantityLocationDescription,QuantityID:RecordQ_Data.value.QuantityID}
        localStorage.setItem('QINFO',JSON.stringify(INFO))
        AMpath = '/aMconfig/'+encodeURIComponent(RecordQ_Data.value.CUID) + '/' + encodeURIComponent(RecordQ_Data.value.DeviceID);
        router.push(AMpath)
      }
      function EnterNext(path) {
        router.push(path);
      }
      function historydata(){
        HAlarmInfo.value =  RecordQ_Data.value
        setTimeout(()=>{
          openAMhisAlarmInfos(true);
        },100)
       
      }
      let HQuantityidCount = 0;
      function historyline(){
        HStationName.value = RecordQ_Data.value.QuantityName;
        HQuantityid.value = [RecordQ_Data.value, HQuantityidCount];
        setTimeout(()=>{
          openAMhistroyCurve(true);
        },100)
      }
      function gopacfg(){
        let QID = "" as any
        if(Record_OTdata == null){
          HisTreeID = props.ListInfo.TreeNodeID
        }else{
          Record_OTdata = null
        }
        if(RecordQ_Data.value != null){
          QID = RecordQ_Data.value
        }else{
          QID = ""
          RecordQ_Data.value = null
        }
        localStorage.setItem('TreeNodeID',JSON.stringify({HisTreeID:HisTreeID,Qinfo:QID}))
        router.push('/datacfg/managecfg')
      }
      function gonext(){
        const treenodeids = SjKeysl.gettreenodeids;
        const treenodeid = treenodeids[0];
        router.push(treenodeids[3][treenodeid.indexOf(HisTreeID)])
      }
      function splitArr(ar, size = 1) {
        let index = 0;
        let res = [] as any;
        while (index < ar.length) {
          res.push(ar.slice(index, (index+size)));
          index += size;
        }
        return res;
      }
      const RecordQ_Data = ref(null) as any;
      const rightClick = computed(() => (record) => {//IShowMenu
        let backgroundvalue ='white';
        if(colorMap != null){
          if(record.QuantityValid){//有效
            if(record.QuantityAlarmEnable == '是'){
              backgroundvalue = colorMap['屏蔽'].background;
            }else{
              backgroundvalue = colorMap['有效'][record.NodeState]?.background
            } 
          }else{
            backgroundvalue = colorMap['未知/无效'].background
          }
        } 
        return { 
          style: {
            background: "#0a264c",
            color: backgroundvalue,
          },
          onContextmenu: (event) => {
            RecordQ_Data.value = record
            showHisAlarm.value = false
            YKYType.value = ''
            if(record.NodeType == "遥测"){
              menuHline.value = false; 
            }else{
              menuHline.value = true;
            }
            if(record.NodesID.indexOf('EPOLICY') !== -1){
              IShowMenu.value = false
            }else{
              IShowMenu.value = true
            }
            if(RecordQ_Data.value.QuantityTypeString == '遥控'){
              YTYKInfo.value = RecordQ_Data.value
              showHisAlarm.value = true
              YKYType.value = 'YK'
            }
            if(RecordQ_Data.value.QuantityTypeString == '遥调'){
              YTYKInfo.value = RecordQ_Data.value
              showHisAlarm.value = true
              YKYType.value = 'YT'
            }
            if(record.ISVideo === "有"){
              lsgjSpInfo.value = record
              showlsgjSp.value = false
            }else{
              showlsgjSp.value = true
            }
            if(record.QuantityValid){
              if(record.NodeState.indexOf("正常") == -1){//告警
                if(record.NodeState == '屏蔽' || record.NodeState.includes('已确认')){
                  shwogjQr.value = true
                }else{
                  shwogjQr.value = false
                }
              }else{//未告警
                shwogjQr.value = true
              }
            }else{
              shwogjQr.value = true
            }
            if(record.QuantityAlarmEnable == '是'){
              ShielTitle.value = '取消屏蔽'
            }else{
              ShielTitle.value = '量屏蔽'
            }
            IshowCancleS.value = true
            SjKeysl.getlistdata.forEach((item)=>{
              if(item.Block !== ''){
                IshowCancleS.value = false
              }
            })
          },
          onClick: () => {
          //  let INFO = {QuantityLocationDescription:record.QuantityLocationDescription,QuantityID:record.QuantityID}
          //  localStorage.setItem('QINFO',JSON.stringify(INFO))
           RecordQ_Data.value = record
          },
        };
      });
      let Record_OTdata = null as any;
      const rightClick1 = computed(() => (record) => {
        let backgroundvalue ='white';
        if(colorMap != null){
          if(record.TreeNodeState.indexOf('无效') === -1){//有效
            backgroundvalue = colorMap['有效'][record.TreeNodeState].background
          }else{
            backgroundvalue = colorMap['未知/无效'].background
          }
        }
        return { 
          style: {
            background: "#0a264c",
            color: backgroundvalue,
          },
          onContextmenu: (event) => {
           Record_OTdata = record;
           HisTreeID = record.TreeNodeID;
          },
          onClick: () => {
            Record_OTdata = record;
            HisTreeID = record.TreeNodeID;
            gonext()
           
          },
        };
      });
      
      const AckInfo = ref('') as any;
      const QuantityTypeMap = {
        DO: '遥控',
        AO: '遥调',
        AI: '遥测',
        DI: '遥信',
      };
      function Threshold(){
        AckInfo.value = [RecordQ_Data.value]
        SjKeysl.createthresholddata([
            false,
            [
              RecordQ_Data.value.QuantityID,
              RecordQ_Data.value.QuantityName,
              QuantityTypeMap[RecordQ_Data.value.QuantityType],
              RecordQ_Data.value.QuantityAlarmEnable == "是"?'false':'true',
              RecordQ_Data.value.QuantityDescription,
              RecordQ_Data.value.QuantityUnit,
              (RecordQ_Data.value.AlertLevel == "UNKNOWN" || RecordQ_Data.value.AlertLevel == "CLEAR")?'':RecordQ_Data.value.AlertLevel,
              
              RecordQ_Data.value.Up2Value,
              RecordQ_Data.value.Up2ReconverValue,
              (RecordQ_Data.value.Up2AlarmLevel== "UNKNOWN" || RecordQ_Data.value.Up2AlarmLevel == "CLEAR")?'':RecordQ_Data.value.Up2AlarmLevel,
              
              RecordQ_Data.value.UpValue,
              RecordQ_Data.value.UpReconverValue,
              (RecordQ_Data.value.UpAlarmLevel== "UNKNOWN" || RecordQ_Data.value.UpAlarmLevel == "CLEAR")?'':RecordQ_Data.value.UpAlarmLevel,
              
              RecordQ_Data.value.LowReconverValue,
              RecordQ_Data.value.LowValue,
              (RecordQ_Data.value.LowAlarmLevel== "UNKNOWN" || RecordQ_Data.value.LowAlarmLevel == "CLEAR")?'':RecordQ_Data.value.LowAlarmLevel,
              
              RecordQ_Data.value.Low2ReconverValue,
              RecordQ_Data.value.Low2Value,
              (RecordQ_Data.value.Low2AlarmLevel== "UNKNOWN" || RecordQ_Data.value.Low2AlarmLevel == "CLEAR")?'':RecordQ_Data.value.Low2AlarmLevel,

              RecordQ_Data.value.AlertTrigger,
              RecordQ_Data.value.Alert0Show,
              RecordQ_Data.value.Alert1Show,

            ],
          ]);
        setTimeout(()=>{
          openModalThreshold(true)
        },200)
      }
      const [registerVerifyModal, { openModal: openVerifyModal }] = useModal()
      function RemoteYTTK(type){
        const isBattery = props.nodeInfo.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '802'
        if(type == 'YK'){
          YTYKInfo.value = RecordQ_Data.value
          isBattery ? openVerifyModal() : openAMRemoteYTYK(true)
        }else{
          YTYKInfo.value = RecordQ_Data.value
          isBattery ? openVerifyModal() : openAMRemoteYTYK(true)
        }
      } 
      function Upadtedata3(){
        TreeMenuRouteStore.setReshQuantityInfosFormIDs()
      }
      function lsgjSpclick(){
        lsgjSpInfo.value = RecordQ_Data.value
        setTimeout(()=>{
          openAlarmVideo(true)
        },300)
        
      }
      function qrsyclick(){
        AckInfo.value = RecordQ_Data.value
        setTimeout(()=>{
          openModalConfirm(true)
        },200)
      }
      function HistoryShieldInfos() {
        HAlarmInfo.value = RecordQ_Data.value;
        setTimeout(()=>{
          openAMHisQuantityShieldInfos(true);
        })
      }
      const amcfgStore = AmcfgStore();
    const computeMethod = ref()
    function SetQuantityComputeMethodInfo() {
      message.info({ content: '正在查询', key: 'queryComputeMethod', duration: 0 })
      amcfgStore.GetQuantityComputeMethodInfo(RecordQ_Data.value.CUID, RecordQ_Data.value.DeviceID, RecordQ_Data.value.QuantityID)
        .then((result) => {
          if (result) {
            computeMethod.value = result
            openComputeMethodInfoModal(true)
          }
        })
        .catch((err) => {
          ErrorHandle(err)
        }).finally(() => {
          message.destroy('queryComputeMethod')
        })
    }
      function setQuantityShieldInfos(){
        AckInfo.value = [RecordQ_Data.value]
        setTimeout(()=>{
          openQuantityShieldInfosMoadl(true)
        },300)
      }
      const JKSJ_Data  = ref([]) as any
      function GetBlockQAInfos(){
        JKSJ_Data.value = []
        if(RecordQ_Data.value){
          JKSJ_Data.value = [RecordQ_Data.value]
        }else{
          if(Tabledata.value[0][0]){
            JKSJ_Data.value = [Tabledata.value[0][0]]
          }
        }
        setTimeout(()=>{
          openModalGetBlockQAInfo(true)
        },10)
      }
      function CancleQuantityShieldInfos(){
        setTimeout(()=>{
          openCancleShieldModal(true)
        },200)
        
      }
      return {
        qrsyclick,
        registerMConfirm,
        Upadtedata3,
        infotitle,
        EnterNext,
        recordVideo,
        ListDiv2,
        minWidth,
        QID,
        GoPage,
        historyline,
        historydata,
        menuHline,
        HStationName,
        HQuantityid,
        HAlarmInfo,
        registerAMhistroyCurve,
        registerAMhisAlarmInfos,
        TreeNodeID,
        gopacfg,
        gonext,
        tableColumn,
        Tabledata,
        rightClick,
        rightClick1,
        showType,
        TableStyle,
        TabledefaultStyle,
        Threshold,
        registerMThreshold,
        AckInfo,
        TableStyle1,
        IShowMenu,
        registerAMRemoteYTYK,
        YKYType,
        YTYKInfo,
        RemoteYTTK,
        registerHistoryAlarmVideo,
        lsgjSpclick,
        lsgjSpInfo,
        showlsgjSp,
        showHisAlarm,
        shwogjQr,
        registerAMHisQuantityShieldInfos,
        HistoryShieldInfos,
        registerComputeMethodInfoModal,
        registerQuantityShieldInfosMoadl,
        SetQuantityComputeMethodInfo,
        setQuantityShieldInfos,
        RecordQ_Data,
        ShielTitle,
        registerMGetBlockQAInfo,
        GetBlockQAInfos,
        JKSJ_Data,
        registerCancleShieldModal,
        CancleQuantityShieldInfos,
        IshowCancleS,
        registerVerifyModal,
        openAMRemoteYTYK,
        computeMethod,
        defaultTableRef
      };
    },
  });
</script>
<style scoped>
.ListDiv1{
  width: 100%;
  height: 5%;
  /* height: 5.5%; */
  background-color:#0a264c
}
.ListDiv2{
  width: 100%;
  height: 94.5%;
  background-color:#0a264c;
  cursor: pointer;
}
.ListDiv22{
  width: 100%;
  height: 100%;
  background-color:#0a264c;
  cursor: pointer;
}

</style>
