<template>
  <div class="OlogPart" ref="RefTable">
    <div class="OlogPart1">
      <div class="row-title">用户筛选</div>
      <div class="row-title-div">
        <a-table
          :columns="columnsUser"
          :dataSource="dataSourceUser"
          :pagination="false"
          :scroll="{ y: scrollY * 0.33}"
          :customRow="rowClick"
          :row-selection="rowSelection"
          :showHeader="false"
          class="DefaultTable"
          size="small"
        >
        </a-table>
      </div>
    </div>
    <div class="OlogPart2">
      <div class="row-title">时间筛选</div>
      <div class="row-title-div">
        <a-space style="margin-top:2%;margin-left:2%">
          <a-range-picker
            :value="timeValue"
            :show-time="{ format: 'YYYY-MM-DD HH:mm:ss' }"
            format="YYYY-MM-DD HH:mm:ss"
            :placeholder="['开始时间', '结束时间']"
            @ok="DateChange"
            class="alarmRangePicker"
          />
        </a-space>
        <div style="display:flex;margin-top:2%;margin-left:2%">
          <a-radio-group v-model:value="selectedradio" @click="RadioBtnClick" class="rangeButtongroup">
            <a-radio-button value="day" >当天</a-radio-button>
            <a-radio-button value="threeDays">三天</a-radio-button>
            <a-radio-button value="week" >一周</a-radio-button>
            <a-radio-button value="month" >一月</a-radio-button>
          </a-radio-group>
          <a-button type="primary" shape="round" size="normal" @click="ShaixuanCZ" style="margin-left:5%">查询</a-button>
        </div>
         
      </div>
    </div>
    <div class="OlogPart3">
      <div class="row-title">操作筛选</div>
      <!-- <div class="row-title-div"> -->
        <div class="OlogPart2Div2div2">

          <a-checkable-tag 
            :checked="item.ISchecked"  
            @click="TagClick(OprType[i])" 
            v-for="(item,i) in OprType"
            :key="item.key"
          >
          <span :title="item.name">{{item.name}}</span>
          </a-checkable-tag>
        </div>
      <!-- </div> -->
    </div>
    <div class="OlogPart4">
      <div class="row-title">服务筛选</div>
      <!-- <div class="row-title-div"> -->
        <div class="OlogPart2Div3div2">
          <a-checkable-tag 
            :checked="item.ISchecked"  
            @click="ServeTagClick(SType[i])" 
            v-for="(item,i) in SType"
            :key="item.key"
          >
          <span :title="item.name">{{item.name}}</span>
          </a-checkable-tag>
        </div>
      <!-- </div> -->
    </div>
  </div>
  <div class="OlogTable">
    <a-table
      :columns="operateTableColumn"
      :dataSource="operateTableData"
      :pagination="pagination1"
      @resizeColumn="handleResizeColumn"
      @change="handleChange1"
      :scroll="{ y: '78vh' }"
      class="DefaultTable"
      size="small"
    >
    </a-table>
  </div>
