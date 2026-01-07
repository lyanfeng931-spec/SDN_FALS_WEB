<template>
  <div class="capacityControl">
      <div id="col1">
          <div class="row-title">
              <span />
              <span>第一组</span>
              <span />
              <span>第二组</span>
              <span />
              <span>其他</span>
              <span />
          </div>
          <div id="col1-row2" ref="tableContainer" class="DefaultTable"> 
             <a-table  
                :columns="controlColumns" 
                :data-source="controlDataSource"
                :pagination="false" 
                size="small"
                :scroll="{ y: scrollY - 67}"
              >
              </a-table>
            
          </div>
      </div>
  </div>
  <AMRemoteYTYK
    @register="registerAMRemoteYTYK"
    :YTYKInfo="YTYKInfo"
    :YKYType="YKYType"
    :node-info="nodeInfo"
  ></AMRemoteYTYK>

    <VerifyModal @register="registerVerifyModal" @verified="openAMRemoteYTYK" />
</template>

<script lang="ts">
import VerifyModal from './VerifyModal.vue';
import { ControlOutlined } from '@ant-design/icons-vue';
import { defineComponent, h,ref,watch,onMounted,onBeforeUnmount } from 'vue'
import {Fillcolor,HanlldeIP} from '@/common/common'
import { useModal ,BasicModal} from '@/components/Modal';
import AMRemoteYTYK from '@/views/powercomweb/datacfg/AMconfig/components/AMRemoteYTYK.vue';
import { message } from 'ant-design-vue';
export default defineComponent({
  components: { ControlOutlined,AMRemoteYTYK,VerifyModal},
  props:['Qinfo', 'nodeInfo'],
  setup(props){
    const [registerVerifyModal, { openModal: openVerifyModal }] = useModal()
   const [registerAMRemoteYTYK, { openModal: openAMRemoteYTYK }] = useModal();
   const YKYType = ref('') as any;
   const YTYKInfo =ref(null) as any;
    const YTdata1 = ref([]) as any;
    const YTdata2 = ref([]) as any;
    const YTdata3 = ref([]) as any;
    const scrollY = ref(300)
    let resizeObserver = null as any;
    const tableContainer = ref(null) as any
    const controlColumns = ref([
        {
            title: '参数名称',
            dataIndex: 'name1',
            slots: { customRender: 'status' },
            align: 'left',
            customRender:function ({ text,record }){
                return record.renderedHtml1 || text;
            },
            width:300,
        },
        {
            title: '参数值',
            dataIndex: 'value1',
            width:100,
            align: 'left',
        },
        {
            title: '控制',
            dataIndex: 'ctrl1',
            key: '1',
            customRender: ({text, record, index}) => {
                if(text != '' && text)
                return h(ControlOutlined, {
                    class: 'control-icon',
                    onClick: () => handleIconClick(text,record, index),
                });
            },
        },
        {
            title: '参数名称',
            dataIndex: 'name2',
            key: 'name2',
            slots: { customRender: 'status' },
            align: 'left',
            customRender:function ({ text,record }){
                return record.renderedHtml2 || text;
                
            },
            width:300,
        },
        {
            title: '参数值',
            dataIndex: 'value2',
            key: 'value2',
            align: 'left',
        },
        {
            title: '控制',
            dataIndex: 'ctrl2',
            key: '2',
            customRender: ({text, record, index}) => {
                if(text != '' && text)
                return h(ControlOutlined, {
                    class: 'control-icon',
                    onClick: () => handleIconClick(text, record, index),
                });
            },
        },
        {
            title: '参数名称',
            dataIndex: 'name3',
            key: 'name3',
            slots: { customRender: 'status' },
            align: 'left',
            customRender:function ({ text,record }){
                return record.renderedHtml3 || text;
                
            },
            width:300,
        },
        {
            title: '参数值',
            dataIndex: 'value3',
            key: 'value3',
            align: 'left',
        },
        {
            title: '控制',
            dataIndex: 'ctrl3',
            key: '3',
            customRender: ({text, record, index}) => {
                if(text != '' && text)
                return h(ControlOutlined, {
                    class: 'control-icon',
                    onClick: () => handleIconClick(text, record, index),
                });
            },
        },
    ])
    const controlDataSource = ref([]) as any;
    onMounted(()=>{
      controlDataSource.value = []
        resizeObserver = new ResizeObserver(entries => {
            const {width,height } = entries[0].contentRect;
            scrollY.value = height
        })
        resizeObserver.observe(tableContainer.value);
    })
    onBeforeUnmount(() => {
      resizeObserver.disconnect();
    });
    watch(
        ()=>props.Qinfo,
        (data)=>{
            FIlltable(data)
        },{
            deep:true
        }
    )
    async function FIlltable(data){
        controlDataSource.value = []
        YTdata1.value = []; YTdata2.value = [] ;YTdata3.value = []
        let name1 = '' as any;; let value1 = '' as any; let ctrl1 = '' as any;let renderedHtml1 = '' as any;
        let name2 = '' as any;; let value2 = '' as any; let ctrl2 = '' as any;let renderedHtml2 = '' as any;
        let name3 = '' as any;; let value3 = '' as any; let ctrl3 = '' as any;let renderedHtml3 = '' as any;
        for(let i=0;i<data.length;i++){
            name1 = '';value1 = '' ;ctrl1 = '';renderedHtml1 = '';
            name2 = '';value2 = '' ;ctrl2 = '';renderedHtml2 = '';
            name3 = '';value3 = '' ;ctrl3 = '';renderedHtml3 = '';
            const {QuantityAlarmEnable,Block,NodeType,CUID,QuantityID,DeviceID,NodeState,QuantityValid,QuantityValue,QuantityValueUnit,QuantityUnit,QuantityName}  = data[i]
            if(NodeType === '遥调' && QuantityName.indexOf('第1组') !== -1){
                name1 = QuantityUnit!==' '?`${QuantityName}(${QuantityUnit})`:QuantityName;
                //value1 = QuantityValue +  QuantityUnit
                if(QuantityValid){
                  if(QuantityAlarmEnable == '是'){
                    value1 = Block + QuantityValue +  QuantityUnit
                    renderedHtml1 = await renderTable('屏蔽', NodeState,QuantityName)
                  }else{
                    value1 = QuantityValue +  QuantityUnit
                    renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,QuantityName)
                  }
                }else{
                  value1 = '无效'
                  renderedHtml1 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,QuantityName)
                }
                ctrl1 = data[i]
                YTdata1.value.push({
                  name1,
                  value1,
                  renderedHtml1,
                  ctrl1,
                  QuantityName
                })
            } else if(NodeType === '遥调' && QuantityName.indexOf('第2组') !== -1){
                ctrl2 = data[i]
                name2 = QuantityUnit!==' '?`${QuantityName}(${QuantityUnit})`:QuantityName;
                //value2 = QuantityValue +  QuantityUnit
                if(QuantityValid){
                    if(QuantityAlarmEnable == '是'){
                      value2 = Block + QuantityValue +  QuantityUnit
                      renderedHtml2 = await renderTable('屏蔽', NodeState,QuantityName)
                    }else{
                      value2 = QuantityValue +  QuantityUnit
                      renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,QuantityName)
                    }
                   
                  }else{
                    value2 = '无效'
                    renderedHtml2 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,QuantityName)
                  }
                
                YTdata2.value.push({
                  name2,
                  value2,
                  renderedHtml2,
                  ctrl2,
                  QuantityName
                })
            }else if(NodeType === '遥调' && QuantityName.indexOf('第2组') == -1 && QuantityName.indexOf('第1组') == -1){
                 ctrl3 = data[i] 
                 if(QuantityName.indexOf('设定') !== -1 &&  QuantityValid){
                    name3 = QuantityUnit!==' '?`${QuantityName}(${QuantityUnit})`:QuantityName;
                    if(QuantityValid){
                      if(QuantityAlarmEnable == '是'){
                        value3 = Block + HanlldeIP(data[i])
                        renderedHtml3 = await renderTable('屏蔽', NodeState,QuantityName)
                      }else{
                        value3 = HanlldeIP(data[i])
                        renderedHtml3 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,QuantityName)
                      }
                    }else{
                      value3 = '无效'
                      renderedHtml3 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,QuantityName)
                    }
                    
                 }else{
                    name3 = QuantityUnit!==' '?`${QuantityName}(${QuantityUnit})`:QuantityName;
                    if(QuantityValid){
                      if(QuantityAlarmEnable == '是'){
                        value3 = Block + QuantityValue +  QuantityUnit
                        renderedHtml3 = await renderTable('屏蔽', NodeState,QuantityName)
                      }else{
                        value3 = QuantityValue +  QuantityUnit
                        renderedHtml3 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,QuantityName)
                      }
                      
                    }else{
                      value3 = '无效'
                      renderedHtml3 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,QuantityName)
                    }
                    
                 }
                 YTdata3.value.push({
                  name3,
                  value3,
                  renderedHtml3,
                  ctrl3,
                  QuantityName
                })    
            }else if(NodeType === '遥控'){
              ctrl3 = data[i] 
              if((QuantityName.indexOf('重启放电装置') !== -1 || QuantityName.indexOf('通信蓄电池远程核容装置IP配置生效') !== -1)){
                name3 = QuantityUnit!==' '?`${QuantityName}(${QuantityUnit})`:QuantityName;
                if(QuantityValid){
                  if(QuantityAlarmEnable == '是'){
                    value3 = Block + QuantityValue +  QuantityUnit
                    renderedHtml3 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,QuantityName)
                  }else{
                    value3 = QuantityValue +  QuantityUnit
                    renderedHtml3 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,QuantityName)
                  }
                 
                }else{
                  value3 = '无效'
                  renderedHtml3 = await renderTable(NodeState=='无效'?'未知/无效':'有效', NodeState,QuantityName)
                }
                
                YTdata3.value.push({
                  name3,
                  value3,
                  renderedHtml3,
                  ctrl3,
                  QuantityName
                })
              }  
            }
            if(i === data.length - 1){
                const maxLength = Math.max(YTdata1.value.length, YTdata2.value.length, YTdata3.value.length);
                for(let j=0;j<maxLength;j++){
                    const mergedObj = { ...YTdata1.value[j] || '', ...YTdata2.value[j] || '',...YTdata3.value[j] || '',};
                    controlDataSource.value.push(mergedObj)
                }
                
            }
            
            
        }
    }
    async function renderTable(type, state,name) {
      let backcolor =  await Fillcolor(type, state);
      return h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            height: '100%', // 使内容垂直居中
          }
        },
        [
          h(
            'span',
            {
              style: {
                backgroundColor:backcolor,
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
                marginLeft: '8px',
                // color: classfontcolor,
              }
            },
            name,
          )
        ]
      );
    }
    function handleIconClick(record, index, key) {
      const isBattery = props.nodeInfo.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '802'
      YKYType.value = ''
      if(record.QuantityValid){
        setTimeout(()=>{
          if(record.QuantityTypeString === '遥控'){
            YKYType.value = 'YK'
          }else{
            YKYType.value = 'YT'
          }
          YTYKInfo.value = record
          isBattery ? openVerifyModal() : openAMRemoteYTYK(true)
        },500)
      } 
    }
    function getStatusClass(status) {
      return 'dot-color';
    }

    return{
      controlColumns,
      controlDataSource,
      getStatusClass,
      YTdata1,
      YTdata2,
      YTdata3,
      tableContainer,
      scrollY,
      registerAMRemoteYTYK,
      YKYType,
      YTYKInfo,
      registerVerifyModal,
      openAMRemoteYTYK
    }
  }

})
</script>

<style scoped>
.capacityControl {
    height: calc(100% - 28px);
    width: 100%;
    display: flex;
    /* 按钮间隔均匀分布 */
    background-color: #0a264c;
}

#col1 {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
}

#col1-row2 {
    width: 100%;
    height: 100%;
    display: flex;
    /* justify-content: space-around; */
    /* flex-direction: column; */
}

.row-title {
    width: 100%;
    height: 28px;
    display: flex;
    justify-content: space-between;
    /* 水平居中 */
    align-items: center;
    /* 垂直居中 */
    border-radius: 3px;
    color: #fff;
    font-size: 16 bold;
    background: linear-gradient(to bottom, #0a264d, #409eff);
    transition: background-color 0.5s ease;
    /* 背景色过渡效果 */
}

.row-title:hover {
    background: linear-gradient(to top, #0a264d, #40aeff);
}

.status-dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    margin-right: 8px;
}

.dot-color {
    background-color: #fff;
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
