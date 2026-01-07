<template>
  <div class="DefaultTable" style="width:100%;height:100%;display:flex">
    <div class="lhx_userpart1">
        <div class="listuser" style="height:100%" ref="RefTable" v-auto-page-size="{callback: updatePageSize}">
          <a-dropdown :trigger="['contextmenu']" @visibleChange="TableMenuvisibleChange">
            <div>
              <a-table
                :columns="columns1"
                :data-source="data1"
                :row-selection="rowSelection"
                :customRow="rightClick"
                :pagination="pagination1"
                @change="handleChange1"
                size="small"
                bordered
                :style="{height:scrollY-50+'px'}"
              />
            </div>
            <template #overlay>
              <a-menu v-if="RecordData && CurrentUserInfo && CurrentUserInfo[0].UserInfo.UserName == 'Admin' && CurrentUserInfo[0].UserInfo.GroupID == '0000'">
                <a-menu-item key="1" @click="add()"><template #icon>
                <Icon  icon="添加节点|svg"/>
               </template>添加用户组</a-menu-item>
                <a-menu-item key="2" @click="revise()"><template #icon >
                <Icon  icon="修改节点|svg"/>
               </template>编辑用户组</a-menu-item>
                <a-menu-item key="3" @click="deleter()"><template #icon>
                <Icon  icon="删除节点|svg"/>
               </template>删除用户组</a-menu-item>
                <!-- <a-menu-item key="4" @click="cfgMagngeTree()"  v-if="IsAdminGroup"><template #icon>
                <Icon  icon="配置管理|svg"/>
               </template>配置监控树节点</a-menu-item> -->
              </a-menu>
              <a-menu v-else-if="RecordData && CurrentUserInfo && CurrentUserInfo[0].UserInfo.GroupID == '0000' && RecordData.GroupID != '0000'">
                <a-menu-item key="1" @click="add()"><template #icon>
                <Icon  icon="添加节点|svg"/>
               </template>添加用户组</a-menu-item>
                <a-menu-item key="2" @click="revise()"><template #icon >
                <Icon  icon="修改节点|svg"/>
               </template>编辑用户组</a-menu-item>
                <a-menu-item key="3" @click="deleter()"><template #icon>
                <Icon  icon="删除节点|svg"/>
               </template>删除用户组</a-menu-item>
                <!-- <a-menu-item key="4" @click="cfgMagngeTree()"  v-if="IsAdminGroup"><template #icon>
                <Icon  icon="配置管理|svg"/>
               </template>配置监控树节点</a-menu-item> -->
              </a-menu>
              <a-menu v-else-if="CurrentUserInfo && CurrentUserInfo[0].UserInfo.GroupID == '0000'">
                <a-menu-item key="1" @click="add()">
                  <template #icon>
                    <Icon  icon="添加节点|svg"/>
                  </template>添加用户组
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
    </div>
    <div class="lhx_userpart2">
        <div class="listfunpoint" style="height:100%">
          <a-dropdown :trigger="['contextmenu']">
          <div>
            <a-table
              :columns="columns2"
              :data-source="data2"
              :scroll="{ x: 690, y: 568 }"
              :row-selection="rowSelection2"
              :customRow="rightClick1"
              :pagination="false"
              size="small"
              bordered
            />
          </div>
          <template #overlay>
              <a-menu>
                <a-menu-item  @click="XiangxiFinfo()" v-if="data2.length > 0"><template #icon>
                <Icon  icon="详细信息|svg"/>
               </template>详细功能信息</a-menu-item>
              </a-menu>
            </template>
           </a-dropdown>
        </div>
    </div>
  </div>
  <Modal5 @register="registerM5" :HandleType="HandleType" :HandleFtype="HandleFtype" :RecordData="RecordData"/>
  <Modal6 @register="registerM6" />
  <Modal7 @register="registerM7" />
  <BasicModal
    v-bind="$attrs"
    @register="registerBasicModal"
    title="功能信息"
    @visible-change="handleShow"
    width="1100px"
    wrapClassName="DefaultModal"
    :showCancelBtn="false"
    :showOkBtn="false"
    :centered="true"
  >
    <a-table
      :columns="ChildColums2"
      :data-source="Childdata2"
      :scroll="{ x: 300, y:400}"
      bordered
      :pagination="pagination2"
       @change="handleChange2"
      class="DefaultTable"
      size="small"
      />
    <!-- <template v-slot:footer >
    
        <div style="height:35px">
          <a-button style="position:absolute;right:20px" @click="close()">关闭</a-button>
        </div>
      </template> -->
  </BasicModal>
