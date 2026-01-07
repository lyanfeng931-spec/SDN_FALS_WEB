<script lang="ts" setup>
import { message } from 'ant-design-vue';
import { ref, onMounted, watch, onBeforeUnmount, nextTick } from 'vue'
import { BasicModal, useModal } from '@/components/Modal';
import AMRemoteYTYK from '@/views/powercomweb/datacfg/AMconfig/components/AMRemoteYTYK.vue';
import VerifyModal from './VerifyModal.vue';
import XgPlayer from '@/components/XGPlayer/xgPlayer.vue';
import { ErrorHandle } from '@/common/common';
import { GetLiveVideoUrl } from '@/api/sys/VideoApi/Video';

const props = defineProps(["width", "height", "nodeInfo", "group", 'Qinfo'],)

const [registerVerifyModal, { openModal: openVerifyModal }] = useModal()
const [registerAMRemoteYTYK, { openModal: openAMRemoteYTYK }] = useModal();
const YKYType = ref('') as any;
const YTYKInfo = ref(null) as any;
let CurrentNodeInfo = '' as any
//接收容器宽高
const Width = ref("100%") as any
const Height = ref("100%") as any
const Style = ref() as any;
onMounted(() => {
  Style.value = `width:${Width.value};height:${Height.value}`
  nextTick(() => {
    CurrentNodeInfo = props.nodeInfo
  })
})
watch(
  () => [props.width, props.height],
  ([newWidth, newHeight]) => {

    if (newWidth != undefined && newHeight != undefined) {
      Width.value = newWidth.indexOf('%') !== -1 ? newWidth : `${newWidth}px`
      Height.value = newHeight.indexOf('%') !== -1 ? newHeight : `${newHeight}px`
      Style.value = `width:${Width.value};height:${Height.value}`
    }
  }, { immediate: true });
const type = ref(1)
function HRKZ(e) {
  YKYType.value = ''
  YTYKInfo.value = ''
  let data = props.Qinfo;
  type.value = e
  if (data.length > 0) {
    GetYkinfo(data, props.group, e)
  } else {
    message.info({ content: '未找到该遥控量，无法设置', key: "1" })
  }

}
function GetYkinfo(data, group, e) {
  const isBattery = props.nodeInfo.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '802'

  YKYType.value = 'YK'
  for (let i = 0; i < data.length; i++) {
    if (e === 3) {
      if (data[i].NodesName.indexOf('第' + group + '组') != -1 && data[i].NodesName.indexOf('通信蓄电池远程核容装置 K1/D1测试') != -1 && data[i].NodeType == '遥控') {
        if (data[i].QuantityValid) {
          YTYKInfo.value = data[i];
          isBattery ? openVerifyModal() : openAMRemoteYTYK(true)
        } else {
          YTYKInfo.value = data[i];
          message.info({ content: '遥控量无效，无法设置', key: "1" })
        }
        break;
      }
    }
    if (e === 2) {
      if (data[i].NodesName == ('第' + group + '组启动/停止内阻测试') && data[i].NodeType == '遥控') {
        if (data[i].QuantityValid) {
          YTYKInfo.value = data[i];
          isBattery ? openVerifyModal() : openAMRemoteYTYK(true)
        } else {
          YTYKInfo.value = data[i];
          message.info({ content: '遥控量无效，无法设置', key: "1" })
        }
        break;
      }
    }
    if (e === 1) {
      if (data[i].NodesName == ('第' + group + '组开始放电/停止放电') && data[i].NodeType == '遥控') {
        if (data[i].QuantityValid) {
          YTYKInfo.value = data[i];
          isBattery ? openVerifyModal() : openAMRemoteYTYK(true)
        } else {
          YTYKInfo.value = data[i];
          message.info({ content: '遥控量无效，无法设置', key: "1" })
        }
        break;
      }
    }
    if (i == data.length - 1) {
      if (YTYKInfo.value == '') {
        message.info({ content: '未找到该遥控量，无法设置', key: "1" })
      }
    }
  }
}
const [registerPlayerModal, { openModal: openPlayerModal, closeModal: closePlayerModal }] = useModal()
const showVideo = ref(false)
const videoDeviceID = ref('')
const videoDeviceChannel = ref(0)
const videoUrl = ref('')
async function openVideo() {
  if (videoUrl.value) {
    openPlayerModal()
    showVideo.value = true
    return
  }
  videoDeviceID.value = props.nodeInfo.ChildTreeNodeExInfos[props.group - 1].TreeNodeResData.EpolicyResourceinfo['视频设备ID']
  if (!videoDeviceID.value) {
    message.info('未配置视频设备ID')
    return
  }
  videoDeviceChannel.value = props.nodeInfo.ChildTreeNodeExInfos[props.group - 1].TreeNodeResData.EpolicyResourceinfo['视频设备通道']
  if (!videoDeviceID.value) {
    message.info('视频设备通道')
    return
  }
  try {
    const { result } = await GetLiveVideoUrl({ CUQuantityID: '', DeviceChannel: Number(videoDeviceChannel.value), DeviceID: videoDeviceID.value })
    videoUrl.value = result.MainLiveVideoRtmpUrl
    openPlayerModal()
    showVideo.value = true
  } catch (err) {
    ErrorHandle(err)
  }
}

