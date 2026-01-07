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
            multiple: 5,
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
            multiple: 4,
          },
        },
        {
          title: '设备',
          dataIndex: 'strTreeNodeName',
          width: 120,
          ellipsis: true,
          align: 'center',
          // fixed: 'left',
          resizable: true,
          sorter: {
            compare: (a, b) => a.strTreeNodeName.localeCompare(b.strTreeNodeName),
            multiple: 3,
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
            multiple: 2,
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
            multiple: 1,
          },
        },
     
      ]);
      const data1 = ref([]) as any;

      const TreeMenuRouteStore = getTreeMenuRouteStore();
      let areaname = '';let sitename = '';let devicename = '';
      let tableKey = 0;
      onMounted(()=>{
        tableKey = 0;
        let TreeInfo = TreeMenuRouteStore.getMengageTreeNodeInfos;
        let ResHR = HRDeviceCount(TreeInfo);
        setTimeout(()=>{
          data1.value = ResHR
        },20)
      })
      //核容设备统计
      function HRDeviceCount(TreeInfo){
        let HRCount = [] as any;
        for(let i=0;i<TreeInfo.length;i++){
           if(TreeInfo[i].TreeNodeType == 'ntArea'){
            areaname = TreeInfo[i].TreeNodeName;
            sitename = '';
            devicename = '';
          }else if(TreeInfo[i].TreeNodeType == 'ntStation'){
            sitename = TreeInfo[i].TreeNodeName;
            devicename = '';
          }else if (TreeInfo[i].TreeNodeType == 'ntDevice') {
            devicename = TreeInfo[i].TreeNodeName;
            if(TreeInfo[i].TreeNodeResData != undefined && TreeInfo[i].TreeNodeResData != null && TreeInfo[i].TreeNodeResData != ''){
              
              if(TreeInfo[i].TreeNodeResData.DeviceType != undefined && TreeInfo[i].TreeNodeResData.DeviceType != null ){
                if(TreeInfo[i].TreeNodeResData.DeviceType != '' && TreeInfo[i].TreeNodeResData.DeviceType == '核容'){
                  tableKey = tableKey + 1
                  HRCount.push(
                    {
                      key:tableKey,
                      regionName:areaname,
                      siteName:sitename,
                      strTreeNodeName:devicename,
                      Brand:TreeInfo[i].TreeNodeResData.DeviceBrand,
                      UpTime:TreeInfo[i].TreeNodeResData.UpTime,
                    }
                  )
                }
              }
            }
          }
          if(TreeInfo[i].ChildTreeNodeExInfos && TreeInfo[i].ChildTreeNodeExInfos.length>0){
            const alarminfo = HRDeviceCount(TreeInfo[i].ChildTreeNodeExInfos)
            HRCount =  HRCount.concat(alarminfo)
          }
        }
       
        return HRCount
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