</template>
<script lang="ts">
  import {onBeforeUnmount, defineComponent, ref, reactive, computed,onMounted,h,VNode } from 'vue';
  import { useModal,BasicModal } from '@/components/Modal';
  import Modal5 from './AdduserModal.vue';
  import Modal6 from './ReviseuserModal.vue';
  import Modal7 from './DeleteuserModal.vue';
  import { UsersInfoStore } from '@/store/modules/usersManage';
  import { message,Modal } from 'ant-design-vue';
  import { Icon } from '@/components/Icon';

  export default defineComponent({
    components: {Icon, Modal5, Modal6, Modal7,BasicModal,},
    setup() {
      let resizeObserver = null as any;
      const RefTable = ref(null) as any;
      const scrollY = ref(500);
      const IsAdminGroup = ref(false)
      const HandleType = ref('') as any;
      const HandleFtype = ref([]) as any;
      const [registerM5, { openModal: openModal5,}] = useModal();
      const [registerBasicModal, { openModal: openBasicModal,closeModal}] = useModal();
      const [registerQuickCfgTreeNode,{openModal:openQuickCfgTreeNode}]  = useModal();
      const UserStore = UsersInfoStore();
      const pagination1 = ref({
        current: 1,
        pageSize: 20,
        defaultPageSize: 20,
        pageSizeOptions: ['20', '40', '100'],
        showSizeChanger:true,
      })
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
      const columns1 = [
        {
          title: '组ID',
          dataIndex: 'GroupID',
          width: 60,
          fixed: 'left',
          ellipsis: true,
        },
        {
          title: '组名称',
          dataIndex: 'GroupName',
          width: 80,
          ellipsis: true,
        },
        {
          title: '描述',
          dataIndex: 'GroupDescribe',
          width: 160,
          ellipsis: true,
        },
        {
          title: '所属数据集',
          dataIndex: 'DataSetName',
          width: 100,
          ellipsis: true,
        }
      ];
      const data1 = ref([]) as any;//用户组信息table
      const stateTable1 = reactive({
        selectedRowKeys: [],
      }) as any;
      const rowSelection = computed(() => {
        return {
          getCheckboxProps: () => ({
            style: { display: 'none' },
          }),
          hideSelectAll: true,
          columnWidth: 0,
          selectedRowKeys: stateTable1.selectedRowKeys,
          onChange: (selectedRowKeys) => {
            stateTable1.selectedRowKeys = selectedRowKeys;
          },
        };
      });
      function selectRowTable1(record,e){
        if(e==1){
          if(stateTable1.selectedRowKeys[0] == record.key){
            stateTable1.selectedRowKeys = [];
          }else{
            stateTable1.selectedRowKeys = [record.key];
          }
        }else{
          if(stateTable1.selectedRowKeys[0] != record.key){
            stateTable1.selectedRowKeys = [record.key];
          }
        }
      }
      function TableMenuvisibleChange(visible:boolean){
        if(!visible){
          RecordData.value = null
          IsAdminGroup.value = false
          stateTable1.selectedRowKeys = []
        }
      }
      function rightClick(record) {
        return {
          onContextmenu: (event) => {
            FillFunctionTypeInfos(record)
            RecordData.value = record
            selectRowTable1(record,2)
            RightclickValidation()
            event.preventDefault();
          },
          onClick: () => {
            RecordData.value = null
            selectRowTable1(record,1)
            FillFunctionTypeInfos(record)
          },
        };
      }
      function RightclickValidation(){
        //CurrentUserInfo.value
        IsAdminGroup.value = false
        if(localStorage.getItem('GroupID') === '0000' && RecordData.value.GroupID !== '0000'){//如果登录的是超级用户组 可以给其他用户组快速配置
          IsAdminGroup.value = true
        }
      }
      const columns2 = [
        {
          title: '功能类型',
          dataIndex: 'FunctionType',
          width: 120,
          ellipsis: true,
        },
        {
          title: '功能名称',
          dataIndex: 'FunctionTypeName',
          width: 150,
          ellipsis: true,
        },
        {
          title: '描述',
          dataIndex: 'FunctionTypeDescribe',
          width: 150,
          ellipsis: true,
        },
        {
          title: '组ID',
          dataIndex: 'GroupID',
          width:0.1,
          ellipsis: true,
        },
        
      ];
      const RecordData = ref(null) as any;
      const pagination2 = ref({
        current: 1,
        pageSize: 20,
        defaultPageSize: 20,
        pageSizeOptions: ['20', '40', '100'],
        showSizeChanger:true,
      })
      function handleChange2(p, filters, sorter) {//未确认量告警分页
        //pagination2.value.current = p.current;//当前也页码
        //pagination2.value.pageSize = p.pageSize;//当前一页显示的数量
        if(p.pageSize !== pagination2.value.pageSize){
          pagination2.value.current = 1;
        }else{
          pagination2.value.current = p.current;
        }
        pagination2.value.pageSize = p.pageSize
      }
      const data2 = ref([]) as any;//功能组信息table
      const ChildColums2 = [
        {
          title: '序号',
          dataIndex: 'key',
          width: 80,
          ellipsis: true,
           customRender: (record) => {
            if(pagination2.value.current > 1){
              return record.index + 1 +(pagination2.value.current -1) * (pagination2.value.pageSize)
            }else{
              return record.index + 1
            }
          },
        },
        {
          title: '服务名',
          dataIndex: 'ServerName',
          width: 120,
          ellipsis: true,
        },
         {
          title: '功能名',
          dataIndex: 'FunctionName',
          width: 120,
          ellipsis: true,
        },
         {
          title: '功能描述',
          dataIndex: 'FunctionDescribe',
          width: 120,
          ellipsis: true,
        },
      ]
      let  RecordData2 = ref('') as any;
      const Childdata2 = ref([]) as any;
      let RecChilddata2 = [] as any;
      let groupInfo = [] as any
      const CurrentUserInfo = ref(null) as any;
      onMounted(()=>{
        RecordData.value = null
        CurrentUserInfo.value = JSON.parse(localStorage.getItem('LoginUserInfo') as any);
        pagination1.value.current = 1;//当前也页码
        pagination1.value.pageSize = 20;//当前一页显示的数量
        HandleData()
        resizeObserver = new ResizeObserver(entries => {
        const {width,height } = entries[0].contentRect;
          scrollY.value = height
        })
        resizeObserver.observe(RefTable.value);
      })
      function HandleData(){
        //if(CurrentUserQuanxian()){
          if(UserStore.getGroup.length == 0){//用户组为空 调用获取用户组接口
            UserStore.getGroups();
          }else{
            groupInfo = UserStore.getGroup;
            HandleGroupInfo();
          }
        //}
        // else{
        //   message.info({content:"你的权限不够,无法获取用户组信息,请联系管理员"})
        //   data1.value = []
        //   data2.value = []
        // }
        if(UserStore.getFunctionInfo.length == 0){//获取功能点
          UserStore.getFTypes()
        }else{
          FillChilddata2()
        }
      }
      onBeforeUnmount(() => {
        resizeObserver.disconnect();
      });
      
      UserStore.$onAction(({ name, args })=>{//获取用户信息
        if(name == 'setGroupInfo'){
          setTimeout(()=>{
            groupInfo = UserStore.getGroup || [];
            if(groupInfo.length > 0){
              HandleData()
            } 
          },100)
        }else if(name == 'setFunctionInfo'){
          setTimeout(()=>{
            FillChilddata2()
          },100)
        }
      })
      function HandleGroupInfo(){
        data1.value = [];
        for(let i=0;i<groupInfo.length;i++){
          const {GroupID,GroupName,GroupDescribe} = groupInfo[i];
          data1.value.push(
            {
              key:i+1,
              GroupID,
              GroupName,
              GroupDescribe,
              ...groupInfo[i]
            },
          )
          if( i === groupInfo.length - 1){
             if(RecordData.value){
              FillFunctionTypeInfos(RecordData.value)
            }else{
              FillFunctionTypeInfos(groupInfo[0])
              stateTable1.selectedRowKeys = [data1.value[0].key]
            }
          }
        }
      }

      //填充用户组的功能表格
      function FillFunctionTypeInfos(record){
        data2.value = [];
        stateTable1.selectedRowKeys = [record.key]
        for(let i=0;i<groupInfo.length;i++){
          if(groupInfo[i].GroupID == record.GroupID){
            if(groupInfo[i].GroupFunctionTypeInfos != undefined && groupInfo[i].GroupFunctionTypeInfos != ''){
              for(let j=0;j<groupInfo[i].GroupFunctionTypeInfos.length;j++){
                const {GroupID,FunctionType,FunctionTypeName,FunctionTypeDescribe} = groupInfo[i].GroupFunctionTypeInfos[j];
                data2.value.push(
                  {
                    GroupID,FunctionType,FunctionTypeName,FunctionTypeDescribe
                  }
                )
              }
            }
            
            break;
          }
        }
      }
      //添加用户组
      function add(){
        HandleType.value = 'add';
        HandleFtype.value = []
        setTimeout(()=>{
          openModal5(true)
        },500)
      }
      //编辑用户组
      function revise(){
        HandleType.value = 'edit';
        HandleFtype.value = data2.value;
        setTimeout(()=>{
          openModal5(true)
        },500)
        
      }
      //删除用户组 
      function deleter(){//先判断有没有用户信息  没有就请求一遍
        Modal.confirm(
          {
            title:'是否要删除当前用户组',
            content: `是否要删除--${RecordData.value.GroupName}`,
            onOk(){
              if(UserStore.getUsers.length == 0){
                UserStore.getAllUser();//调取用户信息接口
              }else{//判断能否删除 根据ID
                let UsersInfo = UserStore.getUsers;
                  let num =0;
                  for(let i=0;i<UsersInfo.length;i++){
                    if(UsersInfo[i].GroupID == RecordData.value.GroupID){
                      num = num + 1;
                      break;
                    }
                  }
                if(num == 0){//可以删除
                  UserStore.delGroup({"GroupID":RecordData.value.GroupID})
                }else{//有与用户组关联的用户 无法删除
                  message.info({content:"存在用户使用该用户组无法删除",key:'1'})
                }
              }
            },
            onCancel() {},
            class:"DefaultConfirm",
          }
        )
        
      }
      UserStore.$onAction(({ name, args })=>{//获取用户信息
        if(name == 'setUsers'){
          setTimeout(()=>{
            let UsersInfo = UserStore.getUsers || [];
            if(UsersInfo.length > 0){
              let num =0;
              for(let i=0;i<UsersInfo.length;i++){
                if(UsersInfo[i].GroupID == RecordData.value.GroupID){
                  num = num + 1;
                  break;
                }
              }
              if(num == 0 && UsersInfo.length>0){//可以删除
                UserStore.delGroup({"GroupID":RecordData.value.GroupID})
              }else{//有与用户组关联的用户 无法删除
                message.info({content:"存在用户使用该用户组无法删除",key:'1'})
              }
            }
          },100)
        }
      })
      //应该先判断用户权限
      function CurrentUserQuanxian(){
        let ISAddnum = 0;
        let flag = false;
        if(CurrentUserInfo.value[0].GroupInfo != undefined){
          let FunType = CurrentUserInfo.value[0].GroupInfo.GroupFunctionTypeInfos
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
         //填充详细功能信息
      function FillChilddata2(){
        RecChilddata2 = []
        Childdata2.value = [];
        for(let i=0;i<UserStore.getFunctionInfo.length;i++){
          let FunctionInfo = UserStore.getFunctionInfo[i].FunctionInfos
          let FunctionData = [] as any
          for(let j=0;j<FunctionInfo.length;j++){
            const {ServerName,FunctionName,FunctionDescribe} = FunctionInfo[j];
            FunctionData.push(
              {
                key:j+1,
                ServerName,FunctionName,FunctionDescribe
              }
            )
            if(j == FunctionInfo.length - 1){
              RecChilddata2.push(
                {
                  key:UserStore.getFunctionInfo[i].FunctionType,
                  data:FunctionData,
                }
              )
            }
          }
        }
      }
      function rightClick1(record){
        return {
          onContextmenu: (event) => {
          RecordData2 = record
          event.preventDefault();
          },
        };
      }
      function XiangxiFinfo(){
        pagination2.value.current = 1
        pagination2.value.pageSize = 20
        for(let i=0;i<RecChilddata2.length;i++){
          if(RecChilddata2[i].key == RecordData2.FunctionType){
            Childdata2.value = RecChilddata2[i].data;
            break;
          }
        }
        openBasicModal(true)
      }
      function close(){
        closeModal()
      }
      //配置树节点
      function cfgMagngeTree(){
        openQuickCfgTreeNode(true)
      }
      function updatePageSize(size: number) {
        pagination1.value.pageSize = size
      }
      return {
        HandleType,
        columns1,
        columns2,
        data1,
        rightClick,
        data2,
        add,
        registerM5,
        revise,
        HandleFtype,
        RecordData,
        deleter,
        Childdata2,
        ChildColums2,
        rightClick1,
        XiangxiFinfo,
        registerBasicModal,
        close,
        cfgMagngeTree,
        registerQuickCfgTreeNode,
        IsAdminGroup,
        rowSelection,
        RefTable,
        scrollY,
        TableMenuvisibleChange,
        handleChange2,
        pagination2,
        pagination1,
        handleChange1,
        CurrentUserInfo,
        updatePageSize,
      };
    },
  });
</script>
