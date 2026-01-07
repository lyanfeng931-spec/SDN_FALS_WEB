<template>
  <!-- 节点类型为其他 -->
  <div style="width:100%;height:100%;" :style="minWidth" class="listtypeMoadlTable">
    <div style="width:100%;height:95%;position: absolute;">
      <div style="color:yellow;width:25%;left:44%;font-size:18px;position: absolute;height: 4%;">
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
      <div style="position: absolute;width:100%;margin-top:2%;display:flex;height: 93%">
        <div v-for="(item, index) in OtherTabledata" :key="index" :style="(index==0)?TableStyle1:TabledefaultStyle">
        <a-dropdown :trigger="['contextmenu']" >
          <div>
            <a-table 
            :pagination="false" 
            :showHeader="false" 
            :columns="OthertableColumn" 
            :data-source="OtherTabledata[index]" 
            :customRow="rightClick1"
            size="small"
            
          />
          </div>
          <template #overlay>
            <a-menu>
              <a-menu-item @click="gopacfg"><template #icon>
                  <Icon  icon="配置管理|svg"/>
                </template>配置管理</a-menu-item>
              <a-menu-item @click="QueryHisAlarms"><template #icon>
                <Icon  icon="历史告警|svg"/>
              </template>查询历史量告警</a-menu-item>
              <!-- <a-menu-item @click="gonext">进入</a-menu-item> -->
            </a-menu>
          </template>
        </a-dropdown>
        </div>
      </div>
    </div>
  </div>
  <AMhistroyAlarmInfos
    @register="registerAMhisAlarmInfos"
    :HAlarmInfo="HAlarmInfo"
  ></AMhistroyAlarmInfos>
</template>
<script lang="ts">
  import { defineComponent, ref ,onMounted,computed,watch,onBeforeUnmount} from 'vue';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
  import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg';
  import { useModal } from '@/components/Modal';
  import { router } from '@/router';
  import { message, Modal } from 'ant-design-vue';
  import {DeviceTypeMap, ErrorHandle} from '@/common/common'
  import { Icon } from '@/components/Icon';
  import { AmcfgStore } from '@/store/modules/amconfigStore'
  import AMhistroyAlarmInfos from '@/views/powercomweb/datacfg/AMconfig/components/AMhistroyAlarmInfos.vue'
  import { cloneDeep } from 'es-toolkit';
