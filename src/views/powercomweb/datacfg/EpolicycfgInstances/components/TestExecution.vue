<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="量数据"
    @visible-change="handleShow"
    :canFullscreen="false"
    width="55%"
    :minHeight="400"
    :useWrapper="true"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
    <div style="width:100%;height:400px" class="DefaultTable">
      <a-table 
        :columns="R_ExpressionTableColumn"
        :data-source="R_ExpressionTableData"
        :pagination="false"
        size="small"
        bordered
        :scroll="{ x: '100%', y:300}"
        @resizeColumn="handleResizeColumn"
      >
      <template #bodyCell="{ column,record}">
        <template v-if="column.dataIndex !== 'QuantityValid' && column.dataIndex !== 'ParamName'"> 
          <a-input v-model:value="record[column.dataIndex]"></a-input>
        </template>
        <template v-if="column.dataIndex === 'QuantityValid'"> 
          <a-select
            ref="select"
            v-model:value="record.QuantityValid"
            style="width:100px"
            >
            <a-select-option value="有效">有效</a-select-option>
            <a-select-option value="无效">无效</a-select-option>
          </a-select>
          
        </template>
      </template>
      </a-table>
    </div>
   <template v-slot:footer>
      <a-button type="primary" @click="CSExpression()">测试</a-button>
      <a-button type="error" @click="closeModal()">关闭</a-button>
    </template>
  </BasicModal>


</template>
<script lang="ts">
import { defineComponent,ref ,computed,reactive,watch} from 'vue'
import { BasicModal, useModalInner,useModal } from '@/components/Modal';
import { message ,Modal} from 'ant-design-vue';
import { EpolicyStore } from '@/store/modules/EpolicycfgStore'
import {ErrorHandle} from '@/common/common'

import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
import { AmcfgStore } from '@/store/modules/amconfigStore';
import { json } from 'stream/consumers';
import {cloneDeep} from 'es-toolkit';
export default defineComponent({
  components: { BasicModal },
  props:['R_ExpressionTableData','InsID'],
  setup(props,context) {
   
    const epolicyStore  =  EpolicyStore()
    const TreeMenuRouteStore = getTreeMenuRouteStore();
    const AMcfgStore = AmcfgStore();
   
    const [register, { closeModal }] = useModalInner();
   
    
    let RecordQID = [] as any;
    const QuantityValidMap= {
      true:'有效',
      false:'无效'
    }
    const R_ExpressionTableData = ref([]) as any;
    const R_ExpressionTableColumn = ref([
      {
        title: '变量名称',
        dataIndex: 'ParamName',
        ellipsis: true,
        align: 'center',
        resizable: true,
        width:120,
        sorter: {
          compare: (a, b) => a.ParamName.localeCompare(b.ParamName),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '量ID',
        dataIndex: 'QID',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QID.localeCompare(b.QID),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '量名称',
        dataIndex: 'QName',
        ellipsis: true,
        align: 'center',
        resizable: true,
        sorter: {
          compare: (a, b) => a.QName.localeCompare(b.QName),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '量值',
        dataIndex: 'QuantityValue',
        ellipsis: true,
        align: 'center',
        resizable: true,
        width:100,
        sorter: {
          compare: (a, b) => a.QuantityValue.localeCompare(b.QuantityValue),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '单位',
        dataIndex: 'QuantityUnit',
        ellipsis: true,
        align: 'center',
        resizable: true,
        width:60,
        sorter: {
          compare: (a, b) => a.QuantityUnit.localeCompare(b.QuantityUnit),
        },
        sortDirections: ["descend", "ascend","descend"],
      },
      {
        title: '量有效',
        dataIndex: 'QuantityValid',
        ellipsis: true,
        align: 'center',
        width:130,
        resizable: true,
        sorter: {
          compare: (a, b) => a.QuantityValid.localeCompare(b.QuantityValid),
        },
        sortDirections: ["descend", "ascend","descend"],
      },

    ])
    function handleResizeColumn(w, col) {
      col.width = w;
    }
    function handleShow(visible){
      RecordQID = []
      let Data = cloneDeep(props.R_ExpressionTableData)
      if(Data.length > 0){
        R_ExpressionTableData.value = Data.filter(item => item.QID.indexOf('EpolicyResourceinfo') === -1 )//去掉资源ID
        RecordQID = R_ExpressionTableData.value.map(item => item.QID).filter((it)=>it !== ''); // 映射出符合条件对象的名字
        if(RecordQID.length > 0){
          GetQinfo()
        }
      }
    }
    //获取量实时数据
    function GetQinfo(){
      let IDs = {
        QuantityIDs:RecordQID
      }
      Promise.all([
        AMcfgStore.GetQuantityInfosFormIDs(IDs),
        AMcfgStore.GetRealDataInfo(IDs),
      ]).then((res)=>{

        let QuantityInfos = res[0]?.result
        let RealDataInfo = res[1]?.result
        for(let i=0;i<QuantityInfos.length;i++){
          for(let j=0;j<R_ExpressionTableData.value.length;j++){
            if(R_ExpressionTableData.value[j].QID == QuantityInfos[i].QuantityID){
              let datainfo = RealDataInfo.find((item) => item.QuantityID == QuantityInfos[i].QuantityID)
              if(datainfo){
                if(QuantityInfos[i].QuantityTypeString == "遥测" || QuantityInfos[i].QuantityTypeString == "遥调"){
                  R_ExpressionTableData.value[j].QuantityValue = datainfo.QuantityValue
                }else{
                  R_ExpressionTableData.value[j].QuantityValue = datainfo.QuantityValueString
                }
                R_ExpressionTableData.value[j].QuantityUnit = datainfo.QuantityUnit
                R_ExpressionTableData.value[j].QuantityValid = QuantityValidMap[datainfo.QuantityValid]
              }
              
            }
          }
        }
      }).catch((err)=>{
        ErrorHandle(err,'量实时数据获取失败')
      })
    }
    function CSExpression(){
      let Parmdata = JSON.parse(JSON.stringify(R_ExpressionTableData.value)) || []
      if(Parmdata.length == 0){
        message.error({content:"请先配置变量",key:'1'})
        return
      }
      Parmdata = Parmdata.filter((item)=>item.QID !== '')
      for(let i=0;i<Parmdata.length;i++){
        if(Parmdata.QID !== ''){
          Parmdata[i].QuantityValue = isNaN(Number(Parmdata[i].QuantityValue))?YXYKDataValue(Parmdata[i].QuantityValue):parseFloat(Parmdata[i].QuantityValue)
          Parmdata[i].QuantityValid = (Parmdata[i].QuantityValid == '有效')?true:false
          if(i == Parmdata.length - 1){
            context.emit('ExpressionData',Parmdata)
          }
        }
      }
    }
    function YXYKDataValue(data){
      if(data){
        if(data.indexOf('正常') != -1 || data.indexOf('开机') != -1){
          return 0;
        }else{
          return 1;
        }
      }
      
    }
    return{
      register,
      handleShow,
      handleResizeColumn,
      CSExpression,
      R_ExpressionTableData,
      R_ExpressionTableColumn,
      closeModal
    }
  },
})
</script>
