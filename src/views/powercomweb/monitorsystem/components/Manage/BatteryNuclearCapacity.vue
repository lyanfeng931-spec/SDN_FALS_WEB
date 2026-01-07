<template>
  <!-- <div class="Lxh_batterynuclearcapacity"> -->
  <svg
    id="batterynuclearcapacity"
    xmlns="http://www.w3.org/2000/svg"
    width="100%"
    height="100%"
    style="background-color: rgb(32, 39, 49)"
  >
    <defs>
      <!-- 水平常开开关图-->
      <g id="my-switch-ho">
        <circle cx="0" cy="0" r=" 0.7%"/>
        <circle cx="3%" cy="0" r=" 0.7%"/>
        <line x1="0.3%" y1="-0.4%" x2="3%" y2="-2.8%" />
      </g>
      <!-- 水平常开开关图-灰-->
      <g id="my-switch-ho-grey">
        <circle cx="0" cy="0" class="lhx_BatteryNuclearCapacitygreycircle" />
        <circle cx="3%" cy="0" class="lhx_BatteryNuclearCapacitygreycircle" />
        <line x1="0.3%" y1="-0.4%" x2="3%" y2="-2.8%" class="lhx_BatteryNuclearCapacitygreyline" />
      </g>
      <!-- 水平常闭开关图-->
      <g id="my-switch-hc">
        <circle cx="0" cy="0" r=" 0.7%"/>
        <circle cx="3%" cy="0" r=" 0.7%"/>
        <line x1="0.5%" y1="0" x2="2.5%" y2="0" />
      </g>
      <!-- 水平常闭开关图红-->
      <g id="my-switch-hc-red">
        <circle cx="0" cy="0" r=" 0.7%" class="lhx_BatteryNuclearCapacityredcircle"/>
        <circle cx="3%" cy="0" r=" 0.7%" class="lhx_BatteryNuclearCapacityredcircle"/>
        <line x1="0.5%" y1="0" x2="2.5%" y2="0" class="lhx_BatteryNuclearCapacityredline"/>
      </g>
      <!-- 垂直常闭开关图-->
      <g id="my-switch-vc">
        <circle cx="0" cy="0" r=" 0.7%"/>
        <circle cx="0" cy="6%" r=" 0.7%"/>
        <line x1="0" y1="0.5%" x2="0" y2="5.5%" />
      </g>
       <!-- 垂直常开开关图-->
      <g id="my-switch-vk">
        <circle cx="0" cy="0" r="0.7%" />
        <circle cx="0" cy="6%" r=" 0.7%" />
        <line x1="0.2%" y1="0.6%" x2="2%" y2="6%"/>
      </g>
      <!-- 垂直常开开关图-灰-->
      <g id="my-switch-vo-grey">
        <circle cx="0" cy="0" r="0.7%" class="lhx_BatteryNuclearCapacitygreycircle" />
        <circle cx="0" cy="6%" r=" 0.7%" class="lhx_BatteryNuclearCapacitygreycircle" />
        <line x1="0.2%" y1="0.6%" x2="2%" y2="6%" class="lhx_BatteryNuclearCapacitygreyline" />
      </g>
      <!-- 垂直常开开关图-红-->
      <g id="my-switch-vo-red">
        <circle cx="0" cy="0" r="0.7%" class="lhx_BatteryNuclearCapacityredcircle" />
        <circle cx="0" cy="6%" r="0.7%" class="lhx_BatteryNuclearCapacityredcircle" />
        <line x1="0.2%" y1="0.6%" x2="2%" y2="6%" class="lhx_BatteryNuclearCapacityredline" />
      </g>
      <!-- 负载-->
      <g id="my-load">
        <rect
          id="my-load-rect"
          x="-2.5%"
          y="0"
          width="5%"
          height="20%"
          fill="none"
          stroke="rgb(0, 191, 10)"
          stroke-width="0.2%"
        />
        <text
          x="0"
          y="10%"
          text-anchor="middle"
          font-size="14"
          fill="rgb(0, 191, 10)"
          writing-mode="vertical-lr"
        >
          负载
        </text>
      </g>
      <!-- 负载-灰-->
      <g id="my-load-grey">
        <rect
          id="my-load-rect"
          x="-2.5%"
          y="0"
          width="5%"
          height="20%"
          fill="none"
          stroke="rgb(0, 191, 10)"
          stroke-width="0.2%"
          class="lhx_BatteryNuclearCapacitygreyrect"
        />
        <text
          x="0"
          y="10%"
          text-anchor="middle"
          font-size="14"
          writing-mode="vertical-lr"
          class="lhx_BatteryNuclearCapacitygreytext"
        >
          负载
        </text>
      </g>
      <!-- 母线-->
      <g id="my-generatrix">
        <rect
          id="my-generatrix-rect"
          x="-2.5%"
          y="0"
          width="5%"
          height="20%"
          stroke="rgb(0, 191, 10)"
          stroke-width="0.2%"
          fill="none"
        />
        <text
          x="0"
          y="10%"
          text-anchor="middle"
          font-size="14"
          fill="rgb(0, 191, 10)"
          writing-mode="vertical-lr"
        >
          整流器
        </text>
      </g>
      <!-- 母线-灰-->
      <g id="my-generatrix-grey">
        <rect
          id="my-generatrix-rect"
          x="-2.5%"
          y="0"
          width="5%"
          height="20%"
          stroke="rgb(0, 191, 10)"
          stroke-width="0.2%"
          fill="none"
          class="lhx_BatteryNuclearCapacitygreyrect"
        />
        <text
          x="0"
          y="10%"
          text-anchor="middle"
          font-size="25"
          fill="rgb(0, 191, 10)"
          writing-mode="vertical-lr"
          class="lhx_BatteryNuclearCapacitygreytext"
        >
          整流器
        </text>
      </g>
      <!-- 二极管 1组 2组-->
      <g id="my-diode">
        <polygon points="0,0 20,20 -20,20" stroke-width="2" fill="rgb(0, 191, 10)" />
        <line x1="-20" y1="0" x2="20" y2="0" stroke-width="2" />
      </g>
      <!-- 二极管 灰-->
      <g id="my-diode-grey">
        <polygon points="0,0 20,20 -20,20" stroke-width="2" fill="rgb(128, 128, 128)" />
        <line
          x1="-20"
          y1="0"
          x2="20"
          y2="0"
          stroke-width="2"
          class="lhx_BatteryNuclearCapacitygreyline"
        />
      </g>
      <!-- 电池组 1组 2组-->
      <g id="my-accumulator" stroke="#000" stroke-width="0.4%">
        <line x1="-2%" y1="0" x2="2%" y2="0" />
        <line x1="-1%" y1="2%" x2="1%" y2="2%" />
        <line x1="-2%" y1="8%" x2="2%" y2="8%" />
        <line x1="-1%" y1="10%" x2="1%" y2="10%" />
        <line x1="0" y1="2%" x2="0" y2="8%" stroke-dasharray="3 2" />
      </g>
      <!-- 电池组 灰-->
      <g id="my-accumulator-grey" stroke="#000" stroke-width="0.4%">
        <line x1="-2%" y1="0" x2="2%" y2="0" class="lhx_BatteryNuclearCapacitygreyline" />
        <line x1="-1%" y1="2%" x2="1%" y2="2%" class="lhx_BatteryNuclearCapacitygreyline" />
        <line x1="-2%" y1="8%" x2="2%" y2="8%" class="lhx_BatteryNuclearCapacitygreyline" />
        <line x1="-1%" y1="10%" x2="1%" y2="10%" class="lhx_BatteryNuclearCapacitygreyline" />
        <line
          x1="0"
          y1="2%"
          x2="0"
          y2="8%"
          stroke-dasharray="3 2"
          class="lhx_BatteryNuclearCapacitygreyline"
        />
      </g>
      <!-- 电池组 红-->
      <g id="my-accumulator-red" stroke="#000" stroke-width="0.4%">
        <line x1="-2%" y1="0" x2="2%" y2="0" class="lhx_BatteryNuclearCapacityredline" />
        <line x1="-1%" y1="2%" x2="1%" y2="2%" class="lhx_BatteryNuclearCapacityredline" />
        <line x1="-2%" y1="8%" x2="2%" y2="8%" class="lhx_BatteryNuclearCapacityredline" />
        <line x1="-1%" y1="10%" x2="1%" y2="10%" class="lhx_BatteryNuclearCapacityredline" />
        <line
          x1="0"
          y1="2%"
          x2="0"
          y2="8%"
          stroke-dasharray="3 2"
          class="lhx_BatteryNuclearCapacityredline"
        />
      </g>
      <!-- DCDC-->
      <g id="my-DCDC">
        <rect
          id="my-DCDC-rect"
          x="-3.5%"
          y="0"
          width="7%"
          height="14%"
          fill="none"
          stroke="rgb(0, 191, 10)"
        />
        <text x="0" y="7%" text-anchor="middle" font-size="14" fill="rgb(0, 191, 10)">DC/DC</text>
        <text x="0" y="10%" text-anchor="middle" font-size="14" fill="rgb(0, 191, 10)">模块</text>
      </g>
      <!-- DCDC 灰-->
      <g id="my-DCDC-grey">
        <!-- <rect x="-3.5%" y="0" width="7%" height="14%" class="lhx_BatteryNuclearCapacitygreyrect" />
        <line x1="3.5%" y1="0" x2="-3.5%" y2="14%" class="lhx_BatteryNuclearCapacitygreyline" />
        <line x1="-2%" y1="3.4%" x2="0" y2="3.4%" class="lhx_BatteryNuclearCapacitygreyline" />
        <line x1="0.5%" y1="10%" x2="2.5%" y2="10%" class="lhx_BatteryNuclearCapacitygreyline" /> -->
        <rect
          id="my-DCDC-rect"
          x="-3.5%"
          y="0"
          width="7%"
          height="14%"
          fill="none"
          stroke="grey"
        />
        <text x="0" y="7%" text-anchor="middle" font-size="14" fill="grey">DC/DC</text>
        <text x="0" y="10%" text-anchor="middle" font-size="14" fill="grey">模块</text>
      </g>
      <!-- KD-->
      <g id="my-KD">
        <rect
          x="-3.5%"
          y="0"
          width="7%"
          height="12%"
          fill="none"
          stroke="rgb(0, 191, 10)"
          stroke-width="0.2%"
        />
        <text x="0" y="7%" text-anchor="middle" font-size="14" fill="rgb(0, 191, 10)">KD</text>
      </g>
      <!-- 符号-->
      <!-- 蓄电池第一组-->
      <g id="Battery1name">
        <text x="0" y="7%" text-anchor="middle" font-size="14" fill="rgb(0, 191, 10)">第</text>
        <text x="0" y="10%" text-anchor="middle" font-size="14" fill="rgb(0, 191, 10)">一</text>
        <text x="0" y="13%" text-anchor="middle" font-size="14" fill="rgb(0, 191, 10)">组</text>
      </g>
      <!-- 蓄电池第二组-->
      <g id="Battery2name">
        <text x="0" y="7%" text-anchor="middle" font-size="14" fill="rgb(0, 191, 10)">第</text>
        <text x="0" y="10%" text-anchor="middle" font-size="14" fill="rgb(0, 191, 10)">二</text>
        <text x="0" y="13%" text-anchor="middle" font-size="14" fill="rgb(0, 191, 10)">组</text>
      </g>
      <g id="my-diodename1">
        <text x="5" y="4%" text-anchor="middle" font-size="20" fill="rgb(0, 191, 10)" class="my-diodename1">D1</text>
      </g>
      <g id="my-diodename2">
        <text x="5" y="4%" text-anchor="middle" font-size="20" fill="rgb(0, 191, 10)" class="my-diodename1">D2</text>
      </g>
      <g id="s1">
        <text  text-anchor="middle" font-size="20" fill="rgb(0, 191, 10)" class="my-diodename1">S</text>
      </g>
      <g id="s2">
        <text  text-anchor="middle" font-size="20" fill="rgb(0, 191, 10)" class="my-diodename1">S</text>
      </g>
      <g id="s3">
        <text  text-anchor="middle" font-size="20" fill="rgb(0, 191, 10)" class="my-diodename1">K1</text>
      </g>
      <g id="s4">
        <text  text-anchor="middle" font-size="20" fill="rgb(0, 191, 10)" class="my-diodename1">K2</text>
      </g>
      <!-- 箭头-->
      <marker id="outertop2arrow" markerUnits="strokeWidth" markerWidth="8" markerHeight="8" viewBox="0 0 12 12" refX="-55"
        refY="6" orient="auto">
        <path class="blinking-arrow" d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;" transform="rotate(180 6 6)"/>
        <!-- <path d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;" transform="rotate(180 6 6)" /> -->
      </marker> 
       <marker id="outertop6arrow" markerUnits="strokeWidth" markerWidth="8" markerHeight="8" viewBox="0 0 12 12" refX="-37.5"
        refY="6" orient="auto">
        <path class="blinking-arrow" d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;" transform="rotate(180 6 6)"/>
      </marker> 
      <marker id="outerleft2arrow" markerUnits="strokeWidth" markerWidth="8" markerHeight="8" viewBox="0 0 12 12" refX="-19.5"
        refY="6" orient="auto">
        <path class="blinking-arrow" d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;" transform="rotate(180 6 6)"/>
      </marker>
      <marker id="outerbottom4arrow" markerUnits="strokeWidth" markerWidth="8" markerHeight="8" viewBox="0 0 12 12" refX="-19.5"
        refY="6" orient="auto">
        <path class="blinking-arrow" d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;"/>
      </marker> 
       <marker id="outerbottom4arrowFan" markerUnits="strokeWidth" markerWidth="8" markerHeight="8" viewBox="0 0 12 12" refX="-19.5"
        refY="6" orient="auto">
        <path class="blinking-arrow" d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;" transform="rotate(180 6 6)"/>
      </marker> 
      <marker id="DCDCline1arrow" markerUnits="strokeWidth" markerWidth="8" markerHeight="8" viewBox="0 0 12 12" refX="-19.5"
        refY="6" orient="auto">
        <path class="blinking-arrow" d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;"/>
      </marker>
      <marker id="DCDCline1arrowFan" markerUnits="strokeWidth" markerWidth="8" markerHeight="8" viewBox="0 0 12 12" refX="-19.5"
        refY="6" orient="auto">
        <path class="blinking-arrow" d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;" transform="rotate(180 6 6)"/>
      </marker>
      <marker id="DCDCaccumulator1leftarrow" markerUnits="strokeWidth" markerWidth="8" markerHeight="8" viewBox="0 0 12 12" refX="-19.5"
        refY="6" orient="auto">
        <path class="blinking-arrow" d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;"/>
      </marker>
      <marker id="DCDCaccumulator2rightline2arrow" markerUnits="strokeWidth" markerWidth="8" markerHeight="8" viewBox="0 0 12 12" refX="-19.5"
        refY="6" orient="auto">
        <path class="blinking-arrow" d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;"/>
      </marker>
      <marker id="outerright2arrow" markerUnits="strokeWidth" markerWidth="8" markerHeight="8" viewBox="0 0 12 12" refX="-19.5"
        refY="6" orient="auto">
        <path class="blinking-arrow" d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;"/>
      </marker>
      <marker id="outertop4arrow" markerUnits="strokeWidth" markerWidth="8" markerHeight="8" viewBox="0 0 12 12" refX="-5"
        refY="6" orient="auto">
        <path class="blinking-arrow" d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;"/>
        <!-- <path d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;" transform="rotate(180 6 6)" /> -->
      </marker> 
       <marker id="DCDCaccumulator2rightline2arrowFan" markerUnits="strokeWidth" markerWidth="8" markerHeight="8" viewBox="0 0 12 12" refX="-15"
        refY="6" orient="auto">
        <path class="blinking-arrow" d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;" transform="rotate(180 6 6)"/>
        <!-- <path d="M2,6 L10,3 L6,6 L10,9 L2,6" style="fill:#FFFF00;" transform="rotate(180 6 6)" /> -->
      </marker> 
    


    </defs>
    <!-- 外围大圈-->
    <line id="outertop2" x1="4.65%" y1="8%" x2="40.1%" y2="8%"/>
    <line id="outertop3" x1="40%" y1="8%" x2="52.35%" y2="8%" />
    <line id="outertop4" x1="52%" y1="8%" x2="61.35%" y2="8%" />
    <line id="outertop5" x1="61%" y1="8%" x2="72.35%" y2="8%"  />
    <line id="outertop6" x1="72%" y1="8%" x2="81.35%" y2="8%" />
    <line id="outertop1" x1="81.35%" y1="8%" x2="94.35%" y2="8%"/>
   
    

    <line id="outerleft1" x1="94.35%" y1="7.5%" x2="94.35%" y2="39%" />
    <line id="outerleft2" x1="94.35%" y1="60%" x2="94.35%" y2="92.5%"/>

    <line id="outerbottom2" x1="4.65%" y1="92%" x2="40.1%" y2="92%" />
     <line id="outerbottom3" x1="40%" y1="92%" x2="61.35%" y2="92%" />
    <line id="outerbottom4" x1="61%" y1="92%" x2="81.35%" y2="92%"/>
    <line id="outerbottom1" x1="81.35%" y1="92%" x2="94.35%" y2="92%" />

    <line id="outerright1" x1="81.35%" y1="8.5%" x2="81.35%" y2="40%" />
    <line id="outerright2" x1="81.35%" y1="60%" x2="81.35%" y2="91.5%"/>

    <!-- 负载-->
    <use id="load" href="#my-load" x="94.35%" y="40%" />

    <!-- 母线-->
    <use id="generatrix" href="#my-generatrix" x="81.35%" y="40%" />

    <!-- 蓄电池组、线 1组 2组-->
    <line
      id="accumulator1line1U"
      x1="40.35%"
      y1="8.5%"
      x2="40.35%"
      y2="20%"
    />
    <use id="switchvc1" href="#my-switch-vc" x="40.35%" y="21%" />
    <use id="s3" href="#s3" x="38%" y="26%" />
    <line
      id="accumulator1line1D"
      x1="40.35%"
      y1="28%"
      x2="40.35%"
      y2="46%"
    />
    <line
      id="accumulator1line2U"
      x1="40.35%"
      y1="46%"
      x2="40.35%"
      y2="66%"
    />
    <use id="battery1name" href="#Battery1name" x="35%" y="62%" />
    <use id="accumulator1" href="#my-accumulator" x="40.35%" y="66%" />
    <line
      id="accumulator1line2D"
      x1="40.35%"
      y1="76.8%"
      x2="40.35%"
      y2="91.2%"
    />

    <line
      id="accumulator2line1U"
      x1="61.35%"
      y1="8.5%"
      x2="61.35%"
      y2="20%"
    />
    <use id="switchvc2" href="#my-switch-vc" x="61.35%" y="21%" />
     <use id="s4" href="#s4" x="58%" y="26%" />
    <line
      id="accumulator2line1D"
      x1="61.35%"
      y1="28%"
      x2="61.35%"
      y2="56%"
    />
    <line
      id="accumulator2line2U"
      x1="61.35%"
      y1="56%"
      x2="61.35%"
      y2="66%"
    />
    <use id="battery2name" href="#Battery2name" x="56%" y="62%" />
    <use id="accumulator2" href="#my-accumulator" x="61.35%" y="66%" />
    <line
      id="accumulator2line2D"
      x1="61.35%"
      y1="76.8%"
      x2="61.35%"
      y2="91.2%"
    />

    <!-- DCDC线-->
    <line id="DCDCline1" x1="5%" y1="8.5%" x2="5%" y2="44%" />
    <line id="DCDCline2" x1="5%" y1="58%" x2="5%" y2="91.5%" />

    <!-- DCDC到蓄电池线 一组 二组-->
    <line id="DCDCaccumulator1left" x1="8.5%" y1="46%" x2="27.3%" y2="46%" />
    <use id="switchho1" href="#my-switch-ho" x="27.8%" y="46%" />
    <line id="DCDCaccumulator1right" x1="31.35%" y1="46%" x2="39.9%" y2="46%" />

    <line id="DCDCaccumulator2left" x1="8.5%" y1="56%" x2="27.3%" y2="56%" />
    <use id="switchho2" href="#my-switch-ho" x="27.8%" y="56%" />
    <line id="DCDCaccumulator2rightline1" x1="31.35%" y1="56%" x2="39%" y2="56%" />
    <circle id="DCDCaccumulator2rightcircle" cx="40.3%" cy="56%"/>
    <rect id="DCDCaccumulator2rightrect" x="38.9%" y="56.85%" width="3%" height="2.6%" />
    <line id="DCDCaccumulator2rightline2" x1="41.5%" y1="56%" x2="61%" y2="56%" />
    <line id="DCDCaccumulator2rightline2line"  x1="40.35%" y1="56.5%" x2="40.35%" y2="60%" display="block"/>

    <!-- DCDC模块-->
    <use id="DCDC" href="#my-DCDC" x="5%" y="44%" />

    <!-- 常闭-->
    <line id="diode1bottom" x1="40.6%" y1="40%" x2="52.35%" y2="40%" />
    <line id="diode1right" x1="52%" y1="8.5%" x2="52%" y2="40.5%"/>

    <line id="diode2bottom" x1="61.7%" y1="40%" x2="72%" y2="40%" />
    <line id="diode2right" x1="72%" y1="8.5%" x2="72%" y2="40.5%" />
    <!-- 二极管-->
    <use id="diode1" href="#my-diode" x="52%" y="20%" />
    <use id="diodename1" href="#my-diodename1" x="47%" y="20%"/>
    <use id="diode2" href="#my-diode" x="72%" y="20%" />
    <use id="diodename2" href="#my-diodename2" x="67%" y="20%"/>

    <!-- KD测试-->
    <use id="KD" href="#my-KD" x="23.5%" y="30%" display="none" />

    <line id="KDtestline1" x1="27%" y1="34%" x2="40.1%" y2="34%" display="none" />

    <line id="KDtestline2line1" x1="27%" y1="40%" x2="39%" y2="40%" display="none" />
    <circle id="KDtestline2circle" cx="40.3%" cy="40%" display="none" />
    <rect id="KDtestline2rect" x="39%" y="40.85%" width="3%" height="1.6%" display="none" />
    <line id="KDtestline2line2" x1="56%" y1="40%" x2="72%" y2="40%" display="none" />

    <line id="KDtestpath1line1" x1="27%" y1="34.5%" x2="38.8%" y2="34.5%" display="none" />
    <circle id="KDtestpath1circle" cx="40.35%" cy="34.3%" display="none" />
    <rect id="KDtestpath1rect" x="38.8%" y="35.1%" width="3%" height="1.6%" display="none" />
    <line id="KDtestpath1line2" x1="41.5%" y1="34.5%" x2="61%" y2="34.5%" display="none" />
    <line id="KDtestpath2line1" x1="27%" y1="40%" x2="39%" y2="40%" display="none" />
    <circle id="KDtestpath2circle" cx="40.3%" cy="40%" display="none" />
    <rect id="KDtestpath2rect" x="39%" y="40.85%" width="3%" height="1.6%" display="none" />
    <line id="KDtestpath2line2" x1="41.5%" y1="40%" x2="60%" y2="40%" display="none" />
    <circle id="KDtestpath2circle2" cx="61.36%" cy="40%" display="none" />
    <rect id="KDtestpath2rect2" x="59.65%" y="40.85%" width="3%" height="1.6%" display="none" />
    <line id="KDtestpath2line3" x1="76%" y1="40%" x2="87%" y2="40%" display="none" />
  </svg>
  <!-- </div> -->
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { handler } from '@/layouts/default/setting/handler';
  let parameter1 = ref(-1);
  let parameter2 = ref(-1);
  export default defineComponent({
    props: ['BatteryS'],
    data() {
      return {
        observer: '' as any,
      };
    },
    mounted() {
      // this.updateSvg();
      // const svg = document.querySelector('#batterynuclearcapacity');
      // this.observer = new ResizeObserver(() => {
      //   this.updateSvg();
      // });
      // this.observer.observe(svg as any);
      // this.ShowSvg();
      this.ChangeSvg(parameter1.value,parameter2.value)
    },
    beforeUnmount() {
    },
    watch: {
      BatteryS: {
        handler(newData){
          
          if (newData.length > 0) {
            parameter1.value = !isNaN(newData[0]) ? newData[0] : -1;
            parameter2.value = !isNaN(newData[1]) ? newData[1] : -1;
          }
           //parameter1.value = 5;
           //parameter2.value = -1;
          this.ChangeSvg(parameter1.value,parameter2.value)
        },
        deep: true,
      },
    },
    methods: {
      ChangeSvg(state1,state2){
        this.removeArrow();
        this.YCkd();
        this.Showbattery2green();
        if(state1 == -1  && state2 == -1){//无效状态
          this.WuxiaoDianliu();
        }else if(state1 == 0  && state2 == 0){//正常浮充
          this.floatcharge();
        }else if(state1 == 2  && state2 == 0){//核容浮充
          this.HerongFuChong();
        }else if(state1 == 0  && state2 == 2){//浮充核容
          this.FuChongHerong();
        }else if(state1 == 6  && state2 == 3){//组1停电不放电，组2停电放电
          this.F1tingdian2bufangdian();
        }else if(state1 == 3  && state2 == 6){//组2停电不放电，组1停电放电
          this.F2tingdian1bufangdian();
        }else if(state1 == 3  && state2 == 3){//组1停电放电,组2停电放电
          this.F1tdfdF2tdfd()
        }else if(state1 == 1  && state2 == 0){//组1预充，组2浮充
          this.F1ycF2fc()
        }else if(state1 == 0  && state2 == 1){//组2预充，组1浮充
          this.F2ycF1fc()
        }else if(state1 == 5  && state2 == 0){//KD1测试
          this.KDtest1()
        }else if(state1 == 0  && state2 == 5){//KD2测试
          this.KDtest2()
        }else if(state1 == 0  && state2 == 4){//内阻测试 与正常状态一致
          this.floatcharge();
        }else if(state1 == 4  && state2 == 0){//内阻测试 与正常状态一致
          this.floatcharge();
        }else if(state1 == 4  && state2 == 4){//内阻测试 与正常状态一致
          this.floatcharge();
        }else if(state1 == 0  && state2 == -1){//组1浮充，组2无效
          this.F1fcF2Wuxiao()
        }else if(state1 == 2  && state2 == -1){//组1核容，组2无效
          this.F1heRongWuxiao()
        }else if(state1 == 3  && state2 == -1){//组1停电放电，组2无效 
          this.F1tdfdF2Wuxiao()
        }else if(state1 == 1  && state2 == -1){//组1预充，组2无效
          this.F1ycF2Wuxiao()
        }else if(state1 == 5  && state2 == -1){//组1KD测试 ，组2无效
          this.F1KdF2Wuxiao()
        }else if(state1 == 2  && state2 == 4){
          this.HerongFuChong();
        }else if(state1 == 4  && state2 == 2){
          this.FuChongHerong();
        }else if(state1 == 1  && state2 == 4){
          this.F1ycF2fc();
        }else if(state1 == 4  && state2 == 1){
          this.F2ycF1fc();
        }else if(state1 == 5  && state2 == 4){
           this.KDtest1();
        }else if(state1 == 4  && state2 == 5){
           this.KDtest2();
        }else if(state1 == 4  && state2 == -1){
          this.F1fcF2Wuxiao()
        }
        
      },
      //初始状态 全部变灰  开关闭合 -1 -1 
      WuxiaoDianliu(){//outerbottom2
        //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          //document.getElementById(id)?.removeAttribute('class');
          document.getElementById(id)?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          document.getElementById(id)?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id)?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
          document.getElementById(id1)?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        }
         // outerright1 outerright2
        document.getElementById('outerright1')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('outerright2')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        //diode1bottom diode1right diode1
        for(let i=1;i<3;i++){
            let id = 'diode' + i +'bottom';
            let id1 = 'diode' + i;
            let id2 = 'diode' + i + 'right'
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id)?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
            document.getElementById(id2)?.removeAttribute('class');
            document.getElementById(id2)?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
            document.getElementById(id1)?.setAttribute('href','#my-diode-grey');

        }
        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load-grey');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC-grey');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix-grey');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D
        document.getElementById('accumulator1line1U')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('accumulator1line1D')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('accumulator1line2U')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('accumulator1line2D')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','DCDCaccumulator2rightline2line')
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator-grey')
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vo-grey')
        
        //accumulator2line1U switchvc2 accumulator2line1D accumulator2line2U accumulator2 accumulator2line2D
        document.getElementById('accumulator2line1U')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('accumulator2line1D')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('accumulator2line2U')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('accumulator2line2D')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vo-grey');
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator-grey');
        // DCDCaccumulator1left switchho1  DCDCaccumulator1right
        document.getElementById('DCDCaccumulator1left')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('DCDCaccumulator1right')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-ho-grey');
        //DCDCaccumulator2left switchho2 DCDCaccumulator2rightline1 DCDCaccumulator2rightline2 DCDCaccumulator2rightcircle
        document.getElementById('DCDCaccumulator2left')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('DCDCaccumulator2rightline1')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('DCDCaccumulator2rightline2')?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        document.getElementById('DCDCaccumulator2rightcircle')?.setAttribute('class','DCDCaccumulator2rightcirclegrey');
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-ho-grey');
      },
      floatcharge(){
        //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          //document.getElementById(id)?.removeAttribute('class');
          //document.getElementById(id)?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
          if(i==2){
            document.getElementById(id)?.removeAttribute('class');
          }else if( i== 1){
            document.getElementById('outertop1')?.setAttribute('class','flow-from-begin-to-end');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if( i== 2){
            document.getElementById(id)?.removeAttribute('class');
          }else if( i==1){
             document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }else{
             document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id)?.removeAttribute('class');
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end');
        }
        for(let i=1;i<3;i++){//outerright1
          let id = 'outerright' + i
          document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
        }
        for(let i=1;i<3;i++){//二极管
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          document.getElementById(id)?.removeAttribute('class');
          document.getElementById(id2)?.removeAttribute('class');
          document.getElementById(id1)?.setAttribute('href','#my-diode');

        }
        document.getElementById('accumulator1line1U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1line1D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1line2U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1line2D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vc')
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator')

        document.getElementById('accumulator2line1U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator2line1D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator2line2U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator2line2D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vc')
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator')

        
         //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');


         // DCDCaccumulator1left switchho1  DCDCaccumulator1right
        document.getElementById('DCDCaccumulator1left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator1right')?.removeAttribute('class');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-ho');

        document.getElementById('DCDCaccumulator2left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline1')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline2')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightcircle')?.removeAttribute('class');
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-ho');
      },
      HerongFuChong(){
        //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end redline');
          if(i==2){
            document.getElementById(id)?.setAttribute('marker-start','url(#outertop2arrow)')// marker-start='url(#arrow)'
          }else if(i==6){//outertop6arrow
            document.getElementById(id)?.setAttribute('marker-start','url(#outertop6arrow)')
          } 
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 2){
            document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin redline');
          }
          if( i == 4){
            document.getElementById(id)?.setAttribute('marker-start','url(#outerbottom4arrow)');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end redline');
          if(i==1){//DCDCline1arrow
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin redline');
            document.getElementById(id)?.setAttribute('marker-start','url(#DCDCline1arrow)');
          }else{
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id1)?.setAttribute('marker-start','url(#outerleft2arrow)');
          }
        }
         // outerright1 outerright2
        document.getElementById('outerright1')?.removeAttribute('class');
        document.getElementById('outerright2')?.removeAttribute('class');
        //diode1bottom diode1right diode1
        for(let i=1;i<3;i++){//二极管
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          document.getElementById(id)?.removeAttribute('class');
          document.getElementById(id2)?.removeAttribute('class');
          document.getElementById(id1)?.setAttribute('href','#my-diode');
        }
        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D
        document.getElementById('accumulator1line1U')?.removeAttribute('class');
        document.getElementById('accumulator1line1D')?.removeAttribute('class');
        document.getElementById('accumulator1line2U')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('accumulator1line2D')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','flow-from-end-to-begin redline')
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator-red')
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vo-red')
  
        //accumulator2line1U switchvc2 accumulator2line1D accumulator2line2U accumulator2 accumulator2line2D
        document.getElementById('accumulator2line1U')?.removeAttribute('class');
        document.getElementById('accumulator2line1D')?.removeAttribute('class');
        document.getElementById('accumulator2line2U')?.removeAttribute('class');
        document.getElementById('accumulator2line2D')?.removeAttribute('class');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vc');
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator');

        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left switchho1
        document.getElementById('DCDCaccumulator1left')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('DCDCaccumulator1left')?.setAttribute('marker-start','url(#DCDCaccumulator1leftarrow)');
        document.getElementById('DCDCaccumulator1right')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-hc-red');
        //DCDCaccumulator2left switchho2 DCDCaccumulator2rightline1 DCDCaccumulator2rightline2 DCDCaccumulator2rightcircle
        document.getElementById('DCDCaccumulator2left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline1')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline2')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightcircle')?.removeAttribute('class');
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-ho');
      
      },
      FuChongHerong(){
        //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end redline');
          if(i==2){
            document.getElementById(id)?.setAttribute('marker-start','url(#outertop2arrow)')// marker-start='url(#arrow)'
          }else if(i==6){//outertop6arrow
            document.getElementById(id)?.setAttribute('marker-start','url(#outertop6arrow)')
          }
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 2 || i == 3){
            document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin redline');
          }
          if( i == 4){
            document.getElementById(id)?.setAttribute('marker-start','url(#outerbottom4arrow)');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end redline');
          if(i==1){
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin redline');
            document.getElementById(id)?.setAttribute('marker-start','url(#DCDCline1arrow)');
          }else{
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id1)?.setAttribute('marker-start','url(#outerleft2arrow)');
          }
        }
         // outerright1 outerright2
        document.getElementById('outerright1')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('outerright2')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('outerright2')?.setAttribute('marker-start','url(#outerright2arrow)');
       //diode1bottom diode1right diode1
        for(let i=1;i<3;i++){//二极管
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          document.getElementById(id)?.removeAttribute('class');
          document.getElementById(id2)?.removeAttribute('class');
          document.getElementById(id1)?.setAttribute('href','#my-diode');
        }
        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 
        document.getElementById('accumulator1line1U')?.removeAttribute('class');
        document.getElementById('accumulator1line1D')?.removeAttribute('class');
        document.getElementById('accumulator1line2U')?.removeAttribute('class');
        document.getElementById('accumulator1line2D')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.removeAttribute('class');
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vc');
  
        //accumulator2line1U switchvc2 accumulator2line1D accumulator2line2U accumulator2 accumulator2line2D
        document.getElementById('accumulator2line1U')?.removeAttribute('class');
        document.getElementById('accumulator2line1D')?.removeAttribute('class');
        document.getElementById('accumulator2line2U')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('accumulator2line2D')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vo-red');
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator-red');

        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left
        document.getElementById('DCDCaccumulator1left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator1right')?.removeAttribute('class');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-ho');
        //DCDCaccumulator2left switchho2 DCDCaccumulator2rightline1 DCDCaccumulator2rightline2 DCDCaccumulator2rightcircle
        document.getElementById('DCDCaccumulator2left')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('DCDCaccumulator2rightline1')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('DCDCaccumulator2rightline2')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('DCDCaccumulator2rightline2')?.setAttribute('marker-start','url(#DCDCaccumulator2rightline2arrow)');
        document.getElementById('DCDCaccumulator2rightcircle')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-hc-red');
      },
      F1tingdian2bufangdian(){
          //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          if( i==2 || i== 3 || i== 4){
             document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }
          
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 2 || i == 3){
            document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end');
          document.getElementById(id)?.removeAttribute('class');
          
        }
        // outerright1 outerright2
        document.getElementById('outerright1')?.removeAttribute('class');
        document.getElementById('outerright2')?.removeAttribute('class');
        //diode1bottom diode1right diode1
        for(let i=1;i<3;i++){//二极管
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          document.getElementById(id)?.removeAttribute('class');
          document.getElementById(id2)?.removeAttribute('class');
          document.getElementById(id1)?.setAttribute('href','#my-diode');
        }
        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 第一组
        document.getElementById('accumulator1line1U')?.removeAttribute('class');
        document.getElementById('accumulator1line1D')?.removeAttribute('class');
        document.getElementById('accumulator1line2U')?.removeAttribute('class');
        document.getElementById('accumulator1line2D')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.removeAttribute('class');
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vo-red'); 
  
        //accumulator2line1U switchvc2 accumulator2line1D accumulator2line2U accumulator2 accumulator2line2D 靠近整流器第二组
        document.getElementById('accumulator2line1U')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator2line1D')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator2line2U')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator2line2D')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vc');
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator-red');

        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left DCDCaccumulator2left DCDC第一条线
        document.getElementById('DCDCaccumulator1left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator1right')?.removeAttribute('class');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-ho');
        //DCDCaccumulator2left switchho2 DCDCaccumulator2rightline1 DCDCaccumulator2rightline2  DCDC第二条线
        document.getElementById('DCDCaccumulator2left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline1')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline2')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightcircle')?.removeAttribute('class');
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-ho');
      },
      F2tingdian1bufangdian(){
          //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          if( i==2 ){
             document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }
          
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 2){
            document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end');
          document.getElementById(id)?.removeAttribute('class');
          
        }
        // outerright1 outerright2 整流器上面两条线
        document.getElementById('outerright1')?.removeAttribute('class');
        document.getElementById('outerright2')?.removeAttribute('class');
        //diode1bottom diode1right diode1
        for(let i=1;i<3;i++){//二极管
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          document.getElementById(id)?.removeAttribute('class');
          document.getElementById(id2)?.removeAttribute('class');
          document.getElementById(id1)?.setAttribute('href','#my-diode');
        }
        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 第一组
        document.getElementById('accumulator1line1U')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator1line1D')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator1line2U')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator1line2D')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator-red');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vc'); 
  
        //accumulator2line1U switchvc2 accumulator2line1D accumulator2line2U accumulator2 accumulator2line2D 靠近整流器第二组
        document.getElementById('accumulator2line1U')?.removeAttribute('class');
        document.getElementById('accumulator2line1D')?.removeAttribute('class');
        document.getElementById('accumulator2line2U')?.removeAttribute('class');
        document.getElementById('accumulator2line2D')?.removeAttribute('class');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vo-red');
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator');

        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left DCDCaccumulator2left DCDC第一条线
        document.getElementById('DCDCaccumulator1left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator1right')?.removeAttribute('class');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-ho');
        //DCDCaccumulator2left switchho2 DCDCaccumulator2rightline1 DCDCaccumulator2rightline2  DCDC第二条线
        document.getElementById('DCDCaccumulator2left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline1')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline2')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightcircle')?.removeAttribute('class');
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-ho');
      },
      F1tdfdF2tdfd(){
        //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          if( i==2 ){
             document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }
          
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 2){
            document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end');
          document.getElementById(id)?.removeAttribute('class');
          
        }
        // outerright1 outerright2 整流器上面两条线
        document.getElementById('outerright1')?.removeAttribute('class');
        document.getElementById('outerright2')?.removeAttribute('class');
        //diode1bottom diode1right diode1
        for(let i=1;i<3;i++){//二极管
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          document.getElementById(id)?.removeAttribute('class');
          document.getElementById(id2)?.removeAttribute('class');
          document.getElementById(id1)?.setAttribute('href','#my-diode');
        }
        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 第一组
        document.getElementById('accumulator1line1U')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator1line1D')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator1line2U')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator1line2D')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator-red');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vc'); 
  
        //accumulator2line1U switchvc2 accumulator2line1D accumulator2line2U accumulator2 accumulator2line2D 靠近整流器第二组
        document.getElementById('accumulator2line1U')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator2line1D')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator2line2U')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator2line2D')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vc');
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator-red');

        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left DCDCaccumulator2left DCDC第一条线
        document.getElementById('DCDCaccumulator1left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator1right')?.removeAttribute('class');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-ho');
        //DCDCaccumulator2left switchho2 DCDCaccumulator2rightline1 DCDCaccumulator2rightline2  DCDC第二条线
        document.getElementById('DCDCaccumulator2left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline1')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline2')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightcircle')?.removeAttribute('class');
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-ho');
      },
      F1ycF2fc(){
        //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          if( i!=1 ){
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin redline');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end redline');
          }
          if(i==4){
            document.getElementById(id)?.setAttribute('marker-start','url(#outertop4arrow)');
          }
          if(i==6){
            document.getElementById(id)?.setAttribute('marker-start','url(#outertop6arrow)');
          }
          
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 2){
            document.getElementById(id)?.removeAttribute('class');
          }else if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin redline');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end redline');
          }
          if(i==4){
            document.getElementById(id)?.setAttribute('marker-start','url(#outerbottom4arrowFan)');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end redline');
          if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end redline');
            document.getElementById(id)?.setAttribute('marker-start','url(#DCDCline1arrowFan)');
          }else{
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id1)?.setAttribute('marker-start','url(#outerleft2arrow)');
          }
          
          
        }
        // outerright1 outerright2 整流器上面两条线
        document.getElementById('outerright1')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('outerright2')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('outerright2')?.setAttribute('marker-start','url(#outerright2arrow)');
        //diode1bottom diode1right diode1
        for(let i=1;i<3;i++){//二极管
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          document.getElementById(id)?.removeAttribute('class');
          document.getElementById(id2)?.removeAttribute('class');
          document.getElementById(id1)?.setAttribute('href','#my-diode');
        }
        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 第一组
        document.getElementById('accumulator1line1U')?.removeAttribute('class');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vo-red'); 
        document.getElementById('accumulator1line1D')?.removeAttribute('class');
        document.getElementById('accumulator1line2U')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('accumulator1line2D')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator');
  
        //accumulator2line1U switchvc2 accumulator2line1D accumulator2line2U accumulator2 accumulator2line2D 靠近整流器第二组
        // document.getElementById('accumulator2line1U')?.setAttribute('class','flow-from-begin-to-end redline');
        // document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vc');
        // document.getElementById('accumulator2line1D')?.setAttribute('class','flow-from-begin-to-end redline');
        // document.getElementById('accumulator2line2U')?.setAttribute('class','flow-from-begin-to-end redline');
        // document.getElementById('accumulator2line2D')?.setAttribute('class','flow-from-begin-to-end redline');
        // document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator');

        document.getElementById('accumulator2line1U')?.removeAttribute('class');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vc');
        document.getElementById('accumulator2line1D')?.removeAttribute('class');
        document.getElementById('accumulator2line2U')?.removeAttribute('class');
        document.getElementById('accumulator2line2D')?.removeAttribute('class');
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator');

        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left DCDCaccumulator2left DCDC第一条线
        document.getElementById('DCDCaccumulator1left')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('DCDCaccumulator1right')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-hc-red');
        //DCDCaccumulator2left switchho2 DCDCaccumulator2rightline1 DCDCaccumulator2rightline2  DCDC第二条线
        document.getElementById('DCDCaccumulator2left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline1')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline2')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightcircle')?.removeAttribute('class');
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-ho');
      },
      F2ycF1fc(){
        //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          if( i!=1 ){
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin redline');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end redline');
          }
          if(i==4){
            document.getElementById(id)?.setAttribute('marker-start','url(#outertop4arrow)');
          }
          if(i==6){
            document.getElementById(id)?.setAttribute('marker-start','url(#outertop6arrow)');
          }
          
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 2 || i == 3){
            document.getElementById(id)?.removeAttribute('class');
          }else if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin redline');
          }else if(i == 4){
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end redline');
          }
          if(i==4){
            document.getElementById(id)?.setAttribute('marker-start','url(#outerbottom4arrowFan)');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end redline');
          if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end redline');
            document.getElementById(id)?.setAttribute('marker-start','url(#DCDCline1arrowFan)');
          }else{
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id1)?.setAttribute('marker-start','url(#outerleft2arrow)');
          }
          
        }
        // outerright1 outerright2 整流器上面两条线
        document.getElementById('outerright1')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('outerright2')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('outerright2')?.setAttribute('marker-start','url(#outerright2arrow)');
       //diode1bottom diode1right diode1
        for(let i=1;i<3;i++){//二极管
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          document.getElementById(id)?.removeAttribute('class');
          document.getElementById(id2)?.removeAttribute('class');
          document.getElementById(id1)?.setAttribute('href','#my-diode');
        }
        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 第一组
        document.getElementById('accumulator1line1U')?.removeAttribute('class');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vc'); 
        document.getElementById('accumulator1line1D')?.removeAttribute('class');
        document.getElementById('accumulator1line2U')?.removeAttribute('class');
        document.getElementById('accumulator1line2D')?.removeAttribute('class');//DCDCaccumulator2rightline2
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.removeAttribute('class');//
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator');
       
  
        //accumulator2line1U switchvc2 accumulator2line1D accumulator2line2U accumulator2 accumulator2line2D 靠近整流器第二组
        document.getElementById('accumulator2line1U')?.removeAttribute('class');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vo-red');
        document.getElementById('accumulator2line1D')?.removeAttribute('class');
        document.getElementById('accumulator2line2U')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('accumulator2line2D')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator');

        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left DCDCaccumulator2left DCDC第一条线
        document.getElementById('DCDCaccumulator1left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator1right')?.removeAttribute('class');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-ho');
        //DCDCaccumulator2left switchho2 DCDCaccumulator2rightline1 DCDCaccumulator2rightline2  DCDC第二条线 DCDCaccumulator2rightline2
        document.getElementById('DCDCaccumulator2left')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('DCDCaccumulator2rightline1')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('DCDCaccumulator2rightline2')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('DCDCaccumulator2rightline2')?.setAttribute('marker-start','url(#DCDCaccumulator2rightline2arrowFan)');
        document.getElementById('DCDCaccumulator2rightcircle')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-hc-red');
      },
      KDtest1(){
        this.showKd1();
        
         //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          if( i==2 ){
            document.getElementById(id)?.removeAttribute('class');
          }else if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }
          
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 2){
            document.getElementById(id)?.removeAttribute('class');
          }else if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end');
          document.getElementById(id)?.removeAttribute('class');
        }
        // outerright1 outerright2 整流器上面两条线
        document.getElementById('outerright1')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('outerright2')?.setAttribute('class','flow-from-end-to-begin');
        //diode1bottom diode1right diode1
        for(let i=1;i<3;i++){//二极管 diode1bottom
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          
          if(i==1){
            document.getElementById(id2)?.setAttribute('class','flow-from-end-to-begin');
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }else{
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id2)?.removeAttribute('class');
           
          }
          document.getElementById(id1)?.setAttribute('href','#my-diode');
        }

        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 第一组
        document.getElementById('accumulator1line1U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vc'); 
        document.getElementById('accumulator1line1D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1line2U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1line2D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator');
       
  
        //accumulator2line1U switchvc2 accumulator2line1D accumulator2line2U accumulator2 accumulator2line2D 靠近整流器第二组
        document.getElementById('accumulator2line1U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vc'); 
        document.getElementById('accumulator2line1D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator2line2U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator2line2D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator');

        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left DCDCaccumulator2left DCDC第一条线
        document.getElementById('DCDCaccumulator1left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator1right')?.removeAttribute('class');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-ho');
        //DCDCaccumulator2left switchho2 DCDCaccumulator2rightline1 DCDCaccumulator2rightline2  DCDC第二条线
        document.getElementById('DCDCaccumulator2left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline1')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline2')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightcircle')?.removeAttribute('class');
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-ho');

      },
      KDtest2(){
        this.showKd2();
         //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          if( i==2 ){
            document.getElementById(id)?.removeAttribute('class');
          }else if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }
          
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 2){
            document.getElementById(id)?.removeAttribute('class');
          }else if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end');
          document.getElementById(id)?.removeAttribute('class');
        }
        // outerright1 outerright2 整流器上面两条线
        document.getElementById('outerright1')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('outerright2')?.setAttribute('class','flow-from-end-to-begin');
        //diode1bottom diode1right diode1
        for(let i=1;i<3;i++){//二极管 diode1bottom
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          if(i==2){
            document.getElementById(id2)?.setAttribute('class','flow-from-end-to-begin');
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }else{
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id2)?.removeAttribute('class');
           
          }
          document.getElementById(id1)?.setAttribute('href','#my-diode');
        }

        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 第一组
        document.getElementById('accumulator1line1U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vc'); 
        document.getElementById('accumulator1line1D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1line2U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1line2D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator');
       
  
        //accumulator2line1U switchvc2 accumulator2line1D accumulator2line2U accumulator2 accumulator2line2D 靠近整流器第二组
        document.getElementById('accumulator2line1U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vc'); 
        document.getElementById('accumulator2line1D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator2line2U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator2line2D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator');

        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left DCDCaccumulator2left DCDC第一条线
        document.getElementById('DCDCaccumulator1left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator1right')?.removeAttribute('class');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-ho');
        //DCDCaccumulator2left switchho2 DCDCaccumulator2rightline1 DCDCaccumulator2rightline2  DCDC第二条线
        document.getElementById('DCDCaccumulator2left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline1')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightline2')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator2rightcircle')?.removeAttribute('class');
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-ho');
      },
      YCkd(){
        (document.getElementById('KD') as any).style.display = 'none';
        (document.getElementById('KDtestline1')as any).style.display = 'none';
        (document.getElementById('KDtestline2line1')as any).style.display = 'none';
        (document.getElementById('KDtestline2circle')as any).style.display = 'none';
        (document.getElementById('KDtestline2rect')as any).style.display = 'none';
        (document.getElementById('KDtestline2line2')as any).style.display = 'none';
        (document.getElementById('KDtestpath1line1')as any).style.display = 'none';
        (document.getElementById('KDtestpath1circle')as any).style.display = 'none';
        (document.getElementById('KDtestpath1rect')as any).style.display = 'none';
        (document.getElementById('KDtestpath1line2')as any).style.display = 'none';
        (document.getElementById('KDtestpath2line1')as any).style.display = 'none';
        (document.getElementById('KDtestpath2circle')as any).style.display = 'none';
        (document.getElementById('KDtestpath2rect')as any).style.display = 'none';
        (document.getElementById('KDtestpath2line2')as any).style.display = 'none';
        (document.getElementById('KDtestpath2circle2')as any).style.display = 'none';
        (document.getElementById('KDtestpath2rect2')as any).style.display = 'none';
        (document.getElementById('KDtestpath2line3')as any).style.display = 'none';
        (document.getElementById('diode1bottom')as any).setAttribute('x1','40.6%');//diode1bottom
        document.getElementById('diode1bottom')?.setAttribute('y1','40%');
        document.getElementById('diode1bottom')?.setAttribute('y2','40%');
        (document.getElementById('diode1right')as any).setAttribute('y2','40.5%');
        document.getElementById('diode2bottom')?.setAttribute('x1','61.7%');
     
      },
      showKd1(){//diode1bottom
        (document.getElementById('KD') as any).style.display = 'block';
        (document.getElementById('KDtestline1')as any).style.display = 'block';
        (document.getElementById('KDtestline2line1')as any).style.display = 'block';
        (document.getElementById('KDtestline2circle')as any).style.display = 'block';
        (document.getElementById('KDtestline2rect')as any).style.display = 'block';
        document.getElementById('diode1bottom')?.setAttribute('x1','41.5%');
        (document.getElementById('KDtestline1')as any).setAttribute('class','flow-from-end-to-begin');
        (document.getElementById('KDtestline2line1')as any).setAttribute('class','flow-from-begin-to-end');
        (document.getElementById('KDtestline2circle')as any).setAttribute('class','flow-from-begin-to-end');
        
      },
      showKd2(){
        (document.getElementById('diode1right')as any).setAttribute('y2','30.5%'); 
        document.getElementById('diode1bottom')?.setAttribute('y1','30.5%');
        document.getElementById('diode1bottom')?.setAttribute('y2','30.5%');
        document.getElementById('diode2bottom')?.setAttribute('x1','62.9%');
        (document.getElementById('KD') as any).style.display = 'block';
        (document.getElementById('KDtestpath1line1') as any).style.display = 'block';
        document.getElementById('KDtestpath1line1')?.setAttribute('class','flow-from-end-to-begin');
        (document.getElementById('KDtestpath1circle') as any).style.display = 'block';
        document.getElementById('KDtestpath1circle')?.setAttribute('class','flow-from-end-to-begin');
        (document.getElementById('KDtestpath1rect') as any).style.display = 'block';
        (document.getElementById('KDtestpath1line2') as any).style.display = 'block';
         document.getElementById('KDtestpath1line2')?.setAttribute('class','flow-from-end-to-begin');

        (document.getElementById('KDtestpath2line1') as any).style.display = 'block';
        document.getElementById('KDtestpath2line1')?.setAttribute('class','flow-from-begin-to-end');
        (document.getElementById('KDtestpath2circle') as any).style.display = 'block';
        document.getElementById('KDtestpath2circle')?.setAttribute('class','flow-from-begin-to-end');
        (document.getElementById('KDtestpath2rect') as any).style.display = 'block';
        (document.getElementById('KDtestpath2line2') as any).style.display = 'block';
         document.getElementById('KDtestpath2line2')?.setAttribute('class','flow-from-begin-to-end');
        (document.getElementById('KDtestpath2circle2') as any).style.display = 'block';
         document.getElementById('KDtestpath2circle2')?.setAttribute('class','flow-from-begin-to-end');
        (document.getElementById('KDtestpath2rect2') as any).style.display = 'block';





      },
      F1fcF2Wuxiao(){
        this.showbattery2grey();
        //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          if( i==2 ){
            document.getElementById(id)?.removeAttribute('class');
          }else if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }
          
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 2){
            document.getElementById(id)?.removeAttribute('class');
          }else if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end');
          document.getElementById(id)?.removeAttribute('class');
        }
        // outerright1 outerright2 整流器上面两条线
        document.getElementById('outerright1')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('outerright2')?.setAttribute('class','flow-from-end-to-begin');
        //diode1bottom diode1right diode1
        for(let i=1;i<2;i++){//二极管 diode1bottom
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          if(i==1){
            document.getElementById(id2)?.removeAttribute('class');
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id1)?.setAttribute('href','#my-diode');
          }
        }

        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 第一组
        document.getElementById('accumulator1line1U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vc'); 
        document.getElementById('accumulator1line1D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1line2U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1line2D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator');
        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left DCDCaccumulator2left DCDC第一条线
        document.getElementById('DCDCaccumulator1left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator1right')?.removeAttribute('class');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-ho');
       
      },
      showbattery2grey(){//第二组电池相关线路变灰
        let IDS = ['DCDCaccumulator2left','DCDCaccumulator2rightline1','DCDCaccumulator2rightline2',
        'diode2bottom', 'diode2right',
        'accumulator2line1U', 'accumulator2line1D','accumulator2line2U', 'accumulator2line2D',
        ]
        for(let i=0;i<IDS.length;i++){
          document.getElementById(IDS[i])?.setAttribute('class','lhx_BatteryNuclearCapacitygreyline');
        }
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-ho-grey');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vo-grey');
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator-grey');
        document.getElementById('diode2')?.setAttribute('href','#my-diode-grey');
        document.getElementById('DCDCaccumulator2rightcircle')?.setAttribute('class','lhx_BatteryNuclearCapacitygreycircle');
      
      },
      Showbattery2green(){//该方法其实没必要
        let IDS = ['DCDCaccumulator2left','DCDCaccumulator2rightline1','DCDCaccumulator2rightline2',
        'diode2bottom', 'diode2right',
        'accumulator2line1U', 'accumulator2line1D','accumulator2line2U', 'accumulator2line2D',
        ]
        for(let i=0;i<IDS.length;i++){
          document.getElementById(IDS[i])?.removeAttribute('class');
        }
        document.getElementById('switchho2')?.setAttribute('href','#my-switch-ho');
        document.getElementById('switchvc2')?.setAttribute('href','#my-switch-vo');
        document.getElementById('accumulator2')?.setAttribute('href','#my-accumulator');
        document.getElementById('diode2')?.setAttribute('href','#my-diode-grey');
        document.getElementById('DCDCaccumulator2rightcircle')?.removeAttribute('class');
      },
      F1heRongWuxiao(){
        this.showbattery2grey();
        //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end redline');
          if(i==2){
            document.getElementById(id)?.setAttribute('marker-start','url(#outertop2arrow)')// marker-start='url(#arrow)'
          }else if(i==6){//outertop6arrow
            document.getElementById(id)?.setAttribute('marker-start','url(#outertop6arrow)')
          } 
          
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 2){
            document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin redline');
          }
          if( i == 4){
            document.getElementById(id)?.setAttribute('marker-start','url(#outerbottom4arrow)');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end redline');
          if(i==1){//DCDCline1arrow
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin redline');
            document.getElementById(id)?.setAttribute('marker-start','url(#DCDCline1arrow)');
          }else{
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id1)?.setAttribute('marker-start','url(#outerleft2arrow)');
          }
        }
        // outerright1 outerright2 整流器上面两条线
        document.getElementById('outerright1')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('outerright2')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('outerright2')?.setAttribute('marker-start','url(#outerright2arrow)');
        //diode1bottom diode1right diode1
        for(let i=1;i<2;i++){//二极管 diode1bottom
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          if(i==1){
            document.getElementById(id2)?.removeAttribute('class');
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id1)?.setAttribute('href','#my-diode');
          }
        }

        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 第一组 
        document.getElementById('accumulator1line1U')?.removeAttribute('class');
        document.getElementById('accumulator1line1D')?.removeAttribute('class');
        document.getElementById('accumulator1line2U')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('accumulator1line2D')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','flow-from-end-to-begin redline')
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator-red')
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vo-red')
        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left DCDCaccumulator2left DCDC第一条线
        document.getElementById('DCDCaccumulator1left')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('DCDCaccumulator1left')?.setAttribute('marker-start','url(#DCDCaccumulator1leftarrow)');
        document.getElementById('DCDCaccumulator1right')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-hc-red');
      },
      F1tdfdF2Wuxiao(){
        this.showbattery2grey();
        //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          if(i != 2){
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }else{
            document.getElementById(id)?.removeAttribute('class');
          }
          
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 2){
            document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end');
          document.getElementById(id)?.removeAttribute('class');
          
        }
        // outerright1 outerright2 整流器上面两条线
        document.getElementById('outerright1')?.removeAttribute('class');
        document.getElementById('outerright2')?.removeAttribute('class');
        //diode1bottom diode1right diode1
        for(let i=1;i<2;i++){//二极管 diode1bottom
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          if(i==1){
            document.getElementById(id2)?.removeAttribute('class');
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id1)?.setAttribute('href','#my-diode');
          }
        }

        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 第一组 
        document.getElementById('accumulator1line1U')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vc'); 
        document.getElementById('accumulator1line1D')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator1line2U')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator1line2D')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator-red');
        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left DCDCaccumulator2left DCDC第一条线
        document.getElementById('DCDCaccumulator1left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator1right')?.removeAttribute('class');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-ho');
      },
      F1ycF2Wuxiao(){
        this.showbattery2grey();
        //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          if(i != 1){
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin redline');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end redline');
          }
          if(i==4){
            document.getElementById(id)?.setAttribute('marker-start','url(#outertop4arrow)');
          }
          if(i==6){
            document.getElementById(id)?.setAttribute('marker-start','url(#outertop6arrow)');
          }
          
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin redline');
          }else if( i==2 ){
            document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end redline');
          }
          if(i==4){
            document.getElementById(id)?.setAttribute('marker-start','url(#outerbottom4arrowFan)');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end redline');
          
          if(i==1){
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end redline');
            document.getElementById(id)?.setAttribute('marker-start','url(#DCDCline1arrowFan)');
          }else{
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id1)?.setAttribute('marker-start','url(#outerleft2arrow)');
          }
          
        }
        // outerright1 outerright2 整流器上面两条线
        document.getElementById('outerright1')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('outerright2')?.setAttribute('class','flow-from-end-to-begin redline');
        document.getElementById('outerright2')?.setAttribute('marker-start','url(#outerright2arrow)');
        //diode1bottom diode1right diode1
        for(let i=1;i<2;i++){//二极管 diode1bottom
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          if(i==1){
            document.getElementById(id2)?.removeAttribute('class');
            document.getElementById(id)?.removeAttribute('class');
            document.getElementById(id1)?.setAttribute('href','#my-diode');
          }
        }

        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 第一组 
        document.getElementById('accumulator1line1U')?.removeAttribute('class');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vo-red'); 
        document.getElementById('accumulator1line1D')?.removeAttribute('class');
        document.getElementById('accumulator1line2U')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('accumulator1line2D')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator');
        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left DCDCaccumulator2left DCDC第一条线
        document.getElementById('DCDCaccumulator1left')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('DCDCaccumulator1right')?.setAttribute('class','flow-from-begin-to-end redline');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-hc-red');
      },
      F1KdF2Wuxiao(){
        this.showbattery2grey();
        this.showKd1();
            //上外围大圈6条
        for(let i=1;i<7;i++){
          let id = 'outertop'+ i;
          if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }else if(i == 2){
            document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }
        }
        //下外围大圈4条
        for(let i=1;i<5;i++){
          let id = 'outerbottom'+ i;
          if(i == 1){
            document.getElementById(id)?.setAttribute('class','flow-from-end-to-begin');
          }else if( i==2 ){
            document.getElementById(id)?.removeAttribute('class');
          }else{
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
          }
          
        }
        //左右边两条 DCDCline1 DCDCline2 outerleft2 outerleft1
        for(let i=1;i<3;i++){
          let id = 'DCDCline'+ i;
          let id1= 'outerleft'+ i;
          document.getElementById(id1)?.setAttribute('class','flow-from-begin-to-end');
          document.getElementById(id)?.removeAttribute('class');
        }
        // outerright1 outerright2 整流器上面两条线
        document.getElementById('outerright1')?.setAttribute('class','flow-from-end-to-begin');
        document.getElementById('outerright2')?.setAttribute('class','flow-from-end-to-begin');
        //diode1bottom diode1right diode1
        for(let i=1;i<2;i++){//二极管 diode1bottom
          let id = 'diode' + i +'bottom';
          let id1 = 'diode' + i;
          let id2 = 'diode' + i + 'right'
          if(i==1){
            document.getElementById(id2)?.setAttribute('class','flow-from-end-to-begin');
            document.getElementById(id)?.setAttribute('class','flow-from-begin-to-end');
            document.getElementById(id1)?.setAttribute('href','#my-diode');
          }
        }

        //DCDC模快DCDC  整流器generatrix  负载load -变灰
        document.getElementById('load')?.setAttribute('href','#my-load');
        document.getElementById('DCDC')?.setAttribute('href','#my-DCDC');
        document.getElementById('generatrix')?.setAttribute('href','#my-generatrix');

        // accumulator1line1U accumulator1line1D accumulator1line2U accumulator1line2D 第一组 
        document.getElementById('accumulator1line1U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('switchvc1')?.setAttribute('href','#my-switch-vc'); 
        document.getElementById('accumulator1line1D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1line2U')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1line2D')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('display','block')
        document.getElementById('DCDCaccumulator2rightline2line')?.setAttribute('class','flow-from-begin-to-end');
        document.getElementById('accumulator1')?.setAttribute('href','#my-accumulator');
        // DCDCaccumulator1left switchho1  DCDCaccumulator1right DCDCaccumulator1left DCDCaccumulator2left DCDC第一条线
        document.getElementById('DCDCaccumulator1left')?.removeAttribute('class');
        document.getElementById('DCDCaccumulator1right')?.removeAttribute('class');
        document.getElementById('switchho1')?.setAttribute('href','#my-switch-ho');
      },
      //移除所有箭头()
      removeArrow(){
        let Ids = [
          'outertop1',
          'outertop2',
          'outertop3',
          'outertop4',
          'outertop5',
          'outertop6',
          'outerleft1',
          'outerleft2',
          'outerbottom1',
          'outerbottom2',
          'outerbottom3',
          'outerbottom4',
          'outerright1',
          'outerright2',
          'accumulator1line1D',
          'accumulator1line2U',
          'accumulator1line2D',
          'accumulator2line1U',
          'accumulator2line1D',
          'accumulator2line2U',
          'accumulator2line2D',
          'DCDCline1',
          'DCDCline2',
          'DCDCaccumulator1left',
          'DCDCaccumulator1right',
          'DCDCaccumulator2left',
          'DCDCaccumulator2rightline1',
          'DCDCaccumulator2rightline2',
          'DCDCaccumulator2rightline2line',
          'diode1bottom',
          'diode1right',
          'diode2bottom',
          'diode2right',
        ]
        for(let i=0;i<Ids.length;i++){
          document.getElementById(Ids[i])?.removeAttribute('marker-start')
        }
      }
    },
  });
