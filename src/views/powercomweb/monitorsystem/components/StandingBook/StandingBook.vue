<template>
 <div class="StandingBook_toolip">
    <a-tooltip
      v-model="visible"
      trigger="click"
      placement="topLeft"
      justOverflow="false"
      :getPopupContainer="trigger => trigger.parentNode"
    >
     <template #title>
        <a-table
          :columns="BatteryTablecolumns"
          :dataSource="BatteryTableData"
          :pagination="false"
          :showHeader="false"
          :bordered="false"
          :rowClassName="'transparent-row'"
          size="small"
        ></a-table>

        <div style="display: flex; justify-content: space-around">
          <div>
            <a
              href="https://img.trustexporter.com/202207/31/085523212007869.jpg"
              target="_blank"
            >
              <img
                src="https://img.trustexporter.com/202207/31/085523212007869.jpg"
                style="width: 215px; height: 133px"
              />
            </a>
          </div>
          <div>
            <a
              href="https://sinastorage.com/storage.miaosha.sina.com.cn/products/201710/3521b9482793af44d3a2c78f416db5f9.jpg"
              target="_blank"
            >
              <img
                src="https://sinastorage.com/storage.miaosha.sina.com.cn/products/201710/3521b9482793af44d3a2c78f416db5f9.jpg"
                style="width: 215px; height: 133px"
            /></a>
          </div>
        </div>
      </template>
      <a-button type="primary" shape="circle" @click="OpenBatteryInfo">
        <template #icon><QuestionCircleOutlined /></template>
      </a-button>
    </a-tooltip>
 </div>
  
</template>
<script lang="ts">
 import { defineComponent, ref, reactive, watch, onMounted } from 'vue';
 import { QuestionCircleOutlined } from '@ant-design/icons-vue';
 export default defineComponent({
   components:{QuestionCircleOutlined},
   setup(props, context){
     const  BatteryTablecolumns = ref([
        { dataIndex: "col1"},
        { dataIndex: "col2"},
        { dataIndex: "col3"},
        { dataIndex: "col4"},
      ])
     const BatteryTableData = ref(
        [
        {
          col1: "[类型]",
          col2: "蓄电池组",
          col3: "[名称]",
          col4: "整流屏I电池组I",
        },
        {
          col1: "[电池类型]",
          col2: "铅酸蓄电池",
          col3: "[品牌]",
          col4: "保定毅格",
        },
        { col1: "[电压类型]", col2: "12V", col3: "[节数]", col4: "4" },
        {
          col1: "[生产日期]",
          col2: "2023-09-02",
          col3: "[投运日期]",
          col4: "2023-09-02",
        },
        {
          col1: "[运维组织]",
          col2: "运行2班",
          col3: "[负责人]",
          col4: "熊大",
        },
        { col1: "[联系方式]", col2: "13315290905", col3: "", col4: "" },
        ]
      )
    
     return{
      BatteryTablecolumns,
      BatteryTableData,
     }







   }
 })
</script>