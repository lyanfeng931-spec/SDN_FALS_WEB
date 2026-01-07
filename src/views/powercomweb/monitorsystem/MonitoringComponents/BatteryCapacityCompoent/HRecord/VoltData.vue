<template>
  <div class="HRVoltData DefaultTable">
     <a-table
      :columns="BGTableColumn"
      :dataSource="BGTableData"
      :scroll="{ y: '73vh' }"
      size="small"
      :pagination="pagination"
      @change="handleChange"
      :customRow="customRow"
    >
    </a-table>
  </div>
</template>
<script lang="ts">
import { defineComponent,onMounted,watch,ref ,onBeforeUnmount } from 'vue'

export default defineComponent({
  props:['HRBGinfo'],
  setup(props) {
    const pagination = ref({
      current: 1,
      pageSize: 20,
      defaultPageSize: 20,
      pageSizeOptions: ['20', '50', '75', '100'],
      showSizeChanger:true,
    })
    function handleChange(p, filters, sorter){//当前节点量告警table分页
      //pagination.value.current = p.current;//当前也页码
      //pagination.value.pageSize = p.pageSize;//当前一页显示的数量
      if(p.pageSize !== pagination.value.pageSize){
        pagination.value.current = 1;
      }else{
        pagination.value.current = p.current;
      }
      pagination.value.pageSize = p.pageSize
    }
    const BGTableColumn = ref(
      [
        {
          title: "时间(HMS)",
          dataIndex: "Time",
          width:100,
          ellipsis: true,
          align:'center',
          // fixed: 'left'
        },
        {
          title: "总电压(V)",
          dataIndex: "ZV",
          width:100,
          ellipsis: true,
          align:'center',
        },
        {
          title: "总电流(A)",
          dataIndex: "ZA",
          width:100,
          ellipsis: true,
          align:'center',
        },
        {
          title: "容量(AH)",
          dataIndex: "AH",
          width:100,
          ellipsis: true,
          align:'center',
        },
        {
          title: "电压最大值(V)",
          dataIndex: "MaxV",
          width:100,
          ellipsis: true,
          align:'center',
        },
        {
          title: "电压最小值(V)",
          dataIndex: "MinV",
          width:100,
          ellipsis: true,
          align:'center',
        },
        {
          title: "温度最大值(℃)",
          dataIndex: "MaxT",
          width:100,
          ellipsis: true,
          align:'center',
        },
        {
          title: "温度最小值(℃)",
          dataIndex: "MinT",
          width:100,
          ellipsis: true,
          align:'center',
        },
    
      ]
    )
    const BGTableData = ref([]) as any;
    onMounted(()=>{
      BGTableData.value = [];
    })
    watch(
      ()=>props.HRBGinfo,
      (data)=>{
        BGTableData.value = [];
        FillTableData(data)
      },
      {deep:true}
    )

    function getMaxNumberIndex(arr: number[], target: number) {
      return arr.reduce((acc, val, index) => {
        if (val === target) acc.push(`${index + 1}节`)
        return acc
      }, [] as string[])
    }

    //填充表格
    function FillTableData(data){
      pagination.value.current = 1
      pagination.value.pageSize = 20
      if(data.Body != undefined && data.Body.length>0){
        for(let i=0;i<data.Body.length;i++){
          BGTableData.value.push(
            {
              Time:data.Body[i].Time,
              ZV:parseFloat(data.Body[i].GroupVolt).toFixed(3),
              ZA:parseFloat(data.Body[i].Current).toFixed(3),
              AH:parseFloat(data.Body[i].DisChargeCap).toFixed(3),
              MaxV:parseFloat(Math.max(...data.Body[i].BatVlot)).toFixed(3) + ' (' + getMaxNumberIndex(data.Body[i].BatVlot, Math.max(...data.Body[i].BatVlot)).join(',') + ')',
              MinV:parseFloat(Math.min(...data.Body[i].BatVlot)).toFixed(3) + ' (' +  getMaxNumberIndex(data.Body[i].BatVlot, Math.min(...data.Body[i].BatVlot)).join(',') + ')',
              MaxT:parseFloat(Math.max(...data.Body[i].BatTemp)).toFixed(3) + ' (' +  getMaxNumberIndex(data.Body[i].BatTemp, Math.max(...data.Body[i].BatTemp)).join(',') + ')',
              MinT:parseFloat(Math.min(...data.Body[i].BatTemp)).toFixed(3) + ' (' + getMaxNumberIndex(data.Body[i].BatTemp, Math.min(...data.Body[i].BatTemp)).join(',') + ')',
             
              
            }
          )
        }
      }
    }
   function customRow ( record, index ) {
      return {
        // style: {
        //   'background-color': index % 2 == 0 ? 'black' : '#212730'
        // }
      }
    }

    return{
      BGTableColumn,
      BGTableData,
      pagination,
      customRow,
      handleChange
    }
  },
})
</script>
<style scoped>
.HRVoltData{
  width: 100%;
  height: 100%;
}
</style>


