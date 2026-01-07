<template>
  <div class="siteCount" :style="Style">
    <div class="Echartitle">
      <span></span>
      <span>设备资源统计</span>
      <span></span>
    </div>
    <div class="CustomTable" @wheel="handleWheel">
        <a-table :columns="columns" :dataSource="paginatedData" :pagination="false" rowKey="ID" class="transparent-table" />
    </div>
    </div>
</template>
<script lang="ts">
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick} from 'vue'
import { MoreOutlined } from '@ant-design/icons-vue';
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
import {flattenTree} from '@/store/modules/handlemanagecfgdata';
import {DeviceTypeMap} from '@/common/common'
export default defineComponent({
  components:{MoreOutlined} as any,
  props:["width","height","nodeInfo"],
  setup(props) {
    const TreeMenuRouteStore = getTreeMenuRouteStore()
    const columns = ref([
      {
        title: "序号",
        dataIndex: "index",
        key: "index",
        render: (text, record, index) => index + 1,
      },
      { title: "ID", dataIndex: "ID", key: "ID" },
      { title: "名称", dataIndex: "deviceType", key: "deviceType" },
      { title: "制造商", dataIndex: "deviceBrand", key: "deviceBrand" },
      {
        title: "投运时间",
        dataIndex: "deviceRunTime",
        key: "deviceRunTime",
      },
    ])
    const paginatedData = ref([]) as any;
    let allData = [] as any; // 存储所有数据的数组
    let currentPage = 1 // 当前页码
    let pageSize =  4// 每页显示的条目数
    

    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    onMounted(()=>{
      Style.value = `width:${Width.value};height:${Height.value}`
      nextTick(()=>{
        generateMockData()
      })
    })
    onBeforeUnmount(() => {
     
    });
  
    watch(()=>[props.width, props.height], ([newWidth, newHeight]) => {
      if(newWidth != undefined && newHeight != undefined){
        Width.value = newWidth.indexOf('%')!==-1?newWidth:`${newWidth}px`
        Height.value = newHeight.indexOf('%')!==-1?newHeight:`${newHeight}px`
        Style.value = `width:${Width.value};height:${Height.value}`
      }
      
    }, { immediate: true });
    function generateMockData() {
      allData = []
      let TreeInfo = flattenTree([props.nodeInfo]).filter((item)=>item.TreeNodeType === "ntDevice")
      TreeInfo.forEach((item,index) => {
        if(item.TreeNodeResData && item.TreeNodeResData !== ''){
          if(item.TreeNodeResData.EpolicyResourceinfo && item.TreeNodeResData.EpolicyResourceinfo !== ''){
            allData.push({
              index: index + 1,
              ID: `ID0000000${index + 1} `,
              deviceType:DeviceTypeMap[item.TreeNodeResData.EpolicyResourceinfo.DeviceType] || '',
              deviceBrand:item.TreeNodeResData.EpolicyResourceinfo.DeviceBand || '' ,
              deviceRunTime:item.TreeNodeResData.EpolicyResourceinfo.DeviceRunTime || '' ,
            });
          }
        }
      });
      updatePaginatedData(); // 初始化分页数据
    }
    function updatePaginatedData() {
        const start = (currentPage - 1) * pageSize;
        const end = currentPage * pageSize;
        paginatedData.value= allData.slice(start, end);
    }
    function  handleWheel(event) {
      event.preventDefault(); // 阻止默认的滚动行为
      const { deltaY } = event; // 获取滚动的距离
      if (deltaY < 0) {
          // 向上滚动，翻到上一页
        if (currentPage > 1) {
            currentPage--;
        }
      } else {
          // 向下滚动，翻到下一页
        const totalPages = Math.ceil(allData.length / pageSize);
        if (currentPage < totalPages) {
          currentPage++;
        }
      }
      updatePaginatedData(); // 更新分页数据
    }
 
    return{
     Style,
     handleWheel,
     columns,
     paginatedData
    
    }
    
  },
})
</script>
<style scoped>
 .siteCount{
   display: flex;
   flex-direction: column;
 }
 .Echartitle {
    /* width: 15vw;
    height: 2vh; */
    width: 100%;
    height: 21px;
    display: flex;
    justify-content: space-between;
    /* 水平居中 */
    align-items: center;
    /* 垂直居中 */
    border-radius: 3px;
    color: #fff;
    font-size: 16px;
    font-weight: bold;

    background: linear-gradient(to bottom, #0a264d, #409eff);
    transition: background-color 0.5s ease;
    /* 背景色过渡效果 */
  }
  .Echartitle:hover {
    background: linear-gradient(to top, #0a264d, #40aeff);
  }
  .CustomTable{
    width: 100%;
    height: 90%;
    border-radius: 5px;
    overflow: auto;
    /* 允许内容滚动 */
    position: relative;
   background-color: rgba(255, 255, 255, 0.05);
    /* 用于定位滚动事件的容器 */
  }
  :deep(.CustomTable .ant-table-thead>tr>th) {
    white-space: nowrap !important;
    /* 设置文字不换行 */
    background-color: #163155;
    color: #fff !important;
    text-overflow: ellipsis !important;
    /* 超出部分显示省略号 */
    border: none !important;
    text-align: center !important;
    position: sticky;
  }

  :deep(.CustomTable .ant-table-wrapper .ant-table-thead>tr>th:not(:last-child):not(.ant-table-selection-column):not(.ant-table-row-expand-icon-cell):not([colspan])::before) {
      width: 0%;
  }

  :deep(.CustomTable .ant-table-tbody>tr>td) {
      white-space: nowrap !important;
      /* 设置文字不换行 */
      background-color: #163155 !important;
      color: #fff !important;
      text-overflow: ellipsis !important;
      /* 超出部分显示省略号 */
      border: none !important;
      text-align: center !important;
      overflow-y: auto;
  }

  :deep(.CustomTable .ant-table-tbody>tr:hover:not(.ant-table-expanded-row)>td,
  .ant-table-row-hover,
  .ant-table-row-hover>td ){
      background-color: #40aeff !important;
  }

  :deep(.CustomTable .ant-table-fixed .ant-table-row-hover,
  .ant-table-row-hover>td ){
      background-color: #40aeff !important;
  }
 
</style>
