<template>
    <BasicModal
    v-bind="$attrs"
    @register="register"
    :title="Htitle"
    @visible-change="handleShow"
    width="400px"
    :closable="false"
    centered
    minHeight=50
    wrapClassName="DefaultModal" 
  >
   <!-- 验证按钮 -->
   <template v-if="true">
    <div v-if="MIMAYZ" style="line-height: 100px;">
       <span style="margin-left: 20%;">验证方式:</span>
       <a-button type="primary" @click="handleMima" style="margin-left:5%;">密码认证</a-button>
    </div>
   <div v-else>
       <!--  遥控界面!-->
    <div style="line-height: 100px;" v-if="ISYK">
        <span style="margin-left:15%">远程遥控</span> 
        <!-- <a-select
          ref="select"
          v-model:value="SelectValue"
          @change="handleChange"
          style="margin-left:10%;width:200px"
          v-if="Htitle.indexOf('开机') !== -1 || Htitle.indexOf('关机') !== -1 || Htitle.indexOf('开关机') !== -1"
        >
          <a-select-option value="true">开机</a-select-option>
          <a-select-option value="false">关机</a-select-option>
        </a-select>
        <a-select
          ref="select"
          v-model:value="SelectValue"
          @change="handleChange"
          style="margin-left:10%;width:200px"
          v-else-if="Htitle.indexOf('第1组') !== -1 || Htitle.indexOf('第2组') !== -1"
        >
          <a-select-option value="true">{{YTYKInfo.Alert0Show}}</a-select-option>
          <a-select-option value="false">{{YTYKInfo.Alert1Show}}</a-select-option>
        </a-select> -->
        <a-select
          ref="select"
          v-model:value="SelectValue"
          @change="handleChange"
          style="margin-left:10%;width:200px"
        >
          <a-select-option value="false">{{YTYKInfo.Alert0Show}}</a-select-option>
          <a-select-option value="true">{{YTYKInfo.Alert1Show}}</a-select-option>
        </a-select>
    </div>
    <!--  遥调界面!-->
    <div style="line-height: 100px;display:flex;align-items: center;" v-else>
        <div style="margin-left:15%">远程遥调</div> 
        <a-select
          ref="select"
          v-model:value="YTValue"
          @change="handleChange"
          style="margin-left:10%;width:200px"
          v-if="YTYKInfo.QuantityDescMap?.length"
          >
          <a-select-option v-for="item in YTYKInfo.QuantityDescMap" :key="item.code" :value="item.code">{{item.desc}}</a-select-option>
        </a-select>

        <!-- <a-select
          ref="select"
          v-model:value="YTValue"
          @change="handleChange"
          style="margin-left:10%;width:200px"
          v-else-if="Htitle.indexOf('温度') !== -1"
          >
          <a-select-option :value="18">18</a-select-option>
          <a-select-option :value="19">19</a-select-option>
          <a-select-option :value="20">20</a-select-option>
          <a-select-option :value="21">21</a-select-option>
          <a-select-option :value="22">22</a-select-option>
          <a-select-option :value="23">23</a-select-option>
          <a-select-option :value="24">24</a-select-option>
          <a-select-option :value="25">25</a-select-option>
          <a-select-option :value="26">26</a-select-option>
        </a-select> -->
     
        <IpInput v-else-if="Htitle.indexOf('IP') !== -1" :IPvalue="YTValue" style="margin-left:5%;width:220px;height:30px" @GetIP="GetIP"></IpInput>
        <a-input-number 
          v-else 
          id="inputNumber" 
          style="margin-left:10%;width:200px;height:30px" 
          v-model:value="YTValue" 
          :controls="false"
          @pressEnter="qdclick"
        />
    </div>
   </div>
   </template>
    <template v-slot:footer>
      <a-button type="primary"  v-if="!MIMAYZ" @click="qdclick()">确定</a-button>
      <a-button @click="closeModal()">取消</a-button>
    </template>
  </BasicModal>

 <Verification @register="registeryz" :YZ="YZ" @emitYZ="emitYZ" @emitBack="emitBack" />