</script>
<style scoped>
line {
  stroke: rgb(0, 191, 10);
  /* fill: rgb(0, 191, 10); */
  stroke-width: 0.7%;
}
.redline{
   stroke: red;
  /* fill: rgb(0, 191, 10); */
  stroke-width: 0.7%;
}
.arrowline{
  stroke: rgb(0, 191, 10);
  /* fill: rgb(0, 191, 10); */
  stroke-width: 0.5%;
}
.DCDCaccumulator2rightline2line{
  stroke: grey;
  /* fill: rgb(0, 191, 10); */
  stroke-width: 0.5%;
}
 circle {
  stroke: rgb(0, 191, 10);
  stroke-width: 0.3%;
  fill: none;
  r: 0.7%;
}
 .circlelist {
  stroke-width: 0;
  r:8px !important;
}
 .flow-from-end-to-begin {
  stroke-dasharray: 15, 10;
  stroke-dashoffset: -20;
  animation: flow 0.3s linear infinite;
}
 .flow-from-begin-to-end {
  stroke-dasharray: 15, 10;
  stroke-dashoffset: 20;
  animation: flow 0.3s linear infinite;
}
 @keyframes flow {
  to {
    stroke-dashoffset: 0;
  }
}
 /* #batterynuclearcapacity line {
  stroke-width: 0.9%;
} */
 #DCDCaccumulator2right {
  stroke-width: 0.7%;
}
 #my-DCDC-rect {
  stroke-width: 0.8%;
}
 #my-load-rect {
  stroke-width: 0.8%;
}
 /* #batterynuclearcapacity text {
  font-size: 14px !important;
} */
 #my-generatrix-rect {
  stroke-width: 0.8%;
}
 .lhx_BatteryNuclearCapacitygreyline {
  stroke: rgb(128, 128, 128);
  fill: rgb(128, 128, 128);
  stroke-width: 0.5%;
}
 .lhx_BatteryNuclearCapacityredline {
  stroke: rgb(255, 0, 0);
  fill: rgb(255, 0, 0);
  stroke-width: 0.5%;
}
 .lhx_BatteryNuclearCapacitygreyrect {
  stroke: rgb(128, 128, 128);
  fill: none;
  stroke-width: 0.2%;
}
 .lhx_BatteryNuclearCapacitygreycircle {
  stroke: rgb(128, 128, 128);
  stroke-width: 0.3%;
  fill: none;
  r: 0.7%;
}
 .lhx_BatteryNuclearCapacityredcircle {
  stroke: rgb(255, 0, 0);
  stroke-width: 0.3%;
  fill: none;
  r: 0.7%;
}
 .lhx_BatteryNuclearCapacitygreycircle2 {
  stroke: rgb(128, 128, 128);
  stroke-width: 0.7%;
  fill: none;
  r: 1.5%;
}
#DCDCaccumulator2rightcircle {
  stroke-width: 0.7%;
  r: 1.5%;
}
.DCDCaccumulator2rightcirclegrey{
  stroke-width: 0.7%;
  stroke: rgb(128, 128, 128);
  fill: none;
  r: 1.5%;
}
 #KDtestline2circle {
  stroke-width: 0.7%;
  r: 1.5%;
}
 #KDtestpath1circle {
  stroke-width: 0.7%;
  r: 1.5%;
}
 #KDtestpath2circle {
  stroke-width: 0.7%;
  r: 1.5%;
}
 #KDtestpath2circle2 {
  stroke-width: 0.7%;
  r: 1.5%;
}
 #DCDCaccumulator2rightrect {
  stroke: #202731;
  fill: #202731;
  stroke-width: 2 !important;
}
 #KDtestline2rect {
  stroke: #202731;
  fill: #202731;
  stroke-width: 2 !important;
}
 #KDtestpath1rect {
  stroke: #202731;
  fill: #202731;
  stroke-width: 2 !important;
}
 #KDtestpath2rect {
  stroke: #202731;
  fill: #202731;
  stroke-width: 2 !important;
}
 #KDtestpath2rect2 {
  stroke: #202731;
  fill: #202731;
  stroke-width: 2 !important;
}
 .lhx_BatteryNuclearCapacitygreytext {
  font-size: 14px !important;
  fill: rgb(128, 128, 128);
}
 #my-switch-hc-red{

 }
/* .blinking-arrow {
  animation: blink 3.5s infinite;
}

@keyframes blink {
  0% { fill: #FFFF00; }
  90% { fill: transparent; }
  100% { fill: #FFFF00; }
} */
</style>
