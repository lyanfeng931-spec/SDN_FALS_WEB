<template>
  <!-- <iframe src="http://www.thingjs.com/s/5518635a1d7fb8d68f598c04" id="iframe" ref="iframe" style="width: 100%; height: 100%">
  </iframe> -->
  <iframe :src="ThinjsUrl" :id="`iframe-${nodeInfo.TreeNodeID}`" ref="iframe" style="width: 100%; height: 100%">
  </iframe>
</template>

<script lang="ts">
  import { router } from '@/router';
  import { defineComponent, ref, onMounted, watch, onBeforeUnmount,nextTick } from 'vue';
  import { useUserStore } from '@/store/modules/user';
  import {flattenTree} from '@/store/modules/handlemanagecfgdata';
  import { GetConfig } from '@/common/common';
  export default defineComponent({
    props: ["nodeInfo","notifiy"],
    setup(props) {
      const ThinjsUrl = ref('') as any;
      GetConfig('modelurl').then(configValue => {
        ThinjsUrl.value = `${configValue}?t=${Date.now()}`
      }).catch(error => {
        console.error('Error fetching config:', error);
      })
      const userStore = useUserStore();
      onMounted(() => {
        window.addEventListener('message', ModulLoad);
        nextTick(()=>{
          const iframe = document.getElementById(`iframe-${props.nodeInfo.TreeNodeID}`) as any;
          if (iframe) {
            iframe.addEventListener('load', onIframeLoad);
          }
        })
      });
      function onIframeLoad() {
        let ChildrenNode = flattenTree(JSON.parse(JSON.stringify(props.nodeInfo.children)))
        const iframe = document.getElementById(`iframe-${props.nodeInfo.TreeNodeID}`) as any;
        let childrenMap = {}
        ChildrenNode.forEach((item)=>{
          childrenMap[item.TreeNodeID] = item.TreeNodeName;
        })
        // if(props.nodeInfo.children){
        //   childrenMap = props.nodeInfo.children.reduce((map, item) => {
        //     map[item.TreeNodeID] = item.TreeNodeName;
        //     return map;
        //   }, {})
        // }
        const message = {
          Des: 'serve',
          GroupID: localStorage.getItem('GroupID'),
          Token: userStore.getToken,
          SceneUrl: props.nodeInfo.TreeNodeDisplayTypeData.SceneUrl,
          childrenMap,
        };
        setTimeout(()=>{
          if(iframe){
            console.log("message",message)
            iframe.contentWindow?.postMessage(message, '*');
          }
        },500)
      }
      function ModulLoad(e: MessageEvent) { 
        if (e.data.cmd === "go") {
          if(e?.data?.params?.TreeNodeID){
            let path = '/monitorsystem/N' + e.data.params.TreeNodeID.replace(/@/g, 'r') + 'S';
            let rouerList = router.getRoutes()
            rouerList =  rouerList.filter((item)=>item.path == path) || []
            if(rouerList && rouerList.length > 0){
              router.push(path);
            }
          }
        }
      }
      onBeforeUnmount(() => {
        window.removeEventListener('message', ModulLoad);
        const iframe = document.getElementById(`iframe-${props.nodeInfo.TreeNodeID}`) as any;
        if (iframe) {
          iframe.removeEventListener('load', onIframeLoad);
        }
      });
      watch(
        ()=>props.notifiy,
        (data)=>{
          const iframe = document.getElementById(`iframe-${props.nodeInfo.TreeNodeID}`) as any;
          const message = {
            Des: 'operate',
            Command:data,
          };
          if(iframe){
            iframe.contentWindow?.postMessage(message, '*');
          }
         
        },
        {deep:true}
      )

      return {
        ThinjsUrl
      };
    }
  });
</script>
