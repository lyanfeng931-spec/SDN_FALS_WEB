<template>
  <div class="containerdiv">
    <div class="part1div">
      <div style="height: 4%; margin-left: 5%"></div>
      <div class="part1topdiv">
        <div class="part1topechart1">
          <div style="width: 100%; height: 100%; text-align: center">
            <div ref="chartRef1mainsinput1" style="width: 100%; height: 80%"></div>
            <div class="titlediv">市电输入I</div>
          </div>
        </div>
        <div class="part1topechart2">
          <div style="width: 100%; height: 100%; text-align: center">
            <div ref="chartRef1mainsinput2" style="width: 100%; height: 80%"></div>
            <div class="titlediv">市电输入II</div>
          </div>
        </div>
      </div>
      <div style="height: 8%; margin-left: 5%"></div>
      <div class="part1middlediv">
        <div class="part1middleechart1">
          <div style="width: 100%; height: 100%; text-align: center">
            <div ref="chartRef1outputvoltage1" style="width: 100%; height: 80%"></div>
            <div class="titlediv">输出电压I</div>
          </div>
        </div>
        <div class="part1middleechart2">
          <div style="width: 100%; height: 100%; text-align: center">
            <div ref="chartRef1outputvoltage2" style="width: 100%; height: 80%"></div>
            <div class="titlediv">输出电流I</div>
          </div>
        </div>
      </div>
      <div style="height: 8%; margin-left: 5%"></div>
      <div class="part1bottomdiv">
        <div class="part1bottomcurrent1">
          <div style="width: 100%; height: 100%">
            <div class="bottomdiv">
              <span class="bottomspantitle">电池电流I</span><br />
              <span class="bottomspanvalue">{{ battery1current1 }}</span>
            </div>
          </div>
        </div>
        <div class="part1bottomcurrent2">
          <div style="width: 100%; height: 100%">
            <div class="bottomdiv">
              <span class="bottomspantitle">电池电流II</span><br />
              <span class="bottomspanvalue">{{ battery1current2 }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="part2div">
      <div style="width: 100%; height: 100%">
        <div style="height: 5%"></div>
        <svg
          id="dualATS"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 750 800"
          style="width: 100%; height: 90%; background-color: rgb(32, 39, 49)"
        >
          <!-- NOTE 背景颜色 rgb(32, 39, 49)，元素颜色 RGB(0,191,10),页面元素考虑都使用这两种配色-->
          <!-- TODO 此图的显示样式没有回路概念，注重电压转换链路，后续改进可考虑回路的方式动态显示电流，考虑有无必要 -->
          <!-- FIXME 图中未标识途中主要元素名称，如交流配电、ATS、 高频电源、蓄电池组、直流分配和负载,综合考虑图的空间，考虑暂不加-->

          <defs>
            <!-- 水平常开开关图-->
            <!-- <g id="my-switch-ho">
              <circle cx="0.5%" cy="0" r="4" />
              <circle cx="2.5%" cy="0" r="4" />
              <line x1="0.5%" y1="-0.5%" x2="2.4%" y2="-1.2%" />
            </g> -->
            <!-- 水平常闭开关图-->
            <!-- <g id="my-switch-hc">
              <circle cx="0.5%" cy="0" r="4" />
              <circle cx="2.5%" cy="0" r="4" />
              <line x1="0.5%" y1="-0.5%" x2="2.5%" y2="-0.5%" />
            </g> -->
            <!-- 垂直常闭开关图-->
            <!-- <g id="my-switch-vc">
              <circle cx="0" cy="0.5%" r="4" />
              <circle cx="0" cy="2.5%" r="4" />
              <line x1="0" y1="1%" x2="0" y2="2%" />
            </g> -->
            <!-- 垂直常开开关图-->
            <g id="my-switch-vo">
              <circle cx="0" cy="0.5%" r="4" />
              <circle cx="0" cy="3.5%" r="4" />
              <line x1="-1.2%" y1="0.6%" x2="-0.5%" y2="3.5%" />
            </g>
            <g id="ats">
              <rect x="0" y="0" width="12%" height="11%" />
              <line x1="3%" y1="0" x2="3%" y2="5%" />
              <line x1="9%" y1="0" x2="9%" y2="5%" />
              <circle cx="9%" cy="5.5%" r="4" />
              <line x1="9%" y1="6%" x2="6%" y2="11%" />
            </g>
            <g id="rectifier">
              <rect x="0" y="0" width="12%" height="15%" />
              <line x1="12%" y1="0" x2="0" y2="15%" />
              <line x1="6%" y1="11%" x2="10%" y2="11%" />
              <path
                id="rectifierpath"
                d="M 15 30 C 25 -10, 40 60, 50 20 "
                stroke="rgb(0,191,10)"
                fill="none"
                stroke-width="5"
              />
            </g>
            <g id="load">
              <rect x="0" y="0" width="14%" height="8%" />
              <line x1="0" y1="0" x2="14%" y2="8%" />
            </g>
            <g id="battery1" stroke-width="4">
              <line x1="0" y1="0.5%" x2="0" y2="2.5%" />
              <line x1="1%" y1="0" x2="1%" y2="3%" />
              <line x1="1%" y1="1.5%" x2="3%" y2="1.5%" stroke-dasharray="1 1" />
              <line x1="3%" y1="0.5%" x2="3%" y2="2.5%" />
              <line x1="4%" y1="0%" x2="4%" y2="3%" />
            </g>
            <g id="battery2" stroke-width="4">
              <line x1="0" y1="0" x2="0" y2="3%" />
              <line x1="1%" y1="0.5%" x2="1%" y2="2.5%" />
              <line x1="1%" y1="1.5%" x2="3%" y2="1.5%" stroke-dasharray="1 1" />
              <line x1="3%" y1="0" x2="3%" y2="3%" />
              <line x1="4%" y1="0.5%" x2="4%" y2="2.5%" />
            </g>
            <g id="lightningprotection1" stroke-width="4">
              <line x1="-10%" y1="-0.5%" x2="-10%" y2="0.5%" />
              <line x1="-9%" y1="-0.8%" x2="-9%" y2="0.8%" />
              <line x1="-8%" y1="-1.1%" x2="-8%" y2="1.1%" />
              <line x1="-8%" y1="0" x2="-5%" y2="0" />
              <rect x="-5%" y="-0.8%" width="3.5%" height="1.6%" class="fillrect" />
              <line x1="-1.5%" y1="0" x2="0" y2="0" />
            </g>
            <g id="lightningprotection2" stroke-width="4">
              <line x1="10%" y1="-0.5%" x2="10%" y2="0.5%" />
              <line x1="9%" y1="-0.8%" x2="9%" y2="0.8%" />
              <line x1="8%" y1="-1.1%" x2="8%" y2="1.1%" />
              <line x1="8%" y1="0" x2="5%" y2="0" />
              <rect x="1.5%" y="-0.8%" width="3.5%" height="1.6%" class="fillrect" />
              <line x1="1.5%" y1="0" x2="0" y2="0" />
            </g>
          </defs>
          <rect class="blackline" x="4%" y="3%" width="93.5%" height="36%" fill="none" />

          <line x1="44%" y1="2%" x2="44%" y2="8%" />
          <text class="titletext" x="35%" y="2%">交流母线 I</text>
          <path
            id="path1"
            d="M 420 16 L 420 54 A 5 5 0 0 1 420 74 L 420 88"
            fill="none"
            stroke="rgb(0,191,10)"
            stroke-width="5"
          />
          <text class="titletext" x="56.5%" y="2%">交流母线 II</text>

          <line x1="30%" y1="8%" x2="44%" y2="8%" />
          <line x1="44%" y1="8%" x2="70%" y2="8%" />
          <line x1="36%" y1="11%" x2="56%" y2="11%" />
          <line x1="56%" y1="11%" x2="64%" y2="11%" />

          <line x1="30%" y1="8%" x2="30%" y2="15%" />
          <use href="#my-switch-vo" x="30%" y="15%" />
          <line x1="30%" y1="19%" x2="30%" y2="21%" />

          <line x1="36%" y1="11%" x2="36%" y2="15%" />
          <use href="#my-switch-vo" x="36%" y="15%" />
          <line x1="36%" y1="19%" x2="36%" y2="21%" />

          <line x1="64%" y1="11%" x2="64%" y2="15%" />
          <use href="#my-switch-vo" x="64%" y="15%" />
          <line x1="64%" y1="19%" x2="64%" y2="21%" />

          <line x1="70%" y1="8%" x2="70%" y2="15%" />
          <use href="#my-switch-vo" x="70%" y="15%" />
          <line x1="70%" y1="19%" x2="70%" y2="21%" />

          <use href="#ats" x="27%" y="21%" />
          <line x1="33%" y1="32%" x2="33%" y2="34%" />
          <use href="#my-switch-vo" x="33%" y="34%" />
          <line x1="33%" y1="38%" x2="33%" y2="43%" />
          <use href="#my-switch-vo" x="33%" y="43%" />
          <line x1="33%" y1="47%" x2="33%" y2="52%" />

          <use href="#ats" x="61%" y="21%" />
          <line x1="67%" y1="32%" x2="67%" y2="34%" />
          <use href="#my-switch-vo" x="67%" y="34%" />
          <line x1="67%" y1="38%" x2="67%" y2="43%" />
          <use href="#my-switch-vo" x="67%" y="43%" />
          <line x1="67%" y1="47%" x2="67%" y2="52%" />

          <use href="#lightningprotection1" x="33%" y="49%" />
          <use href="#lightningprotection2" x="67%" y="49%" />

          <use href="#rectifier" x="27%" y="52%" />
          <use href="#rectifier" x="61%" y="52%" />

          <line x1="36%" y1="67%" x2="36%" y2="83%" />
          <line x1="64%" y1="67%" x2="64%" y2="83%" />

          <line x1="30%" y1="67%" x2="30%" y2="76%" />
          <line x1="12%" y1="76%" x2="30%" y2="76%" />

          <line x1="33%" y1="67%" x2="33%" y2="80%" />
          <line x1="12%" y1="80%" x2="33%" y2="80%" />

          <line x1="67%" y1="67%" x2="67%" y2="80%" />
          <line x1="67%" y1="80%" x2="88%" y2="80%" />

          <line x1="70%" y1="67%" x2="70%" y2="76%" />
          <line x1="70%" y1="76%" x2="88%" y2="76%" />

          <use href="#battery1" x="8%" y="74.5%" />
          <use href="#battery1" x="8%" y="78.5%" />
          <use href="#battery2" x="88%" y="74.5%" />
          <use href="#battery2" x="88%" y="78.5%" />

          <line x1="20%" y1="83%" x2="44%" y2="83%" />
          <line x1="56%" y1="83%" x2="80%" y2="83%" />

          <line x1="30%" y1="83%" x2="30%" y2="91%" />
          <line x1="38%" y1="83%" x2="38%" y2="89%" />
          <line x1="38%" y1="89%" x2="66%" y2="89%" />
          <line x1="66%" y1="89%" x2="66%" y2="91%" />

          <line x1="62%" y1="83%" x2="62%" y2="86%" />
          <path
            id="path2"
            d="M 255 688 L 275 688 A 5 5 0 0 1 295 688 L 465 688"
            fill="none"
            stroke="rgb(0,191,10)"
            stroke-width="5"
          />
          <line x1="34%" y1="86%" x2="34%" y2="91%" />
          <line x1="70%" y1="83%" x2="70%" y2="91%" />

          <use href="#load" x="27%" y="91%" />
          <use href="#load" x="59%" y="91%" />

          <!-- NOTE 采集量值部分，此部分开发过程中用来标定量号显示量值 -->
          <text id="ac1_input_a" x="5%" y="5%" visibility="hidden">A相电压：</text>
          <text id="交流屏 交流输入1路 A相电压" x="15%" y="5%" visibility="hidden"></text>
          <text id="ac1_input_b" x="5%" y="7%" visibility="hidden">B相电压：</text>
          <text id="交流屏 交流输入1路 B相电压" x="15%" y="7%" visibility="hidden"></text>
          <text id="ac1_input_c" x="5%" y="9%" visibility="hidden">C相电压：</text>
          <text id="交流屏 交流输入1路 C相电压" x="15%" y="9%" visibility="hidden"></text>

          <text id="ac2_input_a" x="75%" y="5%" visibility="hidden">A相电压：</text>
          <text id="交流屏 交流输入2路 A相电压" x="85%" y="5%" visibility="hidden"></text>
          <text id="ac2_input_b" x="75%" y="7%" visibility="hidden">B相电压：</text>
          <text id="交流屏 交流输入2路 B相电压" x="85%" y="7%" visibility="hidden"></text>
          <text id="ac2_input_c" x="75%" y="9%" visibility="hidden">C相电压：</text>
          <text id="交流屏 交流输入2路 C相电压" x="85%" y="9%" visibility="hidden"></text>

          <text id="ac1switch1_input_a" x="5%" y="21%">A相电压：</text>
          <text id="交流屏 ATS1 交流输入1路 A相电压" x="15%" y="21%"></text>
          <text id="ac1switch1_input_b" x="5%" y="23%">B相电压：</text>
          <text id="交流屏 ATS1 交流输入1路 B相电压" x="15%" y="23%"></text>
          <text id="ac1switch1_input_c" x="5%" y="25%">C相电压：</text>
          <text id="交流屏 ATS1 交流输入1路 C相电压" x="15%" y="25%"></text>

          <text id="ac1switch2_input_a" x="5%" y="28%">A相电压：</text>
          <text id="交流屏 ATS1 交流输入2路 A相电压" x="15%" y="28%"></text>
          <text id="ac1switch2_input_b" x="5%" y="30%">B相电压：</text>
          <text id="交流屏 ATS1 交流输入2路 B相电压" x="15%" y="30%"></text>
          <text id="ac1switch2_input_c" x="5%" y="32%">C相电压：</text>
          <text id="交流屏 ATS1 交流输入2路 C相电压" x="15%" y="32%"></text>

          <text id="ac2switch1_input_a" x="75%" y="21%">A相电压：</text>
          <text id="交流屏 ATS2 交流输入1路 A相电压" x="85%" y="21%"></text>
          <text id="ac2switch1_input_b" x="75%" y="23%">B相电压：</text>
          <text id="交流屏 ATS2 交流输入1路 B相电压" x="85%" y="23%"></text>
          <text id="ac2switch1_input_c" x="75%" y="25%">C相电压：</text>
          <text id="交流屏 ATS2 交流输入1路 C相电压" x="85%" y="25%"></text>

          <text id="ac2switch2_input_a" x="75%" y="28%">A相电压：</text>
          <text id="交流屏 ATS2 交流输入2路 A相电压" x="85%" y="28%"></text>
          <text id="ac2switch2_input_b" x="75%" y="30%">B相电压：</text>
          <text id="交流屏 ATS2 交流输入2路 B相电压" x="85%" y="30%"></text>
          <text id="ac2switch2_input_c" x="75%" y="32%">C相电压：</text>
          <text id="交流屏 ATS2 交流输入2路 C相电压" x="85%" y="32%"></text>

          <text id="rectac1_input_a" x="5%" y="56%">A相电压：</text>
          <text id="整流屏1 交流输入 A相电压" x="15%" y="56%"></text>
          <text id="rectac1_input_b" x="5%" y="58%">B相电压：</text>
          <text id="整流屏1 交流输入 B相电压" x="15%" y="58%"></text>
          <text id="rectac1_input_c" x="5%" y="60%">C相电压：</text>
          <text id="整流屏1 交流输入 C相电压" x="15%" y="60%"></text>

          <text id="rectac2_input_a" x="75%" y="56%">A相电压：</text>
          <text id="整流屏2 交流输入 A相电压" x="85%" y="56%"></text>
          <text id="rectac2_input_b" x="75%" y="58%">B相电压：</text>
          <text id="整流屏2 交流输入 B相电压" x="85%" y="58%"></text>
          <text id="rectac2_input_c" x="75%" y="60%">C相电压：</text>
          <text id="整流屏2 交流输入 C相电压" x="85%" y="60%"></text>

          <text id="mdc1_output_v" x="5%" y="52%" visibility="hidden">母线电压：</text>
          <text id="整流屏1 直流输出电压" x="15%" y="52%" visibility="hidden"></text>
          <text id="mdc1_output_a" x="5%" y="54%" visibility="hidden">母线电流：</text>
          <text id="整流屏1 负载电流" x="15%" y="54%" visibility="hidden"></text>

          <text id="mdc2_output_v" x="75%" y="52%" visibility="hidden">母线电压：</text>
          <text id="整流屏2 直流输出电压" x="85%" y="52%" visibility="hidden"></text>
          <text id="mdc2_output_a" x="75%" y="54%" visibility="hidden">母线电流：</text>
          <text id="整流屏2 负载电流" x="85%" y="54%" visibility="hidden"></text>

          <text id="p1_b1_a" x="5%" y="73%" visibility="hidden">电池电流I：</text>
          <text id="整流屏1 蓄电池组1电流" x="15%" y="73%" visibility="hidden"></text>
          <text id="p1_b2_a" x="5%" y="75%" visibility="hidden">电池电流II：</text>
          <text id="整流屏1 蓄电池组2电流" x="15%" y="75%" visibility="hidden"></text>

          <text id="p2_b1_a" x="75%" y="73%" visibility="hidden">电池电流I：</text>
          <text id="整流屏2 蓄电池组1电流" x="85%" y="73%" visibility="hidden"></text>
          <text id="p2_b2_a" x="75%" y="75%" visibility="hidden">电池电流II：</text>
          <text id="整流屏2 蓄电池组2电流" x="85%" y="75%" visibility="hidden"></text>
          <!-- 线径、容量等capacity -->
          <text x="43.5%" y="5%" text-anchor="end">{{ capacityname[0] }}</text>
          <text x="56.5%" y="5%">{{ capacityname[1] }}</text>

          <text x="29.5%" y="14%" text-anchor="end">{{ capacityname[2] }}</text>
          <text x="36.5%" y="14%">{{ capacityname[3] }}</text>
          <text x="63.5%" y="14%" text-anchor="end">{{ capacityname[4] }}</text>
          <text x="70.5%" y="14%">{{ capacityname[5] }}</text>
          <text x="28.5%" y="17%" text-anchor="end">{{ capacityname[6] }}</text>
          <text x="36.5%" y="17%">{{ capacityname[7] }}</text>
          <text x="62.5%" y="17%" text-anchor="end">{{ capacityname[8] }}</text>
          <text x="70.5%" y="17%">{{ capacityname[9] }}</text>

          <text x="31.5%" y="36%" text-anchor="end">{{ capacityname[10] }}</text>
          <text x="67.5%" y="36%">{{ capacityname[11] }}</text>

          <text x="32.5%" y="42%" text-anchor="end">{{ capacityname[12] }}</text>
          <text x="67.5%" y="42%">{{ capacityname[13] }}</text>

          <text x="31.5%" y="45%" text-anchor="end">{{ capacityname[14] }}</text>
          <text x="67.5%" y="45%">{{ capacityname[15] }}</text>

          <text x="29.5%" y="75%" text-anchor="end">{{ capacityname[17] }}</text>
          <text x="32.5%" y="79%" text-anchor="end">{{ capacityname[18] }}</text>
          <text x="36.5%" y="75%">{{ capacityname[16] }}</text>
          <text x="63.5%" y="75%" text-anchor="end">{{ capacityname[19] }}</text>
          <text x="67.5%" y="79%">{{ capacityname[21] }}</text>
          <text x="70.5%" y="75%">{{ capacityname[20] }}</text>

          <rect class="fillrect" x="29%" y="69%" width="2%" height="4%" />
          <text class="textblacktb" x="30%" y="69.25%">
            <tspan dy="1em">{{ capacityname[23] }}</tspan>
          </text>
          <rect class="fillrect" x="32%" y="69%" width="2%" height="4%" />
          <text class="textblacktb" x="33%" y="69.25%">
            <tspan dy="1em">{{ capacityname[24] }}</tspan>
          </text>
          <rect class="fillrect" x="35%" y="69%" width="2%" height="4%" />
          <text class="textblacktb" x="36%" y="69.25%">
            <tspan dy="1em">{{ capacityname[22] }}</tspan>
          </text>
          <rect class="fillrect" x="63%" y="69%" width="2%" height="4%" />
          <text class="textblacktb" x="64%" y="69.25%">
            <tspan dy="1em">{{ capacityname[25] }}</tspan>
          </text>
          <rect class="fillrect" x="66%" y="69%" width="2%" height="4%" />
          <text class="textblacktb" x="67%" y="69.25%">
            <tspan dy="1em">{{ capacityname[27] }}</tspan>
          </text>
          <rect class="fillrect" x="69%" y="69%" width="2%" height="4%" />
          <text class="textblacktb" x="70%" y="69.25%">
            <tspan dy="1em">{{ capacityname[26] }}</tspan>
          </text>
          <rect class="fillrect" x="15%" y="75%" width="4%" height="2%" />
          <text class="textblack" x="17%" y="76.5%">{{ capacityname[28] }}</text>
          <rect class="fillrect" x="15%" y="79%" width="4%" height="2%" />
          <text class="textblack" x="17%" y="80.5%">{{ capacityname[29] }}</text>
          <rect class="fillrect" x="81%" y="75%" width="4%" height="2%" />
          <text class="textblack" x="83%" y="76.5%">{{ capacityname[30] }}</text>
          <rect class="fillrect" x="81%" y="79%" width="4%" height="2%" />
          <text class="textblack" x="83%" y="80.5%">{{ capacityname[31] }}</text>
        </svg>
      </div>
    </div>
    <div class="part3div">
      <div style="height: 4%"></div>
      <div class="part3topdiv">
        <div class="part3topechart1">
          <div style="width: 100%; height: 100%; text-align: center">
            <div ref="chartRef2mainsinput1" style="width: 100%; height: 80%"></div>
            <div class="titlediv">空调输入I</div>
          </div>
        </div>
        <div class="part3topechart2">
          <div style="width: 100%; height: 100%; text-align: center">
            <div ref="chartRef2mainsinput2" style="width: 100%; height: 80%"></div>
            <div class="titlediv">空调输入II</div>
          </div>
        </div>
      </div>
      <div style="height: 8%"></div>
      <div class="part3middlediv">
        <div class="part3middleechart1">
          <div style="width: 100%; height: 100%; text-align: center">
            <div ref="chartRef2outputvoltage1" style="width: 100%; height: 80%"></div>
            <div class="titlediv">输出电压II</div>
          </div>
        </div>
        <div class="part3middleechart2">
          <div style="width: 100%; height: 100%; text-align: center">
            <div ref="chartRef2outputvoltage2" style="width: 100%; height: 80%"></div>
            <div class="titlediv">输出电流II</div>
          </div>
        </div>
      </div>
      <div style="height: 8%"></div>
      <div class="part3bottomdiv">
        <div class="part3bottomcurrent1">
          <div style="width: 100%; height: 100%">
            <div class="bottomdiv">
              <span class="bottomspantitle">电池电流I</span><br />
              <span class="bottomspanvalue">{{ battery2current1 }}</span>
            </div>
          </div>
        </div>
        <div class="part3bottomcurrent2">
          <div style="width: 100%; height: 100%">
            <div class="bottomdiv">
              <span class="bottomspantitle">电池电流II</span><br />
              <span class="bottomspanvalue">{{ battery2current2 }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import 'echarts-liquidfill';
  import * as echarts from 'echarts';
  export default defineComponent({
    mounted() {
      this.updateSvg();
      const svg = document.querySelector('#dualATS');
      const observer = new ResizeObserver(() => {
        this.updateSvg();
      });
      observer.observe(svg as any);

      const mainsinputData1 = ref();
      const mainsinputData2 = ref();
      const mainsinputData3 = ref();
      const mainsinputshieldData1 = ref();
      const mainsinputshieldData2 = ref();
      const mainsinputshieldData3 = ref();
      const mainsinputData = ref();
      const vcData = ref();
      const vcshieldData = ref();
      const charts = [];

      const SjKeysl = SjKey();
      SjKeysl.$onAction(({ name, args }) => {
        if (name == 'setdualATSdata' && args.length == 1) {
          setTimeout(() => {
            let dualATSdata = SjKeysl.getdualATSdata as any;
            mainsinputData1.value = ['--', '--', '--', '--'];
            mainsinputData2.value = ['--', '--', '--', '--'];
            mainsinputData3.value = ['--', '--', '--', '--'];
            vcData.value = ['--', '--', '--', '--'];
            mainsinputshieldData1.value = ['', '', '', ''];
            mainsinputshieldData2.value = ['', '', '', ''];
            mainsinputshieldData3.value = ['', '', '', ''];
            vcshieldData.value = ['', '', '', ''];
            // console.log(dualATSdata);

            const idMappings1 = [
              ['交流屏', 'ATS1', '交流输入1路', 'A相电压', '交流屏 ATS1 交流输入1路 A相电压'],
              ['交流屏', 'ATS1', '交流输入1路', 'B相电压', '交流屏 ATS1 交流输入1路 B相电压'],
              ['交流屏', 'ATS1', '交流输入1路', 'C相电压', '交流屏 ATS1 交流输入1路 C相电压'],
              ['交流屏', 'ATS1', '交流输入2路', 'A相电压', '交流屏 ATS1 交流输入2路 A相电压'],
              ['交流屏', 'ATS1', '交流输入2路', 'B相电压', '交流屏 ATS1 交流输入2路 B相电压'],
              ['交流屏', 'ATS1', '交流输入2路', 'C相电压', '交流屏 ATS1 交流输入2路 C相电压'],
              ['交流屏', 'ATS2', '交流输入1路', 'A相电压', '交流屏 ATS2 交流输入1路 A相电压'],
              ['交流屏', 'ATS2', '交流输入1路', 'B相电压', '交流屏 ATS2 交流输入1路 B相电压'],
              ['交流屏', 'ATS2', '交流输入1路', 'C相电压', '交流屏 ATS2 交流输入1路 C相电压'],
              ['交流屏', 'ATS2', '交流输入2路', 'A相电压', '交流屏 ATS2 交流输入2路 A相电压'],
              ['交流屏', 'ATS2', '交流输入2路', 'B相电压', '交流屏 ATS2 交流输入2路 B相电压'],
              ['交流屏', 'ATS2', '交流输入2路', 'C相电压', '交流屏 ATS2 交流输入2路 C相电压'],
            ];
            const idMappings2 = [
              ['整流屏1', '交流输入', 'A相电压', '整流屏1 交流输入 A相电压'],
              ['整流屏1', '交流输入', 'B相电压', '整流屏1 交流输入 B相电压'],
              ['整流屏1', '交流输入', 'C相电压', '整流屏1 交流输入 C相电压'],
              ['整流屏2', '交流输入', 'A相电压', '整流屏2 交流输入 A相电压'],
              ['整流屏2', '交流输入', 'B相电压', '整流屏2 交流输入 B相电压'],
              ['整流屏2', '交流输入', 'C相电压', '整流屏2 交流输入 C相电压'],
            ];
            const nodeIndexMap1 = [
              [
                '交流屏',
                '交流输入1路',
                'A相电压',
                'ATS',
                0,
                mainsinputData1.value,
                mainsinputshieldData1.value,
              ],
              [
                '交流屏',
                '交流输入1路',
                'B相电压',
                'ATS',
                0,
                mainsinputData2.value,
                mainsinputshieldData2.value,
              ],
              [
                '交流屏',
                '交流输入1路',
                'C相电压',
                'ATS',
                0,
                mainsinputData3.value,
                mainsinputshieldData3.value,
              ],
              [
                '交流屏',
                '交流输入2路',
                'A相电压',
                'ATS',
                1,
                mainsinputData1.value,
                mainsinputshieldData1.value,
              ],
              [
                '交流屏',
                '交流输入2路',
                'B相电压',
                'ATS',
                1,
                mainsinputData2.value,
                mainsinputshieldData2.value,
              ],
              [
                '交流屏',
                '交流输入2路',
                'C相电压',
                'ATS',
                1,
                mainsinputData3.value,
                mainsinputshieldData3.value,
              ],
            ];
            const nodeIndexMap2 = [
              [
                '空调交流屏',
                '1路输入',
                'A相电压',
                2,
                mainsinputData1.value,
                mainsinputshieldData1.value,
              ],
              [
                '空调交流屏',
                '1路输入',
                'B相电压',
                2,
                mainsinputData2.value,
                mainsinputshieldData2.value,
              ],
              [
                '空调交流屏',
                '1路输入',
                'C相电压',
                2,
                mainsinputData3.value,
                mainsinputshieldData3.value,
              ],
              [
                '空调交流屏',
                '2路输入',
                'A相电压',
                3,
                mainsinputData1.value,
                mainsinputshieldData1.value,
              ],
              [
                '空调交流屏',
                '2路输入',
                'B相电压',
                3,
                mainsinputData2.value,
                mainsinputshieldData2.value,
              ],
              [
                '空调交流屏',
                '2路输入',
                'C相电压',
                3,
                mainsinputData3.value,
                mainsinputshieldData3.value,
              ],
            ];
            const vcMappings = [
              ['整流屏1', '直流输出电压', 0],
              ['整流屏1', '负载电流', 1],
              ['整流屏2', '直流输出电压', 2],
              ['整流屏2', '负载电流', 3],
            ];
            for (const { NodesName, NodesValue } of dualATSdata) {
              const element = document.getElementById(NodesName);
              if (element) {
                element.textContent = NodesValue;
              }

              for (const [keyword1, keyword2, keyword3, keyword4, name] of idMappings1) {
                if (
                  (NodesName as any).includes(keyword1) &&
                  (NodesName as any).includes(keyword2) &&
                  (NodesName as any).includes(keyword3) &&
                  (NodesName as any).includes(keyword4)
                ) {
                  (document.getElementById(name) as any).textContent = NodesValue;
                  break;
                }
              }
              for (const [keyword1, keyword2, keyword3, name] of idMappings2) {
                if (
                  (NodesName as any).includes(keyword1) &&
                  (NodesName as any).includes(keyword2) &&
                  (NodesName as any).includes(keyword3)
                ) {
                  (document.getElementById(name) as any).textContent = NodesValue;
                  break;
                }
              }

              for (const [
                keyword1,
                keyword2,
                keyword3,
                keyword4,
                index,
                data,
                shielddata,
              ] of nodeIndexMap1) {
                if (
                  (NodesName as any).includes(keyword1) &&
                  (NodesName as any).includes(keyword2) &&
                  (NodesName as any).includes(keyword3) &&
                  !(NodesName as any).includes(keyword4)
                ) {
                  const numericPart = NodesValue.match(/[0-9.]+/);
                  data[index] = numericPart ? numericPart[0] : NodesValue;
                  shielddata[index] = NodesValue.includes('◆') ? '◆' : '';
                  // console.log(data[index]);
                  break;
                }
              }
              for (const [keyword1, keyword2, keyword3, index, data, shielddata] of nodeIndexMap2) {
                if (
                  (NodesName as any).includes(keyword1) &&
                  (NodesName as any).includes(keyword2) &&
                  (NodesName as any).includes(keyword3)
                ) {
                  const numericPart = NodesValue.match(/[0-9.]+/);
                  data[index] = numericPart ? numericPart[0] : NodesValue;
                  shielddata[index] = NodesValue.includes('◆') ? '◆' : '';
                  // console.log(data[index]);
                  break;
                }
              }

              for (const [keyword1, keyword2, vcIndex] of vcMappings) {
                if (
                  (NodesName as any).includes(keyword1) &&
                  (NodesName as any).includes(keyword2)
                ) {
                  const numericPart = NodesValue.match(/[0-9.]+/);
                  vcData.value[vcIndex] = numericPart ? numericPart[0] : NodesValue;
                  vcshieldData.value[vcIndex] = NodesValue.includes('◆') ? '◆' : '';
                  // console.log(vcData.value[vcIndex]);
                  break;
                }
              }
            }

            mainsinputData.value = [];
            for (let i = 0; i < 4; i++) {
              mainsinputData.value[i] = [
                {
                  value: parseFloat(mainsinputData1.value[i]).toFixed(2),
                  value2: mainsinputshieldData1.value[i],
                  name:
                    mainsinputData1.value[i].includes('RTDB连接断开') ||
                    mainsinputData1.value[i].includes('无效')
                      ? `A相电压\n${mainsinputshieldData1.value[i]}${mainsinputData1.value[i]}`
                      : `A相电压\n${mainsinputshieldData1.value[i]}${parseFloat(
                          mainsinputData1.value[i],
                        ).toFixed(2)} V`,
                  title: {
                    offsetCenter: ['0%', '-50%'],
                    color: '#7CFFB2',
                  },
                  itemStyle: {
                    color: '#7CFFB2', // Set the color for the first object to green
                  },
                },
                {
                  value: parseFloat(mainsinputData2.value[i]).toFixed(2),
                  value2: mainsinputshieldData2.value[i],
                  name:
                    mainsinputData2.value[i].includes('RTDB连接断开') ||
                    mainsinputData2.value[i].includes('无效')
                      ? `B相电压\n${mainsinputshieldData2.value[i]}${mainsinputData2.value[i]}`
                      : `B相电压\n${mainsinputshieldData2.value[i]}${parseFloat(
                          mainsinputData2.value[i],
                        ).toFixed(2)} V`,
                  title: {
                    offsetCenter: ['0%', '-5%'],
                    color: '#58D9F9',
                  },
                  itemStyle: {
                    color: '#58D9F9', // Set the color for the second object to yellow
                  },
                },
                {
                  value: parseFloat(mainsinputData3.value[i]).toFixed(2),
                  value2: mainsinputshieldData3.value[i],
                  name:
                    mainsinputData3.value[i].includes('RTDB连接断开') ||
                    mainsinputData3.value[i].includes('无效')
                      ? `C相电压\n${mainsinputshieldData3.value[i]}${mainsinputData3.value[i]}`
                      : `C相电压\n${mainsinputshieldData3.value[i]}${parseFloat(
                          mainsinputData3.value[i],
                        ).toFixed(2)} V`,
                  title: {
                    offsetCenter: ['0%', '40%'],
                    color: '#FF4500',
                  },
                  itemStyle: {
                    color: '#FF4500', // Set the color for the third object to red
                  },
                },
              ];
            }
            const chartRefs = [
              [this.$refs.chartRef1mainsinput1, mainsinputData.value[0]],
              [this.$refs.chartRef1mainsinput2, mainsinputData.value[1]],
              [this.$refs.chartRef1outputvoltage1, vcData.value[0], 0],
              [this.$refs.chartRef1outputvoltage2, vcData.value[1], 1],
              [this.$refs.chartRef2mainsinput1, mainsinputData.value[2]],
              [this.$refs.chartRef2mainsinput2, mainsinputData.value[3]],
              [this.$refs.chartRef2outputvoltage1, vcData.value[2], 2],
              [this.$refs.chartRef2outputvoltage2, vcData.value[3], 3],
            ];
            for (let i = 0; i < chartRefs.length; i++) {
              const [chartRef, data, index] = chartRefs[i];

              const chart = echarts.init(chartRef as HTMLElement);
              let options = {};
              if (i % 4 < 2) {
                options = Showmainsinput(chart, data);
              } else if (i % 4 === 2) {
                options = Showoutputvoltage(data, index);
              } else {
                options = Showoutputcurrent(data, index);
              }

              chart.setOption(options, true, false);
              (charts as any).push(chart);
            }
          }, 10);
        }
      });
      function Showmainsinput(chart, mainsinputData) {
        const chartWidth = chart.getWidth(); // 获取图表宽度
        // console.log(chartWidth)
        let fontSize = Math.floor(chartWidth / 12.5); // 根据宽度动态计算字体大小
        fontSize = Math.max(fontSize, 9); // 设置最小字体大小为9
        fontSize = Math.min(fontSize, 13); // 设置最大字体大小为14
        // console.log(fontSize)
        return {
          series: [
            {
              type: 'gauge',
              startAngle: 90,
              endAngle: -270,
              min: 0,
              max: 420,
              pointer: {
                show: false,
              },
              progress: {
                show: true,
                overlap: false,
                roundCap: true,
                clip: false,
                itemStyle: {
                  borderWidth: 1,
                  borderColor: '#464646',
                },
              },
              axisLine: {
                lineStyle: {
                  width: 10,
                },
              },
              splitLine: {
                show: false,
                distance: 0,
                length: 2,
              },
              axisTick: {
                show: false,
              },
              axisLabel: {
                show: false,
                distance: 10,
              },
              data: mainsinputData,
              title: {
                fontSize: fontSize,
              },
              detail: { show: false },
            },
          ],
        };
      }
      function Showoutputvoltage(value, index) {
        const vvalue = parseFloat(value).toFixed(2) as any;
        return {
          series: [
            {
              type: 'gauge',
              startAngle: 180,
              endAngle: 0,
              center: ['50%', '75%'],
              radius: '80%',
              min: -258,
              max: 258,
              splitNumber: 8,
              axisLine: {
                lineStyle: {
                  width: 6,
                  color: [
                    [0.25, '#FF6E76'],
                    [0.5, '#FDDD60'],
                    [0.75, '#58D9F9'],
                    [1, '#7CFFB2'],
                  ],
                },
              },
              pointer: {
                icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
                length: '12%',
                width: 8,
                offsetCenter: [0, '-60%'],
                itemStyle: {
                  color: 'inherit',
                },
              },
              axisTick: {
                show: false,
                length: 12,
                lineStyle: {
                  color: 'inherit',
                  width: 2,
                },
              },
              splitLine: {
                show: false,
                length: 20,
                lineStyle: {
                  color: 'inherit',
                  width: 5,
                },
              },
              axisLabel: {
                color: '#464646',
                fontSize: 6,
                distance: -50,
                rotate: 'tangential',
                formatter: function (value: number) {
                  return value.toFixed(1);
                },
              },
              title: {
                offsetCenter: [0, '-10%'],
                fontSize: 8,
                color: 'white',
              },
              detail: {
                fontSize: 13,
                offsetCenter: [0, '-15%'],
                valueAnimation: true,
                formatter: function () {
                  // console.log(vvalue)
                  if (!isNaN(vvalue)) {
                    return vcshieldData.value[index] + vvalue + ' V';
                  } else {
                    return value;
                  }
                },
                color: 'inherit',
              },
              data: [
                {
                  value: value,
                  // name: 'Grade Rating',
                  name: '',
                },
              ],
            },
          ],
        };
      }
      function Showoutputcurrent(value, index) {
        const cvalue = parseFloat(value).toFixed(2) as any;
        return {
          series: [
            {
              type: 'gauge',
              startAngle: 180,
              endAngle: 0,
              center: ['50%', '75%'],
              radius: '80%',
              min: -220,
              max: 220,
              splitNumber: 8,
              axisLine: {
                lineStyle: {
                  width: 6,
                  color: [
                    [0.25, '#FF6E76'],
                    [0.5, '#FDDD60'],
                    [0.75, '#58D9F9'],
                    [1, '#7CFFB2'],
                  ],
                },
              },
              pointer: {
                icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
                length: '12%',
                width: 8,
                offsetCenter: [0, '-60%'],
                itemStyle: {
                  color: 'inherit',
                },
              },
              axisTick: {
                show: false,
                length: 12,
                lineStyle: {
                  color: 'inherit',
                  width: 2,
                },
              },
              splitLine: {
                show: false,
                length: 20,
                lineStyle: {
                  color: 'inherit',
                  width: 5,
                },
              },
              axisLabel: {
                color: '#464646',
                fontSize: 6,
                distance: -50,
                rotate: 'tangential',
                formatter: function (value: number) {
                  return value.toFixed(1);
                },
              },
              title: {
                offsetCenter: [0, '-10%'],
                fontSize: 8,
                color: 'white',
              },
              detail: {
                fontSize: 13,
                offsetCenter: [0, '-15%'],
                valueAnimation: true,
                formatter: function () {
                  // console.log(cvalue)
                  if (!isNaN(cvalue)) {
                    return vcshieldData.value[index] + cvalue + ' A';
                  } else {
                    return value;
                  }
                },
                color: 'inherit',
              },
              data: [
                {
                  value: value,
                  // name: 'Grade Rating',
                  name: '',
                },
              ],
            },
          ],
        };
      }

      window.addEventListener('resize', () => {
        for (const chart of charts) {
          (chart as any).resize();
        }
      });
    },
    methods: {
      updateSvg() {
        const svg = document.querySelector('#dualATS');
        if (svg) {
          const [, , viewBoxWidth, viewBoxHeight] = (svg as any).getAttribute('viewBox').split(' ');
          const scaleX = parseFloat(viewBoxWidth) / 750; // 计算横向缩放比例
          const scaleY = parseFloat(viewBoxHeight) / 800; // 计算纵向缩放比例
          const elementsToScale = ['#rectifierpath', '#path1', '#path2'];
          elementsToScale.forEach((element) => {
            const el = document.querySelector(element);
            if (el) {
              (el as any).style.transform = 'scale(' + scaleX + ',' + scaleY + ')';
            }
          });
        }
      },
    },
    setup() {
      const battery1current1 = ref('-- A');
      const battery1current2 = ref('-- A');
      const battery2current1 = ref('-- A');
      const battery2current2 = ref('-- A');
      const capacityname = ref(['']);
      const SjKeysl = SjKey();
      let lines = SjKeysl.getsjhszInfos;
      // console.log(lines);
      if (lines[10].value[2]) {
        capacityname.value = JSON.parse(JSON.stringify(lines[10].value[2])) || [];
      }
      // console.log(capacityname.value);
      SjKeysl.$onAction(({ name, args }) => {
        if (name == 'setdualATSdata' && args.length == 1) {
          setTimeout(() => {
            let dualATSdata = SjKeysl.getdualATSdata;
            const mappingArray = [
              { name: '整流屏1', current: '蓄电池组1电流', target: battery1current1 },
              { name: '整流屏1', current: '蓄电池组2电流', target: battery1current2 },
              { name: '整流屏2', current: '蓄电池组1电流', target: battery2current1 },
              { name: '整流屏2', current: '蓄电池组2电流', target: battery2current2 },
            ];
            for (const { NodesName, NodesValue } of dualATSdata) {
              for (const { name, current, target } of mappingArray) {
                if ((NodesName as any).includes(name) && (NodesName as any).includes(current)) {
                  target.value = NodesValue;
                  break;
                }
              }
            }
          }, 10);
        } else if (name == 'setdispositionATSdata' && args.length == 1) {
          setTimeout(() => {
            let dispositionATSdata = SjKeysl.getdispositionATSdata;
            // console.log(dispositionATSdata);
            capacityname.value = dispositionATSdata;
            // console.log(capacityname.value);
          }, 10);
        }
      });

      return {
        battery1current1,
        battery1current2,
        battery2current1,
        battery2current2,
        capacityname,
      };
    },
  });
</script>
<style scoped></style>
