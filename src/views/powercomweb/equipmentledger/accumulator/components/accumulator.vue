<template>
  <div class="lhx_AMconfig" @contextmenu.prevent>
    <div class="lhx_AMconfigdiv2">
      <a-card class="lhx_AMconfigcard">
        <a-table
          :columns="columns1"
          :data-source="data1"
          :scroll="{ x: '100%', y: 'calc(100vh - 122px)' }"
          :pagination="false"
          size="small"
          bordered
           @resizeColumn="handleResizeColumn"
        >
        </a-table>
      </a-card>
    </div>
  </div>
</template>
<script lang="ts">
  import { defineComponent, ref ,onMounted} from 'vue';
  import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
  // import { message, Modal } from 'ant-design-vue';
  import type { TableColumnsType } from 'ant-design-vue';

  export default defineComponent({
    // components: { AddAMInfoModal, EditAMInfoModal, ThresholdModal, RealdataModal },
    components: {},
    setup() {
      const columns1 = ref<TableColumnsType>([
        {
          title: '序号',
          width: 60,
          ellipsis: true,
          align: 'center',
          resizable: true,
          customRender: (text) => {
            return `${text.index + 1}`;
          },
        },
        {
          title: '地区',
          dataIndex: 'regionName',
          width: 160,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.regionName.localeCompare(b.regionName),
            multiple: 6,
          },
        },
        {
          title: '站点',
          dataIndex: 'siteName',
          width: 160,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.siteName.localeCompare(b.siteName),
            multiple: 5,
          },
        },
        {
          title: '设备',
          dataIndex: 'strTreeNodeName',
          width: 100,
          ellipsis: true,
          align: 'center',
          // fixed: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.strTreeNodeName.localeCompare(b.strTreeNodeName),
            multiple: 4,
          },
        },
        {
          title: '设备厂家',
          dataIndex: 'Brand',
          width: 80,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.Brand.localeCompare(b.Brand),
            multiple: 3,
          },
        },
        {
          title: '设备投运时间',
          dataIndex: 'UpTime',
          width: 120,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.UpTime.localeCompare(b.UpTime),
            multiple: 2,
          },
        },
        {
          title: '最后一次核容成功结束时间',
          dataIndex: 'LastSuccessfulNCendtime',
          width: 120,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.LastSuccessfulNCendtime.localeCompare(b.LastSuccessfulNCendtime),
            multiple: 7,
          },
          defaultSortOrder: 'descend',
        },
        {
          title: '电池组组号',
          dataIndex: 'GroupIndex',
          width: 60,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.GroupIndex.localeCompare(b.GroupIndex),
            multiple: 1,
          },
        },
    
      ]);
      const data1 = ref([]) as any;
      let tableKey = 0;
      const TreeMenuRouteStore = getTreeMenuRouteStore();
      let areaname = '';let sitename = '';let devicename = '';
      onMounted(()=>{
        let TreeInfo = TreeMenuRouteStore.getMengageTreeNodeInfos;
        console.log(TreeInfo);
        let ResBat = BatteryCount(TreeInfo)
        setTimeout(()=>{
          data1.value = ResBat
        },20)
      })
      //蓄电池统计
      function BatteryCount(TreeInfo){
        let BCount = [] as any;
        for(let i=0;i<TreeInfo.length;i++){
          if(TreeInfo[i].TreeNodeType == 'ntArea'){
            areaname = TreeInfo[i].TreeNodeName;
            sitename = '';
            devicename = '';
          }else if(TreeInfo[i].TreeNodeType == 'ntStation'){
            sitename = TreeInfo[i].TreeNodeName;
            devicename = '';
          }
          else if (TreeInfo[i].TreeNodeType == 'ntDevice') {
            devicename = TreeInfo[i].TreeNodeName;
            if(TreeInfo[i].TreeNodeResData != undefined && TreeInfo[i].TreeNodeResData != null && TreeInfo[i].TreeNodeResData != ''){
              
              if(TreeInfo[i].TreeNodeResData.DeviceType != undefined && TreeInfo[i].TreeNodeResData.DeviceType != null ){
                if(TreeInfo[i].TreeNodeResData.DeviceType != '' && TreeInfo[i].TreeNodeResData.DeviceType == '蓄电池'){
                  tableKey = tableKey + 1
                  BCount.push(
                    {
                      key:tableKey,
                      regionName:areaname,
                      siteName:sitename,
                      strTreeNodeName:devicename,
                      Brand:TreeInfo[i].TreeNodeResData.DeviceBrand,
                      UpTime:TreeInfo[i].TreeNodeResData.UpTime,
                      LastSuccessfulNCendtime:'',
                      GroupIndex:'',
                    }
                  )
                }
              }
            }
          }
          if(TreeInfo[i].ChildTreeNodeExInfos && TreeInfo[i].ChildTreeNodeExInfos.length>0){
            const alarminfo = BatteryCount(TreeInfo[i].ChildTreeNodeExInfos)
            BCount = BCount.concat(alarminfo)
          }
        }

        return BCount;
      }
      function handleResizeColumn(w, col) {
        col.width = w;
      }
     
   
 
     
     

      return {
        columns1,
        data1,
         handleResizeColumn,
      };
    },
  });
</script>
<style scoped></style>
