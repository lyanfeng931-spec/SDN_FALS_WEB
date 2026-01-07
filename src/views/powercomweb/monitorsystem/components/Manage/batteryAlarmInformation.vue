<template>
  <a-card :bordered="false" class="wk_BCCAlarmInfo" >
    <a-table
      :bordered="false"
      :columns="columns4"
      :data-source="data4"
      :scroll="{ x: 1400, y: 700 }"
      :pagination="pagination"
      class="wk_BCCAlarmInfoTable"
      @change="handlePageChange"
    />
  </a-card>
</template>
<script lang="ts">
  import { defineComponent, ref, h, VNode,onMounted } from 'vue';
  import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
  import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg';
  export default defineComponent({//根据设备ID查找当前
    props:['CurrentID'],
    setup(props) {
      const TreeMenuRouteStore = getTreeMenuRouteStore();
      const datacfgInstance = datacfgStore();
      let SystemColror = [] as any;
      let AllAlarmlist = []  as any;
      let Alarmlist = [] as any;
      if(datacfgInstance.getSystemConfigInfos == ''){//颜色获取
        datacfgInstance.createSystemConfigInfos().then(() => {
          datacfgInstance.getSystemConfigInfos.then((res)=>{
            SystemColror = res.result.Colors
          })
        });
      }else{
        datacfgInstance.getSystemConfigInfos.then((res)=>{
          SystemColror = res.result.Colors
        }) 
      }
     
      TreeMenuRouteStore.$onAction(({ name, args }) => {//告警监听
        if (name == 'setAlarmlist' && args.length == 1) {
          setTimeout(() => {
            ChaZhaoAlarmList()
          }, 10);
        }
      });
      function colorReverse(OldColorValue) {
        OldColorValue = '0x' + OldColorValue.replace(/#/g, '');
        var str = '000000' + (0xffffff - OldColorValue).toString(16);
        return '#' + str.substring(str.length - 6, str.length);
      }
      const data4 = ref([]) as any;
      const columns4 = ref([
       {
          title: '序号',
          dataIndex: 'QAlarmIndex',
          key: 'QAlarmIndex',
          align: 'center',
          width: 30,
          resizable: true,
          minWidth: 10,
          maxWidth: 100,
          customRender: (text) => {
            return `${(current - 1) * pageSize + text.index + 1}`;
          },
        },
        {
          title: '告警状态',
          dataIndex: 'QAlarmState',
          key: 'QAlarmState',
          width:50,
          ellipsis: true,
          resizable: true,
          minWidth: 10,
          maxWidth: 100,
          align: 'center',
          sorter: (a, b) => a.QAlarmState - b.QAlarmState,
          customRender: function ({ text,record }){ 
            let alarmlevel;
            let FinallColor = null as any;
            let BackGroundColor = null as any;
            let mapColor = [] as any;
            mapColor = SystemColror;
            if (text == 'nsUnknown') {
              alarmlevel = '未知';
              if(mapColor.length > 0 && mapColor[0].TreeNodeStateColor != undefined){
                FinallColor = mapColor[0].TreeNodeStateColor;
                BackGroundColor = colorReverse(mapColor[0].TreeNodeStateColor)
              }else{
                FinallColor = '#ffffff'
              }
            } else if (text == 'nsNormal') {
              alarmlevel = '正常';
              if(mapColor.length > 0 && mapColor[1].TreeNodeStateColor != undefined){
                FinallColor = mapColor[1].TreeNodeStateColor;
                BackGroundColor = colorReverse(mapColor[1].TreeNodeStateColor)
              }else{
                FinallColor = '#ffffff'
              }
            } else if (text == 'nsHintAck') {
              alarmlevel = '提示告警已确认';
              if(mapColor.length > 0 && mapColor[2].TreeNodeStateColor != undefined){
                FinallColor = mapColor[2].TreeNodeStateColor;
                BackGroundColor = colorReverse(mapColor[2].TreeNodeStateColor)
              }else{
                FinallColor = '#ffffff'
              }
            } else if (text == 'nsMinorAck') {
              alarmlevel = '次要告警已确认';
              if(mapColor.length > 0 && mapColor[3].TreeNodeStateColor != undefined){
                FinallColor = mapColor[3].TreeNodeStateColor;
                BackGroundColor = colorReverse(mapColor[3].TreeNodeStateColor)
              }else{
                FinallColor = '#ffffff'
              }
            } else if (text == "nsMajorAck") {
              alarmlevel = '主要告警已确认';
              if(mapColor.length > 0 && mapColor[4].TreeNodeStateColor != undefined){
                FinallColor = mapColor[4].TreeNodeStateColor;
                BackGroundColor = colorReverse(mapColor[4].TreeNodeStateColor)
              }else{
                FinallColor = '#ffffff'
              }
            } else if (text == 'nsCriticalAck') {
              alarmlevel = '紧急告警已确认';
              if(mapColor.length > 0 && mapColor[5].TreeNodeStateColor != undefined){
                FinallColor = mapColor[5].TreeNodeStateColor;
                BackGroundColor = colorReverse(mapColor[5].TreeNodeStateColor)
              }else{
                FinallColor = '#ffffff'
              }
            }else if (text == 'nsHint') {
              alarmlevel = '提示告警';
              if(mapColor.length > 0 && mapColor[6].TreeNodeStateColor != undefined){
                FinallColor = mapColor[6].TreeNodeStateColor;
                BackGroundColor = colorReverse(mapColor[6].TreeNodeStateColor)
              }else{
                FinallColor = '#ffffff'
              }
            } else if (text == 'nsMinor') {
              alarmlevel = '次要告警';
              if(mapColor.length > 0 && mapColor[7].TreeNodeStateColor != undefined){
                FinallColor = mapColor[7].TreeNodeStateColor;
                BackGroundColor = colorReverse(mapColor[7].TreeNodeStateColor)
              }else{
                FinallColor = '#ffffff'
              }
            } else if (text == 'nsMajor') {
              alarmlevel = '主要告警';
              if(mapColor.length > 0 && mapColor[8].TreeNodeStateColor != undefined){
                FinallColor = mapColor[8].TreeNodeStateColor;
                BackGroundColor = colorReverse(mapColor[8].TreeNodeStateColor)
              }else{
                FinallColor = '#ffffff'
              }
            } else if (text == 'nsCritical') {
              alarmlevel = '紧急告警';
              if(mapColor.length > 0 && mapColor[9].TreeNodeStateColor != undefined){
                FinallColor = mapColor[9].TreeNodeStateColor;
                BackGroundColor = colorReverse(mapColor[9].TreeNodeStateColor)
              }else{
                FinallColor = '#ffffff'
              }
            }
            return h(
              'div',{
                class: 'MapQAlarmState',
                style:{
                  color:BackGroundColor,
                  backgroundColor:FinallColor
                  }
                },[
               
                // h('img', {
                //   src: BackImage(record.QAlarmLevel),
                //   style: {
                //   //  marginTop: '-25%',
                //    marginLeft:'10%'
                //   },
                
                // }),
                // h('div',{
                //   style:{
                //     width:'50px',
                //     marginLeft:'25%',
                //     marginTop:"-23%"
                //   }
                // },
                 alarmlevel,
                //),
              ]
              
            );
          },
          sortDirections: ["descend", "ascend","descend"],

        },
        {
          title: '告警原因',
          dataIndex: 'QuantityAlarmReason',
          key: 'QuantityAlarmReason',
          width:50,
          minWidth: 10,
          maxWidth: 120,
          ellipsis: true,
          align: 'center',
        },
        {
          title: '告警时间',
          dataIndex: 'AlarmTime',
          key: 'AlarmTime',
          width:100,
          resizable: true,
          minWidth: 10,
          maxWidth: 100,
          ellipsis: true,
          align: 'center',
          sorter: {
            compare: (a, b) => a.AlarmTime.localeCompare(b.AlarmTime),
            multiple: 3,
          },
          sortDirections: ["descend", "ascend","descend"],
          defaultSortOrder:'descend',
        },
        {
          title: '告警名称',
          dataIndex: 'AlarmName',
          key: 'AlarmName',
          width: 140,
          resizable: true,
          minWidth: 10,
          maxWidth: 180,
          ellipsis: true,
          align: 'center',
          sorter: (a, b) => a.AlarmName.localeCompare(b.AlarmName),
          sortDirections: ["descend", "ascend","descend"],
        },
        {
          title: '告警值',
          dataIndex: 'AlarmValue',
          key: 'AlarmValue',
          width:30,
          resizable: true,
          minWidth: 10,
          maxWidth: 100,
          ellipsis: true,
          align: 'center',
          
        },
        {
          title: '确认时间',
          dataIndex: 'QuantityAlarmAckTime',
          key: 'QuantityAlarmAckTime',
          width:100,
          resizable: true,
          minWidth: 50,
          maxWidth: 130,
          ellipsis: true,
          align: 'center',
        },
        {
          title: '确认信息',
          dataIndex: 'QuantityAlarmAckInfo',
          key: 'QuantityAlarmAckInfo',
          width:100,
          resizable: true,
          minWidth: 50,
          maxWidth: 130,
          ellipsis: true,
          align: 'center',
        },
        {
          title: 'ID',
          dataIndex: 'ID',
          key: 'ID',
          width:0.5,
          minWidth: 10,
          maxWidth: 100,
          ellipsis: true,
          align: 'center',
        },
       
      ]);
  
      onMounted(()=>{
        setTimeout(()=>{
          ChaZhaoAlarmList()
        },10)
        
      })
      //筛选告警
      function ChaZhaoAlarmList(){
        AllAlarmlist = TreeMenuRouteStore.getalarmList;
        if(AllAlarmlist.length > 0){
          if(props.CurrentID != ''){
            Alarmlist = AllAlarmlist.filter(
              (item)=> item.deviceId == props.CurrentID
            )
          }else{
            Alarmlist = AllAlarmlist
          }
        }
        //填充表格
        FillTableData(Alarmlist)
      }
      function FillTableData(Alarmlist){
        data4.value = [];
        if(Alarmlist.length > 0){
          for(let i=0;i<Alarmlist.length;i++){
            data4.value.push(
              {
                QAlarmIndex:i+1,
                QAlarmState:Alarmlist[i].QuantityState,
                AlarmTime:Alarmlist[i].QuantityAlarmTime,
                AlarmName:Alarmlist[i].QuantityName,
                AlarmValue:Alarmlist[i].QuantityValue,
                QuantityAlarmReason:Alarmlist[i].QuantityAlarmReason,
                AckTime:(Alarmlist[i].QuantityAlarmAckTime== "")?'未确认':'已确认',
                ID:Alarmlist[i].QuantityID,
                key:i+1
              }
            )
            if( i==Alarmlist.length - 1){
              if(localStorage.getItem('IsAL') != undefined || localStorage.getItem('IsAL') != ''){
                if(localStorage.getItem('IsAL') == '紧急'){
                  data4.value = data4.value.filter((item)=> item.QAlarmState == 'nsCritical' || item.QAlarmState == 'nsCriticalAck')
                }else if(localStorage.getItem('IsAL') == '主要'){
                  data4.value = data4.value.filter(
                  
                    (item)=> item.QAlarmState == 'nsCritical' 
                    || item.QAlarmState == 'nsCriticalAck'
                    || item.QAlarmState == 'nsMajorAck'
                    || item.QAlarmState == 'nsMajor'
                    
                  )
                }else if(localStorage.getItem('IsAL') == '次要'){
                   data4.value = data4.value.filter(
                    (item)=> item.QAlarmState == 'nsCritical' 
                    || item.QAlarmState == 'nsCriticalAck'
                    || item.QAlarmState == 'nsMajorAck'
                    || item.QAlarmState == 'nsMajor'
                    || item.QAlarmState == 'nsMinor'
                    || item.QAlarmState == 'nsMinorAck'
                    
                  )
                }else if(localStorage.getItem('IsAL') == '提示'){
                   data4.value = data4.value.filter(
                    (item)=> item.QAlarmState == 'nsCritical' 
                    || item.QAlarmState == 'nsCriticalAck'
                    || item.QAlarmState == 'nsMajorAck'
                    || item.QAlarmState == 'nsMajor'
                    || item.QAlarmState == 'nsMinor'
                    || item.QAlarmState == 'nsMinorAck'
                    || item.QAlarmState == 'nsHintAck'
                    || item.QAlarmState == 'nsHint'
                    
                  )
                }
              }
            }
          }
        }
      }
      let current = 1;
      let pageSize = 20;
      function handlePageChange(pagination) {
        // function handlePageChange(pagination, filters, sorter) {
        // console.log('当前页码:', pagination.current);
        // console.log('每页数据量:', pagination.pageSize);
        // console.log('筛选条件:', filters);
        // console.log('排序条件:', sorter);
        current = pagination.current;
        pageSize = pagination.pageSize;
      }

      return {
        data4,
        columns4,
        pagination: {
          defaultPageSize: 20,
          pageSizeOptions: ['20', '50', '75', '100'],
        },
        handlePageChange,
      };
    },
  });
</script>
<style scoped>

</style>
