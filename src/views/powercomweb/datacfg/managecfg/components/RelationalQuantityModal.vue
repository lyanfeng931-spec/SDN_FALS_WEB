<script lang="ts">
  import { defineComponent, ref, watch, computed,reactive,toRefs} from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg';
  import { message, Modal } from 'ant-design-vue';
  import type { TableColumnsType } from 'ant-design-vue';
  import { getNewTreeListStore } from '@/views/powercomweb/monitorsystem/components/treeDataStore';
  import { AmcfgStore } from '@/store/modules/amconfigStore';
  import {ErrorHandle} from '@/common/common'
  import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
  import {getDevice} from '@/api/sys/AmConfig/Amcfg';
  import { router } from '@/router';
  import { SearchOutlined } from '@ant-design/icons-vue';
  import { usePermissionStore } from '@/store/modules/permission';
  import { EpolicyStore } from '@/store/modules/EpolicycfgStore';
import { getInstancesInfos, getTemplateInfos } from '@/api/sys/Epolicycfg/Epolicycfg';
  export default defineComponent({
    components: { BasicModal,SearchOutlined },
    setup(props,context) {
      let IScancle = true
      const TreeMenuRouteStore = getTreeMenuRouteStore();
      const datacfgInstance = datacfgStore();
      datacfgInstance.$onAction(({ name, args }) => {
        if (name == 'setdataRelationalQinfo' && args.length == 1) {
          setTimeout(() => {
            RecordAlldataRelationalQ.value= datacfgInstance.getdataRelationalQinfo;
          }, 10);
        }
      });
      const TreeListStore = getNewTreeListStore();
      const amcfgStore = AmcfgStore();
      amcfgStore.$onAction(({ name, args }) => {
        if (name == 'SetAMTree' && args.length == 1){
          setTimeout(()=>{
            AMTreeData.value[0].children = amcfgStore.getAMTree.map(item => item)
          },100)
        }
        if(name == 'SetCOLLCUID' && args.length == 1){//监测到RTDB后台增加删除修改设备
          setTimeout(()=>{
            if(amcfgStore.GetCOLLCUID.length !== 0){
              if(amcfgStore.GetCOLLCUID[1] == "EditQuantityIDs"){//说明通过RTDB修改量的内容
                
              }else{
                GetDeviceInfoByCUID(amcfgStore.GetCOLLCUID[0].CUID)
              }
              
            }
          },300)
          
        }
        if (name == 'SetCollectUnitInfo' && args.length == 1){
          UpdateMenuListByCuname()
        }
      });
      const epolicyStore = EpolicyStore();
      // epolicyStore.$onAction(({ name, args }) => {
      //   if (name == 'SetInstancesInfos' && args.length == 1) {
      //     setTimeout(() => {
      //      let InsInfo = epolicyStore.GetInstancesInfos;
      //      const templates = epolicyStore.GetTemInfos
      //      let Record_nstancesInfos = JSON.parse(JSON.stringify(epolicyStore.GetInstancesInfos))
      //      templates.forEach(item => {
      //         let nstancesInfos = Record_nstancesInfos.filter(
      //           item => item.TemplateID == item.TemplateID,
      //         )
      //         let Temchildren = [] as any
      //         for (let j = 0; j < nstancesInfos.length; j++) {
      //           Temchildren.push({
      //             // title: "实例_" + nstancesInfos[j].InstancesID,
      //             title: nstancesInfos[j].InstancesName,
      //             key: nstancesInfos[j].InstancesID,
      //             type: 'Ins',
      //             ID: nstancesInfos[j].InstancesID,
      //             InstancesType: nstancesInfos[j].InstancesType,
      //           })
      //         }
      //         EpolicyTreeData.value[0].children.push({
      //           // title: "模板_" + item.TemplateID, TemplateName
      //           title: item.TemplateName,
      //           key: `temp-${item.TemplateID}`,
      //           type: 'temp',
      //           ID: item.TemplateID,
      //           children: Temchildren,
      //           TemplateType: item.TemplateType,
      //         })
      //       })
      //     }, 10);
      //   }
      // });
      const ISelect = ref(true)//true显示采集管理量列表 false显示策略管理量列表
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();
      //策略管理数据定义
      const EpolicyTreeData = ref([{ title: '策略管理树', key: 'rootEpolicy', children: [] }]) as any; //采集数信息
      const EpolicyexpandedKeys = ref(['rootEpolicy'])
      const EpolicyselectedKeys = ref([]) as any;
      const dataRelationalQFilter = ref('') as any;
      const dataRelationalQFilter1 = ref('') as any;
      const dataRelationalQFilter2 = ref('') as any;
      const dataFilter = ref('') as any;
      const dataFilter1 = ref('') as any;
      const dataFilter2 = ref('') as any;
      const selectedRowELKeysRelationalQ = ref([]) as any;
      const rowSelectionELRelationalQ = computed(() => {
        return {
          columnWidth: 40,
          selectedRowKeys: selectedRowELKeysRelationalQ,
          onChange: (RowKeys) => {
            selectedRowELKeysRelationalQ.value = RowKeys;
          },
        };
      });
      function customRowELRelationalQ(record) {
        return {
          onClick: () => {
            selectRowELRelationalQ(record, 1);
          },
          onContextmenu: (event) => {
            selectRowELRelationalQ(record, 2);
            event.preventDefault();
          },
        };
      }
       const selectRowELRelationalQ = (record, e) => {
        const RowKeys = [...selectedRowELKeysRelationalQ.value];
        if (e == 1) {
          if (RowKeys.indexOf(record.key) >= 0) {
            RowKeys.splice(RowKeys.indexOf(record.key), 1);
          } else {
            RowKeys.push(record.key);
          }
        } else if (e == 2) {
          if (RowKeys.indexOf(record.key) >= 0) {
          } else {
            RowKeys.push(record.key);
          }
        }
        selectedRowELKeysRelationalQ.value = RowKeys;
      };
      const EpolicyRightTable = ref([]) as any;//未关联
      const RecordAllEpolicyData = ref([]) as any;
      const selectedERowKeysACQ = ref([]) as any;//选中的量ID
      const rowSelectionERACQ = computed(() => {
        return {
          columnWidth: 40,
          selectedRowKeys: selectedERowKeysACQ,
          onChange: (RowKeys) => {
            selectedERowKeysACQ.value = RowKeys;
          },
        };
      });
      function customRowERACQ(record) {
        return {
          onClick: () => {
            selectRowERACQ(record, 1);
          },
          onContextmenu: (event) => {
            selectRowERACQ(record, 2);
            event.preventDefault();
          },
        };
      }
      const selectRowERACQ = (record, e) => {
        const RowKeys = [...selectedERowKeysACQ.value];
        if (e == 1) {
          if (RowKeys.indexOf(record.key) >= 0) {
            RowKeys.splice(RowKeys.indexOf(record.key), 1);
          } else {
            RowKeys.push(record.key);
          }
        } else if (e == 2) {
          if (RowKeys.indexOf(record.key) >= 0) {
          } else {
            RowKeys.push(record.key);
          }
        }
        selectedERowKeysACQ.value = RowKeys;
      };

      let Record_Epolic = null as any;
      function EpolicyonSelect(selectedKeys, info){
        if (info.node.type === 'template') return
        pagination2.value.current = 1
        pagination2.value.pageSize = 20
        ISelect.value = false
        Record_Epolic = info.node
        currentAMTreetype.value = 'CU';
        EpolicyselectedKeys.value = [Record_Epolic.key] 
        selectedKeysAMT.value = []
        IScancle = false
        if (!selectedKeys.length) return
        ACQdataupdate(); 
      }
      function FIllEpolicyRightTable(node){
        if(!Record_Epolic) return
        if(node.key == 'rootEpolicy') return
        RecordAllEpolicyData.value = []
        selectedERowKeysACQ.value = []
        const allRelationalQRowKeys = RecordAlldataRelationalQ.value.map((item) => item.QuantityID);//先把左侧已经关联过的量ID统计出来
        epolicyStore.GetQuantityInfosByInsID(node.key).then((res)=>{
          let result = res.result;
          for(let i=0;i<result.length;i++){
            if (!allRelationalQRowKeys.includes(result[i].QuantityID)){
              result[i].key = result[i].QuantityID
              RecordAllEpolicyData.value.push(
                result[i]
              )
            }
          }
        }).catch((err)=>{
          ErrorHandle(err)
        })
      }
     //配置管理数据定义
      const pagination1 = ref({
        current: 1,
        pageSize: 20,
        defaultPageSize: 20,
        pageSizeOptions: ['20', '50', '75', '100'],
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
      const columnsRelationalQ = ref<TableColumnsType>([
        {
          title: '量描述',
          dataIndex: 'QuantityLocationDescription',
          width: 218,
          ellipsis: true,
          align: 'left',
        },
        {
          title: '量名称',
          dataIndex: 'QuantityName',
          width: 218,
          ellipsis: true,
          align: 'left',
        },
        {
          title: '量类型',
          dataIndex: 'QuantityTypeString',
          width: 100,
          ellipsis: true,
          align: 'left',
        },
        {
          title: '量ID',
          dataIndex: 'QuantityID',
          width: 100,
          ellipsis: true,
          align: 'left',
        },
      ]);
      const dataRelationalQ = ref([]) as any; //关联量列表信息
      const RecordAlldataRelationalQ = ref([]) as any;//记录关联量列表 用于筛选
      watch(
        ()=>RecordAlldataRelationalQ.value,
        (data)=>{
          dataRelationalQ.value = data
          FilterTableData(1)
        },
        {deep:true}
      )
      watch(
        ()=>RecordAllEpolicyData.value,
        (data)=>{
          EpolicyRightTable.value = data
          FilterTableData(2)
        },
        {deep:true}
      )
      const expandedKeys = ref([]) as any; //展开节点
      const selectedKeysAMT = ref([]) as any; //当前节点
      const AMTreeData = ref([{ title: '采集管理树', key: 'root', children: [] }]); //采集数信息
      const pagination2 = ref({
        current: 1,
        pageSize: 20,
        defaultPageSize: 20,
        pageSizeOptions: ['20', '50', '75', '100'],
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
      
      const columnsACQ = ref<TableColumnsType>([
        {
          title: '量描述',
          dataIndex: 'QuantityLocationDescription',
          width: 218,
          ellipsis: true,
          align: 'left',
        },
        {
          title: '量名称',
          dataIndex: 'QuantityName',
          width: 218,
          ellipsis: true,
          align: 'left',
        },
        {
          title: '量类型',
          dataIndex: 'QuantityTypeString',
          width: 100,
          ellipsis: true,
          align: 'left',
        },
        {
          title: '量ID',
          dataIndex: 'QuantityID',
          width: 100,
          ellipsis: true,
          align: 'left',
        },
      ]);
      const dataACQ = ref([]) as any; //采集量列表信息
      const RecorddataACQ = ref([]) as any;//记录右侧所有的数据
      watch(
        ()=>RecorddataACQ.value,
        (data)=>{
          dataACQ.value = data;
          FilterTableData(2)
        },
        {deep:true}
      )
      const currentAMTreetype = ref(); //当前采集树节点类型

      const userID = ref();
      const DataSetID = localStorage.getItem('DataSetID');
      const treenodeID = ref();
      async function ACQdataupdate() {
        if(!IScancle){
          dataRelationalQFilter.value = ''
          dataRelationalQFilter1.value = ''
          dataRelationalQFilter2.value = null
          dataFilter.value = ''
          dataFilter1.value = ''
          dataFilter2.value = null
        }
        if (currentAMTreetype.value == 'CU') {
          await FIllEpolicyRightTable(Record_Epolic)
        } else if (currentAMTreetype.value == 'Device') {
          await FillTableACQ()
        }
        FilterTableData(1)//因为筛选条件清空 左侧xi-uyao复原
      }
      //填充右侧量列表
      function FillTableACQ(){
        RecorddataACQ.value = [];
        selectedRowKeysACQ.value = []
        if(!Record_Node || Record_Node.DeviceID == undefined) return
        amcfgStore.GetQuantityinfo(Record_Node.DeviceID).then((res) => {
            const Qdata = res;
            const allRelationalQRowKeys = RecordAlldataRelationalQ.value.map((item) => item.QuantityID);//先把左侧已经关联过的量ID统计出来
            for (let i = 0; i < Qdata.length; i++) {
              if (!allRelationalQRowKeys.includes(Qdata[i].QuantityID)){//判断右侧量列表的量ID是否存在  不存在的说明未关联就留下量信息 
                RecorddataACQ.value.push({
                  QuantityLocationDescription: Qdata[i].QuantityLocationDescription,
                  QuantityID: Qdata[i].QuantityID,
                  QuantityName: Qdata[i].QuantityName,
                  QuantityTypeString: Qdata[i].QuantityTypeString,
                  key: Qdata[i].QuantityID,
                  QuantityStateString: Qdata[i].QuantityStateString,
                  AlertLevel: Qdata[i].AlertLevel,
                  AlertTrigger: Qdata[i].AlertTrigger,
                  QuantityAlarmTime: Qdata[i].QuantityAlarmTime,
                  QuantityAlarmEnable: Qdata[i].QuantityAlarmEnable,
                  QuantityAlarmUUID: Qdata[i].QuantityAlarmUUID,
                  QuantityDescription: Qdata[i].QuantityDescription,
                  QuantityAlarmAckFlag: Qdata[i].QuantityAlarmAckFlag,
                  QuantityAlarmAckInfo: Qdata[i].QuantityAlarmAckInfo,
                  QuantityAlarmAckTime: Qdata[i].QuantityAlarmAckTime,
                  QuantityAlarmClearTime: Qdata[i].QuantityAlarmClearTime,
                  UpValue: Qdata[i].UpValue,
                  UpReconverValue: Qdata[i].UpReconverValue,
                  UpAlarmLevel: Qdata[i].UpAlarmLevel,
                  Up2Value: Qdata[i].Up2Value,
                  Up2ReconverValue: Qdata[i].Up2ReconverValue,
                  Up2AlarmLevel: Qdata[i].Up2AlarmLevel,
                  LowValue: Qdata[i].LowValue,
                  LowReconverValue: Qdata[i].LowReconverValue,
                  LowAlarmLevel: Qdata[i].LowAlarmLevel,
                  Low2Value: Qdata[i].Low2Value,
                  Low2ReconverValue: Qdata[i].Low2ReconverValue,
                  Low2AlarmLevel: Qdata[i].Low2AlarmLevel,
                  QuantityUnit: Qdata[i].QuantityUnit,
                  Alert0Show: Qdata[i].Alert0Show,
                  Alert1Show: Qdata[i].Alert1Show,
                  CUID: Qdata[i].CUID,
                  DeviceID: Qdata[i].DeviceID,
                  QuantityType: Qdata[i].QuantityType,
                  QuantityState: Qdata[i].QuantityState,
                });
              }
            }
          }).catch((err)=>{
            ErrorHandle(err,'/econf/setRelateQuantitys')
          })
      }
      const policyTemplates = ref<any[]>([])
      const policyInstances = ref<any[]>([])
      async function getPolicyTemplates() {
        try {
          const { result } = await getTemplateInfos()
          policyTemplates.value = result
        } catch(err) {
          ErrorHandle(err)
        }
      }
      
      async function getPolicyInstances() {
        try {
          const { result } = await getInstancesInfos()
          policyInstances.value = result
        } catch(err) {
          ErrorHandle(err)
        }
      }

      async function getPolicyTree() {
        await getPolicyTemplates()
        await getPolicyInstances()
        const result: any[] = []
        policyTemplates.value.forEach(template => {
          result.push({
            title: template.TemplateName,
            key: `temp-${template.TemplateID}`,
            type: 'template',
            children: policyInstances.value.filter(instance => instance.TemplateID === template.TemplateID)
                .map(instance => ({
                  title: instance.InstancesName,
                  key: instance.InstancesID,
                  type: 'instance',
                }))
          })
        })
        EpolicyTreeData.value[0].children = result
      }

      async function handleShow(visible: boolean) {
        if (visible) {
          dataRelationalQFilter.value = ''
          dataRelationalQFilter1.value = ''
          dataRelationalQFilter2.value = null
          dataFilter.value = ''
          dataFilter1.value = ''
          dataFilter2.value = null
          pagination1.value.current = 1
          pagination1.value.pageSize = 20
          
          pagination2.value.current = 1
          pagination2.value.pageSize = 20
          
          ISelect.value = true;
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          currentAMTreetype.value = '';
          expandedKeys.value = ['root'];
          selectedKeysAMT.value = [];
          RecordAlldataRelationalQ.value = [];
          dataRelationalQ.value = [];
          selectedRowKeysRelationalQ.value = [];
          dataACQ.value = [];
          RecorddataACQ.value = [];
          selectedRowKeysACQ.value = [];
          AMTreeData.value[0].children = []
          for(let i=0;i<amcfgStore.getAMTree.length;i++){
            AMTreeData.value[0].children.push(amcfgStore.getAMTree[i])
          }
          RecordAlldataRelationalQ.value = datacfgInstance.getdataRelationalQinfo;//填充左侧关联量列表
          
          userID.value = datacfgInstance.getUserID;
          treenodeID.value = datacfgInstance.getTreeNodeID;
          loading.value = false;
          //策略管理数据
          //EpolicyexpandedKeys.value = ['rootEpolicy']
          EpolicyselectedKeys.value = []
          EpolicyTreeData.value[0].children = []
          await getPolicyTree()
          // epolicyStore.GetInsInfos()//获取实例信息
          EpolicyRightTable.value = []
          RecordAllEpolicyData.value = []
          selectedERowKeysACQ.value = []

          SelectTreeNode()
          setModalProps({ loading: false, confirmLoading: false });
        }
      }
      //根据已关联的量的第一个一个选中树节点
     function SelectTreeNode(){
      if(RecordAlldataRelationalQ.value.length > 0){
        currentAMTreetype.value = 'Device'
        Record_Node ={DeviceID:RecordAlldataRelationalQ.value[0].DeviceID}
        expandedKeys.value = ['root',RecordAlldataRelationalQ.value[0].CUID,RecordAlldataRelationalQ.value[0].DeviceID]
        //selectedKeysAMT.value = [RecordAlldataRelationalQ.value[0].DeviceID];
        
        let FilterRelationalQ = RecordAlldataRelationalQ.value.filter((item)=>!item.QuantityID.includes('EPOLICY_'))
        selectedKeysAMT.value = [...new Set(FilterRelationalQ.map((item)=>item.DeviceID))]
        let FilterRelationalEPOLICYQ = RecordAlldataRelationalQ.value.filter((item)=>item.QuantityID.includes('EPOLICY_'))
        if(FilterRelationalEPOLICYQ.length > 0){
          EpolicyselectedKeys.value = [...new Set(FilterRelationalEPOLICYQ.map((item)=>item.DeviceID.split('@')[1]))]
        }
        ISelect.value = true
        IScancle = false
        Record_Node = RecordAlldataRelationalQ.value[0]
        ACQdataupdate(); 
        setTimeout(()=>{
          SrollTree()
        },1000)
      }
     }
     function SrollTree(){
      if(document.getElementsByClassName('ant-tree-treenode-selected')){
        let domArr = document.getElementsByClassName('ant-tree-treenode-selected')
        for(let i=0;i<domArr.length;i++){
          let item = domArr[i]
          item.scrollIntoView({block:'center',})
        } 
      }
     }
      const selectedRowKeysRelationalQ = ref([]) as any;//记录选择了那些量
      const rowSelectionRelationalQ = computed(() => {
        return {
          // getCheckboxProps: () => ({
          //   style: { display: 'none' },
          // }),
          // hideSelectAll: true,
          columnWidth: 40,
          selectedRowKeys: selectedRowKeysRelationalQ,
          onChange: (RowKeys) => {
            selectedRowKeysRelationalQ.value = RowKeys;
          },
        };
      });
      function customRowRelationalQ(record) {
        return {
          onClick: () => {
            selectRowRelationalQ(record, 1);
          },
          onContextmenu: (event) => {
            selectRowRelationalQ(record, 2);
            event.preventDefault();
          },
        };
      }
      const selectRowRelationalQ = (record, e) => {
        const RowKeys = [...selectedRowKeysRelationalQ.value];
        if (e == 1) {
          if (RowKeys.indexOf(record.key) >= 0) {
            RowKeys.splice(RowKeys.indexOf(record.key), 1);
          } else {
            RowKeys.push(record.key);
          }
        } else if (e == 2) {
          if (RowKeys.indexOf(record.key) >= 0) {
          } else {
            RowKeys.push(record.key);
          }
        }
        selectedRowKeysRelationalQ.value = RowKeys;
      };
      const selectALLRelationalQ = () => {
        const allRowKeys = dataRelationalQ.value.map((item) => item.key);
        selectedRowKeysRelationalQ.value = allRowKeys;//统计出来全选的key值
      };
      const selectINVERTRelationalQ = () => {
        const allRowKeys = dataRelationalQ.value.map((item) => item.key);
        const unselectedRowKeys = allRowKeys.filter(
          (key) => !selectedRowKeysRelationalQ.value.includes(key),
        );
        selectedRowKeysRelationalQ.value = unselectedRowKeys;//和上面取反
      };
      const selectNONERelationalQ = () => {
        selectedRowKeysRelationalQ.value = [];
      };
      function SaveRelationalQ() {
        let alarmList = TreeMenuRouteStore.getalarmList;
        const count = selectedRowKeysRelationalQ.value.length;
        if(count === 0){
          Modal.info({content: '取消关联失败，请先选择你要取消的量',});
          return
        }
        Modal.confirm({
          title: '操作提示',
          content: '请确认是否取消所选' + count + '个量的关联!',
          onOk() {
            message.info({ content: '取消关联操作中...', key: 'guanlian', duration: 30 });
            const CUquantityIDs = RecordAlldataRelationalQ.value.filter((info) => !selectedRowKeysRelationalQ.value.includes(info.key))//取消就是重新设置
            .map((item) => {
                return { 
                  "CUID": item.CUID,
                  "DeviceID": item.DeviceID,
                  "QuantityID": item.key
                };
               }
              );
            const list = {
              GroupID: userID.value,
              DataSetID: DataSetID,
              TreeNodeID: treenodeID.value,
              CUQuantityIDs: CUquantityIDs,
            };
            TreeListStore.SetRelateQuantitys(list).then((res) => {
              message.destroy();
              message.success({content: '取消关联成功',});
              RecordAlldataRelationalQ.value = RecordAlldataRelationalQ.value.filter((item) =>
                CUquantityIDs.find((CUitem) => CUitem.QuantityID === item.QuantityID)
              );
              alarmList = alarmList.filter((item)=>!selectedRowKeysRelationalQ.value.includes(item.QuantityID))
              TreeMenuRouteStore.setAlarmlist(alarmList)
              
              selectedRowKeysRelationalQ.value = [];
              IScancle = true
              ACQdataupdate();
              context.emit('UPdateRelateInfo')
              
            }).catch((err)=>{
              ErrorHandle(err,'/econf/setRelateQuantitys')
            });
          },
          class:"DefaultConfirm",
        });
      }

      function cancelRelateInvalidQ() {
        let alarmList = TreeMenuRouteStore.getalarmList;
        const allQ = RecordAlldataRelationalQ.value
        const invalidQIds = allQ.filter(item => !item.CUID).map(item => item.QuantityID)
        if (!invalidQIds.length) {
          Modal.info({
            title: '没有未配置的无效关联量',
            class: 'tips-modal',
          })
          return
        }
        const relateQ = allQ.filter(item => !!item.CUID)
        const params = {
          GroupID: userID.value,
          DataSetID: DataSetID,
          TreeNodeID: treenodeID.value,
          CUQuantityIDs: relateQ
        }
        Modal.confirm({
          title: '取消所有无效关联量',
          content: '确认取消所有无效关联量吗？',
          class: 'DefaultConfirm',
          onOk() {
             TreeListStore.SetRelateQuantitys(params).then((res) => {
              message.destroy();
              message.success({content: '取消关联成功',});
              RecordAlldataRelationalQ.value = RecordAlldataRelationalQ.value.filter((item) =>
                relateQ.find((CUitem) => CUitem.QuantityID === item.QuantityID)
              );
              alarmList = alarmList.filter((item)=>!selectedRowKeysRelationalQ.value.includes(item.QuantityID))
              TreeMenuRouteStore.setAlarmlist(alarmList)
              
              selectedRowKeysRelationalQ.value = [];
              IScancle = true
              ACQdataupdate();
              context.emit('UPdateRelateInfo')
              
            }).catch((err)=>{
              ErrorHandle(err,'/econf/setRelateQuantitys')
            });
          }
        })
       
      }

      //树左键
      let Record_Node = null as any;
      
      function onSelect(selectedKeys, info) {
        pagination2.value.current = 1
        pagination2.value.pageSize = 20
        ISelect.value = true
        currentAMTreetype.value = 'Device';
        Record_Node = info.node;
        selectedKeysAMT.value = [Record_Node.key]
        EpolicyselectedKeys.value = []
        IScancle = false
        if (!selectedKeys.length) return
        ACQdataupdate();
        
      }
      function relevance() {
        const count = selectedRowKeysACQ.value.length + selectedERowKeysACQ.value.length;
        if(count == 0){
          message.info({content: '关联失败，请先选择你要关联的量'});
          return
        }
        //需要把左侧以关联的量和 右侧新增的都带上 把新关联的和已经关联过的统计到一起
        Modal.confirm({
          title: '操作提示',
          content: '请确认是否添加' + count + '个量的关联!',
          onOk() {
            message.info({ content: '关联操作中...', key: 'guanlian', duration: 30 });
            let dataRelationalQbackup = JSON.parse(JSON.stringify(RecordAlldataRelationalQ.value));//左侧所有已关联的量
            RecorddataACQ.value.forEach((item) => {
              if (selectedRowKeysACQ.value.includes(item.key)) {
                dataRelationalQbackup.push(item);
              }
            });
            RecordAllEpolicyData.value.forEach((item) => {
              if (selectedERowKeysACQ.value.includes(item.key)) {
                dataRelationalQbackup.push(item);
              }
            });
            const CUquantityIDs = dataRelationalQbackup.map(
              (item) => {
                return { 
                  "CUID": item.CUID,
                  "DeviceID": item.DeviceID,
                  "QuantityID": item.key
                };
              }
              
            );
            const list = {
              GroupID: userID.value,
              DataSetID: DataSetID,
              //TreeNodeID: treenodeID.value,
              TreeNodeID:datacfgInstance.getTreeNodeID,
              CUQuantityIDs: CUquantityIDs,
            };
            TreeListStore.SetRelateQuantitys(list).then((res) => {
              message.destroy();
              if (res.code == 200) {
                message.success('关联成功')
                RecorddataACQ.value = RecorddataACQ.value.filter(
                  (item) => !selectedRowKeysACQ.value.includes(item.key),
                );
                RecordAllEpolicyData.value = RecordAllEpolicyData.value.filter(
                  (item) => !selectedERowKeysACQ.value.includes(item.key),
                );
                
                selectedRowKeysACQ.value = [];
                selectedERowKeysACQ.value = []
                context.emit('UPdateRelateInfo')
              } else {
                message.error(res.message)
              }
            });
          },
          class:"DefaultConfirm",
        });
      }
      const selectedRowKeysACQ = ref([]) as any;//右侧选中的量key
      const rowSelectionACQ = computed(() => {
        return {
          columnWidth: 40,
          selectedRowKeys: selectedRowKeysACQ,
          onChange: (RowKeys) => {
            selectedRowKeysACQ.value = RowKeys;
          },
        };
      });
      function customRowACQ(record) {
        return {
          onClick: () => {
            selectRowACQ(record, 1);
          },
          onContextmenu: (event) => {
            selectRowACQ(record, 2);
            event.preventDefault();
          },
        };
      }
      const currentQuantityLocationDescription = ref();
      const selectRowACQ = (record, e) => {
        const RowKeys = [...selectedRowKeysACQ.value];
        if (e == 1) {
          if (RowKeys.indexOf(record.key) >= 0) {
            RowKeys.splice(RowKeys.indexOf(record.key), 1);
          } else {
            RowKeys.push(record.key);
          }
        } else if (e == 2) {
          if (RowKeys.indexOf(record.key) >= 0) {
          } else {
            RowKeys.push(record.key);
          }
          currentQuantityLocationDescription.value = record.QuantityLocationDescription;
        }
        selectedRowKeysACQ.value = RowKeys;
      };
      const selectALLACQ = () => {
        if(ISelect.value){
          const allRowKeys = dataACQ.value.map((item) => item.key);
          selectedRowKeysACQ.value = allRowKeys;
        }else{
          const allRowKeys = EpolicyRightTable.value.map((item) => item.key);
          selectedERowKeysACQ.value= allRowKeys

        }
      };
      const selectINVERTACQ = () => {
        if(ISelect.value){
          const allRowKeys = dataACQ.value.map((item) => item.key);
          const unselectedRowKeys = allRowKeys.filter(
            (key) => !selectedRowKeysACQ.value.includes(key),
          );
          selectedRowKeysACQ.value = unselectedRowKeys;
        }else{
          const allRowKeys = EpolicyRightTable.value.map((item) => item.key);
          const unselectedRowKeys = allRowKeys.filter(
            (key) => !selectedERowKeysACQ.value.includes(key),
          );
          selectedERowKeysACQ.value = unselectedRowKeys;
        } 
      };
      const selectNONEACQ = () => {
        if(ISelect.value){
          selectedRowKeysACQ.value = [];
        }else{
          selectedERowKeysACQ.value = []
        }
      };

      function tjclick() {
        datacfgInstance.createnewdataRelationalQinfo(RecordAlldataRelationalQ.value);
        currentAMTreetype.value = '';
        expandedKeys.value = [];
        selectedKeysAMT.value = [];
        dataRelationalQ.value = [];
        RecordAlldataRelationalQ.value = [];
        selectedRowKeysRelationalQ.value = [];
        dataACQ.value = [];
        RecorddataACQ.value = []
        selectedRowKeysACQ.value = [];
        closeModal();
      }

       //根据采集单元ID获取设备更新采集单元信息
      function GetDeviceInfoByCUID(CUID){
        let ChildrenData = [] as any;
        getDevice(CUID).then((res)=>{
          let result  = res.result
          let CUinfo = JSON.parse(JSON.stringify(amcfgStore.getCollectUnitInfo));
          for(let j = 0; j < result.length; j++){
            result[j].path ='/aMconfig/' + encodeURIComponent(result[j].CUID) + `/${encodeURIComponent(result[j].DeviceID)}`;
            (result[j].component = '/powercomweb/datacfg/AMconfig/index'),
            (result[j].name ='/AMconfig/' + encodeURIComponent(result[j].CUID) + `/${encodeURIComponent(result[j].DeviceID)}`);
            result[j].children = [];
            result[j].meta = {
              title: result[j].DeviceName,
              icon: 'package|svg',
            };
            ChildrenData.push(result[j]);
          }
          for(let i=0;i<CUinfo.length;i++){
            if(CUinfo[i].CUID == CUID){
              CUinfo[i].children  = ChildrenData;
              amcfgStore.SetCollectUnitInfo(CUinfo)
              break;
            }
          }
        }).catch((err)=>{
          ErrorHandle(err,'/ecu/getDeviceInfos')
        })
      }
      //更新所点击采集单元的目录菜单 和 路由 这是添加新的RTDB 点击启动之后 或者点击某一项的启动或则停止
      let Record_CUNAME = '';
      const permissionStore = usePermissionStore() as any;
      function UpdateMenuListByCuname(){
        let SerchMenuNum = 0;
        if(Record_CUNAME == ''){
          Record_CUNAME = amcfgStore.GetCOLLECTIONUNITSTATE.CUName
        }
        for (let i = 0; i < permissionStore.getBackMenuList.length; i++) {
          if (permissionStore.getBackMenuList[i].name == 'routes.datacfg.datacfg') {
            for (let j = 0; j < permissionStore.getBackMenuList[i].children?.length; j++) {
              if (permissionStore.getBackMenuList[i].children[j].name == '采集管理') {
                for(let k=0;k<permissionStore.getBackMenuList[i].children[j].children.length;k++){
                  if(permissionStore.getBackMenuList[i].children[j].children[k].name == Record_CUNAME){
                    //把对应采集单元的子信息加进去
                    let CUinfo = JSON.parse(JSON.stringify(amcfgStore.getCollectUnitInfo));
                    for(let m=0;m<CUinfo.length;m++){
                      if(CUinfo[m].CUName == Record_CUNAME){
                         permissionStore.getBackMenuList[i].children[j].children[k].children = [];
                         for(let n=0;n<CUinfo[m].children?.length;n++){
                          permissionStore.getBackMenuList[i].children[j].children[k].children.push(
                            {
                              hideMenu:false,
                              icon: "package|svg",
                              title: CUinfo[m].children[n].DeviceName,
                              name: CUinfo[m].children[n].DeviceName,
                              children:[],
                              path: '/aMconfig/' + encodeURIComponent(CUinfo[m].CUID) + `/${encodeURIComponent(CUinfo[m].children[n].DeviceID)}`,
                              meta: {
                                title: CUinfo[m].children[n].DeviceName,
                                icon: 'package|svg',
                              }
                            }
                          )
                          let NewRoute = {
                              name: '/AMconfig/' + encodeURIComponent(CUinfo[m].CUID) + `/${encodeURIComponent(CUinfo[m].children[n].DeviceID)}`,
                              path: '/aMconfig/' + encodeURIComponent(CUinfo[m].CUID) + `/${encodeURIComponent(CUinfo[m].children[n].DeviceID)}`,
                              component: () => import('@/views/powercomweb/datacfg/AMconfig/index.vue'),
                              meta: {
                                title:CUinfo[m].children[n].DeviceName,
                                icon: 'desktop|svg',
                              },
                          };
                          router.removeRoute('/AMconfig/' + encodeURIComponent(CUinfo[m].CUID) + `/${encodeURIComponent(CUinfo[m].children[n].DeviceID)}`);
                          UpdateRoutelistBycuname(NewRoute)
                          if(n == CUinfo[m].children.length - 1){
                            Record_CUNAME = '';
                            permissionStore.setBackMenuList(permissionStore.getBackMenuList);
                          }
                         }
                        break;
                      }
                    }
                    break;
                  }else{
                    SerchMenuNum++;
                  }
                  if(SerchMenuNum == permissionStore.getBackMenuList[i].children[j].children.length){//如果找不到相同的那就说明此路由和菜单之前就没有直接重新添加
                    AddNewRouteMenu(permissionStore.getBackMenuList[i].children[j])
                  }
                }
                break;
              }
            }
          }
        }
      }
      //更新路由
      function UpdateRoutelistBycuname(NewRoute){
        
        router.addRoute('Datacfg', NewRoute);
        permissionStore.setDynamicAddedRoute(true);
      }
      function AddNewRouteMenu(menu){
        let CUinfo = JSON.parse(JSON.stringify(amcfgStore.getCollectUnitInfo));
        for(let i=0;i<CUinfo.length;i++){
          if(CUinfo[i].CUName == Record_CUNAME){
            menu.children?.push(
              {
                hideMenu:false,
                icon: "package|svg",
                title: CUinfo[i].CUName,
                name: CUinfo[i].CUName,
                children:[],
                path: '/aMconfig/' + `${encodeURIComponent(CUinfo[i].CUID)}`,
                meta: {
                  title: CUinfo[i].CUName,
                  icon: 'package|svg',
                }
              }
            )
            let NewRoute = {
              name: '/AMconfig/' + `${encodeURIComponent(CUinfo[i].CUID)}`,
              path: '/aMconfig/' + `${encodeURIComponent(CUinfo[i].CUID)}`,
              component: () => import('@/views/powercomweb/datacfg/AMconfig/index.vue'),
              meta: {
                title: CUinfo[i].CUName,
                icon: 'desktop|svg',
              },
            };
            UpdateRoutelistBycuname(NewRoute)
            for(let k=0;k<CUinfo[i].children?.length;k++){
              menu.children?.children.push(
                {
                  hideMenu:false,
                  icon: "package|svg",
                  title: CUinfo[i].children[k].DeviceName,
                  name: CUinfo[i].children[k].DeviceName,
                  children:[],
                  path: '/aMconfig/' + encodeURIComponent(CUinfo[i].CUID) + `/${encodeURIComponent(CUinfo[i].children[k].DeviceID)}`,
                  meta: {
                    title: CUinfo[i].children[k].DeviceName,
                    icon: 'package|svg',
                  }
                }
              )
              let NewRoute1 = {
                name: '/AMconfig/' + encodeURIComponent(CUinfo[i].CUID) + `/${encodeURIComponent(CUinfo[i].children[k].DeviceID)}`,
                path: '/aMconfig/' + encodeURIComponent(CUinfo[i].CUID) + `/${encodeURIComponent(CUinfo[i].children[k].DeviceID)}`,
                component: () => import('@/views/powercomweb/datacfg/AMconfig/index.vue'),
                meta: {
                  title:CUinfo[i].children[k].DeviceName,
                  icon: 'desktop|svg',
                },
              };
              UpdateRoutelistBycuname(NewRoute1)
            }
            permissionStore.setBackMenuList(permissionStore.getBackMenuList); //设置左侧目录菜单
          }
        }
       
      }
      function FilterTableData(type){
        if(type == 1){
          pagination1.value.current  = 1
          pagination1.value.pageSize = 20
          if(dataRelationalQFilter2.value){
            dataRelationalQ.value = RecordAlldataRelationalQ.value.filter((item)=>item.QuantityLocationDescription.indexOf(dataRelationalQFilter.value) !== -1)
            .filter((item)=>item.QuantityName.indexOf(dataRelationalQFilter1.value) !== -1)
            .filter((item)=>item.QuantityTypeString.indexOf(dataRelationalQFilter2.value) !== -1)
          }else{//下拉框清除
            dataRelationalQ.value = RecordAlldataRelationalQ.value.filter((item)=>item.QuantityLocationDescription.indexOf(dataRelationalQFilter.value) !== -1)
            .filter((item)=>item.QuantityName.indexOf(dataRelationalQFilter1.value) !== -1)
          }
          //根据条件筛选
        }else{
          pagination2.value.current  = 1
          pagination2.value.pageSize = 20
          if(ISelect.value){
            if(dataFilter2.value){
              dataACQ.value = RecorddataACQ.value.filter((item)=>item.QuantityLocationDescription.indexOf(dataFilter.value) !== -1)
              .filter((item)=>item.QuantityName.indexOf(dataFilter1.value) !== -1)
              .filter((item)=>item.QuantityTypeString.indexOf(dataFilter2.value) !== -1)
            }else{//下拉框清除
              dataACQ.value = RecorddataACQ.value.filter((item)=>item.QuantityLocationDescription.indexOf(dataFilter.value) !== -1)
              .filter((item)=>item.QuantityName.indexOf(dataFilter1.value) !== -1)
            }
          }else{
            if(dataFilter2.value){
              EpolicyRightTable.value = RecordAllEpolicyData.value.filter((item)=>item.QuantityLocationDescription.indexOf(dataFilter.value) !== -1)
              .filter((item)=>item.QuantityName.indexOf(dataFilter1.value) !== -1)
              .filter((item)=>item.QuantityTypeString.indexOf(dataFilter2.value) !== -1)
            }else{//下拉框清除
              EpolicyRightTable.value = RecordAllEpolicyData.value.filter((item)=>item.QuantityLocationDescription.indexOf(dataFilter.value) !== -1)
              .filter((item)=>item.QuantityName.indexOf(dataFilter1.value) !== -1)
            }
          }
        }
      }
      return {
        FilterTableData,
        register,
        loading,
        handleShow,
        tjclick,
        closeModal,
        columnsRelationalQ,
        dataRelationalQ,
        rowSelectionRelationalQ,
        customRowRelationalQ,
        selectALLRelationalQ,
        selectINVERTRelationalQ,
        selectNONERelationalQ,
        SaveRelationalQ,
        cancelRelateInvalidQ,
        AMTreeData,
        expandedKeys,
        selectedKeysAMT,
        onSelect,
        relevance,
        columnsACQ,
        dataACQ,
        rowSelectionACQ,
        customRowACQ,
        selectALLACQ,
        selectINVERTACQ,
        selectNONEACQ,
        RecordAlldataRelationalQ,
        RecorddataACQ,
        EpolicyTreeData,
        EpolicyexpandedKeys,
        EpolicyselectedKeys,
        EpolicyonSelect,
        ISelect,
        EpolicyRightTable,
        RecordAllEpolicyData,
        rowSelectionELRelationalQ,
        customRowELRelationalQ,
        rowSelectionERACQ,
        customRowERACQ,
        pagination1,
        handleChange1,
        pagination2,
        handleChange2,
        dataRelationalQFilter,
        dataRelationalQFilter1,
        dataRelationalQFilter2,
        dataFilter,
        dataFilter1,
        dataFilter2,
        
      };
    },
  });
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="关联量"
    @visible-change="handleShow" 
    width="100%"
    :canFullscreen="false"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
    <template v-if="!loading">
      <div class="lhx_RelationalQuantitydiv1 DefaultTable" style="display:flex;flex-direction: column">
        <div style="height:28px;justify-content:space-between;display: flex">
          <a-input v-model:value="dataRelationalQFilter" style="height:28px;width:42%" placeholder="量描述筛选" @input="FilterTableData(1)"></a-input>
          <a-input v-model:value="dataRelationalQFilter1" style="height:28px;width:36%" placeholder="量名称筛选" @input="FilterTableData(1)"></a-input>
          <!-- <a-input v-model:value="dataRelationalQFilter2" style="height:28px;width:33%" placeholder="量类型筛选" @input="FilterTableData(1)"></a-input> -->
          <a-select
            ref="select"
            v-model:value="dataRelationalQFilter2"
            style="height:28px;width:33%"
            placeholder="量类型筛选"
            @change="FilterTableData(1)"
            class="FilterSelect"
            :allowClear="true"
          >
            <a-select-option value="遥测">遥测</a-select-option>
            <a-select-option value="遥调">遥调</a-select-option>
            <a-select-option value="遥控">遥控</a-select-option>
            <a-select-option value="遥信">遥信</a-select-option>
          </a-select>

      </div>
        <a-table
        :columns="columnsRelationalQ"
        :data-source="dataRelationalQ"
        :scroll="{  y: 580 }"
        :pagination="pagination1"
        @change="handleChange1"
        size="small"
        bordered
        :row-selection="rowSelectionRelationalQ"
        :customRow="customRowRelationalQ"
      >
        </a-table>
      </div>
      <div class="lhx_RelationalQuantitydiv2">
        <div style="width:100%;height:50%;border-bottom:1px solid white">
          <a-directory-tree
            :tree-data="AMTreeData"
            v-model:expandedKeys="expandedKeys"
            v-model:selectedKeys="selectedKeysAMT"
            :show-icon="false"
            @select="onSelect"
            style="height:324px; overflow: auto; margin-bottom: 16px"
          >
            <!-- <template #switcherIcon style="width: 0"></template> -->
            <template #title="{ data }">
              <div style="flex-grow: 1">{{ data.title }}</div>
            </template>
          </a-directory-tree>
        </div> 
        <div style="width:100%;height:50%">
          <a-directory-tree
            :tree-data="EpolicyTreeData"
            :show-icon="false"
            v-model:expandedKeys="EpolicyexpandedKeys"
            v-model:selectedKeys="EpolicyselectedKeys"
            @select="EpolicyonSelect"
            
            style="height:324px; overflow: auto; margin-bottom: 16px"
          >
            <template #title="{ data }">
              <div style="flex-grow: 1">{{ data.title }}</div>
            </template>
          </a-directory-tree>
        </div> 
        
      </div>
      <div class="lhx_RelationalQuantitydiv3 DefaultTable" style="display:flex;flex-direction: column">
        <div style="height:28px;justify-content: space-between;display: flex">
          <a-input v-model:value="dataFilter" style="height:28px;width:42%" placeholder="量描述筛选" @input="FilterTableData(2)"></a-input>
          <a-input v-model:value="dataFilter1" style="height:28px;width:36%" placeholder="量名称筛选" @input="FilterTableData(2)"></a-input>
          <!-- <a-input v-model:value="dataFilter2" style="height:28px;width:33%" placeholder="量类型筛选" @input="FilterTableData(2)"></a-input> -->
          <a-select
            ref="select"
            v-model:value="dataFilter2"
            style="height:28px;width:33%"
            placeholder="量类型筛选"
            @change="FilterTableData(2)"
            class="FilterSelect"
            :allowClear="true"
          >
            <a-select-option value="遥测">遥测</a-select-option>
            <a-select-option value="遥调">遥调</a-select-option>
            <a-select-option value="遥控">遥控</a-select-option>
            <a-select-option value="遥信">遥信</a-select-option>
          </a-select>
        </div>
        <div v-show="ISelect">
          <a-table
            :columns="columnsACQ"
            :data-source="dataACQ"
            :scroll="{ y: 580 }"
            size="small"
            bordered
            :row-selection="rowSelectionACQ"
            :customRow="customRowACQ"
            :pagination="pagination2"
            @change="handleChange2"
          >
          </a-table>
        </div>
        <div v-show="!ISelect">
          <a-table
          :columns="columnsACQ"
          :data-source="EpolicyRightTable"
          :scroll="{ y: 580}"
          :pagination="pagination2"
          @change="handleChange2"
          size="small"
          bordered
          :row-selection="rowSelectionERACQ"
          :customRow="customRowERACQ"
        >
        </a-table>
        </div> 
      </div>
    </template>
    <template v-slot:footer>
      <div style="display:flex;justify-content: space-between;">
          <div>
            <a-button type="primary" @click="selectALLRelationalQ">全选</a-button>
            <a-button type="primary" @click="selectINVERTRelationalQ">反选</a-button>
            <a-button type="primary" @click="selectNONERelationalQ">清空</a-button>
            <a-button type="primary" @click="SaveRelationalQ">取消关联</a-button>
            <a-tooltip>
              <template #title>无需选中，自动取消关联所有未配置的无效量。如需按需取消，请选中后点击取消关联按钮</template>
              <a-button type="primary" @click="cancelRelateInvalidQ">取消所有未配置的无效关联量</a-button>
            </a-tooltip>
          </div>
          <div>
            <a-button type="primary" @click="relevance">{{ '<-关联' }}</a-button>
            <a-button type="primary" @click="selectALLACQ">全选</a-button>
            <a-button type="primary" @click="selectINVERTACQ">反选</a-button>
            <a-button type="primary" @click="selectNONEACQ">清空</a-button>
          </div>
          
      </div>
    </template>
  </BasicModal>
</template>

<style scoped>
  :deep(.FilterSelect .ant-select-selector){
    height: 28px !important;
  }
</style>
