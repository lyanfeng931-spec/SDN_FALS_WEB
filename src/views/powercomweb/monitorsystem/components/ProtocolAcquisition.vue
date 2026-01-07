<template>
  <div class="containerdiv">
    <div class="lhx_ProtocolAcquisition_part1">
      <div class="lhx_ProtocolAcquisition_part11" ref="chartRef1part11"></div>
      <div class="lhx_ProtocolAcquisition_part12" ref="chartRef1part12"></div>
      <div class="lhx_ProtocolAcquisition_part13" ref="chartRef1part13"></div>
    </div>
    <div class="lhx_ProtocolAcquisition_part2">
      <div class="lhx_ProtocolAcquisition_part21" ref="chartRef1part2"></div>
      <svg
        ref="svgRef"
        id="protocolacquisition"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1156 889"
        style="width: 100%; height: 90%; z-index: 9999 !important; margin-top: 5%"
      >
        <defs>
          <!-- 整流模块-->
          <g id="my-rectifiermodule">
            <line x1="0" y1="0" x2="1.8%" y2="0" />
            <rect x="1.8%" y="-2.5%" width="11.2%" height="5%" />
            <line class="linewidth2" x1="3.1%" y1="-2.5%" x2="3.1%" y2="2.5%" />
            <text class="textwhite" x="2.45%" y="-0.5%">A</text>
            <text class="textwhite" x="2.4%" y="1.5%">C</text>
            <line class="linewidth2" x1="11.7%" y1="-2.5%" x2="11.7%" y2="2.5%" />
            <text class="textwhite" x="12.33%" y="-0.5%">D</text>
            <text class="textwhite" x="12.3%" y="1.5%">C</text>
            <line x1="13%" y1="0" x2="27%" y2="0" />
          </g>
          <!-- 直流切换屏-->
          <g id="my-DCswitchingscreen">
            <rect x="0" y="0" width="10%" height="30%" />
            <text class="textyellow" x="5%" y="10%">直流切换屏</text>
          </g>
          <!-- 蓄电池组-->
          <g id="my-batterypack">
            <rect x="0" y="0" width="10%" height="18%" />
          </g>
          <!-- 向左箭头-->
          <g id="my-leftarrow">
            <polygon points="0,0 18,7 18,-7" stroke-width="2" fill="rgb(0, 191, 10)" />
          </g>
          <!-- 向右箭头-->
          <g id="my-rightarrow">
            <polygon points="0,-3.5 0,3.5 9,0" stroke-width="2" fill="rgb(0, 191, 10)" />
          </g>
          <!-- 向右-->
          <g id="my-right">
            <line x1="0" y1="0" x2="3%" y2="0" />
            <use href="#my-rightarrow" x="3%" y="0" />
            <line x1="0" y1="2%" x2="3%" y2="2%" />
            <use href="#my-rightarrow" x="3%" y="2%" />
            <line x1="0" y1="4%" x2="3%" y2="4%" />
            <use href="#my-rightarrow" x="3%" y="4%" />
            <text x="4%" y="4.5%">负</text>
            <line x1="0" y1="8%" x2="3%" y2="8%" />
            <use href="#my-rightarrow" x="3%" y="8%" />
            <text x="4%" y="8.5%">载</text>
          </g>
          <!-- 直流分配屏-->
          <g id="my-DCdistributionscreen">
            <line x1="0" y1="0" x2="7.5%" y2="0" />
            <rect x="7.5%" y="-5%" width="6.5%" height="10%" />
            <text x="7.65%" y="0.5%">直流分配屏</text>
            <line x1="14%" y1="0" x2="20%" y2="0" />
            <line x1="20%" y1="-4.26%" x2="20%" y2="4.3%" />
            <use href="#my-right" x="20%" y="-4%" />
          </g>
          <!-- 协议转换量-->
          <g id="my-protocolamount">
            <line class="linewhite" x1="0" y1="0" x2="0" y2="4%" />
            <line class="linewhite" x1="0" y1="4%" x2="22.5%" y2="4%" />
            <line class="linewhite" x1="14.5%" y1="0" x2="14.5%" y2="4%" />
            <line class="linewhite" x1="22.5%" y1="0" x2="22.5%" y2="4%" />
          </g>
        </defs>

        <text id="ac1a1" x="1.6%" y="39.5%" class="textwhite">A相：</text>
        <text id="ac1a2" x="6.6%" y="39.5%" class="textwhite">{{ ac1_input_a }}</text>
        <line id="ac1a3" x1="0%" y1="40%" x2="11%" y2="40%" />
        <text id="ac1b1" x="1.6%" y="42.5%" class="textwhite">B相：</text>
        <text id="ac1b2" x="6.6%" y="42.5%" class="textwhite">{{ ac1_input_b }}</text>
        <line id="ac1b3" x1="0%" y1="43%" x2="11%" y2="43%" />
        <text id="ac1c1" x="1.6%" y="45.5%" class="textwhite">C相：</text>
        <text id="ac1c2" x="6.6%" y="45.5%" class="textwhite">{{ ac1_input_c }}</text>
        <line id="ac1c3" x1="0%" y1="46%" x2="11%" y2="46%" />
        <text id="ac2a1" x="1.6%" y="53.5%" class="textwhite">A相：</text>
        <text id="ac2a2" x="6.6%" y="53.5%" class="textwhite">{{ ac2_input_a }}</text>
        <line id="ac2a3" x1="0%" y1="54%" x2="11%" y2="54%" />
        <text id="ac2b1" x="1.6%" y="56.5%" class="textwhite">B相：</text>
        <text id="ac2b2" x="6.6%" y="56.5%" class="textwhite">{{ ac2_input_b }}</text>
        <line id="ac2b3" x1="0%" y1="57%" x2="11%" y2="57%" />
        <text id="ac2c1" x="1.6%" y="59.5%" class="textwhite">C相：</text>
        <text id="ac2c2" x="6.6%" y="59.5%" class="textwhite">{{ ac2_input_c }}</text>
        <line id="ac2c3" x1="0%" y1="60%" x2="11%" y2="60%" />

        <rect id="acrect" x="11%" y="38%" width="3%" height="24%" />
        <text x="12.5%" y="47.5%" class="textwhite" v-if="[2, 3].includes(numInputs)">交</text>
        <text x="12.5%" y="49.5%" class="textwhite" v-if="[2, 3].includes(numInputs)">流</text>
        <text x="12.5%" y="51.5%" class="textwhite" v-if="[2, 3].includes(numInputs)">输</text>
        <text x="12.5%" y="53.5%" class="textwhite" v-if="[2, 3].includes(numInputs)">入</text>

        <text id="acouta1" x="15.6%" y="42.5%" class="textwhite">A相：</text>
        <text id="acouta2" x="20.6%" y="42.5%" class="textwhite" v-if="[1, 3].includes(numInputs)">
          {{ numInputs == 1 ? ac1_input_a : ac3_input_a }}
        </text>
        <line x1="14%" y1="43%" x2="25%" y2="43%" />
        <text id="acoutb1" x="15.6%" y="49.5%" class="textwhite">B相：</text>
        <text id="acoutb2" x="20.6%" y="49.5%" class="textwhite" v-if="[1, 3].includes(numInputs)">
          {{ numInputs == 1 ? ac1_input_b : ac3_input_b }}
        </text>
        <line x1="14%" y1="50%" x2="25%" y2="50%" />
        <text id="acoutc1" x="15.6%" y="56.5%" class="textwhite">C相：</text>
        <text id="acoutc2" x="20.6%" y="56.5%" class="textwhite" v-if="[1, 3].includes(numInputs)">
          {{ numInputs == 1 ? ac1_input_c : ac3_input_c }}
        </text>
        <line x1="14%" y1="57%" x2="25%" y2="57%" />

        <line x1="25%" y1="3%" x2="25%" y2="97.1%" />
        <g v-for="i in numModules" :key="i">
          <use
            :xlink:href="'#my-rectifiermodule'"
            :x="`${Modulexpos}%`"
            :y="`${Moduleypos(i)}%`"
          ></use>
          <text :x="`${Modulexpos + 7.5}%`" :y="`${Moduleypos(i) - 0.5}%`" class="textwhite">
            整流模块{{ i }}
          </text>
          <text
            v-if="
              datathree[0][i - 1] != '' && datathree[1][i - 1] != '' && datathree[2][i - 1] != ''
            "
            :x="`${Modulexpos + 4.5}%`"
            :y="`${Moduleypos(i) + 1.6}%`"
            class="textwhite"
          >
            {{ datathree[0][i - 1] }}
          </text>
          <text
            v-else-if="
              datathree[0][i - 1] != '' && (datathree[1][i - 1] != '' || datathree[2][i - 1] != '')
            "
            :x="`${Modulexpos + 6}%`"
            :y="`${Moduleypos(i) + 1.6}%`"
            class="textwhite"
          >
            {{ datathree[0][i - 1] }}
          </text>
          <text
            v-else-if="
              datathree[0][i - 1] != '' && datathree[1][i - 1] == '' && datathree[2][i - 1] == ''
            "
            :x="`${Modulexpos + 7.5}%`"
            :y="`${Moduleypos(i) + 1.6}%`"
            class="textwhite"
          >
            {{ datathree[0][i - 1] }}
          </text>
          <text
            v-if="
              (datathree[0][i - 1] != '' &&
                datathree[1][i - 1] != '' &&
                datathree[2][i - 1] != '') ||
              (datathree[0][i - 1] == '' && datathree[1][i - 1] != '' && datathree[2][i - 1] == '')
            "
            :x="`${Modulexpos + 7.5}%`"
            :y="`${Moduleypos(i) + 1.6}%`"
            class="textwhite"
          >
            {{ datathree[1][i - 1] }}
          </text>
          <text
            v-else-if="
              datathree[0][i - 1] != '' && datathree[1][i - 1] != '' && datathree[2][i - 1] == ''
            "
            :x="`${Modulexpos + 9}%`"
            :y="`${Moduleypos(i) + 1.6}%`"
            class="textwhite"
          >
            {{ datathree[1][i - 1] }}
          </text>
          <text
            v-else-if="
              datathree[0][i - 1] == '' && datathree[1][i - 1] != '' && datathree[2][i - 1] != ''
            "
            :x="`${Modulexpos + 6}%`"
            :y="`${Moduleypos(i) + 1.6}%`"
            class="textwhite"
          >
            {{ datathree[1][i - 1] }}
          </text>
          <text
            v-if="
              datathree[0][i - 1] != '' && datathree[1][i - 1] != '' && datathree[2][i - 1] != ''
            "
            :x="`${Modulexpos + 10.5}%`"
            :y="`${Moduleypos(i) + 1.6}%`"
            class="textwhite"
          >
            {{ datathree[2][i - 1] }}
          </text>
          <text
            v-else-if="
              datathree[2][i - 1] != '' && (datathree[0][i - 1] != '' || datathree[1][i - 1] != '')
            "
            :x="`${Modulexpos + 9}%`"
            :y="`${Moduleypos(i) + 1.6}%`"
            class="textwhite"
          >
            {{ datathree[2][i - 1] }}
          </text>
          <text
            v-else-if="
              datathree[0][i - 1] == '' && datathree[1][i - 1] == '' && datathree[2][i - 1] != ''
            "
            :x="`${Modulexpos + 7.5}%`"
            :y="`${Moduleypos(i) + 1.6}%`"
            class="textwhite"
          >
            {{ datathree[2][i - 1] }}
          </text>
          <text
            v-if="outputcurrentj[i - 1] == true"
            :x="`${Modulexpos + 20}%`"
            :y="`${Moduleypos(i) - 0.7}%`"
            class="textwhite"
          >
            输出电流 {{ outputcurrentshield[i - 1] }}{{ outputcurrent[i - 1] }} A
          </text>
          <text v-else :x="`${Modulexpos + 20}%`" :y="`${Moduleypos(i) - 0.7}%`" class="textwhite">
            输出电流 {{ outputcurrentshield[i - 1] }}{{ outputcurrent[i - 1] }}
          </text>
          <text
            v-if="outputvoltagej[i - 1] == true"
            :x="`${Modulexpos + 20}%`"
            :y="`${Moduleypos(i) + 2}%`"
            class="textwhite"
          >
            输出电压 {{ outputvoltageshield[i - 1] }}{{ outputvoltage[i - 1] }} V
          </text>
          <text v-else :x="`${Modulexpos + 20}%`" :y="`${Moduleypos(i) + 2}%`" class="textwhite">
            输出电压 {{ outputvoltageshield[i - 1] }}{{ outputvoltage[i - 1] }}
          </text>
        </g>
        <line x1="52%" y1="3%" x2="52%" y2="97.1%" />

        <g v-for="i in numDCscreens" :key="i">
          <use
            xlink:href="#my-DCdistributionscreen"
            :x="`${DCscreenxpos}%`"
            :y="`${DCscreenypos(i)}%`"
          ></use>
        </g>

        <g v-for="i in 2" :key="i">
          <text x="57%" :y="`${59.3 + (i - 1) * 22}%`" class="textwhite">
            蓄电池组{{ i }}电压：
          </text>
          <text x="65%" :y="`${59.3 + (i - 1) * 22}%`" class="textwhite">
            {{ batteryvoltage[i - 1] }}
          </text>
          <line x1="52%" :y1="`${60 + (i - 1) * 22}%`" x2="69%" :y2="`${60 + (i - 1) * 22}%`" />
          <text x="57%" :y="`${62 + (i - 1) * 22}%`" class="textwhite">蓄电池组{{ i }}电流：</text>
          <text x="65%" :y="`${62 + (i - 1) * 22}%`" class="textwhite">
            {{ batterycurrent[i - 1] }}
          </text>
          <use :xlink:href="'#my-batterypack'" x="69%" :y="`${51 + (i - 1) * 22}%`" />
          <text
            x="74%"
            :y="`${57 + (i - 1) * 22}%`"
            class="textyellow"
            v-if="packvoltage[i - 1] != undefined"
          >
            蓄电池组{{ i }}
          </text>
          <text x="74%" :y="`${61 + (i - 1) * 22}%`" class="textyellow" v-else>
            蓄电池组{{ i }}
          </text>
          <text
            x="74%"
            :y="`${61 + (i - 1) * 22}%`"
            class="textred"
            v-if="packvoltage[i - 1] != undefined"
          >
            蓄电池组{{ i }}总电压
          </text>
          <text x="74%" :y="`${65 + (i - 1) * 22}%`" class="textred">{{ packvoltage[i - 1] }}</text>
        </g>

        <rect class="rectwhite" x="79.5%" y="5%" width="22.5%" height="4%" />
        <text class="textyellow" x="89.5%" y="7.5%">协议转换量</text>
        <g v-for="i in protocoltitle.length" :key="i">
          <use xlink:href="#my-protocolamount" x="79.5%" :y="`${5 + i * 4}%`"></use>
          <text class="textwhite" x="86.8%" :y="`${7.5 + i * 4}%`">{{ protocoltitle[i - 1] }}</text>
          <text class="textwhite" x="98%" :y="`${7.5 + i * 4}%`">{{ protocolvalue[i - 1] }}</text>
        </g>
      </svg>
    </div>
  </div>
