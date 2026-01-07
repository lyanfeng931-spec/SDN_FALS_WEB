<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="模板实例"
    @visible-change="handleShow"
    :canFullscreen="false"
    width="35%"
    :minHeight="310"
    maxHeight="520"
    :useWrapper="true"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
  <div style="width:100%;height:310px;overflow:auto" >
    <div style="width:100%;" v-if="Pagaechage">
      <div style="display:flex;margin-top:5%;margin-left:5%;align-items: center;"> 
        <div style="width:15%">模板ID:</div>
        <a-input style="width:70%;height:32px" :disabled="true"  v-model:value="TemID"></a-input>
      </div>
      <div style="display:flex;margin-top:1.5%;margin-left:5%;align-items: center;">
        <div style="width:15%">模板名称:</div>
        <a-input style="width:70%;height:32px" :disabled="true"  v-model:value="TemName"></a-input>
      </div>
      <div style="display:flex;margin-top:1.5%;margin-left:5%;align-items: center;">
        <div style="width:15%">实例ID:</div>
        <a-input style="width:70%;height:32px" :disabled="true"  v-model:value="InsID"></a-input>
      </div>
      <div style="display:flex;margin-top:1.5%;margin-left:5%;align-items: center;">
        <div style="width:15%">实例名称:</div>
        <a-tooltip :title="InsName">
          <a-input style="width:70%;height:32px"  v-model:value="InsName" ref="FirstInput" tabindex="1"></a-input>
        </a-tooltip>
      </div>
      <div style="display:flex;margin-top:1.5%;margin-left:5%;align-items: center;">
        <div style="width:15%">实例描述:</div>
        <a-tooltip :title="InsDes">
          <a-input style="width:70%;height:32px"  v-model:value="InsDes" tabindex="2"></a-input>
        </a-tooltip>
      </div>
      <div style="display:flex;margin-top:1.5%;margin-left:5%;align-items: center;">
        <div style="width:15%">是否启用:</div>
        <a-select
          ref="select"
          v-model:value="IsInstancesEnable"
          style="width:70%;"
          tabindex="3"
        >
          <a-select-option value="true">是</a-select-option>
          <a-select-option value="false">否</a-select-option>
        </a-select>
      </div>
    </div>
    
    <div v-if="!Pagaechage" style="width:100%;height:200px">
      <div style="display:flex;margin-top:3%;align-items: center;">
        <div style="width:15%;margin-left:10%;">变量名称:</div>
        <a-input style="width:65%" v-model:value="M_parmName" readonly></a-input>
      </div>
      <div style="display:flex;margin-top:3%;align-items: center;">
        <div style="width:15%;margin-left:10%;">变量类型:</div>
        <a-select
          ref="select"
          v-model:value="M_parmType"
          style="width:65%"
          disabled
        >
          <a-select-option value="ParamRealValue">采集量值</a-select-option>
          <a-select-option value="ParamRealValueArray">采集量数组</a-select-option>
          <a-select-option value="ParamResData">资源量值</a-select-option>
          <a-select-option value="ParamResDataArray">资源量数组</a-select-option>
        </a-select>
      </div>
      <div style="display:flex;margin-top:3%;align-items: center;">
        <div style="width:15%;margin-left:10%;">描述:</div>
        <a-input style="width:65%" v-model:value="M_Description" readonly></a-input>
      </div>
      <div style="display:flex;margin-top:3%;align-items: center;">
        <div style="width:15%;margin-left:10%">变量选择:</div>
        <a-tooltip :title="M_parpmSelect" placement="bottom" color="cyan">
         <a-textarea style="width:61%;" readonly v-model:value="M_parpmSelect" :auto-size="{ minRows:2, maxRows:2}"></a-textarea>
        </a-tooltip>
        <a-button type="primary" @click="ParmModalSet" style="margin-top:2%;margin-left:1%" tabindex="89" ref="ParmModalSetRef">配置</a-button>
      </div>
    </div>
    <!-- <div style="display:none;margin-top:3%">
        <div style="width:15%;margin-left:10%;margin-top:1%">类型名称:</div>
        <a-input style="width:70%" v-model:value="M_parmDes"></a-input>
      </div> -->
  </div> 
  <template v-slot:footer>
    <div style="display:flex;width:100%" class="pageIndx">
      <div style="width:80%">
        <a-pagination v-model:current="Record_page" :total="TotalPage" :defaultPageSize="1" @change="onpageChange">
          <template #itemRender="{ type, originalElement }">
            <a-button type="primary" v-if="type === 'prev'" tabindex="90">上一页</a-button>
            <a-button type="primary" v-else-if="type === 'next'" :disabled="ISnextpage" tabindex="91">下一页</a-button>
            <component :is="originalElement" v-else ></component>
          </template>
        </a-pagination>
      </div>
       <div style="width:15%">
        <a-button type="primary" @click="ParmModal('ok')" v-if="Isfinall" tabindex="200">确定</a-button> 
        <a-button type="error" @click="ParmModal('canl')" v-if="!Isfinall" tabindex="201">取消</a-button>
      </div>
    </div>
  </template> 
  </BasicModal>
  <!-- 量配置对话框 -->
  <BasicModal
      title="量配置"
      :canFullscreen="false"
      v-model:visible="IsShowQcfg"
      centered
      width="50%"
      minHeight="500"
      :useWrapper="true"
      wrapClassName="DefaultModal" 
  >
  <div style="width:100%;height:100%;overflow:auto;" class="QfgModal">
    <div style="display:flex;min-width:960px">
       <div style="width:30%;height:100%;border-right: 1px solid white; height:500px;overflow:auto;"> 
          <div style="min-height:500px">
            <a-directory-tree
              :tree-data="QcgTreedata"
              v-model:expandedKeys="expandedKeys"
              v-model:selectedKeys="selectedKeys"
              :show-icon="false"
              @select="onSelect"
              :autoExpandParent="true"
            >
             <template #switcherIcon ></template>
              <template #title="{ data }">
                <div style="display: flex">
                  <div style="width: 16px">
                    <img
                      v-if="data.TreeNodeType == 'ntRoot'"
                      style="width: 16px; height: 16px; margin-top: 4px"
                      src="../../../../../assets/images/globe.svg"
                    />
                    <img
                      v-else-if="data.TreeNodeType == 'ntArea'"
                      style="width: 16px; height: 16px; margin-top: 4px"
                      src="../../../../../assets/images/map.svg"
                    />
                    <img
                      v-else-if="data.TreeNodeType == 'ntStation'"
                      style="width: 16px; height: 16px; margin-top: 4px"
                      src="../../../../../assets/images/folder.svg"
                    />
                    <img
                      v-else-if="data.TreeNodeType == 'ntRoom'"
                      style="width: 16px; height: 16px; margin-top: 4px"
                      src="../../../../../assets/images/home.svg"
                    />
                    <img
                      v-else-if="data.TreeNodeType == 'ntDevice'"
                      style="width: 16px; height: 16px; margin-top: 4px"
                      src="../../../../../assets/images/package.svg"
                    />
                  </div>
                  <div style="flex-grow: 1">{{ data.title }}</div>
                </div>
              </template>
           </a-directory-tree>
          </div>
       </div>
       <div style="width:70%;height:80%; height:500px;min-height:500px" class="DefaultTable">
          <div style="width:100%;height:8%;display:flex">
            <a-input-search v-model:value="Shaixaun" @search="ShaixaunQfgTable" style="width:100%;height:35px;margin-top:0.5%"/>
          </div>
          <div style="width:100%;height:92%" v-if="M_parmType == 'ParamRealValue' || M_parmType == 'ParamRealValueArray'">
            <a-table
              :columns="QfgTableColumn"
              :data-source="QfgTableData"
              :scroll="{ y:440}"
              :pagination="false"
              size="small"
              bordered
              :customRow="rightQfgTableClick"
              :row-selection="rowQfgSelectionTable"
              :showHeader="false"
              @resizeColumn="handleResizeColumn"
            >
            </a-table>
          </div>
          <div style="width:100%;height:92%" v-else>
            <a-table
              :columns="QfgZYTableColumn"
              :data-source="QfgZYTableData"
              :scroll="{ y:440}"
              :pagination="false"
              size="small"
              bordered
              :customRow="rightQfgZYTableClick"
              :row-selection="rowQfgZYSelectionTable"
              :showHeader="false"
              @resizeColumn="handleResizeColumn"
            >
            </a-table>
          </div>
        </div>
    </div>
   
  </div>
  <template v-slot:footer>
      <a-button type="primary" @click="ParmcfgModal('ok')" >确定</a-button>
      <a-button type="error" @click="ParmcfgModal('canl')">取消</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