function closeVideo() {
  closePlayerModal()
  showVideo.value = false
}
</script>

<template>
  <div :style="Style" class="Title">
    <div class="Echartitle">
      <span></span>
      <span>核容控制</span>
      <span></span>
    </div>
    <div class="chart">
      <div class="chartdiv">
        <span />
        <img @click="HRKZ(1)" src="../images/controlCapacity.svg" style="width:50%;height:auto;" alt="在线核容按钮">
        <div @click="HRKZ(1)">在线核容</div>
        <span />
      </div>
      <div class="chartdiv">
        <span />

        <img @click="HRKZ(2)" src="../images/controlR.svg" style="width:50%;height:auto;" alt="内阻测试按钮">
        <div @click="HRKZ(2)">内阻测试</div>
        <span />
      </div>
      <div class="chartdiv">
        <span />
        <img @click="HRKZ(3)" src="../images/controlKD.svg" style="width:50%;height:auto;" alt="KD测试按钮">
        <div @click="HRKZ(3)">KD测试</div>
        <span />
      </div>
    </div>
    <div class="text-center">
      <a-button type="primary" @click="showVideo ? closeVideo() : openVideo()">{{ showVideo ? '关闭视频' : '打开视频' }}</a-button>
    </div>
  </div>
  <AMRemoteYTYK @register="registerAMRemoteYTYK" :YTYKInfo="YTYKInfo" :node-info="nodeInfo" :YKYType="YKYType" @show-video="type === 1 ? openVideo() : () => {}"></AMRemoteYTYK>

  <VerifyModal @register="registerVerifyModal" @verified="openAMRemoteYTYK" />

  <BasicModal
    title="核容视频"
    :mask="false"
    wrap-class-name="DefaultModal penetrable"
    :width="600"
    cancel-text="关闭"
    :show-ok-btn="false"
    @cancel="closeVideo"
    @register="registerPlayerModal"
  >
    <XgPlayer :url="videoUrl" />
  </BasicModal>
</template>

<style scoped>
.Title {
  border-radius: 5px;
  display: flex;
  flex-direction: column;
  background-color: rgba(255, 255, 255, 0.05);
}

.Echartitle {
  width: 100%;
  margin-top: 3px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #fff;
  font-size: 16px;
  font-weight: 400;
}

.chart {
  width: 100%;
  flex-grow: 1;
  display: flex;
}

.chartdiv {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  font-size: 15px;
  cursor: pointer;
}
</style>

<style>
.penetrable {
  pointer-events: none;
}
</style>
