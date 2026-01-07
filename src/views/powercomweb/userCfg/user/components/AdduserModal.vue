<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    :title="modtitle"
    @visible-change="handleShow"
    :closable="false"
    width="1100px"
    wrapClassName="wk_AddBasicModal DefaultModal"
    :centered="true"
  >
     <div style="display:flex;width:100%;">
       <div style="width:50%;height:300px;border-right: 1px solid white;min-width:550px ">
          <div class="AdduserModaldiv0" v-if="modtitle == '编辑用户组'">
            <div class="AdduserModaldiv01">组ID</div>
            <div class="AdduserModaldiv02"><a-input v-model:value="GroupNameID" :disabled="true"></a-input></div>
         </div>
         <div class="AdduserModaldiv1">
          <div class="AdduserModaldiv11">组名称</div>
          <div class="AdduserModaldiv12"><a-input v-model:value="GroupNameI" placeholder="请输入组名称" ref="FirstInput" tabindex="1"></a-input></div>
         </div>
         <div class="AdduserModaldiv2">
          <div class="AdduserModaldiv21">组描述</div>
          <div class="AdduserModaldiv22"><a-input style="width:320px" v-model:value="GroupDescribe" placeholder="请输入组描述" tabindex="2"></a-input></div>
         </div>
         <div class="AdduserModaldiv2">
          <div class="AdduserModaldiv21">数据集</div>
          <div class="AdduserModaldiv22">
            <a-select 
              v-model:value="DataSet"
              label-in-value
              placeholder="请选择"
              style="width: 320px;"
              :disabled="GroupNameID === '0000'"
            >
              <a-select-option v-for="item in datasetList" :key="item.DataSetID" :value="item.DataSetID">{{`${item.DataSetName}[${item.DataSetID}]`}}</a-select-option>
            </a-select>
          </div>
         </div>
       </div>
      <div style="width:50%;min-width:550px">
          <a-divider style="margin-top:-0.5%">功能类型选择</a-divider>
          <div class="DefaultTable">
              <a-table
                :columns="columns2"
                :data-source="data2"
                :scroll="{ x: 380, y: 568 }"
                :row-selection="rowSelection"
                :customRow="rightClick"
                :pagination="false"
                size="small"
                bordered
              />
          </div>
      </div>
     </div>
    <template v-slot:footer >
      <div style="height:35px">
        <a-button type="primary" style="position:absolute;right:100px" @click="Addclick()" v-if="modtitle != '编辑用户组'" tabindex="90">添加</a-button>
        <a-button type="primary" style="position:absolute;right:100px" @click="Editclick()" v-if="modtitle == '编辑用户组'" tabindex="91">保存</a-button>
        <a-button style="position:absolute;right:20px" @click="close()" tabindex="92">取消</a-button>
      </div>
    </template>
   
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref ,reactive,computed,watch, onMounted, VNode} from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { message } from 'ant-design-vue';
  import { UsersInfoStore } from '@/store/modules/usersManage';
  import Modal9 from './AddphotoModal.vue';
  import {TabKeyKZ} from '@/common/common'
  import{ ErrorHandle} from '@/common/common'
