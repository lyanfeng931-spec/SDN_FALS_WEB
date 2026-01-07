<template>
  <div style="width:100%;height:100%">
    <ListCamera :recordVideo="recordVideo"></ListCamera>
  </div>
</template>
<script lang="ts">
  import { defineComponent, ref ,onMounted,computed,watch} from 'vue';
  import ListCamera from '@/views/powercomweb/monitorsystem/components/Manage/Camera/ListCamera.vue';
  import { Icon } from '@/components/Icon';
  export default defineComponent({
    props:["ListInfo"],
    components:{Icon,ListCamera},
    setup(props) {
      const QID = ref([]) as any;//记录量ID
      const TreeNodeID = ref([]) as any;
      onMounted(()=>{
        SerchVideo()
      })
      //查找子节点是否存在 视频设备 并且 记录视频设备信息
      const recordVideo = ref([])as any;
      const ListDiv2 = ref('ListDiv22') as any;
      function SerchVideo() {
        recordVideo.value = []
        let NodeInfo = props.ListInfo;
        // console.log('🚀 ~ SerchVideo ~ NodeInfo:', NodeInfo)
        if(NodeInfo.ChildTreeNodeExInfos != undefined){
          for(let i=0;i<NodeInfo.ChildTreeNodeExInfos.length;i++){
            if(NodeInfo.ChildTreeNodeExInfos[i].TreeNodeType == 'ntDevice' && NodeInfo.ChildTreeNodeExInfos[i].TreeNodeDisplayType == "dtCustom"){
             if(NodeInfo.ChildTreeNodeExInfos[i].TreeNodeResData.EpolicyResourceinfo?.DeviceType == "801"){
              recordVideo.value.push(NodeInfo.ChildTreeNodeExInfos[i])
             }
            }
            if(recordVideo.value.length > 0){
              ListDiv2.value = "ListDiv2"
            }else{
              ListDiv2.value = "ListDiv22"
            }
          }
        }
      }
      function handleTabClick(tab){
        activeKey.value = tab;
      }
      //视频配置
      function OpenVideoCfg(){
        
      }
  
   
    

     
      
      return {
        recordVideo,
        ListDiv2,
        handleTabClick,
        OpenVideoCfg,
        QID,
        TreeNodeID,
      };
    },
  });
</script>

