<script lang="ts">
  import { defineComponent, ref,computed } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { AmcfgStore } from '@/store/modules/amconfigStore';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { message, Modal } from 'ant-design-vue';
  import type { TableColumnsType } from 'ant-design-vue';
  import {DelMilliseconds, ErrorHandle}  from '@/common/common'
  import {useEcameraStore} from '@/store/modules/VideoCfgStore'
  import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg';
  import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
  import { v4 as uuidv4 } from 'uuid';
  export default defineComponent({
    components: { BasicModal },
    props:["JKSJ_Data"],
    setup(props) {
      let Apitimer = null as any;
      const SelectCUvalue = ref('全部')
      const SelectCUoption= ref([]) as any;
      const SelectDevalue = ref('全部')
      const SelectDeoption = ref([]) as any;
      let RecordDeoption = ref([]) as any;
      //实例化存储仓库
      const cameraStore = useEcameraStore()
      const [register, { setModalProps, closeModal }] = useModalInner();
      const amcfgStore = AmcfgStore();
      const TreeMenuRouteStore = getTreeMenuRouteStore();
      const SjKeysl = SjKey();
      const pagination = ref({
        current: 1,
        pageSize: 100,
        defaultPageSize: 100,
        pageSizeOptions: ['100', '150', '200', '300'],
        showSizeChanger:true,
      })
      function handleChange(p, filters, sorter){
        //pagination.value.current = p.current;//当前也页码
        //pagination.value.pageSize = p.pageSize;//当前一页显示的数量
        if(p.pageSize !== pagination.value.pageSize){
          pagination.value.current = 1;
        }else{
          pagination.value.current = p.current;
        }
        pagination.value.pageSize = p.pageSize
      }
      const columns1 = ref<TableColumnsType>([
        {
          title: '序号',
          dataIndex: 'key',
          width: 60,
          ellipsis: true,
          align: 'center',
          customRender: (record) => {
            if(pagination.value.current > 1){
              return record.index + 1 +( pagination.value.current-1) * (pagination.value.pageSize)
            }else{
              return record.index + 1
            }
          },
          // fixed: 'left',
          //resizable: true,
        },
        {
          title: '量描述',
          dataIndex: 'QuantityLocationDescription',
          width: 0.1,
          ellipsis: true,
          align: 'center',
          // fixed: 'left',
          //resizable: true,
        },
        {
          title: '量ID',
          dataIndex: 'QuantityID',
          width: 220,
          ellipsis: true,
          align: 'center',
        },
        {
          title: '量名称',
          dataIndex: 'QuantityName',
          ellipsis: true,
          align: 'left',
          width: 380,
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityName.localeCompare(b.QuantityName),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量类型',
          dataIndex: 'QuantityType',
          width: 100,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityType.localeCompare(b.QuantityType),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量状态',
          dataIndex: 'QuantityStateString',
          width: 100,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityStateString.localeCompare(b.QuantityStateString),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '量值',
          dataIndex: 'QuantityValue',
          width: 80,
          ellipsis: true,
          align: 'center',
          resizable: true,
        },
        {
          title: '单位',
          dataIndex: 'QuantityUnit',
          width: 0,
          ellipsis: true,
          align: 'center',
          resizable: true,
        },
        {
          title: '状态',
          dataIndex: 'QuantityValid',
          width: 0.1,
          ellipsis: true,
          align: 'center',
          resizable: true,
        },
        {
          title: '是否屏蔽',
          dataIndex: 'QuantityAlarmEnable',
          width: 80,
          ellipsis: true,
          align: 'center',
          resizable: true,
        },
        {
          title: '是否关联',
          dataIndex: 'ISRelate',
          width: 80,
          ellipsis: true,
          align: 'center',
          resizable: true,
        },
        {
          title: '获取时间',
          dataIndex: 'QuantityValueTime',
          width: 160,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityValueTime.localeCompare(b.QuantityValueTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '清除时间',
          dataIndex: 'QuantityAlarmClearTime',
          width: 160,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.QuantityAlarmClearTime.localeCompare(b.QuantityAlarmClearTime),
            //multiple: 5,
          },
          sortDirections: ["descend", "ascend","descend"],
        },
      ]);
      let VideoQID = [] as any;
      let Record_DeviceYQID = [] as any;
      const data1 = ref([]) as any;
      function handleShow(visible: boolean) {
        if (visible) {
          Apitimer = null
          SelectCUoption.value = [{value:'全部',lable:'全部',}]
          RecordDeoption = [{value:'全部',lable:'全部',}]
          pagination.value.current = 1
          pagination.value.pageSize = 100
          FillSelect()
          data1.value = []
          Record_data1 = []
          let cuIDcutype = SjKeysl.getcuIDcutype;
          if(props.JKSJ_Data && props.JKSJ_Data.length > 0){
            message.loading({content:'数据查询中。。。。。。',key:'1'})
            SelectCUvalue.value = props.JKSJ_Data[0].CUID
            ChangeSelectCUvalue(SelectCUvalue.value)
            SelectDevalue.value = props.JKSJ_Data[0].DeviceID
            amcfgStore.GetBlockQuantityinfo(SelectCUvalue.value, SelectDevalue.value).then((res) => {
              FillTable(res) 
            }).catch((err)=>{
              ErrorHandle(err)
            })
          }else{
            message.loading({content:'数据查询中。。。。。。',key:'1'})
            if (cuIDcutype[1] == 'root') {
              SelectCUvalue.value = '全部'
              SelectDevalue.value = '全部'
              amcfgStore.GetBlockQuantityinfo('', '').then((res) => {
                FillTable(res) 
              }).catch((err)=>{
                ErrorHandle(err)
              })
            } else if (cuIDcutype[1] == 'unit') {
              SelectCUvalue.value = cuIDcutype[0] 
              SelectDevalue.value = '全部'
              ChangeSelectCUvalue(cuIDcutype[0])
              amcfgStore.GetBlockQuantityinfo(cuIDcutype[0], '').then((res) => {
                FillTable(res)
              }).catch((err)=>{
                ErrorHandle(err)
              })
            } else if (cuIDcutype[1] == 'device') {
              SelectCUvalue.value = cuIDcutype[2]
              ChangeSelectCUvalue(cuIDcutype[2])
              SelectDevalue.value = cuIDcutype[0]
              amcfgStore.GetBlockQuantityinfo(cuIDcutype[2], cuIDcutype[0]).then((res) => {
                FillTable(res)
              }).catch((err)=>{
                ErrorHandle(err)
              })
            }
          }
         
        }
      }
      //统计状态颜色
       //系统颜色监听
      let SystemColror = [] as any;
      const datacfgInstance = datacfgStore(); //实例化，获取颜色
      //颜色获取 setSystemConfigInfos
      let colorMap = null as any;//data3
      function CreatColorMap(){
        // datacfgInstance.getSystemConfigInfos.then((res)=>{
          SystemColror = datacfgInstance.getSystemConfigInfos.result.Colors;
          colorMap = { 
            '未知/无效': { background: SystemColror[0].TreeNodeStateColor },
            '屏蔽':{background: SystemColror[2].TreeNodeStateColor },
            '有效': {
                '正常': { background: SystemColror[1].TreeNodeStateColor},
                '提示告警/已确认': { background: SystemColror[3].TreeNodeStateColor},
                '次要告警/已确认': { background: SystemColror[4].TreeNodeStateColor},
                '主要告警/已确认': { background: SystemColror[5].TreeNodeStateColor},
                '紧急告警/已确认': { background: SystemColror[6].TreeNodeStateColor},
                '提示告警': { background: SystemColror[7].TreeNodeStateColor},
                '次要告警': { background: SystemColror[8].TreeNodeStateColor},
                '主要告警': { background: SystemColror[9].TreeNodeStateColor},
                '紧急告警': { background: SystemColror[10].TreeNodeStateColor},
            },
          };
        // })
     
      }
      //填充下拉选择框 更改CUID的时候 需要过滤设备下拉框
      function  FillSelect(){
        for(let i=0;i<amcfgStore.getCollectUnitInfo.length;i++){
          SelectCUoption.value.push(
            {
              value: (amcfgStore.getCollectUnitInfo[i] as any).CUID,
              label: `[${(amcfgStore.getCollectUnitInfo[i] as any).CUName}  (${(amcfgStore.getCollectUnitInfo[i] as any).CUID})]`,
            },
          )
          let device = (amcfgStore.getCollectUnitInfo[i] as any).children as any;
          for(let j=0;j<device.length;j++){
            RecordDeoption.push(
              {
                value: device[j].DeviceID,
                label: `[${device[j].DeviceName}  (${device[j].DeviceID})]`,
                CUID:amcfgStore.getCollectUnitInfo[i].CUID
              },
            )
          }
        }
        SelectDeoption.value = RecordDeoption
      }
      //填充表格
      let Record_data1 = [] as any;
      async function FillTable(quantityData){
          await CreatColorMap()
          await CountVideoQID()
          const QuantityTypeMap = {
          DO: '遥控',
          AO: '遥调',
          AI: '遥测',
          DI: '遥信',
        };
        const QuantityAlarmEnableMap = {
          true: '否',
          false: '是',
        };
        const QuantityAlarmAckFlagMap = {
          true: '是',
          false: '否',
        };
        const QuantityStateMap = {
          CRITICAL: '紧急告警',
          MAJOR: '主要告警',
          MINOR: '次要告警',
          HINT: '提示告警',
          CLEAR: '正常',
          UNKNOWN:'未知',
        };
        let quantityids = [] as any;
        if(quantityData.length > 0){
          message.success({content:"查询成功",key:'1'})
          for (let i = 0; i < quantityData.length; i++) {
            const item = quantityData[i];
            const quantitytype = QuantityTypeMap[item.QuantityType];
            const quantityalarmenable = QuantityAlarmEnableMap[item.QuantityAlarmEnable];
            const quantityalarmackflag = QuantityAlarmAckFlagMap[item.QuantityAlarmAckFlag];
            const quantitystate = QuantityStateMap[item.QuantityState];
            quantityids.push(item.QuantityID)
            Record_data1.push({
              QuantityLocationDescription: item.QuantityLocationDescription,
              QuantityID: item.QuantityID,
              QuantityName:`${item.QuantityLocationDescription}[${item.QuantityName}]`,
              QuantityType: quantitytype,
              QuantityAlarmEnable: quantityalarmenable,
              QuantityAlarmAckFlag: quantityalarmackflag,
              QuantityAlarmAckInfo: item.QuantityAlarmAckInfo,
              QuantityAlarmAckTime:  DelMilliseconds(item.QuantityAlarmAckTime),
              QuantityAlarmClearTime: DelMilliseconds(item.QuantityAlarmClearTime),
              QuantityAlarmTime: DelMilliseconds(item.QuantityAlarmTime),
              QuantityState: quantitystate,
              QuantityStateString: (quantityalarmackflag == '否')?item.QuantityStateString:quantityalarmackflag+'/已确认',
              QuantityDescription: item.QuantityDescription,
              key:uuidv4(),

              CUID: item.CUID,
              DeviceID: item.DeviceID,
              QuantityUnit: item.QuantityUnit,
              UpValue: item.UpValue,
              UpReconverValue: item.UpReconverValue,
              UpAlarmLevel: item.UpAlarmLevel == "CLEAR"?'':item.UpAlarmLevel,
              Up2Value: item.Up2Value,
              Up2ReconverValue: item.Up2ReconverValue,
              Up2AlarmLevel: item.Up2AlarmLevel == "CLEAR"?'':item.Up2AlarmLevel,
              LowValue: item.LowValue,
              LowReconverValue: item.LowReconverValue,
              LowAlarmLevel: item.LowAlarmLevel == "CLEAR"?'':item.LowAlarmLevel,
              Low2Value: item.Low2Value,
              Low2ReconverValue: item.Low2ReconverValue,
              Low2AlarmLevel: item.Low2AlarmLevel == "CLEAR"?'':item.Low2AlarmLevel,

              AlertTriger: item.AlertTrigger,
              AlertLevel: item.AlertLevel == "CLEAR"?'':item.AlertLevel,
              Alert0Show: item.Alert0Show,
              Alert1Show: item.Alert1Show,
              QuantityAlarmUUID: item.QuantityAlarmUUID,
            });
            
            if(i == quantityData.length - 1){
              
              Realdatainfo({QuantityIDs:quantityids})
            }
          }
        }else{
          message.info({content:'查询结果为空',key:'1'})
        }
        
        
      }
      function Realdatainfo(parpm) {
        const QuantityValidMap = {
          true: '有效',
          false: '无效',
        };
        const QuantityAlarmAckFlagMap = {
          true: '是',
          false: '否', 
        };
        amcfgStore.GetRealDataInfo(parpm).then(async  (res) => {
          for (let i = 0; i < res?.result.length; i++) {
            for(let j=0;j<Record_data1.length;j++){
              if(Record_data1[j].QuantityID == res?.result[i].QuantityID){
                if(Record_data1[j].QuantityType === '遥测' || Record_data1[j].QuantityType === "遥调"){
                  Record_data1[j].QuantityValue = ((QuantityValidMap[res?.result[i].QuantityValid] == "有效")?res?.result[i].QuantityValue +Record_data1[j].QuantityUnit:"无效");
                  Record_data1[j].NodesValue = ((QuantityValidMap[res?.result[i].QuantityValid] == "有效")?res?.result[i].QuantityValue:"无效");
                }else{
                  Record_data1[j].NodesValue =( (QuantityValidMap[res?.result[i].QuantityValid] == "有效")?res?.result[i].QuantityValue:"无效");
                  Record_data1[j].QuantityValue =( (QuantityValidMap[res?.result[i].QuantityValid] == "有效")?res?.result[i].QuantityValueString:"无效");
                }
                Record_data1[j].QuantityValid = QuantityValidMap[res?.result[i].QuantityValid];
                Record_data1[j].QuantityValueTime = DelMilliseconds(res?.result[i].QuantityValueTime); 
                Record_data1[j].QuantityAlarmAckFlag = QuantityAlarmAckFlagMap[res?.result[i].QuantityAlarmAckFlag];
                Record_data1[j].QuantityState = res?.result[i].QuantityState;
                if(res?.result[i].QuantityValid){
                  (Record_data1[j]).QuantityStateString = (res?.result[i].QuantityAlarmAckFlag !== true)?res?.result[i].QuantityStateString:res?.result[i].QuantityStateString +'/已确认';
                }else{
                  (Record_data1[j]).QuantityStateString = '无效'
                }
                Record_data1[j].QuantityAlarmAckTime =  DelMilliseconds(res?.result[i].QuantityAlarmAckTime);
                Record_data1[j].QuantityAlarmAckInfo =  res?.result[i].QuantityAlarmAckInfo;
                //Record_data1[j].ISRelate = (Record_DeviceYQID.length > 0)?Record_DeviceYQID.includes(Record_data1[j].QuantityID)?"是":"否":"否",
                Record_data1[j].ISVideo = (VideoQID.includes(Record_data1[j].QuantityID)?'有':'无')//VideoQID
              }
            }
           if(i === res?.result.length - 1){
              data1.value = Record_data1
              setTimeout(()=>{
                GetGuanlianID()
              },1000)
           }
          } 
        }).catch((err) => {
          ErrorHandle(err)
        });
      }
      function CountVideoQID(){
        VideoQID = []
        let YZDRelateQuantitys = cameraStore.GetYZDRelateQuantitys;
        YZDRelateQuantitys.forEach(item => {
          item.CUQuantityRelationInfos.forEach((CUitem)=>{
            VideoQID.push(CUitem.CUQuantityID)
          })
        });
      }
      function GetGuanlianID(){
        Record_DeviceYQID = [];
        TreeMenuRouteStore.GetDeviceRelateQuantitys(localStorage.getItem('DataSetID'),'').then((res)=>{
          if(res.result.length > 0){
            let result = res.result;
            for(let i=0;i<result.length;i++){
              for(let j=0;j<result[i].CUQuantityIDs.length;j++){
                Record_DeviceYQID.push(
                  result[i].CUQuantityIDs[j].QuantityID
                )
              }
              if(i == result.length - 1){
                for(let m=0;m<data1.value.length;m++){
                  data1.value[m].ISRelate = (Record_DeviceYQID.length > 0)?Record_DeviceYQID.includes(data1.value[m].QuantityID)?"是":"否":"否"
                }
              }
            }
          }
        }).catch((err)=>{
          ErrorHandle(err)
        })
        
      }
      function handleResizeColumn(w, col) {
        col.width = w;
      }
      //表格颜色填充 Table1
      const customRowTable1 = computed(()=>(record)=>{
        if(!record.QuantityValid || colorMap == null) return;
        let backgroundvalue ='white';
         if (record.QuantityValid && record.QuantityValid != '无效') {
          if(record.QuantityAlarmEnable.trim() == "是"){
            backgroundvalue = colorMap['屏蔽'].background;
          }else{
            const { background, color } = record.QuantityValid.indexOf('无效') != -1? colorMap['未知/无效']: colorMap['有效'][record.QuantityStateString];
            backgroundvalue = background;
          }
        }else{
          backgroundvalue = colorMap['未知/无效'].background;
        }
        return {
          style: {
            color: backgroundvalue,
          },
          onContextmenu: (event) => {
          
          },
          onClick: () => {
          
          },
        };
      })
      function ChangeSelectCUvalue(e){
        SelectDeoption.value = RecordDeoption.filter((item)=>item.CUID == e)
        SelectDeoption.value.unshift({value:'全部',lable:'全部',})
        SelectDevalue.value = '全部'
      }
      function getclick(){
        message.loading({content:'数据查询中。。。。。。',key:'1'})
        Record_data1 = []
        data1.value = []
        pagination.value.current = 1
        pagination.value.pageSize = 100
        if (Apitimer) clearTimeout(Apitimer)
        Apitimer = setTimeout(()=>{
          if(SelectCUvalue.value == '全部' && SelectDevalue.value == '全部'){
            amcfgStore.GetBlockQuantityinfo('', '').then((res) => {
              FillTable(res)
            }).catch((err)=>{
              ErrorHandle(err)
            })
          }else if(SelectCUvalue.value !== '全部' && SelectDevalue.value == '全部'){
            amcfgStore.GetBlockQuantityinfo(SelectCUvalue.value, '').then((res) => {
              FillTable(res)
            }).catch((err)=>{
              ErrorHandle(err)
            })
          }else if(SelectCUvalue.value !== '全部' && SelectDevalue.value !== '全部'){
            amcfgStore.GetBlockQuantityinfo(SelectCUvalue.value, SelectDevalue.value).then((res) => {
              FillTable(res)
            }).catch((err)=>{
              ErrorHandle(err)
            })
          }
        },1000)
        
      }
      return {
        getclick,
        register,
        handleShow,
        closeModal,
        columns1,
        data1,
        pagination,
        handleResizeColumn,
        handleChange,
        customRowTable1,
        SelectCUvalue,
        SelectCUoption,
        SelectDevalue,
        SelectDeoption,
        ChangeSelectCUvalue,
      };
    },
  });
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="屏蔽量信息"
    @visible-change="handleShow"
    width="85%"
    :minHeight="720"
    wrapClassName="DefaultModal" 
    :centered="true"
    :canFullscreen="false"
  >
    <div style="width:100%;height:720px">
      <div style="width:100%;height:50px;display:flex;align-items: center;">
        <div style="margin-left:2%">采集单元ID：</div>
        <a-select 
          ref="select"
          v-model:value="SelectCUvalue"
          style="width:270px"
          :options="SelectCUoption"
          @change="ChangeSelectCUvalue"
        />
        <div style="margin-left:2%">设备ID：</div>
        <a-select
          ref="select"
          v-model:value="SelectDevalue"
          style="width:320px"
          :options="SelectDeoption"
        />
        <a-button type="primary" @click="getclick()">查询</a-button>
      </div>
      <div class="DefaultTable" style="width:100%;height:670px">
          <a-table
            :columns="columns1"
            :data-source="data1"
            :scroll="{ x: '100%', y: 580}"
            :pagination="pagination"
            size="small"
            bordered
            @resizeColumn="handleResizeColumn"
            @change="handleChange"
            :customRow="customRowTable1"
          >
          </a-table>
      </div>
    </div>
    <template v-slot:footer>
      <a-button type="error" @click="closeModal()">关闭</a-button>
    </template>
  </BasicModal>
</template>

<style scoped></style>
