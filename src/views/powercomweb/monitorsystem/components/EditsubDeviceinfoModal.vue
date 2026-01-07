<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="编辑子设备"
    @visible-change="handleShow"
    :closable="false"
  >
    <template v-if="!loading">
      <div>
        <a-card>
          <a-input class="lhx_LedgerModallx" value="子设备名称" onfocus="this.blur()"></a-input>
          <a-input class="lhx_LedgerModalnr" v-model:value="Name"></a-input><br />
          <a-input-group compact>
            <a-input class="lhx_LedgerModallx" value="子设备类型" onfocus="this.blur()"></a-input>
            <a-select
              class="lhx_LedgerModalnr"
              v-model:value="Type"
              mode="tags"
              :options="[
                { value: '核容' },
                { value: '蓄电池' },
                { value: '电源' },
                { value: '直采' },
                { value: '协采' },
              ]"
            ></a-select
          ></a-input-group>
          <a-input class="lhx_LedgerModallx" value="子设备厂家" onfocus="this.blur()"></a-input>
          <a-input class="lhx_LedgerModalnr" v-model:value="Brand"></a-input><br />
          <a-input class="lhx_LedgerModallx" value="子设备投运时间" onfocus="this.blur()"></a-input>
          <a-date-picker class="lhx_LedgerModalnr" v-model:value="UpTime" show-time /><br />
          <a-input-group compact>
            <a-input
              class="lhx_LedgerModallx"
              value="子设备电压等级"
              onfocus="this.blur()"
            ></a-input>
            <a-select
              class="lhx_LedgerModalnr"
              v-model:value="VolLvl"
              :options="[{ value: '2V' }, { value: '12V' }]"
            ></a-select
          ></a-input-group>
          <a-input
            class="lhx_LedgerModallx"
            v-if="Type.includes('蓄电池')"
            value="电池组组号"
            onfocus="this.blur()"
          ></a-input>
          <a-input
            class="lhx_LedgerModalnr"
            v-if="Type.includes('蓄电池')"
            v-model:value="GroupIndex"
            placeholder="此项请填入阿拉伯数字"
          ></a-input
          ><br />
          <a-input
            class="lhx_LedgerModallx"
            v-if="Type.includes('蓄电池')"
            value="负载电流量ID"
            onfocus="this.blur()"
          ></a-input>
          <a-input
            class="lhx_LedgerModalnr"
            v-if="Type.includes('蓄电池')"
            v-model:value="LoadCurrentQID"
          ></a-input>
        </a-card>
      </div>
    </template>
    <template v-slot:footer>
      <a-button type="primary" @click="tjclick()">确定</a-button>
      <a-button @click="closeModal()">关闭</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  import { defineComponent, ref, watch } from 'vue';
  import { BasicModal, useModalInner } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { message } from 'ant-design-vue';
  import dayjs from 'dayjs';
  export default defineComponent({
    components: { BasicModal },
    setup() {
      const loading = ref(true);
      const [register, { setModalProps, closeModal }] = useModalInner();

      const SjKeysl = SjKey();

      const Name = ref();
      const Type = ref();
      const Brand = ref();
      const UpTime = ref() as any;
      const VolLvl = ref();
      const GroupIndex = ref();
      const LoadCurrentQID = ref();
      const Namebackup = ref();
      const GroupIndexbackup = ref();

      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });

          const editoldsubDevices = SjKeysl.geteditoldsubDevices;
          Name.value = editoldsubDevices.Name;
          Type.value = editoldsubDevices.Type;
          Brand.value = editoldsubDevices.Brand;
          UpTime.value = dayjs(editoldsubDevices.UpTime);
          VolLvl.value = editoldsubDevices.VolLvl;
          GroupIndex.value = editoldsubDevices.GroupIndex;
          LoadCurrentQID.value = editoldsubDevices.LoadCurrentQID;
          Namebackup.value = editoldsubDevices.Name;
          GroupIndexbackup.value = editoldsubDevices.GroupIndex;

          loading.value = false;
          setModalProps({ loading: false, confirmLoading: false });
        }
      }
      watch(
        () => Type.value,
        () => {
          if (!Type.value.includes('蓄电池')) {
            GroupIndex.value = null;
            LoadCurrentQID.value = '';
          }
        },
      );

      function tjclick() {
        // console.log(Type.value, Brand.value, UpTime.value);
        if (Name.value != '' && Type.value != '' && Brand.value != '' && UpTime.value != '') {
          const data1 = SjKeysl.getaddsubDevicesname;
          let namejudgment = true;
          for (let i = 0; i < data1.length; i++) {
            if (Name.value != Namebackup.value && Name.value == data1[i].Name) {
              namejudgment = false;
              break;
            }
          }
          let groupindexjudgment = true;
          if (Type.value.includes('蓄电池')) {
            for (let i = 0; i < data1.length; i++) {
              if (
                data1[i].subDevice.Type.includes('蓄电池') &&
                GroupIndex.value == data1[i].subDevice.GroupIndex &&
                GroupIndex.value != GroupIndexbackup.value
              ) {
                groupindexjudgment = false;
                break;
              }
            }
          }
          if (namejudgment && groupindexjudgment) {
            if (
              Type.value.includes('蓄电池') &&
              (GroupIndex.value == null || GroupIndex.value == '')
            ) {
              message.error('电池组组号不可为空!');
            } else {
              const uptime = UpTime.value.format('YYYY-MM-DD HH:mm:ss');
              let type = [] as any;
              for (let i = 0; i < Type.value.length; i++) {
                type[i] = Type.value[i];
              }
              const subDevices = {
                Name: Name.value,
                Type: type,
                Brand: Brand.value,
                UpTime: uptime,
                VolLvl: VolLvl.value,
                GroupIndex: GroupIndex.value,
                LoadCurrentQID: LoadCurrentQID.value,
              };
              // console.log(subDevices);
              SjKeysl.createeditnewsubDevices(subDevices);
              closeModal();
            }
          } else {
            message.error('子设备名称和电池组组号不可以重复!');
          }
        } else {
          message.error('请输入名称、类型、厂家和启动时间!');
        }
      }

      return {
        register,
        loading,
        handleShow,
        Type,
        Brand,
        UpTime,
        Name,
        VolLvl,
        GroupIndex,
        LoadCurrentQID,
        tjclick,
        closeModal,
      };
    },
  });
</script>
<style scoped></style>
