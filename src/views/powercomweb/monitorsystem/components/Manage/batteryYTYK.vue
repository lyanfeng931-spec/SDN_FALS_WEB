<template>
  <div class="wk_BatteryYTYKDiv">
    <div class="wk_BatteryYK" style="height: 350px !important;">
      <a-table
        :bordered="false"
        :data-source="YKdata"
        :columns="columns"
        size="middle"
        :scroll="{ y: 240 }"
      >
        <template #bodyCell="{ column, text, record }">
          <template v-if="column.dataIndex === 'operation'">
            <a-button type="primary" size="small" @click="YKclick(record)">遥控</a-button>
          </template>
        </template>
      </a-table>
    </div>
    <div class="wk_BatteryYT">
      <a-table
        :bordered="false"
        :data-source="YTdata"
        :columns="columns1"
        size="middle"
        :scroll="{ y: 325 }"
      >
        <template #bodyCell="{ column, text, record }">
          <template v-if="column.dataIndex === 'operation'">
            <a-button type="primary" size="small" @click="YTclick(record)">遥调</a-button>
          </template>
        </template>
      </a-table>
    </div>
  </div>

  <YKstate @register="registeryk" />
  <YTstate @register="registeryt" />
</template>
<script lang="ts">
  import { defineComponent, ref, watch, onMounted } from 'vue';
  import YKstate from '@/views/powercomweb/monitorsystem/components/Manage/YKstate.vue';
  import YTstate from '@/views/powercomweb/monitorsystem/components/Manage/YTstate.vue';
  import { useModal } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
