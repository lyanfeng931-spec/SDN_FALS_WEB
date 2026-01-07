# 电源一张图 (Power One-Line Diagram)

## 概述

**电源一张图** (`PowerProofread.vue`) 是监控系统的核心高级功能之一，旨在为数据中心供电系统提供全链路的可视化监控、实时状态分析与智能诊断。它不仅展示静态的拓扑连接，还能根据实时电流/电压数据动态计算线缆负载率、流向以及设备的健康状态。

## 核心架构

该模块采用 **“数据驱动 + 状态传播”** 的架构模式。

```mermaid
graph TD
    API[后端 API] -->|GetResourceData| Init[初始化处理]
    API -->|GetRealData (60s轮询)| Periodic[周期更新]

    Init -->|Preprocess| DataStore[全局响应式数据源 (DataStore)]
    Periodic -->|Update| DataStore

    DataStore -->|State Change| StateProp[状态传播引擎]
    StateProp -->|Trigger| Diagnostics[智能诊断引擎]

    DataStore --> Topology[拓扑视图 (TopologyPanel)]
    DataStore --> Tables[设备列表 (AC/Rectifier/Load)]
    Diagnostics --> Warning[校核建议 (CapacityWarning)]
```

### 关键组件
- **Container**: `PowerProofread.vue` - 负责数据获取、定时任务调度、全局状态管理。
- **Visualization**: `panelPowerMap.vue` (TopologyPanel) - 基于 AntV G6 或类似库渲染电源拓扑。
- **Logic**:
  - `dataTransformer.ts`: 数据转换与清洗。
  - `updateDeviceState`: 状态传播算法核心。
  - `runDiagnostics`: 业务规则诊断核心。

## 核心算法逻辑

### 1. 拓扑预处理 (`preprocessAndGenerateCables`)
原始数据通常只有设备节点，缺少明确的“线缆”对象。该函数负责：
- 遍历所有设备的供电关系 (`ps` 字段)。
- 动态生成 **虚拟线缆 (Virtual Cable)** 对象。
- 识别并聚合 **主干线缆 (Trunk Cable)** (如直流屏到列头柜的汇流排)。
- 建立设备间的父子/机柜映射关系。

### 2. 状态传播机制 (`updateDeviceState`)
当任意设备的实时数据（如 `outputValue`）更新时，系统会自动计算受影响的下游链路：
1. **获取源头数据**: 读取上游设备（如直流屏、市电）的输出电压/电流。
2. **线缆状态计算**:
   - **负载率**: $Current / Ampacity$。
   - **断电判定**: 电压 < 1V 或 电流接近 0。
   - **流向判断**: 识别电池放电（反向流动）或正常供电。
   - **状态标记**: `Normal`(0), `PowerOff`(1), `Overload`(2)。
3. **级联更新**: 更新线缆状态对象，触发视图的自动重绘（如线缆变红、流动动画改变）。

### 3. 智能诊断引擎 (`runDiagnostics`)
基于 `DataStore` 中的最新状态，执行一系列业务规则检查：
- **负载率风险**:
  - > 85%: 严重告警 (Error)
  - > 70%: 需关注 (Warning)
- **电池健康度**:
  - 检查备电时间 (`standbyTime`) 是否 < 24小时。
  - 检测是否处于非预期的放电状态。
- **链路健康**:
  - 扫描所有线缆的 `hasOverload` 和 `hasPowerOff` 标记。

## 数据流详解

1. **初始化**:
   - 如果无数据 (`ResourceData` 为空)，显示 Excel 上传入口。
   - 解析 Excel/接口数据，构建设备 Map 和线缆 List。
2. **实时更新**:
   - 每 60 秒调用 `getRealData` 获取一批测点数据。
   - 调用 `reconstructDeviceData` 将测点值映射回设备对象结构。
   - 触发 `updateDeviceState` 进行全量状态重算。
3. **交互反馈**:
   - 拓扑图点击设备 -> 展示详情弹窗。
   - 诊断出问题 -> "校核建议" Tab 显示红点计数。

## 目录结构
- `src/views/powerMap/`
    - `powerProofread.vue` (主入口)
    - `panelPowerMap.vue` (拓扑渲染)
    - `panelCapacityWarning.vue` (告警列表)
    - `dataTransformer.ts` (数据工具)
