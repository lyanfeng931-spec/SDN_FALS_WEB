<template>
  <BasicModal v-bind="$attrs" @register="register" title="遥控设置" @visible-change="handleShow">
    <template v-if="!loading">
      <div style="padding: 16px">
        <!-- <a-card :bordered="false" v-if="card1">
          <span>① 加密验证：</span>
          <span v-if="messagejudgment == -1">正在进行加密认证</span>
          <span v-else-if="messagejudgment == 3">加密验证通过</span>
          <span v-else>{{ errormessage }}</span>
          <a-button
            type="primary"
            style="margin-left: 20px"
            @click="Revalidate()"
            :disabled="judgment"
            >重新验证</a-button
          >
        </a-card> -->
        <a-card :bordered="false" v-if="card2">
          <!-- <span>② 身份验证：</span> -->
          <span>① 身份验证：</span>
          <a-button type="primary" @click="handleOk" :disabled="!judgment">面部认证</a-button>
          <a-button type="primary" @click="handlecancel" :disabled="!judgment">密码认证</a-button>
        </a-card>
        <a-card class="lhx_YKstatecard" :bordered="false" v-if="card3">
          <!-- <input class="lhx_YKstatelx" type="text" value="③ 遥控：" onfocus="this.blur()" /> -->
          <input class="lhx_YKstatelx" type="text" value="② 遥控：" onfocus="this.blur()" />
          <a-select v-model:value="valueyk">
            <a-select-option value="断开"></a-select-option>
            <a-select-option value="闭合"></a-select-option>
          </a-select>
        </a-card>
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" :disabled="!card3" @click="qdclick()">发送</a-button>
      <a-button @click="closeModal()">取消</a-button>
    </template>
  </BasicModal>
  <Verification @register="registeryz" :YZ="YZ" @emitYZ="emitYZ" @emitBack="emitBack" />
</template>
<script lang="ts">
  import { defineComponent, ref, watch } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { message, Modal } from 'ant-design-vue';
  import { YTInfoStore } from './YTstate';
  import Verification from './verification.vue';
  import { useModal } from '@/components/Modal';
  import { IdAuthInfoStore } from './BatteryNuclearCapacity';
  export default defineComponent({
    components: { BasicModal, Verification },
    setup() {
      const loading = ref(true);
      const valueyk = ref('闭合');
      const [register, { setModalProps, redoModalHeight, closeModal }] = useModalInner();
      const SjKeysl = SjKey();
      const YTstateinfo = YTInfoStore();
      const [registeryz, { openModal: openyz }] = useModal();
      let ytid;
      const YZ = ref(null) as any;
      const messagejudgment = ref(-1);
      const judgment = ref(true);
      const errormessage = ref();
      const IdAuth = IdAuthInfoStore();
      const card1 = ref(false);
      const card2 = ref(false);
      const card3 = ref(false);
      watch(
        () => card3.value,
        () => {
          redoModalHeight();
        },
      );
      function Revalidate() {
        errormessage.value = '';
        let idauth = {
          deviceId: 'baa239cae374',
          deviceIP: '192.168.0.232',
          faceComparedResult: 1,
          userName: 'liyanfeng',
        };
        setTimeout(() => {
          IdAuth.postIdAuth(idauth).then((res) => {
            if (res == 'error') {
            } else {
              judgment.value = false;
              card2.value = false;
              if (res.verifyState == 3) {
                judgment.value = true;
                card2.value = true;
              }
              messagejudgment.value = res.verifyState;
              if (res.verifyState == 2) {
                errormessage.value = res.errorMsg;
              }
              errormessage.value = res.errorMsg;
            }
          });
        }, 1000);
      }
      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          let ykyttype = SjKeysl.getykyttype;
          if (ykyttype == 'battery') {
            // card1.value = true;
            // card2.value = false;
            // Revalidate();
            card1.value = false;
            card2.value = true;
          } else if (ykyttype == 'ykyt') {
            card1.value = false;
            card2.value = true;
          }
          card3.value = false;
          // console.log(card2.value, card3.value);
          setTimeout(() => {
            setTimeout(() => {
              ytid = SjKeysl.getytidInfos;
              // console.log(ytid);
            }, 30);
            loading.value = false;
            setModalProps({ loading: false, confirmLoading: false });
          }, 10);
        }
      }

      function qdclick() {
        message.info({ content: '遥控发送中。。。', key: '1', duration: 30 });
        let ykvalue;
        if (valueyk.value == '断开') {
          ykvalue = 0;
        } else if (valueyk.value == '闭合') {
          ykvalue = 1;
        }
        let yksz = {
          QuantityID: ytid,
          RemoteControlState: ykvalue,
        };
        // console.log(yksz);
        let Modalinfojudgment = false;
        YTstateinfo.postYKTest(yksz).then((res) => {
          // console.log(res);
          message.destroy('1');
          Modalinfojudgment = true;
          if (res.data.type == 'success') {
            closeModal();
            Modal.info({
              title: '操作提示',
              content: '遥控发送成功',
            });
          } else {
            Modal.info({
              title: '错误提示',
              content: res.data.message,
            });
          }
        });
        setTimeout(() => {
          if (Modalinfojudgment == false) {
            message.destroy('1');
            Modal.info({
              title: '错误提示',
              content: '遥控发送超时',
            });
          }
        }, 10000);
      }
      function handleOk() {
        YZ.value = 'face';
        openyz(true);
      }
      function handlecancel() {
        YZ.value = 'passwprd';
        openyz(true);
      }
      function emitBack() {
        // ChectModal();
        message.error('身份验证失败，请重新进行身份验证');
      }
      function emitYZ(data) {
        card3.value = false;
        if (data.value == localStorage.getItem('UserPass') && data.name == 'P') {
          card3.value = true;
        } else if (data.value != null && data.name == 'F') {
          card3.value = true;
        }
      }

      return {
        handleOk,
        handlecancel,
        emitBack,
        emitYZ,
        YZ,
        register,
        loading,
        handleShow,
        closeModal,
        qdclick,
        valueyk,
        registeryz,
        messagejudgment,
        judgment,
        errormessage,
        Revalidate,
        card1,
        card2,
        card3,
      };
    },
  });
</script>
<style scoped></style>