import { fetchDataSets } from '@/api/sys/user';
import { Dataset } from '../../dataset/type';
  export default defineComponent({
    components: { BasicModal, Modal9 },
    props:['HandleType','HandleFtype','RecordData'],
    setup(props) {
      const FirstInput = ref(null) as any
      const modtitle = ref('添加用户组') as any;
      const UserStore = UsersInfoStore();
      const [register, { closeModal }] = useModalInner();
      const loading = ref(true);
      const valuerole = ref();
      const valuefun = ref();
      const userName = ref();
      const realName = ref();
      const password = ref();
      const userDescription = ref();
      const GroupNameI = ref('') as any;
      const GroupNameID = ref('') as any;
      const GroupDescribe = ref('') as any;
      const DataSet = ref<{label: any, value: string}>({label: '', value: ''})
      const columns2 = [
        {
          title: '功能类型',
          dataIndex: 'FunctionType',
          width: 80,
          align: 'center',
          ellipsis: true,
        },
        {
          title: '功能名称',
          dataIndex: 'FunctionTypeName',
          width: 150,
          ellipsis: true,
          align: 'center',
        },
        {
          title: '描述',
          dataIndex: 'FunctionTypeDescribe',
          width: 150,
          ellipsis: true,
          align: 'center',
        },
        
      ];
      const data2 = ref([]) as any;//功能组信息table
      const state = reactive({
        selectedRowKeys: [],
      }) as any;
      let RecordFtypes = [] as any;//不知道能不能传空
      const selectRow = (record:any) => {
        const selectedRowKeys = [...state.selectedRowKeys] as any;
        if (selectedRowKeys.indexOf(record.key) >= 0) {
          selectedRowKeys.splice(selectedRowKeys.indexOf(record.key), 1);
          RecordFtypes.splice(RecordFtypes.indexOf(record.key), 1);
        } else {
          selectedRowKeys.push(record.key);
          RecordFtypes.push(record)
        }
        state.selectedRowKeys = selectedRowKeys;
        if(record.FunctionType == 'R'){
          state.selectedRowKeys.push(record.key)
          RecordFtypes.push(record)
        }
      };
      const rowSelection = computed(() => {
        return {
          // getCheckboxProps: (record) => ({
          //   style: { display: 'none' },
          // }),
          // hideSelectAll: true,
          // columnWidth: 0,
          selectedRowKeys: state.selectedRowKeys,
          onChange: (selectedRowKeys,record) => {
            if(record.length === 0){
              RecordFtypes = []
              state.selectedRowKeys = []
              for(let j=0;j<data2.value.length;j++){
                if(data2.value[j].FunctionType == 'R'){
                  state.selectedRowKeys.push(data2.value[j].key);
                  RecordFtypes.push(data2.value[j])
                  break;
                }
              }
            }else{
              RecordFtypes = record
              state.selectedRowKeys = selectedRowKeys;
              let FunctionTypeMap = record.map((item)=>item.FunctionType)
              if(!FunctionTypeMap.includes('R')){
                for(let j=0;j<data2.value.length;j++){
                  if(data2.value[j].FunctionType == 'R'){
                    state.selectedRowKeys.push(data2.value[j].key);
                    RecordFtypes.push(data2.value[j])
                    break;
                  }
                }
              }
            }
           
          },
        };
      });
      const rightClick = (record) => {
        return {
          onClick: () => {
            selectRow(record);
          },
        };
      };
      function handleShow(visible: boolean) {
        data2.value = [];
        state.selectedRowKeys = [];
        RecordFtypes = [];
        if(visible == true){
          InitData(props.HandleType)
         if(UserStore.getFunctionInfo.length == 0){
            let result = UserStore.getFTypes();
            result.then((data)=>{
              let FinallData = [] as any;
              if(data != undefined){
                FinallData = data;
              }
              for(let i=0;i<FinallData.length;i++){
                const {FunctionType,FunctionTypeName,FunctionTypeDescribe} = FinallData[i];
                data2.value.push({
                  key:i,
                  FunctionType,FunctionTypeName,FunctionTypeDescribe
                })
                if(i == FinallData.length-1){
                  SelectData2()
                }
              }
            }).catch((err)=>{
             ErrorHandle(err)
            })
          }else{
            let FinallData = [] as any;
            FinallData = UserStore.getFunctionInfo;
            for(let i=0;i<FinallData.length;i++){
                const {FunctionType,FunctionTypeName,FunctionTypeDescribe} = FinallData[i];
                data2.value.push({
                  key:i,
                  FunctionType,FunctionTypeName,FunctionTypeDescribe
                })
                if(i == FinallData.length-1){// && props.HandleType == 'edit'
                  SelectData2()
                }
            }

          }
        }
        TabKeyKZ(visible,FirstInput)
      }
      function SelectData2(){
        if(props.HandleType == 'edit'){
          for(let k=0;k<props.HandleFtype.length;k++){
            for(let j=0;j<data2.value.length;j++){
              if(props.HandleFtype[k].FunctionType == data2.value[j].FunctionType){
                state.selectedRowKeys.push( data2.value[j].key);
                RecordFtypes.push(data2.value[j])
                break;
              }
            }
          }
        }else{
          for(let j=0;j<data2.value.length;j++){
            if(data2.value[j].FunctionType == 'R'){
              state.selectedRowKeys.push(data2.value[j].key);
              RecordFtypes.push(data2.value[j])
              break;
            }
          }
        }
      }
      function close(){
        closeModal();
      }
      function Addclick(){
        let GroupNameMap = [] as any;
        if(UserStore.getGroup.length > 0){
          GroupNameMap =  UserStore.getGroup.map((item)=>item.GroupName)
        }
        if(GroupNameI.value == ''){
          message.error({content:'组名称不能为空',key:'1'});
          return;
        }
        if(GroupNameMap.includes(GroupNameI.value)){
          message.error({content:'组名称重复',key:'1'});
          return;
        }
        if(!DataSet.value.value){
          message.error({content:'数据集不能为空',key:'1'});
          return;
        }
        if(RecordFtypes.length === 0){
          message.error({content:'功能点不能为空',key:'1'});
          return;
        }
        let GroupFunctionTypeInfo = [] as any;
        for(let i = 0;i<RecordFtypes.length;i++){
          GroupFunctionTypeInfo.push(
            {
              FunctionType:RecordFtypes[i].FunctionType
            }
          )
        }
        let list = {
          GroupName:GroupNameI.value,
          DataSetID: DataSet.value.value,
            DataSetName: DataSet.value.label[0].children?.replace(/\[[^\]]*]$/, '') ?? '',
          GroupDescribe:GroupDescribe.value,
          GroupFunctionTypeInfos:GroupFunctionTypeInfo,
        }
        UserStore.addGroup(list,RecordFtypes)//添加用户组
        closeModal()
        
      }
      function Editclick(){
        let GroupNameMap = [] as any;
        if(UserStore.getGroup.length > 0){
          GroupNameMap =  UserStore.getGroup.filter(item => item.GroupName !== props.RecordData.GroupName).map(item => item.GroupName);
        }
        if(GroupNameI.value == ''){
          message.error({content:'组名称不能为空',key:'1'});
          return;
        }
        if(GroupNameMap.includes(GroupNameI.value)){
          message.error({content:'组名称重复',key:'1'});
          return;
        }
        if(!DataSet.value.value){
          message.error({content:'数据集不能为空',key:'1'});
          return;
        }
        if(RecordFtypes.length === 0){
          message.error({content:'功能点不能为空',key:'1'});
          return;
        }
        let GroupFunctionTypeInfo = [] as any;
        for(let i = 0;i<RecordFtypes.length;i++){
          GroupFunctionTypeInfo.push(
            {
              FunctionType:RecordFtypes[i].FunctionType
            }
          )
        }
        let list = {
          GroupID:GroupNameID.value,
          GroupName:GroupNameI.value,
          DataSetID: DataSet.value.value,
          DataSetName: DataSet.value.label[0].children?.replace(/\[[^\]]*]$/, '') ?? '',
          GroupDescribe:GroupDescribe.value,
          GroupFunctionTypeInfos:GroupFunctionTypeInfo.sort((a, b) => a.FunctionType.localeCompare(b.FunctionType)),
        }
        UserStore.editGroup(list,RecordFtypes.sort((a, b) => a.FunctionType.localeCompare(b.FunctionType)))//编辑用户组
        closeModal();
        
      }

      // watch(
      //   ()=>props.HandleType,
      //   (newdata,oldata)=>{
      //     // if(newdata == 'add'){
      //     //   modtitle.value = '添加用户组';
      //     //   GroupNameID.value = '';
      //     //   GroupNameI.value = '';
      //     //   GroupDescribe.value = '';
      //     // }else if(newdata == 'edit'){////如果是编辑的话就把功能勾上
      //     //   modtitle.value = '编辑用户组';
      //     //   GroupNameID.value = props.RecordData.GroupID;
      //     //   GroupNameI.value = props.RecordData.GroupName;
      //     //   GroupDescribe.value = props.RecordData.GroupDescribe;
      //     // }
      //   },
      //   {deep:true}
      // )
      function InitData(newdata){
        if(newdata == 'add'){
          modtitle.value = '添加用户组';
          GroupNameID.value = '';
          GroupNameI.value = '';
          GroupDescribe.value = '';
          DataSet.value.value = ''
          DataSet.value.label = ''
        }else if(newdata == 'edit'){////如果是编辑的话就把功能勾上
          modtitle.value = '编辑用户组';
          GroupNameID.value = props.RecordData.GroupID;
          GroupNameI.value = props.RecordData.GroupName;
          DataSet.value.value = props.RecordData.DataSetID
          DataSet.value.label = `${props.RecordData.DataSetName}[${props.RecordData.DataSetID}]`
          GroupDescribe.value = props.RecordData.GroupDescribe;
        }
      }
      // watch(
      //   ()=>props.RecordData,
      //   (newdata,oldata)=>{
      //     if(newdata){
      //       GroupNameID.value = props.RecordData.GroupID;
      //       GroupNameI.value = props.RecordData.GroupName;
      //       GroupDescribe.value = props.RecordData.GroupDescribe;
      //     }
      //   },
      //   {deep:true}
      // )
      const datasetList = ref<Dataset[]>([])
      async function getDataset() {
        try {
          const { result } = await fetchDataSets()
          datasetList.value = result
        } catch (error) {
          ErrorHandle(error)
        }
      }

      onMounted(() => {
        getDataset()
      })

      return {
        modtitle,
        rightClick,
        rowSelection,
        close,
        closeModal,
        loading,
        handleShow,
        userName,
        realName,
        password,
        userDescription,
        valuerole,
        valuefun,
        register,
        GroupNameI,
        GroupDescribe,
        columns2,
        data2,
        Addclick,
        Editclick,
        GroupNameID,
        FirstInput,
        DataSet,
        datasetList
      };
    },
  });
</script>
<style scoped>
 .AdduserModaldiv0{
    width:60%;
    display:flex;
    margin-left:20%;
    margin-top:5%
  }
  .AdduserModaldiv01{
    font-size: 15px;
    margin-top:1.5%;
  }
  .AdduserModaldiv02{
    margin-left: 15%;
  }
  .AdduserModaldiv1{
    width:60%;
    display:flex;
    margin-left:20%;
    margin-top:5%
  }
  .AdduserModaldiv11{
    font-size: 15px;
    margin-top:1.5%;
  }
  .AdduserModaldiv12{
    margin-left: 10%;
  }
  .AdduserModaldiv2{
    width:80%;
    display:flex;
    margin-left:20%;
    margin-top:3%
  }
  .AdduserModaldiv21{
    font-size: 15px;
    margin-top:1.5%;
  }
  .AdduserModaldiv22{
    margin-left: 7.5%;
  }
</style>