import { isArray } from '@/utils/is';

  const columns = [
    {
      title: '量ID',
      dataIndex: 'NodesID',
      width: 0,
      ellipsis: true,
    },
    {
      title: '名称',
      dataIndex: 'NodesName',
      width: 300,
    },
    {
      title: '状态',
      dataIndex: 'NodesValue',
      width: 200,
    },
    {
      title: '操作',
      dataIndex: 'operation',
      width: 200,
    },
  ];
  const columns1 = [
    {
      title: '量ID',
      dataIndex: 'NodesID',
      width: 0,
      ellipsis: true,
    },
    {
      title: '名称',
      dataIndex: 'NodesName',
      width: 300,
    },
    {
      title: '遥调值',
      dataIndex: 'NodesValue',
      width: 200,
      customRender: function ({ text, record }){
        if(record.NodesName.indexOf('IP地址设定') != -1 || record.NodesName.indexOf('IP网关设定') != -1){
          if(record.NodesValue.indexOf('RTDB') == -1 && record.NodesValue.indexOf('无效') == -1){
            const index = record.NodesValue.indexOf('.');
            const result = record.NodesValue.slice(0, index);
          
            if(result.length > 11){//12位
              const groups = result.match(/.{1,3}/g);
              let ip  =  groups.join('.');
              return ip.split('.').map(section => parseInt(section, 10)).join('.');
            }else{// 11 位
              let newResult = 0 + result;
              const groups = newResult.match(/.{1,3}/g);
              let ip  =  groups.join('.');
              return ip.split('.').map(section => parseInt(section, 10)).join('.');
            }
          }else{
            return record.NodesValue
          }
          
        }else if(record.NodesName.indexOf('IP掩码设定') != -1){
          if(record.NodesValue.indexOf('RTDB') == -1 && record.NodesValue.indexOf('无效') == -1){
            const index = record.NodesValue.indexOf('.');
            const result = record.NodesValue.slice(0, index);
            const groups = result.match(/.{1,3}/g);
            let ip  =  groups.join('.');
            return ip.split('.').map(section => parseInt(section, 10)).join('.');
          }else{
            return record.NodesValue
          }
          

          
        }
      }
    },
    {
      title: '操作',
      dataIndex: 'operation',
      width: 200,
    },
  ];
  export default defineComponent({
    components: {
      YKstate,
      YTstate,
    },
    props: ['YTYSData'],
    setup(props) {
      const YKdata = ref([]) as any;
      const YTdata = ref([]) as any;
      const [registeryk, { openModal: openyk }] = useModal();
      const [registeryt, { openModal: openyt }] = useModal();
      onMounted(() => {
        YKdata.value = [];
        YTdata.value = [];
        YTYKdata(props.YTYSData);
      });
      watch(
        () => props.YTYSData,
        (newdata) => {
          YKdata.value = [];
          YTdata.value = [];
          if(isArray(newdata)){
            YTYKdata(newdata);
          }
        },
        { deep: true },
      );
      function YTYKdata(data) {
        let ISNUM = false;
        if (data.length > 0) {
          let unit = '';
          for (let i = 0; i < data.length; i++) {
            ISNUM = false;
            if (data[i].NodeType.indexOf('遥控') != -1) {
              YKdata.value.push({
                NodesName: data[i].NodesName,
                NodesValue: data[i].NodesValue,
                NodesID: data[i].NodesID,
              });
            } else if (data[i].NodeType.indexOf('遥调') != -1) {
              unit = '';
              
              if (data[i].NodesName.includes('组放电电流')) {
                unit = '(A)';
              } else if (data[i].NodesName.includes('电压')) {
                unit = '(V)';
              } else if (data[i].NodesName.includes('时间')) {
                unit = '(h)';
              } else if (data[i].NodesName.includes('放电容量')) {
                unit = '(Ah)';
              } else if (data[i].NodesName.includes('单体内阻')) {
                unit = '(mΩ)';
              } else if (data[i].NodesName.includes('温度')) {
                unit = '(℃)';
              } else if (data[i].NodesName.includes('数量')) {
                if(data[i].NodesName.indexOf('组电池数量') != -1){
                  unit = ' 节';
                }else{
                  unit = ' 个';
                }
                ISNUM = true;
              }else if (data[i].NodesName.includes('终止个数N') || data[i].NodesName.includes('市电模块数量') || data[i].NodesName.includes('组放电终止个数')) {
                unit = ' 个';
                ISNUM = true;
              }else if (data[i].NodesName.includes('剩余容量告警阈值') || data[i].NodesName.includes('存储空间使用阈值') || data[i].NodesName.includes('放电电流异常阈值')) {
                unit = '(%)';
              }
              else if (data[i].NodesName.includes('市电异常阈值')) {
                unit = '(V)';
              }
              else if (data[i].NodesName.includes('母排告警上限') || data[i].NodesName.includes('母排告警下限')) {
                unit = '(V)';
              }
              else if (data[i].NodesName.includes('常闭接触器阻值告警门限') ) {
                unit = '(mΩ)';
              }
              else if (data[i].NodesName.includes('二极管压降告警门限')) {
                unit = '(V)';
              }
              else if (data[i].NodesName.includes('电池单节数据采集间隔')) {
                unit = '(S)';
              }
              else if (data[i].NodesName.includes('电池组内阻计算间隔')) {
                unit = ' 天';
                ISNUM = true;
              }
              else if (data[i].NodesName.includes('电流传感器的量程')) {
                unit = '(A)';
              }
              else if (data[i].NodesName.includes('组单节停止均衡阈值')) {
                unit = '(V)';
              }
              else if (data[i].NodesName.includes('组容量')) {
                unit = '(Ah)';
              }
              else if (data[i].NodesName.includes('组单节电池内阻标准值')) {
                unit = '(mΩ)';
              }
              else if (data[i].NodesName.includes('组预充电流')) {
                unit = '(A)';
              }
              YTdata.value.push({
                NodesName: data[i].NodesName + unit,
                NodesValue: (ISNUM == true && data[i].NodesValue.indexOf('无效') == -1 && data[i].NodesValue.indexOf('RTDB') == -1)?parseInt(data[i].NodesValue) + unit:data[i].NodesValue + unit,
                NodesID: data[i].NodesID,
              });
            }
          }
        }
      }
      function YKclick(record) {
        const SjKeysl = SjKey();
        SjKeysl.getYTid(record.NodesID);
        SjKeysl.createykyttype('battery');
        //遥控
        setTimeout(() => {
          openyk(true);
        }, 50);
      }
      function YTclick(record) {
        const SjKeysl = SjKey();
        SjKeysl.getYTid(record.NodesID);
        SjKeysl.createykyttype('battery');
        SjKeysl.createytopenjudgment('batteryykyt');
        SjKeysl.createbatteryytinfo([record.NodesName,record.NodesValue]);
        //遥调
        setTimeout(() => {
          openyt(true);
        }, 50);
      }
      return {
        registeryk,
        registeryt,
        columns1,
        YTclick,
        YKclick,
        YKdata,
        YTdata,
        columns,
      };
    },
  });
</script>
<style scoped></style>