import { transformIdToPath } from '@/utils/pathIdTransform';
  // import AMhistroyAlarmInfos from './AMhistroyAlarmInfos.vue';
  export default defineComponent({
    props:["ListInfo"],
    components:{
      Icon,
      AMhistroyAlarmInfos
    },
    setup(props) {
      const [registerAMhisAlarmInfos, { openModal: openAMhisAlarmInfos }] = useModal();
      const IShowMenu = ref(false)
      const OthertableColumn = ref([
        {
          title: 'TreeNodeState',
          dataIndex: 'TreeNodeState',
          ellipsis: true,
          align: 'center',
        },
        {
          title: 'TreeNodeName',
          dataIndex: 'TreeNodeName',
          ellipsis: true,
          align: 'center',
        },
        {
          title: 'DeviceType',
          dataIndex: 'DeviceType',
          ellipsis: true,
          align: 'center',
          width:100,
        },
      ])
      const OtherTabledata = ref([]) as any
      const showType = ref('') as any;
      const TableStyle = ref(//如果分割开的组数小于4 就重新设置第一个表格左侧距离
        {
          width:'500px',
          minWidth:'500px',
          marginLeft:'1%',
        }
      )
      const TabledefaultStyle = ref(//除了第一个table的其余默认样式
        {
          width:'500px',
          minWidth:'500px',
          marginLeft:'1%',
        }
      )
      const TableStyle1 = ref(//如果分割开的组数小于4 就重新设置第一个表格左侧距离
        {
          width:'500px',
          minWidth:'500px',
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
      const minWidth = ref("width:100%");
      const SjKeysl = SjKey();
      const TreeMenuRouteStore = getTreeMenuRouteStore();
      const datacfgInstance = datacfgStore();
      const infotitle = ref();
      const Colors = ref([]) as any;
      const amcfgStore = AmcfgStore();
      SjKeysl.$onAction(({ name, args }) => {
        if (name == 'setTreeNodeStateChangeInfos') {
          setTimeout(() => {
            let TreeNodeStateChangeInfos = SjKeysl.getTreeNodeStateChangeInfos
            let GroupIDArry = TreeNodeStateChangeInfos.map((item)=>item.GroupID)
            if(GroupIDArry.includes(localStorage.getItem('GroupID'))){
              SystemConfigfz();
              GetNodeStates()
            }
          },50);
        }
      });
      datacfgInstance.$onAction(({ name, args }) => {
        if (name == 'setSystemConfigInfos' && args.length == 1) {
          setTimeout(() => {
            SystemConfigfz();
            GetNodeStates()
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
      onMounted(()=>{
        Initdata()
      })
      onBeforeUnmount(()=>{
        if(NodeStateTimer){
          clearInterval(NodeStateTimer)
        }
      })
      async function Initdata(){
        await SystemConfigfz();
        infotitle.value = SjKeysl.getinfotitle;
        // if(SjKeysl.gettreenodeids[0].length != 0 
        //   && SjKeysl.gettreenodeids[1].length != 0
        //   && SjKeysl.gettreenodeids[2].length != 0
        //   && SjKeysl.gettreenodeids[3].length != 0
        // ){
          GetNodeStates()
        // }else{
        //   QID.value = []
        // }
        
      }
      // 获取节点状态
      let NodeStateTimer = null as any;
      function GetNodeStates(){
        if(NodeStateTimer){
          clearInterval(NodeStateTimer)
        }
        //NodeStateTimer = setInterval(()=>{
          const GroupID = datacfgInstance.getUserID;
          const treenodeids = SjKeysl.gettreenodeids;
          //if(props.ListInfo.TreeNodeType !== "ntDevice"){//量层不需要在这里获取节点状态
          if(props.ListInfo.ChildTreeNodeExInfos.length > 0){
            const treenodeid = treenodeids[0];
            let ChildNodeID = [] as any;
            for(let i=0;i<props.ListInfo.ChildTreeNodeExInfos.length;i++){
              ChildNodeID.push(props.ListInfo.ChildTreeNodeExInfos[i].TreeNodeID)
            }
            const list = {
              DataSetID: props.ListInfo.DataSetID,
              GroupID: props.ListInfo.GroupID,
              TreeNodeIDs: ChildNodeID,
            };
            TreeMenuRouteStore.GetTreeNodeStates(list).then((res) => {
              if(res.result.length > 0){
                let result = [] as any;
                for(let i=0;i<res.result.length;i++){
                  result.push(
                    {
                      TreeNodeState:res.result[i].TreeNodeStateString,
                      TreeNodeName:props.ListInfo.ChildTreeNodeExInfos[i].TreeNodeName,
                      // TreeNodeType:props.ListInfo.ChildTreeNodeExInfos[i].TreeNodeTypeString,
                      TreeNodeID:props.ListInfo.ChildTreeNodeExInfos[i].TreeNodeID,
                      DeviceType: props.ListInfo.ChildTreeNodeExInfos[i].TreeNodeResData?.EpolicyResourceinfo?.DeviceType 
                                ?
                                DeviceTypeMap?.[props.ListInfo.ChildTreeNodeExInfos[i].TreeNodeResData?.EpolicyResourceinfo?.DeviceType]
                                :
                                props.ListInfo.ChildTreeNodeExInfos[i].TreeNodeTypeString,
                    }
                  )
                }
                OtherTabledata.value = splitArr(result, 22)
                
                if(OtherTabledata.value.length == 3){
                  TableStyle1.value.marginLeft ="8%"
                }else if(OtherTabledata.value.length > 3){
                  TableStyle1.value.marginLeft ="1%"
                }else if(OtherTabledata.value.length == 1){
                  TableStyle1.value.marginLeft ="35%"
                }else if(OtherTabledata.value.length == 2){
                  TableStyle1.value.marginLeft ="20%"
                } 
              }
            }).catch((err)=>{
              ErrorHandle(err,'getTreeNodeStates')
            });
          }
        //},1000)
      }
      //查找子节点是否存在 视频设备 并且 记录视频设备信息
      const ListDiv2 = ref('ListDiv22') as any;
      let HisTreeID = '' as any;
      function EnterNext(path) {
        router.push(path);
      }
      function gopacfg(){
        let QID = "" as any
        if(Record_OTdata == null){
          HisTreeID = props.ListInfo.TreeNodeID
        }else{
          Record_OTdata = null
        }
        localStorage.setItem('TreeNodeID',JSON.stringify({HisTreeID:HisTreeID,Qinfo:QID}))
        router.push('/datacfg/managecfg')
      }
      function QueryHisAlarms(){
        //查询历史量告警 调用采集管理模态框
        // 组织节点id获取配置管理中的量的RTDB信息
        // const GroupID = TreeMenuRouteStore.getMengageTreeNodeInfos[0].GroupID
        const DataSetID = TreeMenuRouteStore.getMengageTreeNodeInfos[0].DataSetID
        const treenodeid = Record_OTdata.TreeNodeID
        TreeMenuRouteStore.GetRelateQuantitys(DataSetID, treenodeid).then((Qdata) => {
          const Qdatainfo = Qdata.result.CUQuantityIDs[0];
          const CUinfo = cloneDeep(amcfgStore.getCollectUnitInfo);
          let devicename;
          // 遍历采集管理树结构获取该name
          for(let i=0;i<CUinfo.length;i++){
            if(CUinfo[i].CUID == Qdatainfo.CUID){
              for(let k=0;k<CUinfo[i].children?.length;k++){
                if(CUinfo[i].children[k].DeviceID == Qdatainfo.DeviceID){
                  console.log(CUinfo[i].children[k])
                  devicename = CUinfo[i].children[k].DeviceName
                  break;
                }
              }
              break;
            }
          }
          HAlarmInfo.value = {
            DeviceID: Qdatainfo.DeviceID,
            DeviceName: devicename,
            CUID: Qdatainfo.CUID,
            CUType:"device",
          };
          setTimeout(() => {
            openAMhisAlarmInfos(true);
          }, 15);

        }).catch(err => {
          message.error("查询错误");
          console.log(err)
        })
      }
      function gonext(node){
        router.push({path: transformIdToPath(node.TreeNodeID)})
      }
      function splitArr(ar, size = 1) {
        let index = 0;
        let res = [] as any;;
        while (index < ar.length) {
          res.push(ar.slice(index, (index+size)));
          index += size;
        }
        return res;
      }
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
            gonext(record)
           
          },
        };
      });
      
     
   
     
      
      return {
        registerAMhisAlarmInfos,
        openAMhisAlarmInfos,
        infotitle,
        EnterNext,
        ListDiv2,
        minWidth,
        QID,
        menuHline,
        HStationName,
        HQuantityid,
        HAlarmInfo,
        TreeNodeID,
        gopacfg,
        QueryHisAlarms,
        gonext,
        rightClick1,
        showType,
        OtherTabledata,
        OthertableColumn,
        TableStyle,
        TabledefaultStyle,
        TableStyle1,
        IShowMenu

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
