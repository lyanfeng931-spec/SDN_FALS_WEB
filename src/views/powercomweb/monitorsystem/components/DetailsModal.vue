<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="节点配置"
    @visible-change="handleShow"
    :closable="false"
  >
    <template v-if="!loading">
      <div style="padding: 16px" class="lhx_DetailsModal">
        <div v-for="i in 2" :key="i">
          <a-input
            :bordered="false"
            class="lhx_DetailsModallx"
            v-model:value="lines[i - 1].title"
            onfocus="this.blur()"
          />
          <a-input
            :bordered="false"
            class="lhx_DetailsModalnr"
            v-model:value="lines[i - 1].value"
            disabled
          />
        </div>
        <div class="lhx_DetailsModalselect" v-for="i in sjt" :key="i">
          <a-input-group compact v-if="i == 3">
            <a-input
              :bordered="false"
              class="lhx_DetailsModallx"
              v-model:value="lines[i - 1].title"
              onfocus="this.blur()"
            />
            <a-select class="lhx_DetailsModalnr" v-model:value="valuetype">
              <a-select-option value="地图"></a-select-option>
              <a-select-option value="机房"></a-select-option>
              <a-select-option value="svg"></a-select-option>
              <a-select-option value="蓄电池"></a-select-option>
              <a-select-option value="空调"></a-select-option>
              <a-select-option value="蓄电池核容"></a-select-option>
              <a-select-option value="交流屏单ATS"></a-select-option>
              <a-select-option value="交流屏无ATS"></a-select-option>
              <a-select-option value="交流屏双ATS"></a-select-option>
              <a-select-option value="协议采集"></a-select-option>
              <a-select-option value="列表"></a-select-option>
            </a-select>
          </a-input-group>
          <a-input
            :bordered="false"
            v-if="i == 4 && sjt == 6"
            class="lhx_DetailsModallx"
            v-model:value="lines[i - 1].title"
            onfocus="this.blur()"
          />
          <a-input
            :bordered="false"
            v-if="i >= 5"
            class="lhx_DetailsModallx"
            v-model:value="lines[i - 1].title"
            onfocus="this.blur()"
          />
          <a-input
            :bordered="false"
            v-if="i == 4 && sjt == 6"
            class="lhx_DetailsModalnr"
            v-model:value="lines[i - 1].value"
          />
          <a-input
            :bordered="false"
            v-if="i == 5"
            class="lhx_DetailsModalnr"
            v-model:value="lines[i - 1].value"
          />
          <a-button
            v-if="i == 4 && sjt == 6 && zsbt == false"
            class="lhx_DetailsModalts"
            shape="circle"
            size="small"
          >
            !
          </a-button>
          <a-button
            v-if="i == 5 && cpbt == false"
            class="lhx_DetailsModalts"
            shape="circle"
            size="small"
          >
            !
          </a-button>
          <a-textarea
            :bordered="false"
            v-if="i == 6"
            class="lhx_DetailsModalnr3"
            v-model:value="regionaldata"
            onfocus="this.blur()"
          ></a-textarea>
          <input v-show="false" ref="fileRef" type="file" accept=".txt" @change="fileChange" />
          <div style="float: left; margin-top: -96px; margin-left: 370px">
            <a-button v-if="i == 6" class="lhx_DetailsModalxqbtn" @click="openfile()"
              >选择文件</a-button
            >
            <a-button v-if="i == 6" class="lhx_DetailsModalxqbtn" @click="deletefile()"
              >删除文件</a-button
            >
            <a-button v-if="i == 6" class="lhx_DetailsModalxqbtn" @click="open()">扩展</a-button>
          </div>
        </div>
        <a-input
          :bordered="false"
          v-if="roompd"
          class="lhx_DetailsModallx"
          value="场景地址"
          onfocus="this.blur()"
        />
        <a-input
          :bordered="false"
          v-if="roompd"
          class="lhx_DetailsModalnr"
          v-model:value="Sceneurl"
        />
        <div class="lhx_DetailsModalselect" v-if="valuetype == '协议采集'">
          <a-input
            :bordered="false"
            class="lhx_DetailsModallx"
            value="输入个数"
            onfocus="this.blur()"
          />
          <a-select v-model:value="inputnum">
            <a-select-option v-for="i in 3" :value="i"></a-select-option>
          </a-select>
          <a-input
            :bordered="false"
            class="lhx_DetailsModallx"
            value="模块个数"
            onfocus="this.blur()"
          />
          <a-select v-model:value="modulenum">
            <a-select-option v-for="i in 17" :value="i + 1"></a-select-option>
          </a-select>
          <a-input
            :bordered="false"
            class="lhx_DetailsModallx"
            value="直流分配屏个数"
            onfocus="this.blur()"
          />
          <a-select v-model:value="DCscreennum">
            <a-select-option v-for="i in 3" :value="i"></a-select-option>
          </a-select>
        </div>
        <div class="lhx_DetailsModalselect" v-if="valuetype == '地图'">
          <a-input
            :bordered="false"
            class="lhx_DetailsModallx"
            value="文件名"
            onfocus="this.blur()"
          />
          <a-input
            :bordered="false"
            class="lhx_DetailsModalnr"
            v-model:value="filename"
          />
        </div>
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" class="lhx_DetailsModalqdbtn" @click="qdclick()">确定</a-button>
      <a-button class="lhx_DetailsModalgbbtn" @click="closeModal()">取消</a-button>
    </template>
    <Modal2 @register="registerM2" />
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref, watch } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  // import { dispositionid } from './Infoshow';
  import { getTreeMenuRouteStore, getBorderStore } from '@/store/modules/treeMenuRoute';
  import { useGraphTreeStore } from '@/store/modules/treenodes';
  import { useModal } from '@/components/Modal';
  import Modal2 from './ExtendInfoModal.vue';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  const useTreeStore = useGraphTreeStore();
  import { message } from 'ant-design-vue';
  export default defineComponent({
    components: { BasicModal, Modal2 },
    props: ['TreeDNode'],
    setup(props, context) {
      const loading = ref(true);
      const lines = ref();
      const sjt = ref(10);
      const [register, { setModalProps, redoModalHeight, closeModal }] = useModalInner();
      const TreeMenuRouteStore = getTreeMenuRouteStore();
      const BorderStore = getBorderStore();
      const [registerM2, { openModal: openModal2 }] = useModal();
      const valuetype = ref<string>('');
      const zsbt = ref(true);
      const cpbt = ref(true);

      const roompd = ref(false);
      const Sceneurl = ref(); //场景地址
      const regionaldata = ref();

      const inputnum = ref(1);
      const modulenum = ref(12);
      const DCscreennum = ref(1);
      const filename = ref();
      let dispositionid = null as any;
      watch(
        () => lines.value,
        () => {
          redoModalHeight();
        },
      );
      watch(
        () => props.TreeDNode,
        (newData) => {
          if (newData != null) {
            dispositionid = newData.strTreeNodeID;
          }
        },
      );

      function open() {
        const SjKeysl = SjKey();
        SjKeysl.createSjKeyTest(2);
        openModal2(true);
      }

      function openfile(this: any) {
        this.$refs.fileRef[0].dispatchEvent(new MouseEvent('click'));
      }
      function fileChange(e) {
        var file = e.target.files[0];
        // console.log(file);
        if (!e || !window.FileReader) return;
        let reader = new FileReader();
        reader.onload = (event) => {
          regionaldata.value = event.target?.result;
          // console.log(typeof event.target?.result, event.target?.result);
        };
        reader.readAsText(file);
      }
      function deletefile() {
        regionaldata.value = '';
      }

      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          setTimeout(() => {
            const SjKeysl = SjKey();
            lines.value = SjKeysl.getsjhszInfos;
            const valueMap = new Map([
              ['map', '地图'],
              ['room', '机房'],
              ['svg', 'svg'],
              ['Battery', '蓄电池'],
              ['AirCondition', '空调'],
              ['Batterynuclearcapacity', '蓄电池核容'],
              ['ACscreensingleATS', '交流屏单ATS'],
              ['ACscreennoATS', '交流屏无ATS'],
              ['ACscreendualATS', '交流屏双ATS'],
              ['ProtocolAcquisition', '协议采集'],
              ['list', '列表'],
            ]);

            valuetype.value = valueMap.get(lines.value[2].value) || 'svg';
            if (valuetype.value === 'svg') {
              lines.value[3].value =
                lines.value[3].value == '' || lines.value[3].value == undefined
                  ? 2700000
                  : lines.value[3].value;
              lines.value[4].value =
                lines.value[4].value == '' || lines.value[4].value == undefined
                  ? [116.35848541, 39.88301111]
                  : lines.value[4].value;
            }
            regionaldata.value = SjKeysl.getfzregionInfos;
            // console.log(typeof regionaldata.value, regionaldata.value);
            Sceneurl.value = lines.value[6].value;
            inputnum.value = lines.value[7].value;
            modulenum.value = lines.value[8].value;
            DCscreennum.value = lines.value[9].value;
            filename.value = lines.value[17].value;

            valuetypepd();

            loading.value = false;
            setModalProps({ loading: false, confirmLoading: false });
          }, 10);
        }
      }

      watch(
        () => valuetype.value,
        () => {
          setTimeout(() => {
            valuetypepd();
            redoModalHeight();
          }, 20);
        },
      );

      function valuetypepd() {
        const valueMap = new Map([
          ['地图', { sjt: 6, roompd: false }],
          ['机房', { sjt: 5, roompd: true }],
          ['svg', { sjt: 3, roompd: false }],
          ['蓄电池', { sjt: 3, roompd: true }],
          ['空调', { sjt: 3, roompd: true }],
          ['蓄电池核容', { sjt: 3, roompd: false }],
          ['交流屏单ATS', { sjt: 3, roompd: false }],
          ['交流屏无ATS', { sjt: 3, roompd: false }],
          ['交流屏双ATS', { sjt: 3, roompd: false }],
          ['协议采集', { sjt: 3, roompd: false }],
          ['列表', { sjt: 3, roompd: false }],
        ]);
        let valueType = valueMap.get(valuetype.value);
        if (!valueType) {
          valueType = valueMap.get('svg');
        }
        sjt.value = (valueType as any).sjt;
        roompd.value = (valueType as any).roompd;
      }

      function qdclick() {
        const SjKeysl = SjKey();
        zsbt.value = !(sjt.value === 6 && lines.value[3].value === '');
        cpbt.value = !((sjt.value === 5 || sjt.value === 6) && lines.value[4].value === '');
        if (zsbt.value && cpbt.value) {
          const isValueTypeRoomOrMap = valuetype.value === '机房' || valuetype.value === '地图';
          const centerpd = isValueTypeRoomOrMap ? (lines.value[4].value + '').includes(',') : true;
          if (centerpd) {
            const valueMap = new Map([
              ['地图', 'map'],
              ['机房', 'room'],
              ['svg', 'svg'],
              ['蓄电池', 'Battery'],
              ['空调', 'AirCondition'],
              ['蓄电池核容', 'Batterynuclearcapacity'],
              ['交流屏单ATS', 'ACscreensingleATS'],
              ['交流屏无ATS', 'ACscreennoATS'],
              ['交流屏双ATS', 'ACscreendualATS'],
              ['协议采集', 'ProtocolAcquisition'],
              ['列表', 'list'],
            ]);

            const typez = valueMap.get(valuetype.value);
            const scalez = eval(lines.value[3].value);
            const centerz = eval('[' + lines.value[4].value + ']');
            const regionz = regionaldata.value;
            const cregionz = SjKeysl.getfzchildregionInfos;
            const sceneUrl = Sceneurl.value || '';
            const inputNum = inputnum.value || 1;
            const moduleNum = modulenum.value || 12;
            const DCscreenNum = DCscreennum.value || 1;
            const dispositionATS = lines.value[10].value || '';
            const type = lines.value[11].value || [];
            const brand = lines.value[12].value || '';
            const uptime = lines.value[13].value || '';
            const groupindex = lines.value[14].value || null;
            const loadcurrentQID = lines.value[15].value || '';
            const subdevice = lines.value[16].value || '';
            const fileName = filename.value || '';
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
              FileName: fileName,
            };
            let JsonList = JSON.stringify(list);
            useTreeStore.posttreeTest(JsonList).then((res) => {
              if (res == 'error') {
              } else {
                TreeMenuRouteStore.editTreelistseq(dispositionid, list);
                let RData;
                let CData;
                if (valuetype.value == '地图') {
                  RData = Array.isArray(list.RegionData)
                    ? list.RegionData
                    : JSON.parse(list.RegionData);
                  const childRegionData = (list as any).ChildRegionData;
                  CData =
                    childRegionData === 0
                      ? 0
                      : Array.isArray(childRegionData)
                      ? childRegionData
                      : [];
                  // if (eval(list.RegionData) == undefined) {
                  //   RData = [];
                  // } else {
                  //   RData = eval(list.RegionData);
                  // }
                  // if ((list as any).ChildRegionData === 0) {
                  //   CData = 0;
                  // } else if (eval((list as any).ChildRegionData) === undefined) {
                  //   CData = [];
                  // } else {
                  //   CData = eval((list as any).ChildRegionData);
                  // }
                  BorderStore.editborderpoint(dispositionid, {
                    RegionData: RData,
                    changeScale: scalez,
                    CenterPoint: centerz,
                    ChildRegionData: CData,
                  });
                } else if (valuetype.value == '协议采集') {
                  SjKeysl.createprotocolnumberdata([inputNum, moduleNum, DCscreenNum]);
                }
                //------wk
                context.emit('updatePageshow', { dispositionid });
                closeModal();
              }
            });
          } else {
            message.error('经纬度中应使用英文半角逗号，请重新输入！');
          }
        } else {
          message.error('请填写必填项！');
        }
      }

      return {
        register,
        loading,
        handleShow,
        lines,
        sjt,
        closeModal,
        qdclick,
        registerM2,
        openModal2,
        open,
        openfile,
        deletefile,
        fileChange,
        valuetype,
        zsbt,
        cpbt,
        roompd,
        Sceneurl,
        regionaldata,
        inputnum,
        modulenum,
        DCscreennum,
        filename,
      };
    },
  });
</script>
<style scoped></style>