</template>
<script lang="ts">
import { defineComponent,ref, reactive, computed,onMounted,onBeforeUnmount,nextTick,watch} from 'vue'
import { UsersInfoStore } from '@/store/modules/usersManage';
import { Timeline, Tag, message } from "ant-design-vue";
import dayjs, { Dayjs } from 'dayjs';
import {DelMilliseconds,ErrorHandle} from '@/common/common'
import type { TableColumnsType } from 'ant-design-vue';
import { v4 as uuidv4 } from 'uuid';
export default defineComponent({
  components: {
    "a-timeline": Timeline,
    "a-tag": Tag,
  },
  setup() {
    const pagination1 = ref({
      current: 1,
      pageSize: 20,
      defaultPageSize: 20,
      pageSizeOptions: ['20', '50', '75', '100'],
      showSizeChanger:true,
    })
    let resizeObserver = null as any;
    const scrollY = ref(200)
    const RefTable = ref(null) as any;
    let RecordSType = [] as any;//记录服务类型 用于筛选
    const SType = ref([]) as any

    let RecordOprType = [] as any;//记录操做类型用于筛选
    const OprType = ref([]) as any;
    function handleChange1(p, filters, sorter) {//未确认量告警分页
      //pagination1.value.current = p.current;//当前也页码
      //pagination1.value.pageSize = p.pageSize;//当前一页显示的数量
      if(p.pageSize !== pagination1.value.pageSize){
        pagination1.value.current = 1;
      }else{
        pagination1.value.current = p.current;
      }
      pagination1.value.pageSize = p.pageSize

    }
    const operateTableColumn = ref<TableColumnsType>([
      {
        title: '序号',
        dataIndex: 'index',
        key: 'index',
        width:70,
        customRender: (record) => {
          if(pagination1.value.current > 1){
            return record.index + 1 +(pagination1.value.current -1) * (pagination1.value.pageSize)
          }else{
            return record.index + 1
          }
        },
        resizable: true,
        align:"left",
      },
      {
        title: '时间',
        dataIndex: 'time',
        key: 'time',
        sorter: {
          compare: (a, b) => a.time.localeCompare(b.time),
        },
        sortDirections: ["descend", "ascend","descend"],
        defaultSortOrder: 'descend',
        resizable: true,
        align:"left",
        width:150,
      },
      {
        title: '用户',
        dataIndex: 'UserName',
        key: 'UserName',
        width:100,
        sorter: {
          compare: (a, b) => a.UserName.localeCompare(b.UserName),
        },
        sortDirections: ["descend", "ascend","descend"],
        defaultSortOrder: 'descend',
        resizable: true,
        align:"left",
      },
      {
        title: '动作',
        dataIndex: 'operate',
        key: 'operate',
        width:150,
        sorter: {
          compare: (a, b) => a.operate.localeCompare(b.operate),
        },
        sortDirections: ["descend", "ascend","descend"],
        defaultSortOrder: 'descend',
        resizable: true,
        align:"left",
      },
      {
          title: '操作对象',
          dataIndex: 'LogType',
          key: 'LogType',
          width:150,
          sorter: {
            compare: (a, b) => a.LogType.localeCompare(b.LogType),
          },
          sortDirections: ["descend", "ascend","descend"],
          defaultSortOrder: 'descend',
          resizable: true,
          align:"left",
      },
      {
          title: '操作描述',
          dataIndex: 'OperateContent',
          key: 'OperateContent',
          ellipsis:true,
          sorter: {
            compare: (a, b) => a.OperateContent.localeCompare(b.OperateContent),
          },
          sortDirections: ["descend", "ascend","descend"],
          align:"left",
          defaultSortOrder: 'descend',
          resizable: true,
      },
      {
        title: '所属服务',
        dataIndex: 'ServerName',
        key: 'ServerName',
        width:200,
        sorter: {
          compare: (a, b) => a.ServerName.localeCompare(b.ServerName),
        },
        sortDirections: ["descend", "ascend","descend"],
        defaultSortOrder: 'descend',
        resizable: true,
        align:"left",

      },
    ]);
    const operateTableData = ref([]) as any;
    const selectedradio = ref('day');
    const state = reactive({
      selectedRowKeys: [],
    }) as any;
    const state1 = reactive({
      selectedRowKeys: [],
    }) as any;
    let RecordTable1 = null as any;
    
    const timeValue = ref() as any;
    let RecordTimeLineData = [] as any;
    const UserStore = UsersInfoStore();
    UserStore.$onAction(({ name, args })=>{//获取用户信息
      if(name == 'setUsers'){
        setTimeout(()=>{
          UsersInfo = UserStore.getUsers;
            setTimeout(()=>{
              if(CurrentUserQuanxian()){
                FillDataUser('U')
              }else{
                FillDataUser('')
              }
              
            },100)
        },100)
      }else if(name == 'setCurrentUserInfo'){
        setTimeout(()=>{
          // console.log(JSON.parse(localStorage.getItem('LoginUserInfo') as any),68)
          FillDataUser('')
        },100)
      }
    })
    let UsersInfo = [] as any
    const columnsUser = ref([
      {
        title: "用户",
        dataIndex: "user",
        width: "100%",
        //align:'center',
      }
    ])
    const dataSourceUser = ref([]) as any;
    const dataSourceLogType = ref([
        {
          key:0,
          type: "账户配置",
        },
        {
          key:1,
          type: "数据配置",
        },
        {
          key:2,
          type: "控制操作",
        },
        {
          key:3,
          type: "告警操作",
        },
        {
          key:4,
          type: "历史数据操作",
        },
        {
          key:5,
          type: "巡检操作",
        },
    ])
    const columnsLogType = ref([
      {
        title: "日志分类",
        dataIndex: "type",
        width: "100%",
      }
    ])
    onMounted(()=>{//先判断权限 (有权限还需要获取一下用户组信息  添加用户需要指定用户组)
      pagination1.value.current = 1
      pagination1.value.pageSize = 20
      resizeObserver = new ResizeObserver(entries => {
        const {width,height } = entries[0].contentRect;
        scrollY.value = height
      })
      resizeObserver.observe(RefTable.value); 
      InitConditions()
      if(CurrentUserQuanxian()){//有权限
        if(UserStore.getUsers.length == 0){
          UserStore.getAllUser();//调取用户信息接口
        }else{
          UsersInfo = UserStore.getUsers;
          setTimeout(()=>{
            FillDataUser('U')
          },100)
        }
      }else{//无权限
        UserStore.setCurrentUserInfo(JSON.parse(localStorage.getItem('LoginUserInfo') as any))
      } 
    })
    onBeforeUnmount(() => {
      clearTimeout(ApiTimer)
      resizeObserver.disconnect();
    });
   
   //初始化
    function InitConditions(){
      const stime = dayjs().format('YYYY-MM-DD 00:00:00');
      const etime = dayjs().format('YYYY-MM-DD HH:mm:ss');
      timeValue.value = [dayjs(stime), dayjs(etime)]
      selectedradio.value = 'day'
      RecordOprType = []
      RecordSType = [] 
    }
    function FillDataUser(type){
      dataSourceUser.value = [];
      let CurrentUserInfo = JSON.parse(localStorage.getItem('LoginUserInfo') as any);
      if(!CurrentUserInfo) return
      if(type != ''){
        if(CurrentUserInfo[0].UserInfo.GroupID == '0000'){
          for(let i=0;i<UsersInfo.length;i++){
            dataSourceUser.value.push(
              {
                user:UsersInfo[i].UserName,
                key:i,
              }
            )
            if(UsersInfo[i].UserName == CurrentUserInfo[0].UserInfo.UserName){
              state.selectedRowKeys = [i]
              ShaixuanCZ()
            }
          }
        }else{//只显示自己
          FillDataUserByUserName()
        }
      }else{ 
        FillDataUserByUserName()
      }
    }
    function FillDataUserByUserName(){
      let CurrentUserInfo = JSON.parse(localStorage.getItem('LoginUserInfo') as any);
      dataSourceUser.value.push(
      {
        user:CurrentUserInfo[0].UserInfo.UserName,
        key:0,
      }
      )
      state.selectedRowKeys = [0];
      ShaixuanCZ()
    }
    //应该先判断用户权限
    function CurrentUserQuanxian(){
      let ISAddnum = 0;
      let flag = false;
      let CurrentUserInfo = JSON.parse(localStorage.getItem('LoginUserInfo') as any);
      if(CurrentUserInfo && CurrentUserInfo[0].GroupInfo != undefined){
        let FunType = CurrentUserInfo[0].GroupInfo.GroupFunctionTypeInfos
        for(let i=0;i<FunType.length;i++){
          if(FunType[i].FunctionType == 'U'){
            ISAddnum = ISAddnum + 1;
          }
          if(i == FunType.length-1){
            if(ISAddnum == 0 ){//当前用户没有U 权限  无法获取用户 以及用户组
              flag = false;
            }else{
              flag = true;
            }
          }
        }
      }
      return flag;
    }
    function rowClick(record){
      return {
        onClick: (event) => {
         const stime = dayjs().format('YYYY-MM-DD 00:00:00');
         const etime = dayjs().format('YYYY-MM-DD HH:mm:ss');
         timeValue.value = [dayjs(stime), dayjs(etime)]
         selectedradio.value = 'day'
         selectRow(record)
         RecordTable1 = record;
         ShaixuanCZ()
         event.preventDefault();
        },
      };
    }
    function HrefClick(event,ID){
      event.preventDefault(); // 取消默认行为，防止跳转
      event.stopPropagation(); // 阻止事件冒泡
    }
   
    function RadioBtnClick(e){
      const stime = dayjs().format('YYYY-MM-DD 00:00:00');
      const etime = dayjs().format('YYYY-MM-DD HH:mm:ss');
      if(e.target.value == 'day'){
        timeValue.value = [dayjs(stime), dayjs(etime)]
        selectedradio.value = 'day'
      }else if(e.target.value == 'threeDays'){
        timeValue.value = [dayjs().add(-3, 'days'), dayjs(etime)]
        selectedradio.value = 'threeDays'
      }else if(e.target.value == 'week'){
        timeValue.value = [dayjs().add(-7, 'days'), dayjs(etime)]
        selectedradio.value = 'week'
      }else if(e.target.value == "month"){
        timeValue.value =[dayjs().add(-30, 'days'), dayjs(etime)]
        selectedradio.value = "month"
      }else{
        timeValue.value = [dayjs(stime), dayjs(etime)]
      }
    }
    const rowSelection = computed(() => {
        return {
          // getCheckboxProps: () => ({
          //   style: { display: 'none' },
          // }),
          hideSelectAll: true,
          // columnWidth: 0,
          selectedRowKeys: state.selectedRowKeys,
          onChange: (selectedRowKeys,record) => {
            if(selectedRowKeys.length > 0){
              state.selectedRowKeys = [selectedRowKeys[selectedRowKeys.length-1]];
              RecordTable1 = record[record.length-1]
              const stime = dayjs().format('YYYY-MM-DD 00:00:00');
              const etime = dayjs().format('YYYY-MM-DD HH:mm:ss');
              timeValue.value = [dayjs(stime), dayjs(etime)]
              selectedradio.value = 'day'
              ShaixuanCZ()
            }
          },
        };
      });
    const selectRow = (record:any) => {
      state.selectedRowKeys = [];
      state.selectedRowKeys.push(record.key);
    };
    
    function TagClick(data){
      data.ISchecked = !data.ISchecked
      CountTagClick(data.ISchecked,data.name)
      ZDShaiXuanLog()
    }
    function CountTagClick(flag,FunType){
      if(flag){//判断有没有  没有添加
        if(!RecordOprType.includes(FunType)){
          RecordOprType.push(FunType)
        }
      }else{//判断有没有 有删除
       if(RecordOprType.includes(FunType)){
          RecordOprType.splice(RecordOprType.indexOf(FunType),1)
        }
      }
    }
    function ServeTagClick(data){
      data.ISchecked = !data.ISchecked
      CountServeTagClick(data.ISchecked,data.name)
      ZDShaiXuanLog()
    }  
    function CountServeTagClick(flag,FunType){
      if(flag){//判断有没有  没有添加
        if(!RecordSType.includes(FunType)){
          RecordSType.push(FunType)
        }
      }else{//判断有没有 有删除
       if(RecordSType.includes(FunType)){
          RecordSType.splice(RecordSType.indexOf(FunType),1)
        }
      }
    }
    let ApiTimer = null as any
    function ShaixuanCZ(){
      RecordTimeLineData = [];
      if(timeValue.value.length === 0){
        message.error('查询失败，请先选择时间范围再次查询')
        return;
      }
      message.loading({ content:'操作日志记录正在查询请稍等......',key:'1'})
      if(ApiTimer) clearTimeout(ApiTimer)
      ApiTimer = setTimeout(()=>{
        let CurrentUserInfo = JSON.parse(localStorage.getItem('LoginUserInfo') as any);
        operateTableData.value = []
        let OperateType = '';
        let ServerName = ''//微服务类型
        let UserName = '';
        let LogType = '';
        let StartTime = '';
        let EndTime = '';
        SType.value = [];OprType.value = []
        if(RecordTable1 != null){
          UserName = RecordTable1.user
        }else{
          UserName = CurrentUserInfo[0].UserInfo.UserName
        }
        if(timeValue.value){
          StartTime = timeValue.value[0].format('YYYY-MM-DD HH:mm:ss');
          StartTime = StartTime + '.000'
          EndTime = timeValue.value[1].format('YYYY-MM-DD HH:mm:ss');
          EndTime = EndTime + '.000'
        }
        let list = {
          UserName,
          ServerName,
          LogType,
          OperateType,
          StartTime,
          EndTime,
          UseEndTime: false
        }
        UserStore.GetLogInfo(list).then((res)=>{
          let result = res.result
          CountSTypeOprType(result)
          let LogInfoRecord = result.LogInfoRecord.filter((item)=>item.OperateType !== '查询') || []//result.LogInfoRecord.slice(-Arryindex).filter((item)=>item.OperateType !== '查询') || [];
          let LogInfoRecordCX = result.LogInfoRecord.filter((item)=>item.OperateType === '查询') || []
          LogInfoRecordCX  = LogInfoRecordCX.slice(-15000)
          RecordTimeLineData = [];
          if(LogInfoRecord.length != 0){
            for(let i = 0;i<LogInfoRecord.length;i++){
              if(filterObjectsInRange(DelMilliseconds(LogInfoRecord[i].LogTime))){
                RecordTimeLineData.push(
                  {
                    index:i+1,
                    time:DelMilliseconds(LogInfoRecord[i].LogTime),//时间
                    UserName:LogInfoRecord[i].UserName,
                    operate:LogInfoRecord[i].OperateType,//动作
                    LogType:LogInfoRecord[i].LogType,//操作对象
                    OperateContent:LogInfoRecord[i].OperateContent,//操作描述
                    ServerName:LogInfoRecord[i].ServerName,
                  }
                )
              }
              if(i == LogInfoRecord.length-1){
                for(let m=0;m<LogInfoRecordCX.length;m++){//把查询的加到最后
                  if(filterObjectsInRange(DelMilliseconds(LogInfoRecordCX[m].LogTime))){
                    RecordTimeLineData.push(
                      {
                        index:i+1,
                        time:DelMilliseconds(LogInfoRecordCX[m].LogTime),//时间
                        UserName:LogInfoRecordCX[m].UserName,
                        operate:LogInfoRecordCX[m].OperateType,//动作
                        LogType:LogInfoRecordCX[m].LogType,//操作对象
                        OperateContent:LogInfoRecordCX[m].OperateContent,//操作描述
                        ServerName:LogInfoRecordCX[m].ServerName,
                      }
                    )
                  }
                }
                ZDShaiXuanLog()
              }
            }
            message.success({ content:'日志查询成功', key:'1' });
          }else{
            message.success({ content:'未查询到相关操作记录', key:'1' });
          }
          }).catch((err)=>{
          ErrorHandle(err)
        })
      },500)
    }
    function filterObjectsInRange(time){
        const startTimeQ = new Date(timeValue.value[0].format('YYYY-MM-DD HH:mm:ss'));
        const endTimeQ = new Date(timeValue.value[1].format('YYYY-MM-DD HH:mm:ss'));
        const TimeQ = new Date(time);
        if(TimeQ >= startTimeQ && TimeQ <= endTimeQ){
          return true
        }else{
          return false
        }
    }
    
    function DateChange(e){
      selectedradio.value = ""
      if(e.length > 1){
        timeValue.value = e
      }
    }
    //统计操作和服务
    function CountSTypeOprType(res){//UsableOperateTypes
      SType.value = [];OprType.value = []
      //操作 注:有查询设置为false
      res.UsableOperateTypes.forEach(item => {
        let flag = true
        if(item == '查询'){
          flag = false
        }
        OprType.value.push({
          key:uuidv4(),
          name:item,
          ISchecked:flag,
        })
      });
      RecordOprType = res.UsableOperateTypes.filter((item)=> item != '查询')
      //服务
      res.UsableServerNames.forEach(item => {
        let flag = true
        SType.value.push({
          key:uuidv4(),
          name:item,
          ISchecked:flag,
        }) 
      });
      RecordSType = res.UsableServerNames
    }
    
    //自动筛选操作日志
    function ZDShaiXuanLog(){
      pagination1.value.current = 1;//当前也页码
      pagination1.value.pageSize = 20;//当前一页显示的数量
      let RZdata = [] as any;
      pagination1.value.current = 1
      pagination1.value.pageSize = 20
      operateTableData.value = JSON.parse(JSON.stringify(RecordTimeLineData));
      if(RecordTimeLineData.length > 0) {//根据条件筛选
        if(RecordOprType.length > 0){
          operateTableData.value = operateTableData.value.filter(Data => RecordOprType.includes(Data.operate));
        }
        if(RecordSType.length > 0){
          operateTableData.value = operateTableData.value.filter(Data => RecordSType.includes(Data.ServerName));
        }
        if(RecordSType.length ==0 || RecordOprType.length ==0){//如果筛选条件去掉了就显示全部 RecordOprType.length ==0 && 
          operateTableData.value = []//RecordTimeLineData;
        }
        for(let i=0;i<operateTableData.value.length;i++){
          operateTableData.value[i].index = i+1
        }
      }
     
    }
    function handleResizeColumn(w, col) {
      col.width = w;
    }
    return{
      selectedradio,
      rowSelection,
      rowClick,
      columnsUser,
      dataSourceUser,
      dataSourceLogType,
      columnsLogType,
      HrefClick,
      RadioBtnClick,
      timeValue,
      ShaixuanCZ,
      TagClick,
      DateChange,
      ServeTagClick,
      operateTableColumn,
      operateTableData,
      pagination1,
      scrollY,
      RefTable,
      handleChange1,
      handleResizeColumn,
      OprType,
      SType

    }
  },
})
</script>
<style scoped>
.row-title {
  width: 100%;
  height: 21px;
  display: flex;
  justify-content: center;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
  border-radius: 5px;
  color: #fff;
  font-size: 16 bold;
  background: linear-gradient(to bottom, #0a264d, #409eff);
  transition: background-color 0.5s ease;
    /* 背景色过渡效果 */
}

.row-title:hover {
  background: linear-gradient(to top, #0a264d, #40aeff);
}
.row-title-div{
  width:100%;
  height:calc(100% - 21px);
}
.OlogTable{
  width:70%;
  height: 100%;
}
:deep(.alarmRangePicker) {
  background-color: #0a264c !important;
  color: #fff !important;
  border: 1px solid #40aeff !important;
  border-radius: 5px;
}
:deep(.alarmRangePicker .ant-picker-input>input) {
  color: #fff !important;
}
:deep(.alarmRangePicker .ant-picker-input>input::placeholder){
  color: #fff !important;
}
:deep(.rangeButtongroup .ant-radio-button-wrapper){
    background-color: #0a264c;
    color: #fff;
    border: 1px solid #40aeff;
}

/* 修改选中项的背景色和文字颜色 */
:deep(.rangeButtongroup .ant-radio-button-wrapper-checked ){
  background-color: #40aeff;
  color: #000;
  border: 1px solid #40aeff;
}
.OlogPart2Div2div2 {
  height:calc(100% - 21px);
  overflow:auto;
}
:deep(.OlogPart2Div2div2 .ant-tag-checkable) {
    margin: 10px;
    height: 30px;
    line-height: 28px;
    width:145px;
    font-size: 13px;
    text-align: center;
    justify-content: center;
    background-color: #0a264c;
    color: #fff;
    border: 1px solid #40aeff;
    border-radius: 5px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
:deep(.OlogPart2Div2div2 .ant-tag-checkable-checked){ 
    background-color: #40aeff;
    color: #000;
    border: 1px solid #0a264c;
}
.OlogPart2Div3div2 {
  height:calc(100% - 21px);
  overflow:auto;
}
:deep(.OlogPart2Div3div2 .ant-tag-checkable) {
    margin: 10px;
    height: 30px;
    width:145px;
    line-height: 28px;
    font-size: 13px;
    text-align: center;
    justify-content: center;
    background-color: #0a264c;
    color: #fff;
    border: 1px solid #40aeff;
    border-radius: 5px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
:deep(.OlogPart2Div3div2 .ant-tag-checkable-checked){
    background-color: #40aeff;
    color: #000;
    border: 1px solid #0a264c;
}
</style>