</template>
<script lang="ts">
  import { defineComponent, inject, ref ,watch} from 'vue';
  import { BasicModal, useModalInner ,useModal} from '@/components/Modal';
  import { message} from 'ant-design-vue';
  import { AmcfgStore } from '@/store/modules/amconfigStore';
  import Verification from '@/views/powercomweb/monitorsystem/components/Manage/verification.vue';
  import{ ErrorHandle} from '@/common/common'
  import IpInput from '@/views/powercomweb/datacfg/AMconfig/components/IpInput.vue'
  export default defineComponent({
    components: { BasicModal,Verification,IpInput},
    props: ['YKYType','YTYKInfo', 'nodeInfo'],
    setup(props,{emit}) {

      const Htitle = ref('遥控遥调');
      const OKdisabled = ref(true);
      const ISYK = ref(true);//默认先显示遥控
      const SelectValue = ref('true')
      const YTValue = ref(0) as any;
      let IPAdress = 0 as any;
      const MIMAYZ = ref(true)
      let CurrentInfo = null as any;
      let CurrentType = null as any;
      const YZ = ref(null) as any;
      const [register, { setModalProps, closeModal }] = useModalInner();
      const [registeryz, { openModal: openyz }] = useModal();
      function handleInput(value){
        YTValue.value = value.replace(/[^0-9.]/g, '');
      }
       watch(
        ()=>props.YTYKInfo,
        (newData)=>{
          if(props.YKYType && props.YKYType !== ''){
            CurrentInfo = props.YTYKInfo;
            CurrentType = props.YKYType;
            if(props.YKYType == "YK"){
              Htitle.value = props.YTYKInfo.QuantityName + '-----遥控'
              ISYK.value = true;
              if(Htitle.value.indexOf('开机') !== -1 || Htitle.value.indexOf('关机') !== -1 || Htitle.value.indexOf('开关机') !== -1){
                if(props.YTYKInfo.NodesValue == '0'){
                  SelectValue.value = 'false'
                }else{
                 SelectValue.value = 'true'
                }
              }else{
                //SelectValue.value = props.YTYKInfo.NodesValue
                if(String(props.YTYKInfo.NodesValue).trim() == '0' || String(props.YTYKInfo.NodesValue).trim() == '正常'){
                  SelectValue.value = 'true'
                }else{
                  SelectValue.value = 'false'
                }
              }
              
            }else{
              Htitle.value = props.YTYKInfo.QuantityName + '-----遥调'
              YTValue.value = props.YTYKInfo.OriginQuantityValue
              ISYK.value = false;
            } 
          }
        }
      )
      function handleShow(visible: boolean) {//处理IP
        OKdisabled.value = true;
        if(visible){
          MIMAYZ.value = true;
          if (props.nodeInfo?.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '802') {
            MIMAYZ.value = false
          }
          // window.addEventListener('keydown', handleKeydown);
        }else{
          // window.removeEventListener('keydown', handleKeydown);
        }
      }
      function handleKeydown(event) {
        if(event.key == 'Enter' && MIMAYZ.value == false){
          qdclick()
        }
      }
      const getUpdatedQuantityInfo = inject<(id: any) => void>('getUpdatedQuantityInfo')
      function qdclick() {
        let CurrentUserInfo = JSON.parse(localStorage.getItem('LoginUserInfo'))
        if(CurrentUserInfo[0].GroupInfo.GroupFunctionTypeInfos){
          let GroupFunctionTypeInfos = CurrentUserInfo[0].GroupInfo.GroupFunctionTypeInfos.map((item)=>item.FunctionType)
          if(!GroupFunctionTypeInfos.includes('O')){
            message.error({content:'该用户没有[O]遥控遥调确认告警等操作权限',key:'1'})
            return
          }
        }
        const YTYKstore = AmcfgStore();
        const {CUID,DeviceID,QuantityID} = CurrentInfo
        if(CurrentType == "YK"){
          let RemoteYKInfo ={
            CUID,
            DeviceID,
            QuantityID,
            RemoteControlState:(SelectValue.value == 'true')?true:false
          }
          YTYKstore.SendRemoteControl(RemoteYKInfo).then((result)=>{
            message.success({content:"远程遥控发送成功",key:"1"})
            getUpdatedQuantityInfo!(RemoteYKInfo)
            // setTimeout(() => {
            //   getQuantityInfo(FinallTreeInfo.value)
            // }, 5000);
            emit('showVideo')
            closeModal()
          }).catch((err)=>{
            ErrorHandle(err)
            closeModal()
          })
        }else {
          let RemoteYTInfo ={}
          if(Htitle.value.indexOf('IP') !== -1){//IPAdress
            RemoteYTInfo ={
              CUID,
              DeviceID,
              QuantityID,
              RemoteAdjustmentValue:(IPAdress == '' || YTValue.value == null)?0:parseInt(IPAdress)
            }
          }else{
            RemoteYTInfo ={
              CUID,
              DeviceID,
              QuantityID,
              RemoteAdjustmentValue:(YTValue.value == '' || YTValue.value == null)?0:YTValue.value
            }
          }
          YTYKstore.SendRemoteAdjustment(RemoteYTInfo).then((result)=>{
            message.success({content:"远程遥调发送成功",key:"1"})
            emit('Upadtedata3')
            closeModal()
            setTimeout(() => {
              // getQuantityInfo(FinallTreeInfo.value)
              getUpdatedQuantityInfo!(RemoteYTInfo)
            }, 5000);
            closeModal()
          }).catch((err)=>{
            ErrorHandle(err)
            closeModal()
          })
        }
      }
      function handleChange(value: string){
        //SelectValue.value = value
      }
      function handleMima(){
        YZ.value = 'passwprd';
        setTimeout(()=>{
          openyz(true);
        },50)
      }
      function emitYZ(data) {
        MIMAYZ.value = true;
        if (data.value == localStorage.getItem('UserPass') && data.name == 'P') {
          MIMAYZ.value = false;
          OKdisabled.value = false;
        } else if (data.value != null && data.name == 'F') {
          MIMAYZ.value = false;
          OKdisabled.value = false;
        }
      }
      function emitBack() {
        // ChectModal();
        MIMAYZ.value = true;
        // message.error('身份验证失败，请重新进行身份验证');
      }
      function GetIP(data){
        IPAdress = data
      }
      return {
        OKdisabled,
        register,
        handleShow,
        closeModal,
        qdclick,
        Htitle,
        ISYK,
        SelectValue,
        handleChange,
        YTValue,
        MIMAYZ,
        YZ,
        registeryz,
        handleMima,
        emitYZ,
        emitBack,
        GetIP,
        handleInput
      };
    },
  });
</script>
<style scoped></style>
