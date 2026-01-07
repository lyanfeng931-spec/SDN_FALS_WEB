<template>
  <BasicModal v-bind="$attrs" @register="register" title="遥调设置" @visible-change="handleShow">
    <template v-if="!loading">
      <div style="padding: 16px">
        <div v-if="YTgnpd == false && tcpd == true" style="margin-top: 15%; margin-left: 30%">
          获取数据失败,即将关闭此弹窗！
        </div>
        <div v-else>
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
          <a-card class="lhx_YTstatecard" :bordered="false" v-if="card3">
            <!-- <span>③ 遥调：</span> -->
            <span>② 遥调：</span>
            <div v-if="YTgnpd == false" v-for="i in YTnum">
              <a-input-group compact>
                <a-input
                  :border="false"
                  class="lhx_YTstatelx"
                  type="text"
                  v-model:value="name[i - 1]"
                  onfocus="this.blur()"
                />
                <a-select v-model:value="value[i - 1]" class="lhx_YTstateselect1">
                  <a-select-option
                    v-for="j in values[i - 1].length"
                    v-model:value="values[i - 1][j - 1]"
                  >
                  </a-select-option>
                </a-select>
              </a-input-group>
            </div>
            <div v-else>
              <a-input
                :border="false"
                class="lhx_YTstatelx"
                type="text"
                v-model:value="name"
                onfocus="this.blur()"
              />
              <ul v-if="IPjudgment" class="ipAdress ipAdress2">
                <li v-for="(item, index) in IPvalue">
                  <input
                    ref="ipInput1"
                    v-model="item.value"
                    type="text"
                    class="ipInputClass"
                    @input="checkIpVal(item)"
                    @keydown.left.native.prevent
                    @keydown.right.native.prevent
                    @keydown.delete.native.prevent
                    @keyup="turnIpPosition(item, index, $event, 1)"
                  />
                  <div></div>
                </li>
              </ul>
              <a-select v-else-if="UNjudgment" class="lhx_DetailsModalnr" v-model:value="value">
                <a-select-option value="1"></a-select-option>
                <a-select-option value="0"></a-select-option>
              </a-select>
              <a-input
                v-else
                :border="false"
                class="lhx_YTstatenr"
                type="text"
                v-model:value="value"
              />
            </div>
          </a-card>
        </div>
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
  import { BasicModal, useModalInner, useModal } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { message, Modal } from 'ant-design-vue';
  import { YTInfoStore } from './YTstate';
  import Verification from './verification.vue';
  import { IdAuthInfoStore } from './BatteryNuclearCapacity';
  export default defineComponent({
    components: { BasicModal, Verification },
    setup() {
      const loading = ref(true);
      const YTnum = ref();
      const name = ref();
      const value = ref();
      const values = ref();
      const [register, { setModalProps, redoModalHeight, closeModal }] = useModalInner();
      const SjKeysl = SjKey();
      const YTstateinfo = YTInfoStore();

      const YTgnpd = ref(false);
      const tcpd = ref(false);
      let ytid;
      const [registeryz, { openModal: openyz }] = useModal();
      const YZ = ref(null) as any;
      const vModal = ref(false);
      const messagejudgment = ref(-1);
      const judgment = ref(true);
      const errormessage = ref();
      const IdAuth = IdAuthInfoStore();
      const card1 = ref(false);
      const card2 = ref(false);
      const card3 = ref(false);
      const IPvalue = ref([
        { value: '', label: '127' },
        { value: '', label: '0' },
        { value: '', label: '0' },
        { value: '', label: '1' },
      ]);
      const IPjudgment = ref(false);
      const UNjudgment = ref(false);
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
          setTimeout(() => {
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
            const ytopenjudgment = SjKeysl.getytopenjudgment;
            ytid = SjKeysl.getytidInfos;
            if (ytopenjudgment == 'infoshow') {
              let ytsz = { QuantityID: ytid };
              YTstateinfo.getYTByid(ytsz).then((res) => {
                if (res != 'error') {
                  YTgnpd.value = false;
                  name.value = [];
                  value.value = [];
                  values.value = [];
                  let yt = YTstateinfo.getYT;
                  // console.log(yt);
                  let remotes = (yt as any).RemoteAdjustmentCommands;
                  // console.log(remotes);

                  if ((yt as any).NewRemoteAdjustment == false) {
                    YTgnpd.value = false;
                    YTnum.value = remotes.length;
                    for (let i = 0; i < remotes.length; i++) {
                      name.value.push(remotes[i].CommandName);
                      value.value.push(parseFloat(remotes[i].CommandCurrentValue).toFixed(3));
                      values.value.push(remotes[i].CommandUsableValues);
                    }
                  } else {
                    YTgnpd.value = true;
                    name.value.push(remotes[0].CommandName);
                    // console.log(name.value)
                    // console.log(remotes[0].CommandCurrentValue);
                    value.value.push(parseFloat(remotes[0].CommandCurrentValue).toFixed(3));
                  }
                } else {
                  tcpd.value = true;
                  setTimeout(() => {
                    closeModal();
                  }, 2000);
                }
              });
            } else if (ytopenjudgment == 'batteryykyt') {
              let ytsz = { QuantityID: ytid };
              YTstateinfo.getYTByid(ytsz).then((res) => {
                if (res != 'error') {
                  // console.log(res);
                  name.value = res.RemoteAdjustmentCommands[0].CommandName;

                  YTgnpd.value = true;
                  value.value = [];
                  const batteryytinfo = SjKeysl.getbatteryytinfo;
                  // console.log(batteryytinfo);
                  // name.value = batteryytinfo[0];
                  const namejudgment = batteryytinfo[0];
                  const batteryvalue = batteryytinfo[1];
                  IPjudgment.value = namejudgment.includes('通信蓄电池远程核容装置IP')
                    ? true
                    : false;
                  UNjudgment.value = namejudgment.includes('电流传感器方向和放电电流一致')
                    ? true
                    : false;
                  const index = batteryvalue.indexOf('.');
                  const result = batteryvalue.slice(0, index);
                  let ipvalue = [];
                  if (result.length == 12) {
                    //12位
                    const groups = result.match(/.{1,3}/g);
                    ipvalue = groups.map((section) => parseInt(section, 10));
                  } else if (result.length == 11) {
                    // 11 位
                    let newResult = 0 + result;
                    const groups = newResult.match(/.{1,3}/g);
                    ipvalue = groups.map((section) => parseInt(section, 10));
                  } else if (result.length == 10) {
                    // 10 位
                    let newResult = 0 + 0 + result;
                    const groups = newResult.match(/.{1,3}/g);
                    ipvalue = groups.map((section) => parseInt(section, 10));
                  }
                  if (IPjudgment.value) {
                    IPvalue.value = [
                      { value: ipvalue[0], label: ipvalue[0] },
                      { value: ipvalue[1], label: ipvalue[1] },
                      { value: ipvalue[2], label: ipvalue[2] },
                      { value: ipvalue[3], label: ipvalue[3] },
                    ];
                  } else if (UNjudgment.value) {
                    value.value.push(parseInt(batteryytinfo[1]));
                  } else {
                    value.value.push(parseFloat(batteryytinfo[1]).toFixed(3));
                  }
                }
              });
            }
            loading.value = false;
            setModalProps({ loading: false, confirmLoading: false });
          }, 10);
        }
      }
      //检查ip输入为0-255
      function checkIpVal(item) {
        //确保每个值都处于0-255
        let val = item.value;
        //处理非数字
        val = val.toString().replace(/[^0-9]/g, '');
        val = parseInt(val, 10);
        if (isNaN(val)) {
          val = '';
        } else {
          val = val < 0 ? 0 : val;
          val = val > 255 ? 255 : val;
        }
        item.value = val;
      }
      //光标位置判断
      function turnIpPosition(item, index, event, id) {
        // console.log(item, index, event, id);
        let self = this;
        let e = event || window.event;
        //左箭头向左跳转，左一不做任何措施
        if (e.keyCode === 37) {
          if (index !== 0 && e.currentTarget.selectionStart === 0) {
            ipinput(2);
          } else {
            e.currentTarget.setSelectionRange(
              e.currentTarget.selectionStart - 1,
              e.currentTarget.selectionEnd - 1,
            );
          }
        }
        //右箭头向右跳转，右一不做任何措施
        if (e.keyCode === 39) {
          if (index !== 3 && e.currentTarget.selectionStart === item.value.toString().length) {
            ipinput(1);
          } else {
            e.currentTarget.setSelectionRange(
              e.currentTarget.selectionStart + 1,
              e.currentTarget.selectionEnd + 1,
            );
          }
        }
        if (e.keyCode === 8) {
          //删除键把当前数据删除完毕后会向左跳转，左一不做任何措施
          if (index !== 0 && item.value === '') {
            ipinput(2);
          } else {
            item.value = item.value.toString().slice(0, item.value.toString().length - 1);
          }
        }
        if (e.keyCode === 13 || e.keyCode === 32 || e.keyCode === 190 || e.keyCode === 110) {
          //回车、空格和.向右跳转，右一不做任何措施
          if (index !== 3) {
            ipinput(1);
          }
        }
        function ipinput(num) {
          if (num == 1) {
            if (id == 1) {
              self.$refs.ipInput1[index + 1].focus();
              self.$refs.ipInput1[index + 1].setSelectionRange(0, 0);
            } else if (id == 2) {
              self.$refs.ipInput2[index + 1].focus();
              self.$refs.ipInput2[index + 1].setSelectionRange(0, 0);
            }
          } else if (num == 2) {
            if (id == 1) {
              self.$refs.ipInput1[index - 1].focus();
              self.$refs.ipInput1[index - 1].setSelectionRange(-1, -1);
            } else if (id == 2) {
              self.$refs.ipInput2[index - 1].focus();
              self.$refs.ipInput2[index - 1].setSelectionRange(-1, -1);
            }
          }
        }
      }

      function qdclick() {
        message.info({ content: '遥调发送中。。。', key: '1', duration: 30 });
        if (YTgnpd.value == false) {
          let remote = [];
          for (let i = 0; i < YTnum.value; i++) {
            (remote as any).push({
              CommandIndex: i,
              CommandName: name.value[i],
              CommandCurrentValue: value.value[i],
            });
          }
          let sendyt = {
            NewRemoteAdjustment: false,
            QuantityID: ytid,
            RemoteAdjustmentCommands: remote,
          };
          let Modalinfojudgment = false;
          YTstateinfo.postYTTest(sendyt).then((res) => {
            // console.log(res);
            message.destroy('1');
            Modalinfojudgment = true;
            if (res.data.type == 'success') {
              closeModal();
              Modal.info({
                title: '操作提示',
                content: '遥调发送成功',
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
                content: '遥调发送超时',
              });
            }
          }, 10000);
        } else {
          let commandcurrentvalue: any;
          let commandname: any;
          const ytopenjudgment = SjKeysl.getytopenjudgment;
          if (ytopenjudgment == 'infoshow') {
            commandcurrentvalue = value.value;
            commandname = name.value[0];
          } else if (ytopenjudgment == 'batteryykyt') {
            commandname = name.value;
            if (IPjudgment.value) {
              commandcurrentvalue = '';
              commandcurrentvalue += IPvalue.value[0].value;
              for (let i = 1; i < IPvalue.value.length; i++) {
                const value = IPvalue.value[i].value + '';
                if (value.length == 1) {
                  commandcurrentvalue += '00' + IPvalue.value[i].value;
                } else if (value.length == 2) {
                  commandcurrentvalue += '0' + IPvalue.value[i].value;
                } else if (value.length == 3) {
                  commandcurrentvalue += IPvalue.value[i].value;
                }
              }
              commandcurrentvalue += '.000';
            } else if (UNjudgment.value) {
              commandcurrentvalue = value.value;
            } else {
              commandcurrentvalue = value.value;
            }
          }
          // console.log(commandcurrentvalue);
          let remote = [
            {
              CommandIndex: 0,
              CommandName: commandname,
              CommandCurrentValue: commandcurrentvalue,
            },
          ];
          let sendyt = {
            NewRemoteAdjustment: true,
            QuantityID: ytid,
            RemoteAdjustmentCommands: remote,
          };
          let Modalinfojudgment = false;
          YTstateinfo.postYTTest(sendyt).then((res) => {
            message.destroy('1');
            Modalinfojudgment = true;
            // console.log(res);
            if (res.data.type == 'success') {
              closeModal();
              Modal.info({
                title: '操作提示',
                content: '遥调发送成功',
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
                content: '遥调发送超时',
              });
            }
          }, 10000);
        }
        vModal.value = false;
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
        vModal,
        emitBack,
        emitYZ,
        registeryz,
        YZ,
        register,
        loading,
        handleShow,
        closeModal,
        qdclick,
        YTgnpd,
        YTnum,
        name,
        value,
        values,
        tcpd,
        messagejudgment,
        judgment,
        errormessage,
        Revalidate,
        card1,
        card2,
        card3,
        IPvalue,
        checkIpVal,
        turnIpPosition,
        IPjudgment,
        UNjudgment,
      };
    },
  });
</script>
<style scoped></style>
