<template>
  <div class="siteCount" :style="Style" ref="RefTable">
    <a-table 
      class="DefaultTable" 
      :columns="Tablecolumns" 
      :data-source="TableData" 
      :showHeader="false"
      :scroll="{ y:scrollY - 200}"
      size="small"
      :pagination="false"
      @change="handleChange"
    >
            
    </a-table>
  </div>
  <AMRemoteYTYK
    @register="registerAMRemoteYTYK"
    :YTYKInfo="YTYKInfo"
    :YKYType="YKYType"
  ></AMRemoteYTYK>
</template>
<script lang="ts">
import { useModal ,BasicModal} from '@/components/Modal';
import { defineComponent,ref ,onMounted,watch,onBeforeUnmount,nextTick,h,VNode} from 'vue'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg';
import { ControlOutlined } from '@ant-design/icons-vue';
import AMRemoteYTYK from '@/views/powercomweb/datacfg/AMconfig/components/AMRemoteYTYK.vue';
import { message } from 'ant-design-vue';
export default defineComponent({
  props:["width","height","nodeInfo","QuanitiyInfo"],
  components:{ControlOutlined,AMRemoteYTYK},
  setup(props) {
   const [registerAMRemoteYTYK, { openModal: openAMRemoteYTYK }] = useModal();
   const YKYType = ref('') as any;
   const YTYKInfo =ref(null) as any;
    //系统颜色监听
    const datacfgInstance = datacfgStore();
    let SystemColor = [] as any
    datacfgInstance.$onAction(({ name, args }) => {
      if (name == 'setSystemConfigInfos' && args.length == 1) {
        setTimeout(() => {
          colorlistfun();
        }, 10);
      }
    });
    let resizeObserver = null as any;
    //接收容器宽高
    const Width = ref("100%") as any
    const Height = ref("100%") as any
    const Style = ref() as any;
    const scrollY = ref(200)
    const RefTable = ref(null) as any;
    const pagination = ref({
      current: 1,
      pageSize: 20,
      defaultPageSize: 20,
      pageSizeOptions: ['20', '40', '80', '100'],
      showSizeChanger:true,
    })
    function handleChange(p, filters, sorter){
      // pagination.value.current = p.current;//当前也页码
      // pagination.value.pageSize = p.pageSize;//当前一页显示的数量

      if(p.pageSize !== pagination.value.pageSize){
        pagination.value.current = 1;
      }else{
        pagination.value.current = p.current;
      }
      pagination.value.pageSize = p.pageSize
    }
    const Tablecolumns = ref([
      {
        title: '序号',
        dataIndex: 'index1',
        key: 'index1',
        slots: { customRender: 'status' },
        customRender: function ({ text,record }): VNode {
          if(record.ctrl1){
            return StateText(text,record.NodeState1,record.ctrl1)
          }
        },
        width:100,
        align:"left",
      },
      {
          title: '监测点名称',
          dataIndex: 'name1',
          key: 'name1',
          align:"left",
      },
      {
          title: '监测值',
          dataIndex: 'value1',
          key: 'value1',
          width:100,
          align:"left",
      },
      {
        title: '控制',
        dataIndex: 'ctrl1',
        key: 'ctrl1',
        customRender: ({text, record, index}) => {
            if(text != '' && text &&  record.ctrl1 &&(record.ctrl1.QuantityTypeString == "遥调" || record.ctrl1.QuantityTypeString == "遥控"))
            return h(ControlOutlined, {
                class: 'control-icon',
                onClick: () => handleIconClick(text,record, index),
            });
        },
        width:100,
        align:"left",
      },
      {
        title: '序号',
        dataIndex: 'index2',
        key: 'index2',
        slots: { customRender: 'status' },
        customRender: function ({ text,record }): VNode {
          if(record.ctrl2){
            return StateText(text,record.NodeState2,record.ctrl2)
          }
          
        },
        width:100,
        align:"left",
          
      },
      {
          title: '监测点名称',
          dataIndex: 'name2',
          key: 'name2',
          align:"left",
      },
      {
          title: '监测值',
          dataIndex: 'value2',
          key: 'value2',
          width:100,
          align:"left",
      },
      {
        title: '控制',
        dataIndex: 'ctrl2',
        key: 'ctrl2',
        customRender: ({text, record, index}) => {
            if(text != '' && text && record.ctrl2 &&(record.ctrl2.QuantityTypeString == "遥调" || record.ctrl2.QuantityTypeString == "遥控"))
            return h(ControlOutlined, {
                class: 'control-icon',
                onClick: () => handleIconClick(text,record, index),
            });
        },
        width:100,
        align:"left",
      },
    ])
    const TableData = ref([]) as any;
    onMounted(()=>{
      Style.value = `width:${Width.value};height:${Height.value}`
      colorlistfun()
      resizeObserver = new ResizeObserver(entries => {
        const {width,height } = entries[0].contentRect;
        scrollY.value = height
      })
      resizeObserver.observe(RefTable.value);
    })
    onBeforeUnmount(() => {
      resizeObserver.disconnect();
    });
  
    watch(()=>[props.width, props.height], ([newWidth, newHeight]) => {
      if(newWidth != undefined && newHeight != undefined){
        Width.value = newWidth.indexOf('%')!==-1?newWidth:`${newWidth}px`
        Height.value = newHeight.indexOf('%')!==-1?newHeight:`${newHeight}px`
        Style.value = `width:${Width.value};height:${Height.value}`
      }
      
    }, { immediate: true });
    watch(
      ()=>props.QuanitiyInfo,
      (data)=>{
        if(data && data.length > 0){
          FillTable(data)
        }
      },
      {deep:true}
    )
    function FillTable(data){
      TableData.value = []
      for(let i = 0; i < data.length; i += 2) {
        TableData.value.push({
            index1: i+1,
            name1:data[i].NodesName,
            NodeState1:data[i].NodeState,
            value1: data[i].Block + data[i].NodesValue + data[i].QuantityUnit,
            ctrl1:data[i],
            index2: i + 2,
            name2: (i + 1 < data.length) ? data[i + 1].NodesName : '',
            value2: (i + 1 < data.length) ?data[i + 1].Block +  data[i + 1].NodesValue  + data[i + 1].QuantityUnit:"",
            NodeState2:(i + 1 < data.length) ? data[i + 1].NodeState : '',
            ctrl2:data[i+1],
        });
      }
   

    }
    async function colorlistfun() {
      let color= (await datacfgInstance.getSystemConfigInfos)?.result?.Colors;
      SystemColor = color || []
      if(props.QuanitiyInfo){
        await FillTable(props.QuanitiyInfo)
      }
      
    }
    function StateText(text,NodeState,record){
       let classcolor = 'lightGreen';
       if(SystemColor.length !== 0){
        if(NodeState.indexOf('无效') !== -1){
          classcolor = SystemColor[0].TreeNodeStateColor
        }else{
          if(record.QuantityAlarmEnable == '是'){
            classcolor = SystemColor[2].TreeNodeStateColor
          }else{
            if(NodeState == "正常"){
              classcolor = SystemColor[1].TreeNodeStateColor
            }else if(NodeState == "提示告警/已确认"){
              classcolor = SystemColor[3].TreeNodeStateColor
            }else if(NodeState == "次要告警/已确认"){
              classcolor = SystemColor[4].TreeNodeStateColor
            }else if(NodeState == "主要告警/已确认"){
              classcolor = SystemColor[5].TreeNodeStateColor
            }else if(NodeState == "紧急告警/已确认"){
              classcolor = SystemColor[6].TreeNodeStateColor
            }else if(NodeState == "提示告警"){
              classcolor = SystemColor[7].TreeNodeStateColor
            }else if(NodeState == "次要告警"){
              classcolor = SystemColor[8].TreeNodeStateColor
            }else if(NodeState == "主要告警"){
              classcolor = SystemColor[9].TreeNodeStateColor
            }else if(NodeState== "紧急告警"){
              classcolor = SystemColor[10].TreeNodeStateColor
            }
          }
        }
        
       }
       return h(
          'div',
          {
            style: {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center', // 水平居中
              height: '100%', // 使内容垂直居中
            }
          },
          [
            h(
              'span',
              {
                style: {
                  backgroundColor: classcolor,
                  display: "inline-block",
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                  marginRight: "8px",
                },
                class: 'status-dot',
              },
            ),
            h(
              'span',
              {
                style: {
                  // color:classcolor,
                  marginLeft: '8px',
                }
              },
              text,
            )
          ]
        );
    }
    function handleIconClick(record, index, key) {
        YKYType.value = ''
        if(record.QuantityValid){
          if(record.QuantityTypeString == "遥调"){
            YKYType.value = 'YT'
            YTYKInfo.value = record
            openAMRemoteYTYK(true)
          }else if(record.QuantityTypeString == "遥控"){
            YKYType.value = 'YK'
            YTYKInfo.value = record
            openAMRemoteYTYK(true)
          }
        }else{
          message.error('量无效，无法遥控遥调')
        }
        
    }

    return{
     Style,
     Tablecolumns,
     TableData,
     scrollY,
     RefTable,
     pagination,
     registerAMRemoteYTYK,
     YKYType,
     YTYKInfo,
     handleChange

    }
    
  },
})
</script>
<style scoped>
.siteCount{
  border-radius: 5px;
  background-color: rgba(255, 255, 255, 0.05);
}
.status-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 8px;
}
:deep(.control-icon) {
    color: rgb(190, 201, 54);
    font-size: 18px !important;
    cursor: pointer;
    transition: transform 0.3s ease;
}

:deep(.control-icon:hover) {
    color: rgb(150, 194, 78);
    transform: scale(1.5) !important;
}
</style>
