# 组件关系图 (Component Relationships)

本文档展示了核心业务模块 `MonitorSystem` (监控系统) 内的组件调用关系与层级结构。

## 概览 (MonitorSystem)

该模块是监控系统的主要视图层，涵盖了机房图、实时数据展示、历史记录等功能。

### 核心组件依赖图

```mermaid
graph TD
    %% 核心详情弹窗
    DetailsModal --> Infoshow
    DetailsModal --> ExtendInfoModal
    
    %% ATS 配置
    dispositionATSModal --> Infoshow
    
    %% 动态信息与数据展示
    DynamicInfo --> data
    Infoshow --> treeDataStore
    
    %% 台账与核容
    LedgerModal --> Infoshow
    BatterynuclearcapacityModal --> BatteryNuclearCapacity
    
    %% 电池管理与诊断
    BatteryTop3 --> batteryStore
    capacityControl --> VerifyModal
    HRKZ(核容控制) --> VerifyModal
    VerifyModal --> batteryStore
    
    %% 历史记录分析 (HRecord)
    HRecord --> HRBasicinfo(基础信息)
    HRecord --> HRDYWDfx(电压温度分析)
    HRecord --> HRRLFX(容量分析)
    HRecord --> HRVoltTX(电压曲线)
    HRecord --> HRDYDL(电压电流)
    HRecord --> VoltData(电压数据)
    HRecord --> CEJIEGUO(侧结果)
    HRecord --> HRWDdTX(温度特性)
    
    %% 机房与地图 (Room)
    Room --> ListtypeModalV1
    Room --> RoomAbbreviate
    Room2DMap --> Room3DMap
    
    %% 机房设备
    RoomDevice --> AMhistroyAlarmInfos
    RoomQinfo --> VerifyModal
    
    %% 图例说明:
    %% Infoshow: 核心信息展示组件
    %% VerifyModal: 操作验证/确认弹窗
    %% batteryStore: Pinia 电池状态管理
```

## 关键流程说明

### 1. 详情展示流 (DetailsModal)
- `DetailsModal` 是通用的设备详情容器。
- 内部复用了 `Infoshow` 组件来展示具体指标数据。
- `Infoshow` 会订阅 `treeDataStore` 获取实时测点数据。

### 2. 电池核容分析 (HRecord)
- `HRecord` 是电池核容记录的主入口。
- 下设多个子组件 (`HRVoltTX`, `HRDYDL`, etc.) 分别负责不同维度的图表展示 (ECharts)。

### 3. 机房视图 (Room)
- `Room` 组件负责整体机房布局展示。
- 包含 `RoomAbbreviate` (缩略图/简略信息)。
- 地图交互主要由 `Room2DMap` 和 `Room3DMap` (在 RoomMapContainer 中) 处理。