</template>
<script lang="ts">
  import { defineComponent, ref, computed, watchEffect, onMounted } from 'vue';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import 'echarts-liquidfill';
  import * as echarts from 'echarts';

  export default defineComponent({
    setup() {
      const svgRef = ref(null);
      const numInputs = ref(1); // 初始化为默认值
      const numModules = ref(12); // 初始化为默认值
      const numDCscreens = ref(1); // 初始化为默认值
      let protocolnumberdata = [];
      let protocoldata;

      const ac1_input_a = ref();
      const ac1_input_b = ref();
      const ac1_input_c = ref();
      const ac2_input_a = ref();
      const ac2_input_b = ref();
      const ac2_input_c = ref();
      const ac3_input_a = ref();
      const ac3_input_b = ref();
      const ac3_input_c = ref();
      const dc_output_v = ref();
      const load_current = ref();

      const fault = ref(['--']); //故障
      const boot = ref(['--']); //开机
      const comislost = ref(['--']); //通信中断
      const reign = ref(['--']); //在位
      const protectionstatus = ref(['--']); //保护状态
      const fanfailure = ref(['--']); //风扇故障
      const floatcharge = ref(['--']); //浮充
      const datathree = ref([[], [], []]) as any; //显示的三个数组
      const datathreebackup = ref([]) as any;
      const backuparr = ref([]) as any; //备用数组
      const outputvoltage = ref(['']) as any;
      const outputcurrent = ref(['']);
      const outputvoltagej = ref(['']) as any;
      const outputcurrentj = ref(['']) as any;
      const outputvoltageshield = ref(['']) as any;
      const outputcurrentshield = ref(['']) as any;
      const datavarr = ref([]) as any;
      const datavarrshield = ref([]) as any;
      const datavc = ref([[], []]) as any;
      const datavc2 = ref([]) as any;

      const batteryvoltage1 = ref();
      const batteryvoltage2 = ref();
      const batterycurrent1 = ref();
      const batterycurrent2 = ref();
      const packvoltage1 = ref();
      const packvoltage2 = ref();
      const batteryvoltage = ref(['', '']);
      const batterycurrent = ref(['', '']);
      const packvoltage = ref(['', '']);

      const protocoltitle = ref([]);
      const protocolvalue = ref([]);

      const chartRef1part11 = ref(null);
      const chartRef1part12 = ref();
      const chartRef1part13 = ref();
      const chartRef1part2 = ref();

      const SjKeysl = SjKey();
      protocolnumberdata = SjKeysl.getprotocolnumberdata;
      numInputs.value = protocolnumberdata[0];
      numModules.value = protocolnumberdata[1];
      numDCscreens.value = protocolnumberdata[2];
      SjKeysl.$onAction(({ name, args }) => {
        if (name == 'setprotocolnumberdata' && args.length == 1) {
          setTimeout(() => {
            protocolnumberdata = SjKeysl.getprotocolnumberdata;
            // console.log(protocolnumberdata);
            numInputs.value = protocolnumberdata[0];
            numModules.value = protocolnumberdata[1];
            numDCscreens.value = protocolnumberdata[2];
            updateChart();
          }, 1);
        } else if (name == 'setprotocoldata' && args.length == 1) {
          setTimeout(() => {
            protocoldata = SjKeysl.getprotocoldata;
            // console.log(protocoldata);
            datathree.value = [[], [], []];
            fault.value = ['--'];
            boot.value = ['--'];
            comislost.value = ['--'];
            reign.value = ['--'];
            protectionstatus.value = ['--'];
            fanfailure.value = ['--'];
            floatcharge.value = ['--'];
            datathreebackup.value = [];

            datavc.value = [[], []];
            outputvoltage.value = [];
            outputvoltagej.value = [];
            outputvoltageshield.value = [];
            outputcurrent.value = [];
            outputcurrentj.value = [];
            outputcurrentshield.value = [];
            const properties = [
              { key: '故障', value: fault },
              { key: '开关机状态', value: boot },
              { key: '通信状态', value: comislost },
              // { key: '在位', value: reign },
              // { key: '保护状态', value: protectionstatus },
              // { key: '风扇故障', value: fanfailure },
              // { key: '浮充', value: floatcharge },
            ];
            protocoltitle.value.length = 0;
            protocolvalue.value.length = 0;
            for (let i = 0; i < numModules.value; i++) {
              backuparr.value[i] = '';
              const moduleIndex = i + 1;

              properties.forEach(({ key, value }) => {
                const propertyValue = getProtocolData(`整流模块${moduleIndex}${key}`);
                if (propertyValue) value.value[i] = propertyValue;
              });
              // const comisValue = getProtocolData(`整流模块${moduleIndex}通信`);
              // const commsValue = getProtocolData(`整流模块${moduleIndex}通讯中断`);

              // if (comisValue) comislost.value[i] = comisValue;
              // else if (commsValue) comislost.value[i] = commsValue;

              const outputvoltagevalue = protocoldata.find(
                (item) => item.NodesName === '整流模块' + (i + 1) + '输出电压',
              );
              // outputvoltage.value[i] = outputvoltagevalue ? outputvoltagevalue.NodesValue : '-- V';
              // outputvoltage.value[i] = outputvoltagevalue
              //   ? (outputvoltagevalue.NodesValue = 'RTDB连接断开'
              //       ? outputvoltagevalue.NodesValue
              //       : parseFloat(outputvoltagevalue.NodesValue).toFixed(3))
              //   : '-- V';

              outputvoltageshield.value[i] = outputvoltagevalue?.NodesValue.includes('◆')
                ? '◆'
                : '';
              const matchNumberv = outputvoltagevalue?.NodesValue.replace(/◆/g, '').match(
                /^(-?\d*\.\d{1,3})/,
              );
              const matchUnitv = outputvoltagevalue?.NodesValue.replace(/◆/g, '').match(
                /[A-Za-z]+/,
              );

              if (matchNumberv && matchUnitv) {
                outputvoltage.value[i] = matchNumberv[0]; // 有小数点的情况，保留最多三位小数和单位
                outputvoltagej.value[i] = true;
              } else {
                outputvoltage.value[i] = outputvoltagevalue?.NodesValue; // 纯文字的情况
                outputvoltagej.value[i] = false;
              }
              const outputcurrentvalue = protocoldata.find(
                (item) => item.NodesName === '整流模块' + (i + 1) + '输出电流',
              );
              // outputcurrent.value[i] = outputcurrentvalue ? outputcurrentvalue.NodesValue : '-- A';
              // outputcurrent.value[i] = outputcurrentvalue
              //   ? (outputcurrentvalue.NodesValue = 'RTDB连接断开'
              //       ? outputcurrentvalue.NodesValue
              //       : parseFloat(outputcurrentvalue.NodesValue).toFixed(3))
              //   : '-- A';

              outputcurrentshield.value[i] = outputcurrentvalue?.NodesValue.includes('◆')
                ? '◆'
                : '';
              const matchNumberc = outputcurrentvalue?.NodesValue.replace(/◆/g, '').match(
                /^(-?\d*\.\d{1,3})/,
              );
              const matchUnitc = outputcurrentvalue?.NodesValue.replace(/◆/g, '').match(
                /[A-Za-z]+/,
              );

              if (matchNumberc && matchUnitc) {
                outputcurrent.value[i] = matchNumberc[0]; // 有小数点的情况，保留最多三位小数和单位
                outputcurrentj.value[i] = true;
              } else {
                outputcurrent.value[i] = outputcurrentvalue?.NodesValue; // 纯文字的情况
                outputcurrentj.value[i] = false;
              }
            }

            properties.forEach(({ value }) => pushIfNotEmpty(value.value));
            // console.log(datathreebackup.value);
            if (datathreebackup.value.length === 0) {
              datathreebackup.value.push(backuparr.value, backuparr.value, backuparr.value);
            } else if (datathreebackup.value.length === 1) {
              datathreebackup.value.push(backuparr.value, backuparr.value);
            } else if (datathreebackup.value.length === 2) {
              datathreebackup.value.push(backuparr.value);
            }
            datathree.value = datathreebackup.value;
            function getProtocolData(nodesName) {
              const node = protocoldata.find((item) => item.NodesName === nodesName);
              return node ? node.NodesValue : null;
            }
            function pushIfNotEmpty(arr) {
              if (arr[0] !== null && arr[0] !== '--') {
                datathreebackup.value.push(arr);
              }
            }
            const mapping = {
              '交流输入1路 A相电压': ac1_input_a,
              '交流输入1路 B相电压': ac1_input_b,
              '交流输入1路 C相电压': ac1_input_c,
              '交流输入2路 A相电压': ac2_input_a,
              '交流输入2路 B相电压': ac2_input_b,
              '交流输入2路 C相电压': ac2_input_c,
              '交流输出 A相电压': ac3_input_a,
              '交流输出 B相电压': ac3_input_b,
              '交流输出 C相电压': ac3_input_c,
              蓄电池组1电压: batteryvoltage1,
              蓄电池组1电流: batterycurrent1,
              蓄电池组1总电压: packvoltage1,
              蓄电池组2电压: batteryvoltage2,
              蓄电池组2电流: batterycurrent2,
              蓄电池组2总电压: packvoltage2,
              直流输出电压: dc_output_v,
              总负载电流: load_current,
            };
            for (let i = 0; i < protocoldata.length; i++) {
              const { NodesName, NodesValue } = protocoldata[i];
              if (!(NodesName as any).includes('整流模块')) {
                const targetVariable = mapping[NodesName];
                // NodesValue.replace(/\s/g, '');
                const matchNumber = NodesValue.match(/^(-?\d*\.\d{1,3})/);
                const matchUnit = NodesValue.match(/[A-Za-z]+/);

                let backupvalue = '';
                let unit = '';
                if (matchUnit == null) {
                  if (NodesValue.includes('%')) {
                    unit = '%';
                  } else if (NodesValue.includes('℃')) {
                    unit = '℃';
                  }
                }
                if (matchNumber && matchUnit) {
                  // console.log(matchUnit)
                  backupvalue = matchNumber[0] + ' ' + matchUnit[0]; // 有小数点的情况，保留最多三位小数和单位
                } else if (matchNumber && matchUnit === null) {
                  backupvalue = matchNumber[0] + ' ' + unit; // 其他单位
                } else if (matchNumber === null) {
                  backupvalue = NodesValue; // 纯文字的情况
                }

                if (targetVariable) {
                  // console.log(targetVariable.value)
                  targetVariable.value = backupvalue;
                  // console.log(targetVariable.value)
                } else {
                  (protocoltitle.value as any).push(NodesName);
                  (protocolvalue.value as any).push(backupvalue);
                }
              }
            }
            batteryvoltage.value = [batteryvoltage1.value, batteryvoltage2.value];
            batterycurrent.value = [batterycurrent1.value, batterycurrent2.value];
            packvoltage.value = [packvoltage1.value, packvoltage2.value];
            if ([1, 2].includes(numInputs.value)) {
              datavarr.value = [
                ac1_input_a.value.includes('RTDB连接断开') || ac1_input_a.value.includes('无效')
                  ? ac1_input_a.value
                  : ac1_input_a.value.match(/[0-9.]+/)
                  ? parseFloat(ac1_input_a.value.match(/[0-9.]+/)[0]).toFixed(3)
                  : parseFloat(ac1_input_a.value).toFixed(3),
                ac1_input_b.value.includes('RTDB连接断开') || ac1_input_b.value.includes('无效')
                  ? ac1_input_b.value
                  : ac1_input_b.value.match(/[0-9.]+/)
                  ? parseFloat(ac1_input_b.value.match(/[0-9.]+/)[0]).toFixed(3)
                  : parseFloat(ac1_input_b.value).toFixed(3),
                ac1_input_c.value.includes('RTDB连接断开') || ac1_input_c.value.includes('无效')
                  ? ac1_input_c.value
                  : ac1_input_c.value.match(/[0-9.]+/)
                  ? parseFloat(ac1_input_c.value.match(/[0-9.]+/)[0]).toFixed(3)
                  : parseFloat(ac1_input_c.value).toFixed(3),
              ];
              datavarrshield.value = [
                ac1_input_a.value.includes('◆') ? '◆' : '',
                ac1_input_b.value.includes('◆') ? '◆' : '',
                ac1_input_c.value.includes('◆') ? '◆' : '',
              ];
            } else {
              datavarr.value = [
                ac3_input_a.value.includes('RTDB连接断开') || ac3_input_a.value.includes('无效')
                  ? ac3_input_a.value
                  : ac3_input_a.value.match(/[0-9.]+/)
                  ? parseFloat(ac3_input_a.value.match(/[0-9.]+/)[0]).toFixed(3)
                  : parseFloat(ac3_input_a.value).toFixed(3),
                ac3_input_b.value.includes('RTDB连接断开') || ac3_input_b.value.includes('无效')
                  ? ac3_input_b.value
                  : ac3_input_b.value.match(/[0-9.]+/)
                  ? parseFloat(ac3_input_b.value.match(/[0-9.]+/)[0]).toFixed(3)
                  : parseFloat(ac3_input_b.value).toFixed(3),
                ac3_input_c.value.includes('RTDB连接断开') || ac3_input_c.value.includes('无效')
                  ? ac3_input_c.value
                  : ac3_input_c.value.match(/[0-9.]+/)
                  ? parseFloat(ac3_input_c.value.match(/[0-9.]+/)[0]).toFixed(3)
                  : parseFloat(ac3_input_c.value).toFixed(3),
              ];
            }
            for (let i = 0; i < outputvoltage.value.length; i++) {
              datavc.value[0][i] = [i + 1, outputvoltage.value[i], outputvoltageshield.value[i]];
              datavc.value[1][i] = [i + 1, outputcurrent.value[i], outputcurrentshield.value[i]];
            }
            // console.log(datavc.value)
            datavc2.value = [
              ['母线', '电池组1', '电池组2'],
              [
                load_current.value.includes('RTDB连接断开') || load_current.value.includes('无效')
                  ? load_current.value
                  : parseFloat(load_current.value.replace(/◆/g, '')).toFixed(3),
                batterycurrent.value[0].includes('RTDB连接断开') ||
                batterycurrent.value[0].includes('无效')
                  ? batterycurrent.value[0]
                  : parseFloat(batterycurrent.value[0].replace(/◆/g, '')).toFixed(3),
                batterycurrent.value[1].includes('RTDB连接断开') ||
                batterycurrent.value[1].includes('无效')
                  ? batterycurrent.value[1]
                  : parseFloat(batterycurrent.value[1].replace(/◆/g, '')).toFixed(3),
              ],
              [
                dc_output_v.value.includes('RTDB连接断开') || dc_output_v.value.includes('无效')
                  ? dc_output_v.value
                  : parseFloat(dc_output_v.value.replace(/◆/g, '')).toFixed(3),
                batteryvoltage.value[0].includes('RTDB连接断开') ||
                batteryvoltage.value[0].includes('无效')
                  ? batteryvoltage.value[0]
                  : parseFloat(batteryvoltage.value[0].replace(/◆/g, '')).toFixed(3),
                batteryvoltage.value[1].includes('RTDB连接断开') ||
                batteryvoltage.value[1].includes('无效')
                  ? batteryvoltage.value[1]
                  : parseFloat(batteryvoltage.value[1].replace(/◆/g, '')).toFixed(3),
              ],
              [
                load_current.value.includes('◆') ? '◆' : '',
                batterycurrent.value[0].includes('◆') ? '◆' : '',
                batterycurrent.value[1].includes('◆') ? '◆' : '',
              ],
              [
                dc_output_v.value.includes('◆') ? '◆' : '',
                batteryvoltage.value[0].includes('◆') ? '◆' : '',
                batteryvoltage.value[1].includes('◆') ? '◆' : '',
              ],
            ];
            updateChart();
          }, 10);
        }
      });
      onMounted(() => {
        updateChart();
      });
      function updateChart() {
        const charts = [];
        const chartRefs = [
          [chartRef1part11.value, Chart11option()],
          [chartRef1part12.value, Chart12option()],
          [chartRef1part13.value, Chart13option()],
          [chartRef1part2.value, Chart2option()],
        ];
        for (let i = 0; i < chartRefs.length; i++) {
          const [chartRef, data] = chartRefs[i];

          const chart = echarts.init(chartRef as HTMLElement);
          let options = {};
          options = data;
          chart.resize();
          setBorder(options, chart, {
            type: 'center',
            middle_width: 80,
            x_extend: 80,
          });
          chart.setOption(options);
          (charts as any).push([chart, options]);
        }
        window.addEventListener('resize', () => {
          for (const chart of charts) {
            (chart[0] as any).resize();
            // console.log(chart, chart[0], chart[1]);
            setBorder(chart[1], chart[0], {
              type: 'center',
              middle_width: 80,
              x_extend: 80,
            });
            (chart[0] as any).setOption(chart[1]);
          }
        });
      }
      var titlefontSize = '16';
      var legend_right = 13;
      var legend_top = 18;
      function Chart11option() {
        var option = {
          title: {
            textStyle: {
              fontWeight: 400,
              fontSize: titlefontSize,
              color: '#ffffff',
            },
            left: 'center',
            top: 18,
            text: '交流输入电压',
          },
          series: [
            {
              type: 'gauge',
              center: ['17%', '65%'],
              radius: '50%',
              startAngle: 200,
              endAngle: -20,
              min: 0,
              max: 300,
              splitNumber: 10,
              itemStyle: {
                color: 'yellow',
              },
              progress: {
                show: true,
                width: 6, //修改bar宽度
              },
              pointer: {
                show: false,
              },
              axisLine: {
                lineStyle: {
                  width: 10, //刻度环
                },
              },
              axisTick: {
                distance: -15,
                splitNumber: 5,
                length: 2,
                lineStyle: {
                  width: 0.5,
                  color: '#fff', //小刻度
                },
              },
              splitLine: {
                distance: -17,
                length: 2,
                lineStyle: {
                  width: 1,
                  color: '#fff', //大刻度
                },
              },
              axisLabel: {
                distance: -5,
                color: '#fff',
                fontSize: 10, //刻度字
              },
              anchor: {
                show: false,
              },
              title: {
                show: false,
              },
              detail: {
                valueAnimation: true,
                width: '60%',
                lineHeight: 20,
                borderRadius: 8,
                offsetCenter: [0, '50%'],
                fontSize: 16, //值大小
                fontWeight: 'bolder',
                color: 'inherit',
                formatter: function () {
                  // Update the formatter function
                  if (datavarr.value[0]) {
                    if (
                      datavarr.value[0].includes('RTDB连接断开') ||
                      datavarr.value[0].includes('无效')
                    ) {
                      return 'A相\n' + datavarr.value[0];
                    } else {
                      return 'A相\n' + datavarrshield.value[0] + datavarr.value[0] + ' V';
                    }
                  }
                },
              },
              data: [
                {
                  value: datavarr.value[0],
                },
              ],
            },
            {
              type: 'gauge',
              center: ['50%', '65%'],
              radius: '50%',
              startAngle: 200,
              endAngle: -20,
              min: 0,
              max: 300,
              splitNumber: 10,
              itemStyle: {
                color: 'lightgreen',
              },
              progress: {
                show: true,
                width: 6, //修改bar宽度
              },
              pointer: {
                show: false,
              },
              axisLine: {
                lineStyle: {
                  width: 10, //刻度环
                },
              },
              axisTick: {
                distance: -15,
                splitNumber: 5,
                length: 2,
                lineStyle: {
                  width: 0.5,
                  color: '#fff', //小刻度
                },
              },
              splitLine: {
                distance: -17,
                length: 2,
                lineStyle: {
                  width: 1,
                  color: '#fff', //大刻度
                },
              },
              axisLabel: {
                distance: -5,
                color: '#fff',
                fontSize: 10, //刻度字
              },
              anchor: {
                show: false,
              },
              title: {
                show: false,
              },
              detail: {
                valueAnimation: true,
                width: '60%',
                lineHeight: 20,
                borderRadius: 8,
                offsetCenter: [0, '50%'],
                fontSize: 16, //值大小
                fontWeight: 'bolder',
                formatter: function () {
                  // Update the formatter function
                  if (datavarr.value[1]) {
                    if (
                      datavarr.value[1].includes('RTDB连接断开') ||
                      datavarr.value[1].includes('无效')
                    ) {
                      return 'B相\n' + datavarr.value[1];
                    } else {
                      return 'B相\n' + datavarrshield.value[1] + datavarr.value[1] + ' V';
                    }
                  }
                },
                color: 'inherit',
              },
              data: [
                {
                  value: datavarr.value[1],
                },
              ],
            },
            {
              type: 'gauge',
              center: ['83%', '65%'],
              radius: '50%',
              startAngle: 200,
              endAngle: -20,
              min: 0,
              max: 300,
              splitNumber: 10,
              itemStyle: {
                color: 'red',
              },
              progress: {
                show: true,
                width: 6, //修改bar宽度
              },
              pointer: {
                show: false,
              },
              axisLine: {
                lineStyle: {
                  width: 10, //刻度环
                },
              },
              axisTick: {
                distance: -15,
                splitNumber: 5,
                length: 2,
                lineStyle: {
                  width: 0.5,
                  color: '#fff', //小刻度
                },
              },
              splitLine: {
                distance: -17,
                length: 2,
                lineStyle: {
                  width: 1,
                  color: '#fff', //大刻度
                },
              },
              axisLabel: {
                distance: -5,
                color: '#fff',
                fontSize: 10, //刻度字
              },
              anchor: {
                show: false,
              },
              title: {
                show: false,
              },
              detail: {
                valueAnimation: true,
                width: '60%',
                lineHeight: 20,
                borderRadius: 8,
                offsetCenter: [0, '50%'],
                fontSize: 16, //值大小
                fontWeight: 'bolder',
                formatter: function () {
                  // Update the formatter function
                  if (datavarr.value[2]) {
                    if (
                      datavarr.value[2].includes('RTDB连接断开') ||
                      datavarr.value[2].includes('无效')
                    ) {
                      return 'C相\n' + datavarr.value[2];
                    } else {
                      return 'C相\n' + datavarrshield.value[2] + datavarr.value[2] + ' V';
                    }
                  }
                },
                color: 'inherit',
              },
              data: [
                {
                  value: datavarr.value[2],
                },
              ],
            },
          ],
        };
        return option;
      }
      function Chart12option() {
        var option = {
          title: {
            textStyle: {
              fontWeight: 400,
              fontSize: titlefontSize,
              color: '#ffffff',
            },
            left: 'center',
            top: 18,
            text: '整流模块输出',
          },
          left: 45,
          top: 5,
          text: '实时告警',
          xAxis: {
            axisLine: {
              show: true,
              lineStyle: {
                color: '#fff',
              },
            },
          },
          yAxis: {
            axisLine: {
              show: true,
              lineStyle: {
                color: '#fff',
              },
            },
          },
          grid: {
            borderWidth: 0,
            top: 50,
            bottom: 40,
            textStyle: {
              color: '#fff',
            },
          },
          series: [
            {
              symbolSize: 20,
              data: datavc.value[0],
              type: 'scatter',
              emphasis: {
                focus: 'series', // 触发交互的模式，这里表示鼠标悬停在散点上时触发
                label: {
                  show: true,
                  color: '#fff',
                  formatter: function (params) {
                    if (
                      params.data[1].includes('RTDB连接断开') ||
                      params.data[1].includes('无效')
                    ) {
                      return params.data[1];
                    } else {
                      return params.data[2] + params.data[1] + 'V';
                    }
                  },
                  position: 'bottom',
                },
              },
            },
            {
              symbolSize: 20,
              data: datavc.value[1],
              type: 'scatter',
              emphasis: {
                focus: 'series', // 触发交互的模式，这里表示鼠标悬停在散点上时触发
                label: {
                  show: true,
                  color: '#fff',
                  formatter: function (params) {
                    if (
                      params.data[1].includes('RTDB连接断开') ||
                      params.data[1].includes('无效')
                    ) {
                      return params.data[1];
                    } else {
                      return params.data[2] + params.data[1] + 'A';
                    }
                  },
                  position: 'bottom',
                },
              },
            },
          ],
        };

        return option;
      }
      function Chart13option() {
        var option = {
          title: {
            textStyle: {
              fontWeight: 400,
              fontSize: titlefontSize,
              color: '#ffffff',
            },
            left: 'center',
            top: 18,
            text: '直流输出',
          },
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'shadow',
            },
            formatter: function (params) {
              var tooltipContent = '';
              var yAxisName = params[0].name; // 纵坐标名称

              tooltipContent += yAxisName + '<br>'; // 换行显示纵坐标名称

              for (var i = 0; i < params.length; i++) {
                var seriesName = params[i].seriesName;
                var valueshield = '';
                var value = params[i].value;
                var unit = '';
                var color = params[i].color;

                for (let j = 0; j < 3; j++) {
                  if (i == 0 && value == datavc2.value[1][j]) {
                    valueshield = datavc2.value[3][j];
                  }
                  if (i == 1 && value == datavc2.value[2][j]) {
                    valueshield = datavc2.value[4][j];
                  }
                }
                if (seriesName === '电流') {
                  unit = ' A';
                } else if (seriesName === '电压') {
                  unit = ' V';
                }

                tooltipContent +=
                  '<span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:' +
                  color +
                  '"></span>';
                if (value.includes('A') || value.includes('V')) {
                  tooltipContent += seriesName + ': ' + valueshield + value + '<br>';
                } else {
                  tooltipContent += seriesName + ': ' + valueshield + value + unit + '<br>';
                }
              }

              return tooltipContent;
            },
          },
          grid: {
            left: '15%',
          },
          toolbox: {
            show: false,
            feature: {
              saveAsImage: {},
            },
          },
          xAxis: {
            type: 'value',
            name: '值',
            axisLabel: {
              formatter: '{value}',
            },
            axisLine: {
              show: true,
              lineStyle: {
                color: '#fff',
              },
            },
          },
          yAxis: {
            type: 'category',
            inverse: true,
            data: datavc2.value[0],
            axisLabel: {
              formatter: function (value) {
                return value;
              },
              margin: 20,
            },
            axisLine: {
              show: true,
              lineStyle: {
                color: '#fff',
              },
            },
          },
          series: [
            {
              name: '电流',
              type: 'bar',
              data: datavc2.value[1],
              label: {
                show: true,
                formatter: function (param) {
                  for (let i = 0; i < datavc2.value[1].length; i++) {
                    if (param.value == datavc2.value[1][i]) {
                      return param.value.includes('A')
                        ? datavc2.value[3][i] + param.value
                        : datavc2.value[3][i] + param.value + ' A';
                    }
                  }
                },
              },
            },
            {
              name: '电压',
              type: 'bar',
              data: datavc2.value[2],
              label: {
                show: true,
                formatter: function (param) {
                  for (let i = 0; i < datavc2.value[2].length; i++) {
                    if (param.value == datavc2.value[2][i]) {
                      return param.value.includes('V')
                        ? datavc2.value[4][i] + param.value
                        : datavc2.value[4][i] + param.value + ' V';
                    }
                  }
                },
              },
            },
          ],
        };
        return option;
      }
      function Chart2option() {
        var option = {
          legend: {
            top: legend_top,
            right: legend_right,
            textStyle: {
              color: '#fff',
              fontSize: '10',
            },
          },
        };
        return option;
      }
      function setBorder(option: any, chart: any, setting: any) {
        setting = setting ? setting : {};
        var type: string = setting.type || 'left';
        // console.log(option, chart, setting);
        var pad: number = setting.pad || 4; // 必须大于小圆点的半径
        var corner: number = setting.corner || 15; // 转角的大小
        var x_extend: number = setting.x_extend || 60; // 粗线的延长 x 轴
        var y_extend: number = setting.y_extend || 30; // 粗线的延长 y 轴

        // title上横线的长度 小于1时按相对比例 大于1时按绝对值
        var split: number = setting.title_width || 0.3;
        var title_width: number = split < 1 ? Math.floor(chart.getWidth() * split) : split;
        var splitm: number = setting.middle_width || 0.125;
        var middle_width: number = splitm < 1 ? Math.floor(chart.getWidth() * splitm) : splitm;

        var width: number = chart.getWidth();
        var height: number = chart.getHeight();
        var half_width: number = Math.floor(chart.getWidth() * 0.5);

        var borderColor: string = setting.borderColor || '#00b9f1';
        function newLine(): any {
          var border1: any = {};
          border1.type = 'polyline';
          border1.info = {};
          border1.style = {
            // 其他不可修改
            stroke: borderColor, // 颜色
            lineWidth: 2, // 宽度
          };
          border1.shape = {};
          return border1;
        }

        function newCircle(): any {
          var border1: any = {};
          border1.type = 'circle';
          border1.info = {};
          border1.style = {
            fill: borderColor,
            lineWidth: 2,
          };
          border1.shape = {};
          return border1;
        }

        let GlobalPath: number[][] = [];
        let lineSplit: number[][] = [];
        let extendControl: number[][] = [];
        if (type == 'center') {
          GlobalPath = [
            [pad, pad + corner],
            [pad + corner, pad],

            [half_width - middle_width - corner, pad],
            [half_width - middle_width, pad],
            [half_width + middle_width, pad],
            [half_width + middle_width + corner, pad],

            [width - (pad + corner), pad],
            [width - pad, pad + corner],
            [width - pad, height - (pad + corner)],
            [width - (pad + corner), height - pad],
            [pad + corner, height - pad],
            [pad, height - (pad + corner)],
            [pad, pad + 2 * corner],
          ];

          // 每个子数组代表的是
          // 开始点的index 结束点的index。取自GlobalPath
          lineSplit = [
            [0, 2],
            [6, 8],
            [8, 10],
            [10, 12],
          ];
          // 每个子数组代表的是
          // 开始点的x延伸，y延伸，结束点的x延伸，y延伸
          extendControl = [
            [0, 1, 1, 0],
            [-1, 0, 0, 1],
            [0, -1, -1, 0],
            [1, 0, 0, -1],
          ];
        } else if (type == 'right') {
          GlobalPath = [
            [pad, pad + 2 * corner],
            [pad + corner, pad + corner],
            [width - title_width, pad + corner],
            [width - title_width + corner, pad],

            [width - (pad + corner), pad],
            [width - pad, pad + corner],

            [width - pad, height - (pad + corner)],
            [width - (pad + corner), height - pad],

            [pad + corner, height - pad],
            [pad, height - (pad + corner)],

            [pad, pad + 2 * corner],
          ];
          lineSplit = [
            [0, 2],
            [2, 6],
            [6, 8],
            [8, 10],
          ];
          extendControl = [
            [0, 1, 1, 0],
            [-1, 0, 0, 1],
            [0, -1, -1, 0],
            [1, 0, 0, -1],
          ];
        } else {
          GlobalPath = [
            [pad, pad + corner],
            [pad + corner, pad],
            [title_width, pad],
            [title_width + corner, pad + corner],

            [width - (pad + corner), pad + corner],
            [width - pad, pad + corner + corner],

            [width - pad, height - (pad + corner)],
            [width - (pad + corner), height - pad],

            [pad + corner, height - pad],
            [pad, height - (pad + corner)],

            [pad, pad + corner],
          ];
          lineSplit = [
            [0, 4],
            [4, 6],
            [6, 8],
            [8, 10],
          ];
          extendControl = [
            [0, 1, 1, 0],
            [-1, 0, 0, 1],
            [0, -1, -1, 0],
            [1, 0, 0, -1],
          ];
        }

        var group: any[] = [];

        var border = newLine();
        border.style.lineWidth = 0.5;
        border.shape.points = GlobalPath;
        group.push(border);

        function lineAndCircle() {
          lineSplit.map(function (value: number[], index: number) {
            // 分段的点
            var line = GlobalPath.slice(value[0], value[1]);
            // 控制边的延长
            var control = extendControl[index];

            var start = line[0];
            var end = line[line.length - 1];
            var start_extend = [start[0] + x_extend * control[0], start[1] + y_extend * control[1]];
            var end_extend = [end[0] + x_extend * control[2], end[1] + y_extend * control[3]];

            line.push(end_extend);
            line.unshift(start_extend);

            var border1 = newLine();
            border1.shape.points = line;
            group.push(border1);

            var c0 = newCircle();
            c0.shape = { cx: start_extend[0], cy: start_extend[1], r: 3 };
            group.push(c0);

            var c1 = newCircle();
            c1.shape = { cx: end_extend[0], cy: end_extend[1], r: 3 };
            group.push(c1);
          });
        }
        lineAndCircle();
        option.graphic = group;
      }
      watchEffect(() => {
        const svgElement = svgRef.value;
        if (svgElement) {
          const elements = [
            ['ac1a1', 'none'],
            ['ac1a2', 'none'],
            ['ac1a3', 'none'],
            ['ac1b1', 'none'],
            ['ac1b2', 'none'],
            ['ac1b3', 'none'],
            ['ac1c1', 'none'],
            ['ac1c2', 'none'],
            ['ac1c3', 'none'],
            ['ac2a1', 'none'],
            ['ac2a2', 'none'],
            ['ac2a3', 'none'],
            ['ac2b1', 'none'],
            ['ac2b2', 'none'],
            ['ac2b3', 'none'],
            ['ac2c1', 'none'],
            ['ac2c2', 'none'],
            ['ac2c3', 'none'],
            ['acrect', 'none'],
          ];
          const outputElements = [
            ['acouta1', 'block'],
            ['acouta2', 'block'],
            ['acoutb1', 'block'],
            ['acoutb2', 'block'],
            ['acoutc1', 'block'],
            ['acoutc2', 'block'],
          ];
          if (numInputs.value === 1) {
            for (const [id, display] of elements) {
              (svgElement as any).getElementById(id).setAttribute('display', display);
            }
            for (const [id, display] of outputElements) {
              (svgElement as any).getElementById(id).setAttribute('display', display);
            }
          } else if (numInputs.value === 2) {
            for (const [id] of elements) {
              (svgElement as any).getElementById(id).setAttribute('display', 'block');
            }
            for (const [id] of outputElements) {
              (svgElement as any).getElementById(id)?.setAttribute('display', 'none');
            }
          } else if (numInputs.value === 3) {
            for (const [id] of elements) {
              (svgElement as any).getElementById(id).setAttribute('display', 'block');
            }
            for (const [id, display] of outputElements) {
              (svgElement as any).getElementById(id).setAttribute('display', display);
            }
          }
        }
      });
      const Modulexpos = ref(25);
      const ModuleyposSpacing = ref(8.5);
      const Moduleypos = (i) => {
        ModuleyposSpacing.value = 93.5 / (numModules.value - 1);
        return 3.25 + (i - 1) * ModuleyposSpacing.value;
      };
      const computedNumModules = computed(() => {
        return numModules.value;
      });
      const DCscreenxpos = ref(52);
      const DCscreenyposSpacing = ref(17);
      const DCscreenypos = (i) => {
        return 10.5 + (i - 1) * DCscreenyposSpacing.value;
      };
      const computedNumDCscreens = computed(() => {
        return numDCscreens.value;
      });

      return {
        Modulexpos,
        Moduleypos,
        numModules: computedNumModules,
        DCscreenxpos,
        DCscreenypos,
        numDCscreens: computedNumDCscreens,
        ac1_input_a,
        ac1_input_b,
        ac1_input_c,
        ac2_input_a,
        ac2_input_b,
        ac2_input_c,
        ac3_input_a,
        ac3_input_b,
        ac3_input_c,
        datathree,
        outputvoltage,
        outputcurrent,
        outputvoltagej,
        outputcurrentj,
        outputvoltageshield,
        outputcurrentshield,
        batteryvoltage,
        batterycurrent,
        packvoltage,
        protocoltitle,
        protocolvalue,
        svgRef,
        chartRef1part11,
        chartRef1part12,
        chartRef1part13,
        chartRef1part2,
        numInputs,
      };
    },
  });
</script>
<style scoped></style>
