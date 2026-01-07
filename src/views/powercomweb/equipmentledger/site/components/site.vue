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
  import { defineComponent,ref,onMounted } from 'vue';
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
          dataIndex: 'strTreeNodeName',
          width: 160,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.strTreeNodeName.localeCompare(b.strTreeNodeName),
            multiple: 3,
          },
        },
        {
          title: '电压等级',
          dataIndex: 'strVoltageLevel',
          width: 160,
          ellipsis: true,
          align: 'center',
          resizable: true,
          sorter: {
            compare: (a, b) => a.strVoltageLevel.localeCompare(b.strVoltageLevel),
            multiple: 1,
          },
        },
      ]);
      const data1 = ref([]) as any;
      let areaname = '';let sitename = '';
      const TreeMenuRouteStore = getTreeMenuRouteStore();
      let tableKey = 0;
      onMounted(()=>{
        tableKey = 0;
        let TreeInfo = TreeMenuRouteStore.getMengageTreeNodeInfos;
        let ResultSite = SiteCount(TreeInfo)
        setTimeout(()=>{
           data1.value = ResultSite
        },20)
       
      })
      //站点统计
      function SiteCount(TreeInfo){
        let SitCount = [] as any;
        for(let i=0;i<TreeInfo.length;i++){
          if(TreeInfo[i].TreeNodeType == 'ntArea'){
            areaname = TreeInfo[i].TreeNodeName;
            sitename = '';
          }else if(TreeInfo[i].TreeNodeType == 'ntStation'){
            tableKey = tableKey+1;
            sitename = TreeInfo[i].TreeNodeName;
            let strVoltageLevel = '';
            if(TreeInfo[i].TreeNodeResData != null && TreeInfo[i].TreeNodeResData != undefined){
              if(TreeInfo[i].TreeNodeResData.StationVoltageLevel != null && TreeInfo[i].TreeNodeResData.StationVoltageLevel != undefined){
                strVoltageLevel = TreeInfo[i].TreeNodeResData.StationVoltageLevel;
              }else{
                strVoltageLevel = '';
              }
            }else{
              strVoltageLevel = '';
            }
            SitCount.push(
              {
                key:tableKey, 
                regionName:areaname,
                strTreeNodeName:sitename,
                strVoltageLevel:strVoltageLevel,
                path:TreeInfo[i].path,
                ID:TreeInfo[i].TreeNodeID
              }
            )

          } 
          if(TreeInfo[i].ChildTreeNodeExInfos && TreeInfo[i].ChildTreeNodeExInfos.length>0){
            const alarminfo = SiteCount(TreeInfo[i].ChildTreeNodeExInfos)
            SitCount =  SitCount.concat(alarminfo)
          }
          
        }
        return SitCount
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