import { defineComponent,ref ,computed,reactive,watch} from 'vue'
import { BasicModal, useModalInner,useModal } from '@/components/Modal';
import { message ,Modal} from 'ant-design-vue';
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'
import {ErrorHandle,TabKeyKZ} from '@/common/common'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
import { AmcfgStore } from '@/store/modules/amconfigStore';
import {flattenTree} from '@/store/modules/handlemanagecfgdata';
import { v4 as uuidv4 } from 'uuid';
import {cloneDeep} from 'es-toolkit';
type Key = string | number;
export default defineComponent({
  components: { BasicModal },
  props:['C_insInfo','context'],
  setup(props,context) {
    const FirstInput = ref(null) as any
    const ParmModalSetRef = ref(null) as any;
    const epolicyStore  =  EpolicyStore()
    const [register, { closeModal }] = useModalInner();
    const Pagaechage = ref(true) as any;
    const Record_page = ref(1);//记录当前页码  对应数组下标0 Record_pag - 1
    const TotalPage = ref(0) as any;
    const ISnextpage = ref(false);
    let Isclickupage = false //判断是否点击上一页
    
    const Isfinall = ref(false)//判断是不是最后一个参数
    let CZ_type = 'Add'
    const ParamMap = {
      "ParamRealValue":'采集量值',
      "ParamRealValueArray":'采集量数组',
      "ParamResData":"资源量值",
      "ParamResDataArray":"资源量数组"
    } as any;
    const ParamMap1 = {
      "采集量值":'ParamRealValue',
      "采集量数组":'ParamRealValueArray',
      "资源量值":"ParamResData",
      "资源量数组":"ParamResDataArray"
    } as any;
    //变量定义
    const TemID = ref('') as any;
    const TemName = ref('') as any;
    const InsID = ref('') as any;
    const InsName = ref('') as any;
    const IsInstancesEnable = ref('') as any;
    const InsDes = ref('') as any;
    let Record_TemplateParamInfos = [] as any;
    //模板实例
    const M_parmName = ref('') as any;
    const M_parmType = ref('ParamRealValue') as any;
    const M_parpmSelect = ref('') as any;
    const M_Description = ref('') as any;
    //量配置
    let Recorddata = [] as any;//向父组件传递 最后的参数变量 通过父组件保存
    const IsShowQcfg = ref(false) as any
    const TreeMenuRouteStore = getTreeMenuRouteStore();
    const AMcfgStore = AmcfgStore();
    const QcgTreedata = ref([]) as any;
    const selectedKeys = ref([]) as any;
    const expandedKeys = ref([]) as any;
    let RecordQfgTreenode = null as any;
    const stateQfgTable = reactive<{
      selectedRowKeys: Key[];
    }>({
      selectedRowKeys: [],
    });
    let RecordAllQfgTableData = [] as any;//记录采集量数据 方便筛选
    const Shaixaun = ref('') as any;
    const QfgTableData = ref([]) as any;
    const QfgTableColumn = ref([
      {
        title: '量信息',
        dataIndex: 'QInfo',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QInfo.localeCompare(b.QInfo),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      
    ])
    let RecordQfg_tableData = [] as any;//记录所勾选的采集量
    const rightQfgTableClick = computed(() => (record) => {
        return {
          style:{
            color:'white',
          },
          onClick: () => {
            //RecordQfg_tableData = record
            selectQfgRow(record,1)
          },
        };
    });
    function selectQfgRow(record,e){
     
      //单选
      if(M_parmType.value == 'ParamRealValue'){//当数据类型为量值的时候
        if(stateQfgTable.selectedRowKeys[0] == record.key){
          stateQfgTable.selectedRowKeys = [];
          RecordQfg_tableData  = []
        }else{
          stateQfgTable.selectedRowKeys = [record.key];
          RecordQfg_tableData = [record]
        }
      }
    }
    const rowQfgSelectionTable = computed(() => {
      return {
        hideSelectAll: true,
        columnWidth:80,
        selectedRowKeys: stateQfgTable.selectedRowKeys,
        onChange: (selectedRowKeys,record) => {
          if(M_parmType.value == 'ParamRealValue'){
            if(selectedRowKeys,record)
            if(record.length > 0){
              RecordQfg_tableData = [record[record.length-1]]
              stateQfgTable.selectedRowKeys = [record[record.length-1].key];
            }else{
              RecordQfg_tableData = []
              stateQfgTable.selectedRowKeys = [];
            }
          }else if(M_parmType.value == 'ParamRealValueArray'){
            if(RecordQfg_tableData.length > 0){//删除和record里面不存在的量 必须是同一个树节点下面的才可以删除
              let QID = record.map((item)=>item.QID)
              for(let i=0;i<RecordQfg_tableData.length;i++){
                if(!QID.includes(RecordQfg_tableData[i].QID) && RecordQfg_tableData[i].TreeNodeID == RecordQfgTreenode.key){
                  RecordQfg_tableData.splice(i,1)
                  i--
                }
              }
            }
            for(let i=0;i<record.length;i++){
              RecordQfg_tableData.push(
                record[i]
              )
            }
            //对象去重
            const map = new Map();
            RecordQfg_tableData = RecordQfg_tableData.filter(v => !map.has(v.QID) && map.set(v.QID, v));
            stateQfgTable.selectedRowKeys = selectedRowKeys;
          } 
        },
      };
    });
 
    
    function ShaixaunQfgTable(){
      if(Shaixaun.value == ''){
        QfgTableData.value = RecordAllQfgTableData
      }else{
        QfgTableData.value = RecordAllQfgTableData.filter((item)=> item.QInfo.indexOf(Shaixaun.value)!== -1)
      }
    }
    //台账资源数据定义
    const stateQfgZYTable = reactive<{
      selectedRowKeys: Key[];
    }>({
      selectedRowKeys: [],
    });
    let RecordAllQfgZYTableData = [] as any;//资源台账数据 方便筛选
    const QfgZYTableData = ref([]) as any;
    const QfgZYTableColumn = ref([
      {
        title: '资源信息',
        dataIndex: 'ZYInfo',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.ZYInfo.localeCompare(b.ZYInfo),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '资源信息',
        dataIndex: 'ZYvalue',
        ellipsis: true,
        align: 'left',
        resizable: true,
        sorter: {
          compare: (a, b) => a.ZYvalue.localeCompare(b.ZYvalue),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      
    ])
    let RecordQfgZY_tableData = [] as any;//记录所勾选的资源量
    const rightQfgZYTableClick = computed(() => (record) => {
        return {
          style:{
            color:'white',
          },
          onClick: () => {
            selectQfgZYRow(record,1)
          },
        };
    });
    function selectQfgZYRow(record,e){
      //单选
      if(M_parmType.value == 'ParamResData'){//当数据类型为资源量值的时候
        if(stateQfgZYTable.selectedRowKeys[0] == record.key){
          stateQfgZYTable.selectedRowKeys = [];
          RecordQfgZY_tableData = []
          //RecordQfgZY_tableData.splice(RecordQfgZY_tableData.indexOf(record.key),1)
        }else{
          stateQfgZYTable.selectedRowKeys = [record.key];
          RecordQfgZY_tableData = [record]
        }
      }
      //多选只能通过前面的勾来选中
      
    }
    const rowQfgZYSelectionTable = computed(() => {
      return {
        hideSelectAll: true,
        columnWidth:80,
        selectedRowKeys: stateQfgZYTable.selectedRowKeys,
        onChange: (selectedRowKeys,record) => {
          if(M_parmType.value == 'ParamResData'){
            if(record.length > 0){
              RecordQfgZY_tableData = [record[record.length-1]]
              stateQfgZYTable.selectedRowKeys = [record[record.length-1].key];
            }else{
              RecordQfgZY_tableData = []
              stateQfgZYTable.selectedRowKeys = [];
            } 
          }else if(M_parmType.value == 'ParamResDataArray'){//会跨节点
            if(RecordQfgZY_tableData.length > 0){//删除和record里面不存在的量 必须是同一个树节点下面的才可以删除
              let QID = record.map((item)=>item.QID)
              for(let i=0;i<RecordQfgZY_tableData.length;i++){
                if(!QID.includes(RecordQfgZY_tableData[i].QID) && RecordQfgZY_tableData[i].TreeNodeID == RecordQfgTreenode.key){
                  RecordQfgZY_tableData.splice(i,1)
                  i--
                }
              }
            }
            for(let i=0;i<record.length;i++){
              RecordQfgZY_tableData.push(
                record[i]
              )
            }
            //对象去重
            const map = new Map();
            RecordQfgZY_tableData = RecordQfgZY_tableData.filter(v => !map.has(v.QID) && map.set(v.QID, v));
            stateQfgZYTable.selectedRowKeys = selectedRowKeys;
          } 
        },
      };
    });

    watch(
      ()=>Shaixaun.value,
      (data)=>{
        if(data == ''){
          QfgTableData.value = RecordAllQfgTableData
        }
      },
      {deep:true}
    )
    watch(
      ()=>QfgTableData.value,
      (data)=>{
        if(data.length > 0){
          const Pagedata = Recorddata[Record_page.value-2]
          if(!Pagedata) return
          RecordQfg_tableData = Pagedata.Qdata
          stateQfgTable.selectedRowKeys = []
          for(let i=0;i<data.length;i++){
            let Qindex = SelectQID.indexOf(data[i].QID)
            if(Qindex !== -1 && RecordQfgTreenode.key == SelectTID[Qindex]){//量存在并且属于当前树节点
              stateQfgTable.selectedRowKeys.push(data[i].key)
            }
          }
        }
        const map = new Map();
        RecordQfg_tableData = RecordQfg_tableData.filter(v => !map.has(v.QID) && map.set(v.QID, v));
      },
      {deep:true}
    )
    watch(
      ()=>QfgZYTableData.value ,
      (data)=>{
          if(data.length > 0){
            stateQfgZYTable.selectedRowKeys = []
            const Pagedata = Recorddata[Record_page.value-2]
            if(!Pagedata) return
            RecordQfgZY_tableData = Pagedata.Qdata
            stateQfgZYTable.selectedRowKeys = []
            for(let i=0;i<data.length;i++){
              let Qindex = SelectZYQID.indexOf(data[i].QID)
              if(Qindex !== -1 && RecordQfgTreenode.key == SelectTID[Qindex]){//量存在并且属于当前树节点
                stateQfgZYTable.selectedRowKeys.push(data[i].key)
              }
            }
            const map = new Map();
            RecordQfgZY_tableData = RecordQfgZY_tableData.filter(v => !map.has(v.QID) && map.set(v.QID, v));
        
          }
          
      },
      {deep:true}
    )
    function handleShow(visible){
      if(visible){//传过来的是模板ID
        Recorddata = []
        RecordQfgTreenode = null
        Pagaechage.value = true;
        Isfinall.value = false;
        IsShowQcfg.value = false;
        Record_page.value = 1
        ISnextpage.value = false;
        CZ_type = 'Add'
        stateQfgTable.selectedRowKeys = []
        QfgTableData.value = []
        RecordQfg_tableData = []

        stateQfgZYTable.selectedRowKeys = []
        QfgZYTableData.value = []
        RecordQfgZY_tableData = []

        let temInfos = epolicyStore.GetTemInfos.filter((item)=>item.TemplateID == props.C_insInfo[1]);
        TotalPage.value = temInfos[0].TemplateParamInfos.length + 1;
        TemID.value = temInfos[0].TemplateID;
        TemName.value =  temInfos[0].TemplateName;
        InsName.value = TemName.value + "实例";
        InsDes.value = temInfos[0].Description;
        IsInstancesEnable.value = "true"
        Record_TemplateParamInfos = temInfos[0].TemplateParamInfos
        FillRecorddata(JSON.parse(JSON.stringify(temInfos[0].TemplateParamInfos)))
        InitInsID()
      }
      TabKeyKZ(visible,FirstInput)
    }
    function FillRecorddata(data){
      Recorddata = [];
      for(let i=0;i<data.length;i++){
        data[i].SelectParms = [];
        data[i].MparpmSelect = ''
        data[i].CUQuantityID =[]
        data[i].CUQuantityName = []
        data[i].TreeNodeResName = []
        data[i].TreeNodeResPath = []
        data[i].TreeNodeIDs =[]
        data[i].GroupID = ''
        data[i].ParamType = ParamMap[data[i].ParamType]
        data[i].Qdata = []
        Recorddata.push(
          data[i]
        )
      }
    }
    function InitInsID(){
      let ID = [] as any;
      for(let i=0;i<1000;i++){
        if(i<10){
          ID.push('000'+i);
        }else if(i < 100){
          ID.push('00'+i);
        }else{
          ID.push('0'+i);
        }
        if(i == 999){
          let InsInfos = epolicyStore.GetInstancesInfos;
          let InstancesID = InsInfos.map((item)=>item.InstancesID)
          InsID.value = findFirstMissing(ID,InstancesID)
        }
      }
    }
    function findFirstMissing(arr1, arr2) {
      for (let i = 0; i < arr1.length; i++) {
        if (!arr2.includes(arr1[i])) {
          return arr1[i];
        }
      }
      return null; // 如果没有找到缺失的元素，则返回 null
    }
  
    //模板实例方法-配置量
    function ParmModalSet(){//参数选择
      if(M_parpmSelect.value !== ''){//防止填加过程中 出错重新添加
        CZ_type = 'Edit'
      }else{
        CZ_type = "Add"
        SelectQID = [];
        SelectTID = [];
        SelectZYQID = [];
        RecordQfg_tableData = [];
        RecordQfgZY_tableData = [];
      }
      
      IsShowQcfg.value = true;//对话框显示出来
      QcgTreedata.value = TreeMenuRouteStore.getMengageTreeNodeInfos;
      expandedKeys.value = [QcgTreedata.value[0].key]
      selectedKeys.value = []
      Shaixaun.value = ''

      RecordAllQfgTableData = []
      QfgTableData.value = [];
      stateQfgTable.selectedRowKeys = [];

      RecordAllQfgZYTableData = []
      QfgZYTableData.value = [];
      stateQfgZYTable.selectedRowKeys = [];
      if(M_parpmSelect.value !== ''){//说明已经选择过 自动定位到选中的第一个树节点
        SelectTreeQinfo()
      }
      //如果有量已经选择的话需要默认选中第一个
    }
    async function SelectTreeQinfo(){
      let data = Recorddata[Record_page.value-2]
      await FillSelectQID(data)
      let TreeInfo = flattenTree(cloneDeep(QcgTreedata.value)).filter((item)=>item.TreeNodeID ==  data.TreeNodeIDs[0])
      RecordQfgTreenode = TreeInfo[0]
      if(Recorddata[Record_page.value-2].ParamType == "采集量值" || Recorddata[Record_page.value-2].ParamType == "采集量数组"){
        expandedKeys.value = data.TreeNodeIDs
        selectedKeys.value = data.TreeNodeIDs
        if(TreeInfo){
          GetQinfo(data.TreeNodeIDs[0])
        }
      }else{
        expandedKeys.value = data.TreeNodeIDs
        selectedKeys.value = data.TreeNodeIDs
        if(TreeInfo){
          GetZYinfo(TreeInfo[0])
        } 
      }
    }
    function onSelect(selectedKeys,info){
      RecordQfgTreenode = info.node
      Shaixaun.value = ''
      RecordAllQfgTableData = []
      QfgTableData.value = [];
      RecordAllQfgZYTableData = [];
      QfgZYTableData.value = []
      //清空table的选中状态
      stateQfgTable.selectedRowKeys = []
      stateQfgZYTable.selectedRowKeys = []
      GetQinfo(info.node.key)
      GetZYinfo(info.node)
      expandedKeysfun()
    }
     //根节点常开
    function expandedKeysfun() {
      expandedKeys.value = [...expandedKeys.value, QcgTreedata.value[0].key];
    }
    //关联量信息获取
    function GetQinfo(TreeNodeID){
      // const GroupID = TreeMenuRouteStore.getMengageTreeNodeInfos[0].GroupID;
      const DataSetID = TreeMenuRouteStore.getMengageTreeNodeInfos[0].DataSetID;
      TreeMenuRouteStore.GetRelateQuantitys(DataSetID, TreeNodeID).then((res)=>{
        if(res.result.CUQuantityIDs.length > 0){
          const IDs = { 
            QuantityIDs: res.result.CUQuantityIDs.map(
              (item) => item.QuantityID
            )
          };
          AMcfgStore.GetRealDataInfo(IDs).then((resR)=>{
            let RealDataInfo = resR?.result;
            AMcfgStore.GetQuantityInfosFormIDs(IDs).then((resQ)=>{
              for(let i=0;i<resQ?.result.length;i++){
                let Q = resQ?.result[i]
                let SelectTreeName = ''
                SelectTreeName = `[${RecordQfgTreenode.TreeNodeName}][${Q.QuantityName}]`//量名称
                RecordAllQfgTableData.push(
                  {
                    key:uuidv4(),
                    QInfo:`${Q.QuantityID}[${Q.QuantityTypeString}量:${Q.QuantityLocationDescription}${Q.QuantityName}]`,
                    QID:Q.QuantityID,
                    QuantityLocationDescription:Q.QuantityLocationDescription,
                    QuantityTypeString:Q.QuantityTypeString,
                    SelectTreeName:SelectTreeName,//量名称
                    QuantityValue:RealDataInfo[i].QuantityValue,
                    QuantityValid:(RealDataInfo[i].QuantityValid == false)?'无效':'有效',
                    TreeNodeID:RecordQfgTreenode.key,
                    GroupID:RecordQfgTreenode.GroupID
                 }
                )
              }
              QfgTableData.value = RecordAllQfgTableData
            }).catch((err)=>{
              ErrorHandle(err,'量信息获取失败')
            })
          }).catch((err)=>{
            ErrorHandle(err,'量实时数据获取失败')
          })
        }
      }).catch((err)=>{
        ErrorHandle(err,'量信息获取失败')
      })
    }
    //资源信息获取
    function GetZYinfo(node){// /EpolicyResourceinfo
      let ZYresult = generatePaths(node.TreeNodeResData)
      for(let i=0;i<ZYresult.length;i++){
        let SelectTreeName = ''
        SelectTreeName = `[${RecordQfgTreenode.TreeNodeName}][${ZYresult[i].path}]`
        RecordAllQfgZYTableData.push(
          {
            GroupID:RecordQfgTreenode.GroupID,
            TreeNodeID:RecordQfgTreenode.key,
            ZYInfo:ZYresult[i].path,
            ZYvalue:ZYresult[i].ZYvalue,
            TreeNodeResPath:ZYresult[i].path,
            TreeNodeResName:RecordQfgTreenode.TreeNodeName,
            key:uuidv4(),
            SelectTreeName:SelectTreeName,//量名称
            QID:SelectTreeName
          }
          )
          if(i == ZYresult.length - 1){
            QfgZYTableData.value = RecordAllQfgZYTableData;
          }
      }
    }
   function generatePaths(obj, parentKey = '') {
      let paths = [] as any;
      for (let key in obj) {
          if (obj.hasOwnProperty(key)) {
              let path = parentKey ? `${parentKey}/${key}` : `/${key}`;
              if (typeof obj[key] === 'string') {
                  try {
                      let parsedValue = JSON.parse(obj[key]);
                      if (typeof parsedValue === 'object' && parsedValue !== null) {
                          paths = paths.concat(generatePaths(parsedValue, path));
                      } else {
                          paths.push({path,ZYvalue:obj[key]});
                      }
                  } catch (e) {
                      paths.push({path,ZYvalue:obj[key]});; // 处理解析失败的情况
                  }
              } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                  paths = paths.concat(generatePaths(obj[key], path));
              } else {
                  paths.push({path,ZYvalue:obj[key]});;
              }
          }
      }
      return paths;
    }
    //---------------------------
    //量配置 按钮事件 //这里只有ok
    function ParmcfgModal(Otype){//RecordQfg_tableData 记录的采集量值
      if(Otype == 'ok'){
        if(M_parmType.value == 'ParamRealValue' || M_parmType.value == 'ParamRealValueArray'){
          if(RecordQfg_tableData.length > 0){
            IsShowQcfg.value = false;
            AddM_Insparm(CZ_type)//保存当前页数据
          }else{
            message.error('保存失败，请最少选择一项')
            return
          }
        }else{
          if(RecordQfgZY_tableData.length > 0){
            IsShowQcfg.value = false;
            AddM_Insparm(CZ_type)//保存当前页数据
          }else{
            message.error('保存失败，请最少选择一项')
            return
          }
        }
      }else{
        IsShowQcfg.value = false;
      }
    }
    //添加编辑实例参数
    function AddM_Insparm(type){
      if(type == "Add"){
        if(M_parmType.value == "ParamRealValue" && RecordQfg_tableData.length > 0){
          HandleParamRealValue(type)
        }else if(M_parmType.value == "ParamRealValueArray" && RecordQfg_tableData.length > 0){
          HandleParamRealValueArray(type)
        }else if(M_parmType.value == "ParamResData" && RecordQfgZY_tableData.length > 0){
          HandleParamResData(type)
        }else if(M_parmType.value == "ParamResDataArray" && RecordQfgZY_tableData.length > 0){
          HandleParamResDataArray(type)
        }
      }else{
        if(M_parmType.value == "ParamRealValue"){ 
          HandleParamRealValue(type)
        }else if(M_parmType.value == "ParamRealValueArray"){
          HandleParamRealValueArray(type)
        }else if(M_parmType.value == "ParamResData"){
          HandleParamResData(type)
        }else if(M_parmType.value == "ParamResDataArray"){
          HandleParamResDataArray(type)
        }
      }   
    }
    //采集量值  策略量数据组
    function HandleParamRealValue(type){
      let index = Record_page.value - 2
      if(type == "Add"){
        Recorddata[index] = {
          key:uuidv4(),
          ParamName:M_parmName.value,
          ParamType:ParamMap[M_parmType.value],
          CUQuantityID:[RecordQfg_tableData[0].QID],
          CUQuantityName:[RecordQfg_tableData[0].SelectTreeName],//量名
          MparpmSelect:[RecordQfg_tableData[0].SelectTreeName],
          Description:Recorddata[index].Description,
          TreeNodeIDs:[RecordQfg_tableData[0].TreeNodeID],
          GroupID:RecordQfg_tableData[0].GroupID,
          Qdata:RecordQfg_tableData,
        } 
      }else{
        // Recorddata[index].ParamName = M_parmName.value
        // Recorddata[index].ParamType = ParamMap[M_parmType.value]
        if(RecordQfg_tableData.length != 0){
          Recorddata[index].CUQuantityID =   [RecordQfg_tableData[0].QID]
          Recorddata[index].CUQuantityName = [RecordQfg_tableData[0].SelectTreeName]
          Recorddata[index].MparpmSelect =   [RecordQfg_tableData[0].SelectTreeName]
          //Recorddata[index].Description =    [RecordQfg_tableData[0].SelectTreeName]
          Recorddata[index].TreeNodeIDs =    [RecordQfg_tableData[0].TreeNodeID]
          Recorddata[index].Qdata = RecordQfg_tableData
        }
        // else{编辑的时候没选 就还显示原来的
        //   Recorddata[index].CUQuantityName = [M_parpmSelect.value]
        // }
      }
      M_parpmSelect.value = Recorddata[index].MparpmSelect
    }
    function HandleParamRealValueArray(type){
      let index = Record_page.value - 2
      let CUQuantityIDS = [] as any;
      let CUQuantityNameS = [] as any
      let TreeNodeIDs = [] as any
      if(type == "Add"){
        for(let i=0;i<RecordQfg_tableData.length;i++){
          CUQuantityIDS.push(RecordQfg_tableData[i].QID)
          CUQuantityNameS.push(RecordQfg_tableData[i].SelectTreeName)
          TreeNodeIDs.push(RecordQfg_tableData[i].TreeNodeID)
        }
        Recorddata[index]={
          key:uuidv4(),
          ParamName:M_parmName.value,
          ParamType:ParamMap[M_parmType.value],
          CUQuantityID:CUQuantityIDS,
          CUQuantityName:CUQuantityNameS,
          MparpmSelect:CUQuantityNameS,
          Description:Recorddata[index].Description,
          TreeNodeIDs:TreeNodeIDs,
          GroupID:RecordQfg_tableData[0].GroupID,
          Qdata:RecordQfg_tableData,
        }
      }else{
        for(let i=0;i<RecordQfg_tableData.length;i++){
          CUQuantityIDS.push(RecordQfg_tableData[i].QID)
          CUQuantityNameS.push(RecordQfg_tableData[i].SelectTreeName)
          TreeNodeIDs.push(RecordQfg_tableData[i].TreeNodeID)
        }
        // Recorddata[index].ParamName = M_parmName.value
        // Recorddata[index].ParamType = ParamMap[M_parmType.value]
        
        if(RecordQfg_tableData.length != 0){
          Recorddata[index].MparpmSelect = CUQuantityNameS
          //Recorddata[index].Description = CUQuantityNameS
          Recorddata[index].CUQuantityName = CUQuantityNameS
          Recorddata[index].CUQuantityID = CUQuantityIDS
          Recorddata[index].TreeNodeIDs = TreeNodeIDs
          Recorddata[index].Qdata = RecordQfg_tableData
        }
        // else{
        //   Recorddata[index].CUQuantityName = [M_parpmSelect.value]
        // }

      }
      M_parpmSelect.value = Recorddata[index].MparpmSelect
    }
    //资源量值  资源量数组
    function HandleParamResData(type){
      let index = Record_page.value - 2
      if(type == "Add"){
        Recorddata[index]={
          key:uuidv4(),
          ParamName:M_parmName.value,
          ParamType:ParamMap[M_parmType.value],
          CUQuantityID:[RecordQfgZY_tableData[0].SelectTreeName],
          CUQuantityName:[RecordQfgZY_tableData[0].SelectTreeName],//量名
          MparpmSelect:[RecordQfgZY_tableData[0].SelectTreeName],
          GroupID: RecordQfgZY_tableData[0].GroupID,
          TreeNodeIDs: [RecordQfgZY_tableData[0].TreeNodeID],
          Description:Recorddata[index].Description,
          TreeNodeResName: [RecordQfgZY_tableData[0].TreeNodeResName],
          TreeNodeResPath: [RecordQfgZY_tableData[0].TreeNodeResPath],
          Qdata:RecordQfgZY_tableData,
        } 
      }else{
        // Recorddata[index].ParamName = M_parmName.value
        // Recorddata[index].ParamType = ParamMap[M_parmType.value]
        if(RecordQfgZY_tableData.length != 0){
          //Recorddata[index].Description = [RecordQfgZY_tableData[0].SelectTreeName]
          Recorddata[index].MparpmSelect = [RecordQfgZY_tableData[0].SelectTreeName]
          Recorddata[index].CUQuantityName = [RecordQfgZY_tableData[0].SelectTreeName]
          Recorddata[index].CUQuantityID = [RecordQfgZY_tableData[0].SelectTreeName]
          Recorddata[index].TreeNodeIDs = [ RecordQfgZY_tableData[0].TreeNodeID]
          Recorddata[index].TreeNodeResName =  [RecordQfgZY_tableData[0].TreeNodeResName]
          Recorddata[index].TreeNodeResPath =  [RecordQfgZY_tableData[0].TreeNodeResPath]
          Recorddata[index].Qdata = RecordQfgZY_tableData
        }
        // else{
        //   Recorddata[index].CUQuantityName = [M_parpmSelect.value]
        // }
      }
      M_parpmSelect.value = Recorddata[index].MparpmSelect
    }
    function HandleParamResDataArray(type){
      let index = Record_page.value - 2
      let CUQuantityIDS = [] as any;
      let CUQuantityNameS = [] as any;
      let GroupID = ''
      let TreeNodeIDs = [] as any
      let TreeNodeResName = [] as any
      let TreeNodeResPath = [] as any
      if(type == "Add"){
        for(let i=0;i<RecordQfgZY_tableData.length;i++){
          CUQuantityIDS.push(RecordQfgZY_tableData[i].SelectTreeName) 
          CUQuantityNameS.push(RecordQfgZY_tableData[i].SelectTreeName)
          GroupID = RecordQfgZY_tableData[i].GroupID
          TreeNodeIDs.push(RecordQfgZY_tableData[i].TreeNodeID)
          TreeNodeResName.push(RecordQfgZY_tableData[i].TreeNodeResName) 
          TreeNodeResPath.push(RecordQfgZY_tableData[i].TreeNodeResPath) 
        }
        Recorddata[index] = {
          key:uuidv4(),
          ParamName:M_parmName.value,
          ParamType:ParamMap[M_parmType.value],
          CUQuantityID:CUQuantityIDS,
          CUQuantityName:CUQuantityNameS,
          MparpmSelect:CUQuantityNameS,
          GroupID:GroupID,
          TreeNodeIDs: TreeNodeIDs,
          Description:Recorddata[index].Description,
          TreeNodeResName: TreeNodeResName,
          TreeNodeResPath: TreeNodeResPath,
          Qdata:RecordQfgZY_tableData,
        }
        
      }else{
        for(let i=0;i<RecordQfgZY_tableData.length;i++){
          CUQuantityIDS.push(RecordQfgZY_tableData[i].SelectTreeName) 
          CUQuantityNameS.push(RecordQfgZY_tableData[i].SelectTreeName)
          TreeNodeIDs.push(RecordQfgZY_tableData[i].TreeNodeID)
          TreeNodeResName.push(RecordQfgZY_tableData[i].TreeNodeResName) 
          TreeNodeResPath.push(RecordQfgZY_tableData[i].TreeNodeResPath) 
        }
        // Recorddata[index].ParamName = M_parmName.value
        // Recorddata[index].ParamType = ParamMap[M_parmType.value]
        if(RecordQfgZY_tableData.length != 0){
          Recorddata[index].CUQuantityID = CUQuantityIDS
          Recorddata[index].CUQuantityName = CUQuantityNameS
          Recorddata[index].MparpmSelect = CUQuantityNameS
          //Recorddata[index].Description = CUQuantityNameS
          Recorddata[index].TreeNodeIDs = TreeNodeIDs
          Recorddata[index].TreeNodeResName = TreeNodeResName
          Recorddata[index].TreeNodeResPath = TreeNodeResPath
          Recorddata[index].Qdata = RecordQfgZY_tableData
        }
        // else{
        //   Recorddata[index].CUQuantityName = [M_parpmSelect.value]
        // }
      }
      M_parpmSelect.value = Recorddata[index].MparpmSelect
    }
    

    function onpageChange(page, pageSize){
      setTimeout(()=>{
        ParmModalSetRef.value.$el.focus()
      },20)
      //1.需要判断参数是否 填写 没写就不能向下点击 当前页码不变
      Record_page.value = page
      if(page == 1){
        Pagaechage.value = true;
        ISnextpage.value = false;
      }else{
        Pagaechage.value = false;
        M_parmName.value = Recorddata[page-2].ParamName
        M_parmType.value = ParamMap1[Recorddata[page-2].ParamType]
        M_parpmSelect.value = Recorddata[page-2].MparpmSelect
        M_Description.value = Recorddata[page-2].Description
        if(M_parpmSelect.value === ""){
          ISnextpage.value = false;
        }else{//可以取出来量做选中效果
          RecordQfg_tableData = []
          RecordQfgZY_tableData = []
          FillSelectQID(Recorddata[page-2])
          ISnextpage.value = false;
        }
      }
      if(Record_page.value === TotalPage.value){
        Isfinall.value = true
      }
    }
    watch(
      ()=>M_parpmSelect.value,
      (data)=>{
        if(data === ''){
          //ISnextpage.value = true;
          ISnextpage.value = false;
        }else{
          ISnextpage.value = false;
          if(Record_page.value === TotalPage.value){
            Isfinall.value = true
          }
        }
      }
    )
    //填充SelectQID
    let SelectQID = [] as any;
    let SelectTID = [] as any;
    let SelectZYQID = [] as any;
    function FillSelectQID(data){
      if(ParamMap1[data.ParamType] == 'ParamRealValue'){
        SelectQID = data.CUQuantityID 
        SelectTID = data.TreeNodeIDs
      }else if(ParamMap1[data.ParamType] == 'ParamRealValueArray'){
        SelectQID = data.CUQuantityID 
        SelectTID = data.TreeNodeIDs
      }else if(ParamMap1[data.ParamType] == 'ParamResData'){
        SelectZYQID = data.CUQuantityID 
        SelectTID = data.TreeNodeIDs
      }
      else if(ParamMap1[data.ParamType] == 'ParamResDataArray'){
        SelectZYQID = data.CUQuantityID 
        SelectTID = data.TreeNodeIDs
      }
      //SelectQID = [...new Set(SelectQID)]
      // SelectTID = [...new Set(SelectTID)]
      //SelectZYQID = [...new Set(SelectZYQID)]
    }
    function ParmModal(type){
      if(type == "canl"){
        closeModal()
      }else{
        //通知父组件 打开实例对话框  填充模板实例界面变量列表
        context.emit('UpdateTableData',[Recorddata,InsName.value,InsDes.value,IsInstancesEnable.value])
        closeModal()
      }
    }
    return {
      register,
      handleShow,
      TemID,
      TemName,
      InsID,
      InsName,
      IsInstancesEnable,
      InsDes,
      Pagaechage,
      IsShowQcfg,
      M_parmName,
      M_parmType,
      M_parpmSelect ,
      M_Description,
      ParmModalSet,
      QcgTreedata,
      selectedKeys,
      expandedKeys,
      QfgTableData,
      QfgTableColumn,
      rightQfgTableClick,
      rowQfgSelectionTable,
      onSelect,
      ParmcfgModal,
      Isfinall,
      Record_page,
      ISnextpage,
      Shaixaun,
      ShaixaunQfgTable,
      TotalPage,
      onpageChange,
      ParmModal,
      QfgZYTableData,
      QfgZYTableColumn,
      rowQfgZYSelectionTable,
      rightQfgZYTableClick,
      FirstInput,
      ParmModalSetRef
    }
  },
})
</script>
