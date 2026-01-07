<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="资源配置"
    @visible-change="handleShow"
    :closable="false"
  >
    <template v-if="!loading">
      <div style="overflow: auto; max-height: 600px">
        <a-card class="lhx_dispositionATSModalcard" :bordered="false" v-if="sitejudgment">
          <a-input
            class="lhx_dispositionATSModallx3"
            value="第一组"
            onfocus="this.blur()"
          ></a-input>
          <a-input
            class="lhx_dispositionATSModallx3"
            value="第二组"
            onfocus="this.blur()"
          ></a-input>
          <a-input-group compact>
            <a-input
              class="lhx_dispositionATSModallx2"
              value="湿度"
              onfocus="this.blur()"
            ></a-input>
            <a-input class="lhx_dispositionATSModalnr" v-model:value="Humidity[0]"></a-input>
            <a-input class="lhx_dispositionATSModalnr" v-model:value="Humidity[1]"></a-input>
          </a-input-group>
          <a-input-group compact>
            <a-input
              class="lhx_dispositionATSModallx2"
              value="温度"
              onfocus="this.blur()"
            ></a-input>
            <a-input class="lhx_dispositionATSModalnr" v-model:value="Temperature[0]"></a-input>
            <a-input class="lhx_dispositionATSModalnr" v-model:value="Temperature[1]"></a-input>
          </a-input-group>
          <a-input-group compact>
            <a-input
              class="lhx_dispositionATSModallx2"
              value="输出电流"
              onfocus="this.blur()"
            ></a-input>
            <a-input
              class="lhx_dispositionATSModalnr"
              v-model:value="PowerOutputCurrent[0]"
            ></a-input>
            <a-input
              class="lhx_dispositionATSModalnr"
              v-model:value="PowerOutputCurrent[1]"
            ></a-input>
          </a-input-group>
          <a-input-group compact>
            <a-input
              class="lhx_dispositionATSModallx2"
              value="输出电压"
              onfocus="this.blur()"
            ></a-input>
            <a-input
              class="lhx_dispositionATSModalnr"
              v-model:value="PowerOutputVoltage[0]"
            ></a-input>
            <a-input
              class="lhx_dispositionATSModalnr"
              v-model:value="PowerOutputVoltage[1]"
            ></a-input>
          </a-input-group>
        </a-card>
        <a-card class="lhx_dispositionATSModalcard2" :bordered="false" v-if="typejudgment">
          <a-input-group compact v-for="i in capacitytitle.length" style="margin-bottom: 2px">
            <input
              class="lhx_dispositionATSModallx"
              :value="capacitytitle[i - 1]"
              onfocus="this.blur()"
            />
            <a-auto-complete
              v-model:value="capacityname[i - 1]"
              :options="getOptions(capacitytitle[i - 1])"
              style="flex-shrink: 0; width: 200px"
            />
          </a-input-group>
        </a-card>
        <a-card :bordered="false" v-else> </a-card>
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" @click="delclick()" v-if="sitejudgment">清空</a-button>
      <a-button type="primary" @click="qdclick()">确定</a-button>
      <a-button @click="closeModalfun()">取消</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { dispositionid } from './Infoshow';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { useGraphTreeStore } from '@/store/modules/treenodes';
  import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute';
  import { message, Modal } from 'ant-design-vue';
  const useTreeStore = useGraphTreeStore();
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();
      const SjKeysl = SjKey();
      const TreeMenuRouteStore = getTreeMenuRouteStore();
      const capacitytitle = ref();
      const capacityname = ref(['']);
      let lines;
      const typejudgment = ref(true);

      const Humidity = ref(['', '']);
      const Temperature = ref(['', '']);
      const PowerOutputCurrent = ref(['', '']);
      const PowerOutputVoltage = ref(['', '']);
      const sitejudgment = ref(true);
      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          typejudgment.value = true;
          lines = SjKeysl.getsjhszInfos;
          // console.log(lines);
          const type = lines[2].value;
          const capacitytitleConfig = {
            ACscreensingleATS: [
              '交流屏-交流输入1-开关',
              '交流屏-交流输入2-开关',
              '交流屏-交流输入1-容量',
              '交流屏-交流输入2-容量',
              '整流屏1-交流输入-容量',
              '整流屏2-交流输入-容量',
              '整流屏1-交流输入-开关',
              '整流屏2-交流输入-开关',
              '整流模块1-分配屏-容量',
              '整流模块1-蓄电池1-容量',
              '整流模块1-蓄电池2-容量',
              '整流模块2-分配屏-容量',
              '整流模块2-蓄电池1-容量',
              '整流模块2-蓄电池2-容量',
            ],
            ACscreennoATS: [
              '交流屏-交流输入1-线径1',
              '交流屏-交流输入2-线径1',
              '交流屏-交流输入1-开关',
              '交流屏-交流输入2-开关',
              '交流屏-交流输入1-线径2',
              '交流屏-交流输入2-线径2',
              '交流屏-交流输出-开关1',
              '交流屏-交流输出-开关2',
              '交流屏-交流输出-开关3',
              '交流屏-交流输出-开关4',
              '整流屏1-交流输入1-线径',
              '整流屏1-交流输入2-线径',
              '整流屏2-交流输入1-线径',
              '整流屏2-交流输入2-线径',
              '整流屏1-交流输入1-开关',
              '整流屏1-交流输入2-开关',
              '整流屏2-交流输入1-开关',
              '整流屏2-交流输入2-开关',
              '直流分配屏1-线径',
              '1#电池1组-线径',
              '1#电池2组-线径',
              '直流分配屏2-线径',
              '2#电池1组-线径',
              '2#电池2组-线径',
              '整流模块1-分配屏-容量',
              '整流模块1-蓄电池1-容量',
              '整流模块1-蓄电池2-容量',
              '整流模块2-分配屏-容量',
              '整流模块2-蓄电池1-容量',
              '整流模块2-蓄电池2-容量',
            ],
            ACscreendualATS: [
              '交流屏-交流输入1-线径',
              '交流屏-交流输入2-线径',
              '交流屏-ATS1-交流输入1-线径',
              '交流屏-ATS1-交流输入2-线径',
              '交流屏-ATS2-交流输入1-线径',
              '交流屏-ATS2-交流输入2-线径',
              '交流屏-ATS1-交流输入1-开关',
              '交流屏-ATS1-交流输入2-开关',
              '交流屏-ATS2-交流输入1-开关',
              '交流屏-ATS2-交流输入2-开关',
              '交流屏-ATS1-交流输出-开关',
              '交流屏-ATS2-交流输出-开关',
              '整流屏1-交流输入-线径',
              '整流屏2-交流输入-线径',
              '整流屏1-交流输入-开关',
              '整流屏2-交流输入-开关',
              '直流分配屏1-线径',
              '1#电池1组-线径',
              '1#电池2组-线径',
              '直流分配屏2-线径',
              '2#电池1组-线径',
              '2#电池2组-线径',
              '整流模块1-分配屏-容量',
              '整流模块1-蓄电池1-容量',
              '整流模块1-蓄电池2-容量',
              '整流模块2-分配屏-容量',
              '整流模块2-蓄电池1-容量',
              '整流模块2-蓄电池2-容量',
              '1#电池1组-容量',
              '1#电池2组-容量',
              '2#电池1组-容量',
              '2#电池2组-容量',
            ],
          };
          const typeConfig = {
            ACscreensingleATS: {
              index: 0,
              capacitytitledata: capacitytitleConfig.ACscreensingleATS,
            },
            ACscreennoATS: {
              index: 1,
              capacitytitledata: capacitytitleConfig.ACscreennoATS,
            },
            ACscreendualATS: {
              index: 2,
              capacitytitledata: capacitytitleConfig.ACscreendualATS,
            },
          };
          if (type in typeConfig) {
            const { index, capacitytitledata } = typeConfig[type];
            capacitytitle.value = capacitytitledata;
            if (lines[10].value[index]) {
              capacityname.value = JSON.parse(JSON.stringify(lines[10].value[index]));
            }
          } else {
            typejudgment.value = false;
          }

          sitejudgment.value = true;
          const eTreeNodeType = SjKeysl.geteTreeNodeType;
          // console.log(eTreeNodeType);
          if (eTreeNodeType == 3) {
            Humidity.value = ['', ''];
            Temperature.value = ['', ''];
            PowerOutputCurrent.value = ['', ''];
            PowerOutputVoltage.value = ['', ''];
            const objid = SjKeysl.getstrRefObjectID;
            console.log(objid);
            useTreeStore.getstationextradata(objid).then((res) => {
              console.log(res);
              Humidity.value = res.StationExtraDataInfos[0]?.ExtraData.Humidity || [];
              Temperature.value = res.StationExtraDataInfos[0]?.ExtraData.Temperature || [];
              PowerOutputCurrent.value =
                res.StationExtraDataInfos[0]?.ExtraData.PowerOutputCurrent || [];
              PowerOutputVoltage.value =
                res.StationExtraDataInfos[0]?.ExtraData.PowerOutputVoltage || [];
            });
          } else {
            sitejudgment.value = false;
          }

          loading.value = false;
          setModalProps({ loading: false, confirmLoading: false });
        }
      }
      function getOptions(title: string) {
        if (title.includes('线径')) {
          return [
            { value: '4*25平方' },
            { value: '4*25+1*16平方' },
            { value: '50平方' },
            { value: '90平方' },
            { value: '70平方' },
          ];
        } else if (title.includes('开关')) {
          return [{ value: '100A' }, { value: '63A' }];
        } else if (title.includes('容量')) {
          return [
            { value: '200A' },
            { value: '400A' },
            { value: '600A' },
            { value: '80A' },
            { value: '800A' },
          ];
        }
        return [];
      }
      function dispositionATSdata() {
        const result = [] as any;
        const { value } = lines[10];
        const { value: type } = lines[2];
        const emptyarr = [];

        const mapping = {
          ACscreensingleATS: [capacityname.value, value?.[1] || emptyarr, value?.[2] || emptyarr],
          ACscreennoATS: [value?.[0] || emptyarr, capacityname.value, value?.[2] || emptyarr],
          ACscreendualATS: [value?.[0] || emptyarr, value?.[1] || emptyarr, capacityname.value],
        };

        result.push(...(mapping[type] || Array(3).fill(emptyarr)));

        return result;
      }
      function qdclick() {
        if (typejudgment.value) {
          const typez = lines[2].value;
          const scalez = eval(lines[3].value);
          const centerz = eval('[' + lines[4].value + ']');
          const regionz = SjKeysl.getfzregionInfos;
          const cregionz = SjKeysl.getfzchildregionInfos;
          const sceneUrl = lines[6].value || '';
          const inputNum = lines[7].value || 1;
          const moduleNum = lines[8].value || 12;
          const DCscreenNum = lines[9].value || 1;
          const dispositionATS = dispositionATSdata();
          const type = lines[11].value || [];
          const brand = lines[12].value || '';
          const uptime = lines[13].value || '';
          const groupindex = lines[14].value || null;
          const loadcurrentQID = lines[15].value || '';
          const subdevice = lines[16].value || '';
          const filename = lines[17].value || '';
          // console.log(dispositionATS);
          const list = {
            ZoomScale: scalez,
            RegionData: regionz,
            CenterPoint: centerz,
            DisplayType: typez,
            ChildRegionData: cregionz,
            SceneUrl: sceneUrl,
            InputNumber: inputNum,
            ModuleNumber: moduleNum,
            DCscreenNumber: DCscreenNum,
            DispositionATS: dispositionATS,
            Type: type,
            Brand: brand,
            UpTime: uptime,
            GroupIndex: groupindex,
            LoadCurrentQID: loadcurrentQID,
            SubDevice: subdevice,
            FileName: filename,
          };
          let JsonList = JSON.stringify(list);
          useTreeStore.posttreeTest(JsonList).then((res) => {
            if (res == 'error') {
            } else {
              TreeMenuRouteStore.editTreelistseq(dispositionid, list);
              SjKeysl.createdispositionATSdata(capacityname.value);
              closeModal();
            }
          });
        } else if (sitejudgment.value) {
          const humidity = Humidity.value;
          const temperature = Temperature.value;
          const poweroutputcurrent = PowerOutputCurrent.value;
          const poweroutputvoltage = PowerOutputVoltage.value;
          console.log(humidity, temperature, poweroutputcurrent, poweroutputvoltage);
          const list = {
            Humidity: humidity,
            Temperature: temperature,
            PowerOutputCurrent: poweroutputcurrent,
            PowerOutputVoltage: poweroutputvoltage,
          };
          // let JsonList = JSON.stringify(list);
          useTreeStore.setstationextradata(SjKeysl.getstrRefObjectID, false, list).then((res) => {
            if (res == 'error') {
              message.error('编辑失败');
            } else {
              closeModal();
              message.success('编辑成功');
            }
          });
        } else {
          closeModal();
        }
      }
      function closeModalfun() {
        closeModal();
      }
      function delclick() {
        Modal.confirm({
          title: '操作提示',
          content: '请确认是否清空当前节点的资源配置!',
          onOk() {
            useTreeStore.setstationextradata(SjKeysl.getstrRefObjectID, true, '').then((res) => {
              if (res == 'error') {
                message.error('清空失败');
              } else {
                closeModal();
                message.success('清空成功');
              }
            });
          },
          class:"DefaultConfirm",
        });
      }

      return {
        register,
        loading,
        handleShow,
        closeModal,
        qdclick,
        closeModalfun,
        capacitytitle,
        capacityname,
        typejudgment,
        Humidity,
        Temperature,
        PowerOutputCurrent,
        PowerOutputVoltage,
        sitejudgment,
        getOptions,
        delclick,
      };
    },
  });
</script>
<style scoped></style>
