<template>
  <div class="HRBaseinfo DefaultTable">
    <div class="HRBaseinfoDiv4">
         <div class="HRBaseinfoDiv4Content1">
            <div class="HRBaseinfoDiv4Content1Tittle" >
                电池信息
            </div>
            <div class="HRBaseinfoDiv4Content1Table" >
              <a-table
                :columns="TableColumn"
                :dataSource="TableData"
                :pagination="false"
                :row-selection="rowSelection"
                size="small"
                :bordered="false"
                :showHeader="false"
              > 
              <template #bodyCell="{ column,record }">
                <template v-if="column.dataIndex=== 'name'">
                   <div style="font-size: 16px;">{{record.name}}</div>
                </template>
                <template v-if="column.dataIndex=== 'value'">
                   <a-tooltip  :title="record.value">
                      <div class="custom-cell">{{record.value}}</div>
                  </a-tooltip>
                </template>
                <template v-if="column.dataIndex=== 'name1'">
                   <div style="font-size: 16px;">{{record.name1}}</div>
                </template>
                <template v-if="column.dataIndex=== 'value1'">
                   <a-tooltip  :title="record.value1">
                      <div class="custom-cell">{{record.value1}}</div>
                  </a-tooltip>
                </template>
                <template v-if="column.dataIndex=== 'name2'">
                   <div style="font-size: 16px;">{{record.name2}}</div>
                </template>
                <template v-if="column.dataIndex=== 'value2'">
                  <a-tooltip  :title="record.value2">
                    <div class="custom-cell">{{record.value2}}</div>
                  </a-tooltip>
                </template>
                <template v-if="column.dataIndex=== 'name3'">
                  <div style="font-size: 16px;">{{record.name3}}</div>
                </template>
                <template v-if="column.dataIndex=== 'value3'">
                  <a-tooltip  :title="record.value3">
                      <div class="custom-cell">{{record.value3}}</div>
                  </a-tooltip>
                </template>
              </template>
              </a-table>
            </div>
         </div>
          <div class="HRBaseinfoDiv4Content2">
            <div class="HRBaseinfoDiv4Content2Tittle" style="width:10%;color: rgb(0, 145, 234);font-size: 16px;height: 26%;font-weight: bold">
                放电条件
            </div>
            <div class="HRBaseinfoDiv4Content2Table" style="width:90%;color: rgb(0, 145, 234);font-size: 16px;">
              <a-table
                :columns="TableColumn"
                :dataSource="TableData1"
                :pagination="false"
                :row-selection="rowSelection"
                size="small"
                :showHeader="false"
              > 
              <template #bodyCell="{ column,record }">
                <template v-if="column.dataIndex=== 'name'">
                   <div style="font-size: 16px;">{{record.name}}</div>
                </template>
                 <template v-if="column.dataIndex=== 'value'">
                   <a-tooltip  :title="record.value">
                      <div class="custom-cell">{{record.value}}</div>
                  </a-tooltip>
                </template>
                <template v-if="column.dataIndex=== 'name1'">
                   <div style="font-size: 16px;">{{record.name1}}</div>
                </template>
                 <template v-if="column.dataIndex=== 'value1'">
                  <a-tooltip  :title="record.value1">
                      <div class="custom-cell">{{record.value1}}</div>
                  </a-tooltip>
                </template>
                <template v-if="column.dataIndex=== 'name2'">
                   <div style="font-size: 16px;">{{record.name2}}</div>
                </template>
                 <template v-if="column.dataIndex=== 'value2'">
                  <a-tooltip  :title="record.value2">
                      <div class="custom-cell">{{record.value2}}</div>
                  </a-tooltip>
                </template>
                <template v-if="column.dataIndex=== 'name3'">
                  <div style="font-size: 16px;">{{record.name3}}</div>
                </template>
                 <template v-if="column.dataIndex=== 'value3'">
                   <a-tooltip  :title="record.value3">
                      <div class="custom-cell">{{record.value3}}</div>
                  </a-tooltip>
                </template>
              </template>
              </a-table>
            </div>
         </div>
          <div class="HRBaseinfoDiv4Content3">
             <div class="HRBaseinfoDiv4Content3Tittle" style="width:10%;color: rgb(0, 145, 234);font-size: 16px;height: 26%;font-weight: bold">
                放电信息
            </div>
            <div class="HRBaseinfoDiv4Content3Table" style="width:90%;color: rgb(0, 145, 234);font-size: 16px;">
              <a-table
                :columns="TableColumn"
                :dataSource="TableData2"
                :pagination="false"
                :row-selection="rowSelection"
                size="small"
                :showHeader="false"
              > 
              <template #bodyCell="{ column,record }">
                <template v-if="column.dataIndex=== 'name'">
                   <div style="font-size: 16px;">{{record.name}}</div>
                </template>
                 <template v-if="column.dataIndex=== 'value'">
                   <a-tooltip  :title="record.value">
                      <div class="custom-cell">{{record.value}}</div>
                  </a-tooltip>
                </template>
                <template v-if="column.dataIndex=== 'name1'">
                   <div style="font-size: 16px;">{{record.name1}}</div>
                </template>
                 <template v-if="column.dataIndex=== 'value1'">
                   <a-tooltip  :title="record.value1">
                      <div class="custom-cell">{{record.value1}}</div>
                  </a-tooltip>
                </template>
                <template v-if="column.dataIndex=== 'name2'">
                   <div style="font-size: 16px;">{{record.name2}}</div>
                </template>
                 <template v-if="column.dataIndex=== 'value2'">
                   <a-tooltip  :title="record.value2">
                      <div class="custom-cell">{{record.value2}}</div>
                  </a-tooltip>
                </template>
                <template v-if="column.dataIndex=== 'value3'">
                  <a-tooltip  :title="record.value3">
                      <div class="custom-cell">{{record.value3}}</div>
                  </a-tooltip>
                </template>
              </template>
              </a-table>
            </div>
        
      </div>
    </div> 
       <!-- 设备信息 -->
    <div class="HRBaseinfoDiv3">
      <!-- <div class="HRBaseinfoDiv3Title" style="width:5%;margin-top:15%;white-space: nowrap;">
        <div style="margin-top:55%;margin-left:1%;font-size:15px;color:#0091ea">设备信息:</div>
      </div> -->
        <div class="HRBaseinfoDiv3Content1">
          <div style="white-space: nowrap;display:flex;width:25%;">
            <div style="margin-top:9%;margin-left:1%;font-size:16px">设备ID:</div>
            <div style="margin-top:9%;margin-left:5%;font-size: 16px;color: rgb(0, 145, 234);">{{DeviceID}}</div>
          </div>
          <div style="white-space: nowrap;display:flex;width:20%;">
            <div style="margin-top:12%;margin-left:1%;font-size:16px">组号:</div>
            <div style="margin-top:12%;margin-left:5%;font-size: 16px;color: rgb(0, 145, 234);">{{Group}}</div>
          </div>
          <!-- <div style="white-space: nowrap;display:flex;width:20%;">
            <div style="margin-top:12%;margin-left:1%;font-size:15px">电池容量(Ah):</div>
            <div style="margin-top:12%;margin-left:5%;font-size:15px;color: rgb(0, 145, 234);">{{BatCap}}</div>
          </div> -->
          <div style="white-space: nowrap;display:flex;width:20%;">
            <div style="margin-top:12%;margin-left:1%;font-size:16px">接触器内阻(mΩ):</div>
            <div style="margin-top:12%;margin-left:5%;font-size: 16px;color: rgb(0, 145, 234);">{{JCQR}}</div>
          </div>
          <div style="white-space: nowrap;display:flex;width:20%;">
            <div style="margin-top:12%;margin-left:1%;font-size: 16px;">二极管压降(V):</div>
            <div style="margin-top:12%;margin-left:5%;font-size: 16px;;color: rgb(0, 145, 234);">{{EJGV}}</div>
          </div>
        </div>
        <div class="HRBaseinfoDiv3Content2">
            <div ref="chartRef" style="width:100%;height:100%"></div>
        </div>
    </div>

     <!-- 结尾 -->
    
  </div>
</template>
<script lang="ts">
import { defineComponent,onMounted,ref,watch ,onBeforeUnmount,watchEffect,nextTick} from 'vue'
import * as echarts from 'echarts';
import { isArray } from '@/utils/is';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
export default defineComponent({
  props:['HRBGinfo','TZinfo'],//TZinfo 节点信息
  setup(props) {
    //表格数据定义
    const TableColumn = ref(
      [
        {
          title: "名称",
          dataIndex: "name",
          width:110,
          ellipsis: true,
          // align:"center"
        },
        {
          title: "值",
          dataIndex: "value",
          width:100,
          ellipsis: true,
          // align:"center"
        },
        {
          title: "名称",
          dataIndex: "name1",
          width:110,
          ellipsis: true,
          // align:"center"
        },
        {
          title: "值",
          dataIndex: "value1",
          width:100,
          ellipsis: true,
        },
        {
          title: "名称",
          dataIndex: "name2",
          width:110,
          ellipsis: true,
          // align:"center"
        },
        {
          title: "值",
          dataIndex: "value2",
          width:100,
          ellipsis: true,
          // align:"center"
        },
        {
          title: "名称",
          dataIndex: "name3",
          width:110,
          ellipsis: true,
          // align:"center"
        },
        {
          title: "值",
          dataIndex: "value3",
          width:100,
          ellipsis: true,
          // align:"center"
        },
      ]
    )
    const TableData = ref([]) as any;
    const TableData1= ref([]) as any;
    const TableData2 = ref([]) as any;
    //操作信息定义
    const EndTime = ref('') as any;
    const StopReason = ref('') as any;
    const CorporateName = ref('') as any;//分公司名称
    const BatteryGroupName = ref('') as any;//电池组名
    const BatteryGroupBrand = ref('') as any;//电池品牌
    const BatteryGroupModel = ref('') as any;//电池型号
    const BatteryGroupProductionDate = ref<Dayjs>() as any;//电池生产日期  value: dayjs('2015-01-01', 'YYYY-MM-DD')
    const BatteryNominalCapacity = ref('') as any;//标称容量
    const BatteryGroupCommissioningDate = ref<Dayjs>() as any;//投入使用日期
    const MaintenancePersonnel = ref('') as any;//维护人员
    const ContactPhoneNumber = ref('') as any;//联系电话
    const TestingCompany = ref('') as any;//测试单位
    const TestingTime = ref<Dayjs>() as any;//测试时间
    const BatteryCellVoltage = ref('') as any;//单体电压
    const BatteryDischargeRate = ref('') as any;//放电率
    const BatteryDuration = ref('') as any;//放电时长

    let RecordData = [] as any;
    let RecordData1 = [] as any;//电池信息
    let RecordData2 = [] as any;//放电条件

    const chartRef = ref(null) as any;
    //版本信息数据定义
    const Version = ref('') as any;
    const VStartTime = ref('') as any;
    const VStartType = ref('') as any;
    //设备信息数据定义
    const DeviceID = ref('') as any;
    const Group = ref('') as any;
    const BatCap = ref('') as any;
    const JCQR = ref('') as any;
    const EJGV = ref('') as any;
    //放电条件数据定义
    const FDTime = ref('') as any;
    const FDVolt = ref('') as any;
    const FDA = ref('') as any;
    const FDBV = ref('') as any;
    const FDCap = ref('') as any;
    const FDCap1 = ref('') as any;//放电条件的里面的放出容量
    let BatRdata = [] as any;
    let dataX = [] as any;
    let resizeObserver = null as any;
    let MaxY = 30;
    let chart = null as any;
    //台账信息数据定义
    const DeviceType = ref() as any;
    const DeviceCJ = ref() as any;
    const DeviceSYTime = ref() as any;
    //子设备类型数据定义
    const CDeviceColumn = ref(
    [  
      {
        title: "名称",
        dataIndex: "name",
        width:50,
        ellipsis: true,
        algin:'center',
      },
      {
        title: "类型",
        dataIndex: "type",
        width:50,
        ellipsis: true,
        algin:'center',
      },
      {
        title: "电压等级",
        dataIndex: "LevelV",
        width:50,
        ellipsis: true,
        algin:'center',
      },
      {
        title: "厂家",
        dataIndex: "CJ",
        width:50,
        ellipsis: true,
        algin:'center',
      },
      {
        title: "投运时间",
        dataIndex: "Time",
        width:50,
        ellipsis: true,
        algin:'center',
      },
      {
        title: "电池组号",
        dataIndex: "GroupIndex",
        width:50,
        ellipsis: true,
        algin:'center',
      }
      

    ]
    ) as any;
    const CdeviceTableData = ref([]) as any;
    onMounted(()=>{
      dataX = [];
      BatRdata = []
      nextTick(()=>{
        chart= echarts.init(chartRef.value)
      })
      window.addEventListener('resize', resizeChart);
      resizeObserver = new ResizeObserver(entries => {
        chart.resize();
      });
      // 开始观察
      resizeObserver.observe(chartRef.value);
    })
    onBeforeUnmount(() => {
      window.removeEventListener('resize', resizeChart);
      resizeObserver.disconnect();
      chart.clear()
    });
    function  resizeChart() {
      //let chart= echarts.init(chartRef.value);
      if (chart) {
        chart.resize();
      }
    }

    function reset() {
      BatteryGroupName.value = ''
      BatteryGroupBrand.value = ''
      BatteryGroupModel.value = ''
      BatteryNominalCapacity.value = ''
      BatteryCellVoltage.value = ''
      BatteryGroupProductionDate.value = ''
      BatteryGroupCommissioningDate.value = ''
      CorporateName.value = ''
      MaintenancePersonnel.value = ''
      ContactPhoneNumber.value = ''
      TestingCompany.value = ''
      FDCap.value = ''
      FDA.value = ''
      FDTime.value = ''
      FDVolt.value = ''
      FDBV.value = ''
      TestingTime.value = ''
      VStartTime.value = ''
      EndTime.value = ''
      BatteryDuration.value = ''
      FDCap1.value = ''
      VStartType.value = ''
      StopReason.value = ''
      BatteryDischargeRate.value = ''
    }
    watch(
      ()=>props.HRBGinfo,
      (newdata,oldata)=>{
        reset()
        setTimeout(()=>{
          RecordData = [];RecordData1 = [];RecordData2 = [];
          dataX = [];
          BatRdata = []
          FillHeaderInfo(newdata)
          CountTZinfo(props.TZinfo,newdata)
          EndTime.value =  newdata.Tail.EndTime;
          StopReason.value =  newdata.Tail.StopReason;
          RecordData.push(
            {Shuxing:'电池组名:',value:BatteryGroupName.value},
            {Shuxing:'电池品牌:',value:BatteryGroupBrand.value},
            {Shuxing:'电池型号:',value:BatteryGroupModel.value},
            {Shuxing:'标称容量(Ah):',value:BatteryNominalCapacity.value},
            {Shuxing:'单体电压(V):',value:BatteryCellVoltage.value.replace('V','')},
            {Shuxing:'电池生产日期:',value:BatteryGroupProductionDate.value},
            {Shuxing:'电池投入使用日期:',value:BatteryGroupCommissioningDate.value},
            {Shuxing:'分公司名称:',value:CorporateName.value},
            {Shuxing:'维护人员:',value:MaintenancePersonnel.value},
            {Shuxing:'联系电话:',value:ContactPhoneNumber.value},
            {Shuxing:'测试单位:',value:TestingCompany.value},
          )
          RecordData1.push(
            {Shuxing:'放出容量(Ah):',value:FDCap.value},
            {Shuxing:'放电电流(A):',value:FDA.value},
            {Shuxing:'放电时长(h):',value:FDTime.value},
            {Shuxing:'电池组终止电压(V):',value:FDVolt.value},
            {Shuxing:'单节终止电压(V):',value:FDBV.value},
          )
          RecordData2.push(
            {Shuxing:'测试日期:',value:TestingTime.value},
            {Shuxing:'放电开始时间:',value:VStartTime.value},
            {Shuxing:'放电结束时间(h):',value:EndTime.value},
            {Shuxing:'放电时长(hms):',value:BatteryDuration.value},
            {Shuxing:'放出容量(Ah):',value:FDCap1.value},
            {Shuxing:'放电启动方式:',value:VStartType.value},
            {Shuxing:'停止原因:',value:StopReason.value},
            {Shuxing:'放电率(h):',value:BatteryDischargeRate.value},
          )
          FillTable()
        },300)
      },
      {deep:true}
    )
    function BatREchart(data){
     let options = CreatChartOptions(data);
     //let chart= echarts.init(chartRef.value);
     chart.setOption(options,true,false)
    }
    function CreatChartOptions(data){
      let titleStyle = "#03C988"
      let lineStyle = '#00B8A9'
     
      return {
        animation: false,
        title:[
          {
            text: '放电前电池内阻(mΩ)',
            top:0,
            //left: 70,
            textStyle: {
              fontSize:16,
              color:titleStyle,
            },
          },
        ],
        tooltip: {
          trigger: 'item',
          textStyle: {
            fontSize:16,
          },
          //formatter: `{b}: {c}mΩ`,
          formatter: function(params) {
            return parseFloat(params.value).toFixed(3) +'mΩ';
          }
        },
        grid: {
          left: "2%",
          //top: "15%",
          bottom:'20%',
          width:'95%'
        },
        xAxis: getChartXAxis(lineStyle),
        yAxis: getChartYAxis(data,lineStyle),
        series:getChartSeries(data),
      };
    }
    function getChartXAxis(lineStyle){
      return {
        offset:9,
        axisTick: {
          show: false,

        },
        splitLine: {
          show: false,
        },
        splitArea: {
          show: false,
        },
        axisLine:{
          lineStyle:{
            color:lineStyle
          }
        },
        data:dataX,
        axisLabel: {
          interval: 0,
          fontSize:12,
          color:lineStyle,
          rotate: 0 // 禁用默认的刻度文本旋转
          //fontWeight: 100,
        },
      };
    }
    function getChartYAxis(data,lineStyle){
      return {
        max: Math.ceil(MaxY), // 设置 Y 轴的最大值
        min: 0,   // 设置 Y 轴的最小值
        minInterval:1,
        axisLabel: {
          fontSize:15,
          color:lineStyle,
        },
        splitLine: {
          show: false,
        },
        splitArea: {
          show: false,
        },
        //min: dataMinChart,
        axisLine: {
          show: true,
          lineStyle: {
            color:lineStyle,
          },
        },
        axisTick: {
          show: true,
        },
      };
    }
    function getChartSeries(data):any {
      return {
        type: 'bar',
        barWidth:15, //柱子宽度
        barGap: 5, //柱子之间间距
        barMinHeight: 3,
        itemStyle: {
          normal: {
            color: function (params) {
              //return '#00B8A9'
              if (params.dataIndex === indexOfMax(data)) {
                return  'red'; // 最大值柱子颜色为红色
              } else if (params.dataIndex === indexOfMin(data)) {
                return  '#00FF00'; // 最小值柱子颜色为绿色
              } else {
                return  '#00B8A9'; // 其他柱子颜色为蓝色
              }
            },
          },
        },
        label: {
          show: true,
          //rotate: 70,
          distance: 20,
          position: 'top',
          textStyle: {
            //color:'white',
            fontSize: 12,
            fontWeight: 'bold',
          },
          formatter: function(params) {
            //return parseFloat(params.value).toFixed(3);
            if (params.dataIndex === indexOfMax(data)) {
              return '{a|' + parseFloat(params.value).toFixed(3) + '}';
            } else if (params.dataIndex === indexOfMin(data)) {
              return '{b|' + parseFloat(params.value).toFixed(3) + '}';
            } else {
             return '{c|' + parseFloat(params.value).toFixed(3) + '}';
            }
           
          },
          rich: {
            a: {
              color: 'red', // 最大值标红色
              fontSize: 12,
              fontWeight: 'bold'
            },
            b: {
              color: '#00FF00', // 最小值标绿色
              fontSize: 12,
              fontWeight: '#00FF00'
            },
            c: {
              color: 'white', // 其他值标蓝色
              fontSize: 12,
              fontWeight: '#00B8A9'
            }
        }

        },
        data: data,
      };
    }
    //填充头信息
    function FillHeaderInfo(data){
      //TestingTime.value = dayjs(data.Header.StartTime, 'YYYY-MM-DD HH:mm:ss') //测试时间 dayjs(data.ExtraData.SubDevice[0].UpTime, 'YYYY-MM-DD') 
      Version.value = data.Header.Version
      VStartTime.value = data.Header.StartTime
      VStartType.value = data.Header.StartType
      TestingTime.value = data.Header.StartTime

      DeviceID.value = data.Header.DevInfo.DeviceID
      Group.value = data.Header.DevInfo.Group
      BatCap.value = parseFloat(data.Header.DevInfo.BatCap).toFixed(0) + 'Ah'
      JCQR.value = parseFloat(data.Header.DevInfo.JCQ_R).toFixed(3) + 'mΩ'
      EJGV.value = parseFloat(data.Header.DevInfo.EJG_V).toFixed(3) + 'V'
      BatRdata = data.Header.DevInfo.BatR
      MaxY = Math.max(...BatRdata);
      for(let i=0;i<BatRdata.length;i++){
        dataX.push(i+1)
      }
      BatREchart(BatRdata)
      // BatteryDuration.value = FDSC(data.Header.StartTime,data.Tail.EndTime)
      BatteryDuration.value = (data.Body[data.Body.length-1].Time != undefined && data.Body[data.Body.length-1].Time != '')?data.Body[data.Body.length-1].Time:FDSC(data.Header.StartTime,data.Tail.EndTime)
      FDTime.value = parseFloat(data.Header.HrCondition.Duration).toFixed(3)//FDSC(parseFloat(data.Header.HrCondition.Duration).toFixed(3))
      FDVolt.value = parseFloat(data.Header.HrCondition.Volt).toFixed(3)
      FDA.value =  parseFloat(data.Header.HrCondition.Current).toFixed(3)
      FDBV.value = parseFloat(data.Header.HrCondition.BatVolt).toFixed(3)
      FDCap.value = parseFloat(data.Header.HrCondition.Cap).toFixed(0)
      FDCap1.value = parseFloat(data.Body[data.Body.length - 1].DisChargeCap).toFixed(0)
    }
    //计算放电时长
    function FDSC(time1,time2){//返回的是小时
      let FinallTime = '';
      if(time1 == '' || time2 == ''){
        return FinallTime;
      }
      // const hours = Math.floor(decimalTime); // 获取整数部分作为小时
      // const minutesDecimal = (decimalTime - hours) * 60; // 取小时的小数部分，乘以 60 变为分钟
      // const minutes = Math.floor(minutesDecimal); // 获取整数部分作为分钟
      // const seconds = Math.floor((minutesDecimal - minutes) * 60); // 取分钟的小数部分，乘以 60 变为秒
      // return hours +'时' +minutes+'分钟'
      var startTime = new Date(time1); // 开始时间
      var endTime = new Date(time2); // 结束时间
      var diff = endTime.getTime() - startTime.getTime(); // 获取时间差（毫秒数）
      var hours = Math.floor(diff / (1000 * 60 * 60)); // 将毫秒数转换成小时数
      diff -= hours * (1000 * 60 * 60);
      var minutes = Math.floor(diff / (1000 * 60)); // 将毫秒数转换成分钟数
      diff -= minutes * (1000 * 60);
      var seconds = Math.floor(diff / 1000); // 将毫秒数转换成秒数
      if(hours == 0 && minutes == 0 && seconds == 0){
        return FinallTime;
      }else{
        return((hours == 0)?'':hours + '小时') + ((minutes == 0)?"":minutes + '分钟') + ((seconds == 0)?"":seconds + '秒')
      }
     
      
    }
    function CountTZinfo(data,hrddata=[]){//填充 电池信息  放电条件 放电信息
        CdeviceTableData.value = []
        // let defaultindex = 0;
        // if(Group.value == 2){
        //   defaultindex = 1
        // }else{
        //   defaultindex = 0
        // }
        if(data != undefined){//BatteryGroupName.value 
          data.ChildTreeNodeExInfos = data.children
          for(let i=0;i<data.ChildTreeNodeExInfos.length;i++){
            let Res = data.TreeNodeResData.EpolicyResourceinfo
            let Resourceinfo = data.ChildTreeNodeExInfos[i].TreeNodeResData.EpolicyResourceinfo
            if(Resourceinfo && Resourceinfo.DeviceBatteryGroup == Group.value){
              CorporateName.value = Res.HRCorporateName
              BatteryGroupName.value = data.ChildTreeNodeExInfos[i].TreeNodeName
              BatteryGroupBrand.value = Resourceinfo.DeviceBand
              BatteryGroupModel.value = Resourceinfo.DeviceModal
              BatteryGroupProductionDate.value = Resourceinfo.DeviceProductionDate
              BatteryGroupCommissioningDate.value = Resourceinfo.DeviceRunTime
              //BatteryNominalCapacity.value = Resourceinfo.DeviceBatteryCapacity BatCap = data.Header.DevInfo.BatCap
              BatteryNominalCapacity.value = hrddata?.Header?.DevInfo?.BatCap || Resourceinfo.DeviceBatteryCapacity
              BatteryCellVoltage.value = Resourceinfo.DeviceBatteryVlevel
              BatteryDischargeRate.value = Resourceinfo.DeviceBatteryDischargeRate
              MaintenancePersonnel.value = Res.HRMaintenancePersonnel
              ContactPhoneNumber.value = Res.HRContactPhoneNumber
              TestingCompany.value = Res.HRTestingCompany
              //TestingTime.value = Resourceinfo.HRTestingTime
              break;
            }
            
          }
     
        }
        let list = {
          CorporateName:CorporateName.value,
          BatteryGroupName:BatteryGroupName.value,
          BatteryGroupBrand:BatteryGroupBrand.value,
          BatteryGroupModel:BatteryGroupModel.value,
          BatteryGroupProductionDate:BatteryGroupProductionDate.value,
          BatteryGroupCommissioningDate:BatteryGroupCommissioningDate.value,
          BatteryNominalCapacity:BatteryNominalCapacity.value + 'Ah',
          BatteryCellVoltage:BatteryCellVoltage.value,
          BatteryDischargeRate:BatteryDischargeRate.value,
          MaintenancePersonnel:MaintenancePersonnel.value,
          ContactPhoneNumber:ContactPhoneNumber.value,
          TestingCompany:TestingCompany.value,
          TestingTime:TestingTime.value 
        }
       localStorage.setItem("ExcelInfo",JSON.stringify(list))
    }
    watchEffect(()=>{
       let list = {
        CorporateName:CorporateName.value,
        BatteryGroupName:BatteryGroupName.value,
        BatteryGroupBrand:BatteryGroupBrand.value,
        BatteryGroupModel:BatteryGroupModel.value,
        BatteryGroupProductionDate:BatteryGroupProductionDate.value,
        BatteryGroupCommissioningDate:BatteryGroupCommissioningDate.value,
        BatteryNominalCapacity:BatteryNominalCapacity.value + 'Ah',
        BatteryCellVoltage:BatteryCellVoltage.value,
        BatteryDischargeRate:BatteryDischargeRate.value,
        MaintenancePersonnel:MaintenancePersonnel.value,
        ContactPhoneNumber:ContactPhoneNumber.value,
        TestingCompany:TestingCompany.value,
        TestingTime:TestingTime.value
      }
      localStorage.setItem("ExcelInfo",JSON.stringify(list))
    })
    //填充表格数据
    function FillTable(){
      TableData.value = [];TableData1.value = [];TableData2.value = []
      const Finallresult = [] as any;
      const Finallresult1 = [] as any;
      const Finallresult2 = [] as any;
      for (let i = 0; i < RecordData.length; i += 4) {
        Finallresult.push(RecordData.slice(i, i + 4));
      }
      for (let i = 0; i < RecordData1.length; i += 3) {
        Finallresult1.push(RecordData1.slice(i, i + 3));
      }
       for (let i = 0; i < RecordData2.length; i += 4) {
        Finallresult2.push(RecordData2.slice(i, i + 4));
      }
      for(let i=0;i<Finallresult.length;i++){
        if(Finallresult[i].length > 0){
          TableData.value.push(
            {
              name:(Finallresult[i][0] != undefined)?Finallresult[i][0].Shuxing || '':"",
              value:(Finallresult[i][0] != undefined)?Finallresult[i][0].value || '':"",
              name1:(Finallresult[i][1] != undefined)?Finallresult[i][1].Shuxing || '':"",
              value1:(Finallresult[i][1] != undefined)?Finallresult[i][1].value || '':"",
              name2:(Finallresult[i][2] != undefined)?Finallresult[i][2].Shuxing || '':"",
              value2:(Finallresult[i][2] != undefined)?Finallresult[i][2].value || '':"",
              name3:(Finallresult[i][3] != undefined)?Finallresult[i][3].Shuxing || '':"",
              value3:(Finallresult[i][3] != undefined)?Finallresult[i][3].value || '':"",
            }
          )
        }
      }
      for(let i=0;i<Finallresult1.length;i++){
        if(Finallresult1[i].length > 0){
          TableData1.value.push(
            {
              name:(Finallresult1[i][0] != undefined)?Finallresult1[i][0].Shuxing || '':"",
              value:(Finallresult1[i][0] != undefined)?Finallresult1[i][0].value || '':"",
              name1:(Finallresult1[i][1] != undefined)?Finallresult1[i][1].Shuxing || '':"",
              value1:(Finallresult1[i][1] != undefined)?Finallresult1[i][1].value || '':"",
              name2:(Finallresult1[i][2] != undefined)?Finallresult1[i][2].Shuxing || '':"",
              value2:(Finallresult1[i][2] != undefined)?Finallresult1[i][2].value || '':"",
              name3:(Finallresult1[i][3] != undefined)?Finallresult1[i][3].Shuxing || '':"",
              value3:(Finallresult1[i][3] != undefined)?Finallresult1[i][3].value || '':"",
            }
          )
        }
      }
      for(let i=0;i<Finallresult2.length;i++){
        if(Finallresult2[i].length > 0){
          TableData2.value.push(
            {
              name:(Finallresult2[i][0] != undefined)?Finallresult2[i][0].Shuxing || '':"",
              value:(Finallresult2[i][0] != undefined)?Finallresult2[i][0].value || '':"",
              name1:(Finallresult2[i][1] != undefined)?Finallresult2[i][1].Shuxing || '':"",
              value1:(Finallresult2[i][1] != undefined)?Finallresult2[i][1].value || '':"",
              name2:(Finallresult2[i][2] != undefined)?Finallresult2[i][2].Shuxing || '':"",
              value2:(Finallresult2[i][2] != undefined)?Finallresult2[i][2].value || '':"",
              name3:(Finallresult2[i][3] != undefined)?Finallresult2[i][3].Shuxing || '':"",
              value3:(Finallresult2[i][3] != undefined)?Finallresult2[i][3].value || '':"",
            }
          )
        }
      }
    }
    //查找最大值和最小值索引
    function indexOfMax(arr) {
      if (arr.length === 0) {
          return -1;
      }
      var max = arr[0];
      var maxIndex = 0;
      for (var i = 1; i < arr.length; i++) {
          if (arr[i] > max) {
              maxIndex = i;
              max = arr[i];
          }
      }
      return maxIndex;
    }
    function indexOfMin(arr) {
      if (arr.length === 0) {
          return -1;
      }
      var min = arr[0];
      var minIndex = 0;
      for (var i = 1; i < arr.length; i++) {
          if (arr[i] < min) {
              minIndex = i;
              min = arr[i];
          }
      }
      return minIndex;
    }
    return{
      Version,
      VStartTime,
      VStartType,
      DeviceID,
      Group,
      BatCap,
      JCQR,
      EJGV,
      chartRef,
      FDTime,
      FDVolt,
      FDA,
      FDBV,
      FDCap,
      DeviceType,
      DeviceCJ,
      DeviceSYTime,
      CDeviceColumn,
      CdeviceTableData,
      CorporateName,
      BatteryGroupName,
      BatteryGroupBrand,
      BatteryGroupModel,
      BatteryGroupProductionDate,
      BatteryNominalCapacity,
      BatteryGroupCommissioningDate,
      MaintenancePersonnel,
      ContactPhoneNumber,
      TestingCompany,
      TestingTime,
      BatteryCellVoltage,
      BatteryDischargeRate,
      EndTime,
      StopReason,
      TableColumn,
      TableData,
      TableData1,
      TableData2
    }
  },
})
</script>
<style scoped>
.custom-cell {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: rgb(0, 145, 234);
  font-size: 16px;
}
.HRBaseinfo{
  width:100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.HRBaseinfoDiv4{
  width:100%;
  height:70%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

}
.HRBaseinfoDiv4Content1{
  width:100%;
  height:35%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.HRBaseinfoDiv4Content1Tittle{
  width:10%;
  color: rgb(0, 145, 234);
  font-size: 16px;
  height: 26%;
  font-weight: bold
}
.HRBaseinfoDiv4Content1Table{
  width:90%;
  color: rgb(0, 145, 234);
  font-size: 16px;
}
.HRBaseinfoDiv4Content2{
  width:100%;
  height:30%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.HRBaseinfoDiv4Content3{
  width:100%;
  height:30%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.HRBaseinfoDiv3{
  width:100%;
  height:30%;
  display: flex;
  flex-direction: column;
}
.HRBaseinfoDiv3Content1{
  width:100%;
  height:30%;
  display: flex;
}
.HRBaseinfoDiv3Content2{
  width:100%;
  height:70%;
  display: flex;
}
/* 隔行不同颜色 */
:deep(.HRBaseinfoDiv4Content1Table .ant-table-tbody>tr:nth-child(odd)>td ){
  background-color: rgba(0, 0, 0, 0) !important;
}

:deep(.HRBaseinfoDiv4Content1Table .ant-table-tbody>tr:nth-child(even)>td ){
  background-color: rgba(0, 0, 0, 0) !important;
}
:deep(.HRBaseinfoDiv4Content2Table .ant-table-tbody>tr:nth-child(odd)>td ){
  background-color: rgba(0, 0, 0, 0) !important;
}

:deep(.HRBaseinfoDiv4Content2Table .ant-table-tbody>tr:nth-child(even)>td ){
  background-color: rgba(0, 0, 0, 0) !important;
}
:deep(.HRBaseinfoDiv4Content3Table .ant-table-tbody>tr:nth-child(odd)>td ){
  background-color: rgba(0, 0, 0, 0) !important;
}

:deep(.HRBaseinfoDiv4Content3Table .ant-table-tbody>tr:nth-child(even)>td ){
  background-color: rgba(0, 0, 0, 0) !important;
}
</style>

