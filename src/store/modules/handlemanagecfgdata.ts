import dayjs from 'dayjs'
import { cloneDeep } from 'es-toolkit'
import { AmcfgStore } from '@/store/modules/amconfigStore'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { datacfgStore } from '@/views/powercomweb/datacfg/components/datacfg'
// const TreeMenuRouteStore = getTreeMenuRouteStore();
// const AMcfgStore = AmcfgStore();
// const datacfgInstance = datacfgStore();
// 获取站点数量

function SerchSiteCount(TreeInfo, type) {
  let siteNum = 0
  if (TreeInfo != undefined && Array.isArray(TreeInfo)) {
    for (let i = 0; i < TreeInfo.length; i++) {
      if (TreeInfo[i].TreeNodeType == 'ntStation') {
        siteNum = siteNum + 1
      }
      else {
        if (
          TreeInfo[i].ChildTreeNodeExInfos != undefined
          && TreeInfo[i].ChildTreeNodeExInfos.length > 0
        ) {
          // 递归调用，并返回结果
          siteNum += SerchSiteCount(TreeInfo[i].ChildTreeNodeExInfos, type)
        }
      }
    }
  }
  return siteNum
}
// 获取电源数量
function SerchPowerCount(TreeInfo, type) {
  let PowerNum = 0
  if (TreeInfo != undefined && Array.isArray(TreeInfo)) {
    for (let i = 0; i < TreeInfo.length; i++) {
      if (TreeInfo[i].TreeNodeType == 'ntDevice' && TreeInfo[i].TreeNodeResData.DeviceType == '电源') {
        PowerNum = PowerNum + 1
      }
      else {
        if (
          TreeInfo[i].ChildTreeNodeExInfos != undefined
          && TreeInfo[i].ChildTreeNodeExInfos.length > 0
        ) {
          // 递归调用，并返回结果
          PowerNum += SerchPowerCount(TreeInfo[i].ChildTreeNodeExInfos, type)
        }
      }
    }
  }
  return PowerNum
}
// 获取核容设备数量
function SerchHRDeviceCount(TreeInfo, type) {
  let HRDeviceNum = 0
  if (TreeInfo != undefined && Array.isArray(TreeInfo)) {
    for (let i = 0; i < TreeInfo.length; i++) {
      if (TreeInfo[i].TreeNodeType == 'ntDevice' && TreeInfo[i].TreeNodeResData.DeviceType == '核容') {
        HRDeviceNum = HRDeviceNum + 1
      }
      else {
        if (
          TreeInfo[i].ChildTreeNodeExInfos != undefined
          && TreeInfo[i].ChildTreeNodeExInfos.length > 0
        ) {
          // 递归调用，并返回结果
          HRDeviceNum += SerchHRDeviceCount(TreeInfo[i].ChildTreeNodeExInfos, type)
        }
      }
    }
  }
  return HRDeviceNum
}
// 获取蓄电池数量
function SerchBatteryCount(TreeInfo, type) {
  let BatteryNum = 0
  if (TreeInfo != undefined && Array.isArray(TreeInfo)) {
    for (let i = 0; i < TreeInfo.length; i++) {
      if (TreeInfo[i].TreeNodeType == 'ntDevice' && TreeInfo[i].TreeNodeResData.DeviceType == '蓄电池') {
        BatteryNum = BatteryNum + 1
      }
      else {
        if (
          TreeInfo[i].ChildTreeNodeExInfos != undefined
          && TreeInfo[i].ChildTreeNodeExInfos.length > 0
        ) {
          // 递归调用，并返回结果
          BatteryNum += SerchBatteryCount(TreeInfo[i].ChildTreeNodeExInfos, type)
        }
      }
    }
  }
  return BatteryNum
}
// 蓄电池组分析
async function SerchBatteryGroupFX(type) {
  const AMcfgStore = AmcfgStore()
  const TreeMenuRouteStore = getTreeMenuRouteStore()
  let good = [] as any
  let midgood = [] as any
  let bad = [] as any
  let TreeInfo = TreeMenuRouteStore.getMengageTreeNodeInfos
  const { GroupID, TreeNodeID } = TreeInfo[0]
  const Qdata = await TreeMenuRouteStore.GetRelateQuantitys(GroupID, TreeNodeID)
  if (Qdata.result.CUQuantityIDs.length > 0) {
    // const IDs = { QuantityIDs: Qdata.result.CUQuantityIDs };
    const IDs = {
      QuantityIDs: Qdata.result.CUQuantityIDs.map(
        item => item.QuantityID,
      ),
    }
    const res = await AMcfgStore.GetRealDataInfo(IDs)
    const Qinfo = res?.result
    const Qinfolist = Qinfo.filter(item =>
      item.QuantityName.includes('电池组SOH'),
    )
    for (let i = 0; i < Qinfolist.length; i++) {
      if (Qinfolist[i].QuantityValue >= 80) {
        good.push(Qinfolist[i])
      }
      else if (Qinfolist[i].QuantityValue < 80 && Qinfolist[i].QuantityValue >= 60) {
        midgood.push(Qinfolist[i])
      }
      else {
        bad.push(Qinfolist[i])
      }
    }
  }
  return [good.length, midgood.length, bad.length]
}

// 获取已核容数量

async function SerchYHRDeviceCount(TreeInfo) {
  const AMcfgStore = AmcfgStore()
  const TreeMenuRouteStore = getTreeMenuRouteStore()
  let YHRDeviceNum = 0
  // let TreeInfo = TreeMenuRouteStore.getMengageTreeNodeInfos
  const { GroupID, TreeNodeID } = TreeInfo[0]
  const Qdata = await TreeMenuRouteStore.GetRelateQuantitys(GroupID, TreeNodeID)
  if (Qdata.result.CUQuantityIDs.length > 0) {
    // const IDs = { QuantityIDs: Qdata.result.CUQuantityIDs };
    const IDs = {
      QuantityIDs: Qdata.result.CUQuantityIDs.map(
        item => item.QuantityID,
      ),
    }
    const res = await AMcfgStore.GetRealDataInfo(IDs)
    const Qinfo = res?.result
    const Qinfolist = Qinfo.filter(item =>
      item.QuantityName.includes('最后一次核容成功结束时间'),
    )
    if (Qinfolist.length > 0) {
      const currentDate = new Date()
      currentDate.setMonth(0)
      currentDate.setDate(1)
      currentDate.setHours(0, 0, 0, 0)
      const currentD = Math.floor(currentDate.getTime() / 1000)
      for (let i = 0; i < Qinfolist.length; i++) {
        if (Qinfolist[i].QuantityValue > 0) { // 已核容
          YHRDeviceNum = YHRDeviceNum + 1
        }
        else {
        }
      }
    }
  }
  return YHRDeviceNum
}
// 按本年度已核容

async function JTHRSerchYHRDeviceCount(TreeInfo) {
  let Unknownarr = [] as any
  let Overarr = [] as any
  const AMcfgStore = AmcfgStore()
  const TreeMenuRouteStore = getTreeMenuRouteStore()
  // let TreeInfo = TreeMenuRouteStore.getMengageTreeNodeInfos
  const { GroupID, TreeNodeID } = TreeInfo[0]
  const Qdata = await TreeMenuRouteStore.GetRelateQuantitys(GroupID, TreeNodeID)
  if (Qdata.result.CUQuantityIDs.length > 0) {
    // const IDs = { QuantityIDs: Qdata.result.CUQuantityIDs };
    const IDs = {
      QuantityIDs: Qdata.result.CUQuantityIDs.map(
        item => item.QuantityID,
      ),
    }
    const res = await AMcfgStore.GetRealDataInfo(IDs)
    const Qinfo = res?.result
    const Qinfolist = Qinfo.filter(item =>
      item.QuantityName.includes('最后一次核容成功结束时间'),
    )
    TreeMenuRouteStore.setWorkState(Qinfo, TreeInfo)
    if (Qinfolist.length > 0) {
      const currentDate = new Date()
      currentDate.setMonth(0)
      currentDate.setDate(1)
      currentDate.setHours(0, 0, 0, 0)
      const currentD = Math.floor(currentDate.getTime() / 1000)
      for (let i = 0; i < Qinfolist.length; i++) {
        if (Qinfolist[i].QuantityValue >= currentD) { // 已核容
          Overarr.push(Qinfolist[i].QuantityValue)
        }
        else {
          Unknownarr.push(Qinfolist[i].QuantityValue)
        }
      }
    }
  }
  else {
    TreeMenuRouteStore.setWorkState([], TreeInfo)
  }
  return [Unknownarr.length, Overarr.length]
}
// async function SiteVCount(nodeinfos,type){//按照电压等级
//   let voltagelevelarr = [] as any;

//   for (let i = 0; i < nodeinfos.length; i++) {
//     if (
//       nodeinfos[i].TreeNodeType == 'ntStation' &&
//       nodeinfos[i].TreeNodeResData?.EpolicyResourceinfo?.VoltageLevel &&
//       nodeinfos[i].TreeNodeResData?.EpolicyResourceinfo?.VoltageLevel  !== 'VlNULL'
//     ) {
//       voltagelevelarr.push(nodeinfos[i].TreeNodeResData.EpolicyResourceinfo.VoltageLevel);
//     }
//     if (nodeinfos[i].ChildTreeNodeExInfos) {
//       const childVoltageLevels = await SiteVCount(nodeinfos[i].ChildTreeNodeExInfos,type);
//       voltagelevelarr = voltagelevelarr.concat(childVoltageLevels);
//     }
//   }

//   return voltagelevelarr;
// }
async function SiteVCount(nodeinfos, type) {
  let voltagelevelarr = [] as any
  for (let i = 0; i < nodeinfos.length; i++) {
    const resourceInfo = nodeinfos[i].TreeNodeResData?.EpolicyResourceinfo
    if (
      nodeinfos[i].TreeNodeType === 'ntStation'
      && resourceInfo
      && resourceInfo.VoltageLevel
      // && resourceInfo.VoltageLevel !== 'VlNULL'
    ) {
      voltagelevelarr.push(resourceInfo.VoltageLevel)
    }
    if (nodeinfos[i].ChildTreeNodeExInfos) {
      const childVoltageLevels = await SiteVCount(nodeinfos[i].ChildTreeNodeExInfos, type)
      voltagelevelarr = voltagelevelarr.concat(childVoltageLevels)
    }
  }
  return voltagelevelarr
}

// 电源统计 按品牌

async function PowercountByBand(nodeinfos, type, PowerIDS) {
  let devicebrandarr = [] as any
  for (let i = 0; i < nodeinfos.length; i++) {
    if (
      nodeinfos[i].TreeNodeType == 'ntDevice'
      && nodeinfos[i].TreeNodeResData?.DeviceType
      && nodeinfos[i].TreeNodeResData.DeviceType == '电源'
    ) {
      if (nodeinfos[i].TreeNodeResData.DeviceBrand != undefined && nodeinfos[i].TreeNodeResData.DeviceBrand != '') {
        devicebrandarr.push(nodeinfos[i].TreeNodeResData.DeviceBrand)
        PowerIDS.push(nodeinfos[i].TreeNodeID)
      }
    }
    if (nodeinfos[i].ChildTreeNodeExInfos) {
      const childVoltageLevels = await PowercountByBand(nodeinfos[i].ChildTreeNodeExInfos, type, PowerIDS)
      devicebrandarr = devicebrandarr.concat(childVoltageLevels)
    }
  }
  return devicebrandarr
}
// 电源统计 按告警等级
async function PowercountByAlarmLevel(nodeinfos, type, PowerIDS) {
  const TreeMenuRouteStore = getTreeMenuRouteStore()
  let TreeInfo = TreeMenuRouteStore.getMengageTreeNodeInfos
  const { GroupID } = TreeInfo[0]
  const IDs = { GroupID, TreeNodeIDs: PowerIDS }
  const res = await TreeMenuRouteStore.GetTreeNodeStates(IDs)// 获取点位状态
  const Qinfo = res?.result
  return Qinfo
}

// 蓄电池组统计按品牌
async function BatterycountByBand(nodeinfos, type) {
  let devicebrandarr = [] as any
  for (let i = 0; i < nodeinfos.length; i++) {
    if (
      nodeinfos[i].TreeNodeType == 'ntDevice'
      && nodeinfos[i].TreeNodeResData?.DeviceType
      && nodeinfos[i].TreeNodeResData.DeviceType == '蓄电池'
    ) {
      if (nodeinfos[i].TreeNodeResData.DeviceBrand != undefined && nodeinfos[i].TreeNodeResData.DeviceBrand != '') {
        devicebrandarr.push(nodeinfos[i].TreeNodeResData.DeviceBrand)
      }
    }
    if (nodeinfos[i].ChildTreeNodeExInfos) {
      const childVoltageLevels = await BatterycountByBand(nodeinfos[i].ChildTreeNodeExInfos, type)
      devicebrandarr = devicebrandarr.concat(childVoltageLevels)
    }
  }
  return devicebrandarr
}
// 蓄电池组 统计按电压等级
async function BatterycountByVlevel(nodeinfos, type) {
  let devicebrandarr = [] as any
  for (let i = 0; i < nodeinfos.length; i++) {
    if (
      nodeinfos[i].TreeNodeType == 'ntDevice'
      && nodeinfos[i].TreeNodeResData?.DeviceType
      && nodeinfos[i].TreeNodeResData.DeviceType == '蓄电池'
    ) {
      if (nodeinfos[i].TreeNodeResData.DeviceVolLvl != undefined && nodeinfos[i].TreeNodeResData.DeviceVolLvl != '') {
        devicebrandarr.push(nodeinfos[i].TreeNodeResData.DeviceVolLvl)
      }
    }
    if (nodeinfos[i].ChildTreeNodeExInfos) {
      const childVoltageLevels = await BatterycountByVlevel(nodeinfos[i].ChildTreeNodeExInfos, type)
      devicebrandarr = devicebrandarr.concat(childVoltageLevels)
    }
  }
  return devicebrandarr
}

// 获取全部告警  以及当前节点告警情况
async function GetAlarmInfos(GroupID, TreeNodeID) {
  const datacfgInstance = datacfgStore()
  let Alarm = [] as any
  const TreeMenuRouteStore = getTreeMenuRouteStore()
  const res = await datacfgInstance.WGetAlarmInfos(GroupID, TreeNodeID)
  if (res != undefined) {
    let AlarmInfo = [res]
    // let TreeInfo = JSON.parse(JSON.stringify((TreeMenuRouteStore.getMengageTreeNodeInfos)))
    let TreeInfo = cloneDeep(TreeMenuRouteStore.getMengageTreeNodeInfos)
    let flatTreeInfo = flattenTree(TreeInfo)
    let alarmlist = FianllAlarmlist(AlarmInfo, flatTreeInfo) || []// 最终告警列表 全部告警 以及当前节点告警
    TreeMenuRouteStore.setAlarmlist(alarmlist)
  }
  return Alarm
}
function FianllAlarmlist(AlarmInfo, flatTreeInfo = '') {
  let allAlarmInfos = [] as any
  let context = {
    areaname: '',
    sitename: '',
    roomname: '',
    devicename: '',
    areaId: '',
    siteId: '',
    roomId: '',
    deviceId: '',
    deviceType: '',
  }

  function processAlarmNode(node, context) {
    // 根据 TreeNodeType 更新上下文
    switch (node.TreeNodeType) {
      case 'ntArea':
        context.areaname = node.TreeNodeName
        context.sitename = ''
        context.roomname = ''
        context.devicename = ''
        context.areaId = node.TreeNodeID
        break
      case 'ntStation':
        context.sitename = node.TreeNodeName
        context.roomname = ''
        context.devicename = ''
        context.siteId = node.TreeNodeID
        break
      case 'ntRoom':
        context.roomname = node.TreeNodeName
        context.devicename = ''
        context.roomId = node.TreeNodeID
        break
      case 'ntDevice':
        context.devicename = node.TreeNodeName
        context.deviceId = node.TreeNodeID
        context.deviceType = CZDeviceType(flatTreeInfo, node.TreeNodeID)
        break
    }
    // 处理当前节点的 QuantityAlarmInfos
    if (node.QuantityAlarmInfos && node.QuantityAlarmInfos.length > 0) {
      node.QuantityAlarmInfos.forEach((info) => {
        // 1.统计告警之前先判断告警是否存在
        const index = allAlarmInfos.findIndex(item => item.QuantityID === info.QuantityID)
        if (index !== -1) { // 说明该告警已经存在
          if (node.TreeNodeID.length === (allAlarmInfos[index].TreeNodeID).length) { // 找到最大的TreeNodeID
            let MaxTreeNodeID = getMaxTreeNodeID([node.TreeNodeID, allAlarmInfos[index].TreeNodeID])
            if (MaxTreeNodeID === node.TreeNodeID) { // 自己是最大的那就把旧的用新的替换
              if (info.QuantityName.includes('时间') && info.QuantityAlarmValue.toString().length == 10) {
                info.QuantityAlarmValueString = dayjs.unix(info.QuantityAlarmValue - 28800).format('YYYY-MM-DD HH:mm:ss')
                info.QuantityAlarmValue = dayjs.unix(info.QuantityAlarmValue - 28800).format('YYYY-MM-DD HH:mm:ss')
              }
              allAlarmInfos[index] = {
                ...info,
                areaname: context.areaname,
                sitename: context.sitename,
                roomname: context.roomname,
                devicename: context.devicename,
                TreeNodeID: node.TreeNodeID,
                areaId: context.areaId,
                siteId: context.siteId,
                roomId: context.roomId,
                deviceId: context.deviceId,
                deviceType: context.deviceType || '',
                ASRIName: `${OrganizationASRIName(node.TreeNodeID, flatTreeInfo)}[${node.TreeNodeName}][${info.QuantityName}]`,
              }
            }
          }
          else { // 把TreeNodeID 长度长的这条告警替换之前的
            if (node.TreeNodeID.length > (allAlarmInfos[index].TreeNodeID).length) {
              if (info.QuantityName.includes('时间') && info.QuantityAlarmValue.toString().length == 10) {
                info.QuantityAlarmValueString = dayjs.unix(info.QuantityAlarmValue - 28800).format('YYYY-MM-DD HH:mm:ss')
                info.QuantityAlarmValue = dayjs.unix(info.QuantityAlarmValue - 28800).format('YYYY-MM-DD HH:mm:ss')
              }
              allAlarmInfos[index] = {
                ...info,
                areaname: context.areaname,
                sitename: context.sitename,
                roomname: context.roomname,
                devicename: context.devicename,
                TreeNodeID: node.TreeNodeID,
                areaId: context.areaId,
                siteId: context.siteId,
                roomId: context.roomId,
                deviceId: context.deviceId,
                deviceType: context.deviceType || '',
                ASRIName: `${OrganizationASRIName(node.TreeNodeID, flatTreeInfo)}[${node.TreeNodeName}][${info.QuantityName}]`,
              }
            }
          }
        }
        else {
          if (info.QuantityName.includes('时间') && info.QuantityAlarmValue.toString().length == 10) {
            info.QuantityAlarmValueString = dayjs.unix(info.QuantityAlarmValue - 28800).format('YYYY-MM-DD HH:mm:ss')
            info.QuantityAlarmValue = dayjs.unix(info.QuantityAlarmValue - 28800).format('YYYY-MM-DD HH:mm:ss')
          }
          allAlarmInfos.push({
            ...info,
            areaname: context.areaname,
            sitename: context.sitename,
            roomname: context.roomname,
            devicename: context.devicename,
            TreeNodeID: node.TreeNodeID, // TreeNodeID 说明当前告警量是关联在哪一层级的 可能是地区，站点。。。所有层都有可能
            areaId: context.areaId,
            siteId: context.siteId,
            roomId: context.roomId,
            deviceId: context.deviceId,
            deviceType: context.deviceType || '',
            ASRIName: `${OrganizationASRIName(node.TreeNodeID, flatTreeInfo)}[${node.TreeNodeName}][${info.QuantityName}]`,
          })
        }
      })
    }
    // 递归处理子节点
    if (node.ChildTreeNodeQuantityAlarmInfos && node.ChildTreeNodeQuantityAlarmInfos.length > 0) {
      node.ChildTreeNodeQuantityAlarmInfos.forEach((childNode) => {
        processAlarmNode(childNode, { ...context }) // 递归时传递当前上下文的拷贝
      })
    }
  }

  AlarmInfo.forEach(node => processAlarmNode(node, { ...context }))
  return allAlarmInfos
}
function getMaxTreeNodeID(strings) {
  return strings.reduce((max, current) => {
    const maxParts = max.split('@').map(Number)
    const currentParts = current.split('@').map(Number)
    for (let i = 0; i < maxParts.length; i++) {
      if (currentParts[i] > maxParts[i]) {
        return current
      }
      else if (currentParts[i] < maxParts[i]) {
        return max
      }
    }
    return max // If all parts are equal, keep max
  })
}

function flattenTree(tree: any[], childKey = 'children') {
  const result: any[] = []
  const stack = tree.slice().reverse()

  while (stack.length > 0) {
    const node = stack.pop()!
    result.push(node)

    const children = node[childKey]
    if (Array.isArray(children) && children.length > 0) {
      stack.push(...children.slice().reverse())
    }
  }

  return result
}

function OrganizationASRIName(TreeNodeID, flatTreeInfo) {
  let ASRIName = ''
  let parts = TreeNodeID.split('@')
  for (let i = 0; i < parts.length; i++) {
    let sub_s = parts.slice(0, i + 1).join('@')
    if (i != parts.length - 1 && i > 0) {
      let TreeNodeName = flatTreeInfo.find(item => item.TreeNodeID == sub_s).TreeNodeName
      if (TreeNodeName) {
        ASRIName += `[${TreeNodeName}]`
      }
    }
  }
  return ASRIName
}
// 查找告警
function getAlarmCount(AlarmInfo) {
  let FinallAlarmCount = [] as any
  for (let i = 0; i < AlarmInfo.length; i++) {
    if (AlarmInfo[i].QuantityAlarmInfos != undefined && AlarmInfo[i].QuantityAlarmInfos.length > 0) {
      FinallAlarmCount.push(
        AlarmInfo[i],
      )
    }
    else {
      if (AlarmInfo[i].ChildTreeNodeQuantityAlarmInfos && AlarmInfo[i].ChildTreeNodeQuantityAlarmInfos.length > 0) {
        const result = getAlarmCount(AlarmInfo[i].ChildTreeNodeQuantityAlarmInfos)
        FinallAlarmCount = FinallAlarmCount.concat(result)
      }
    }
  }
  return FinallAlarmCount
}
// 通过名称 和 id 查找 告警设备的设备类型 413
function CZDeviceType(TreeInfo, TreeNodeID) {
  let CurrentTreeData = TreeInfo.find(item => item.TreeNodeID == TreeNodeID)
  if (CurrentTreeData != undefined && CurrentTreeData.TreeNodeResData != undefined && CurrentTreeData.TreeNodeResData != null && CurrentTreeData.TreeNodeResData != '') {
    if (CurrentTreeData.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '700') {
      return '电源'
    }
    else if (CurrentTreeData.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '701') {
      return '蓄电池'
    }
    else if (CurrentTreeData.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '802') {
      return '核容'
    }
    else if (CurrentTreeData.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '801') {
      return '视频'
    }
    else if (CurrentTreeData.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '803') {
      return '环境'
    }
    else if (CurrentTreeData.TreeNodeResData?.EpolicyResourceinfo?.DeviceType === '800') {
      return '空调'
    }
    else {
      return '其他'
    }
  }
  else {
    return null
  }
}

// 电源分析
function GetAlarmLevelCountByBrand(TreeInfo, TreeNodeID) {
  let FinallAlarmCount = null as any
  for (let i = 0; i < TreeInfo.length; i++) {
    if (TreeInfo[i].TreeNodeID == TreeNodeID) {
      if (TreeInfo[i].TreeNodeResData != undefined && TreeInfo[i].TreeNodeResData.DeviceType != undefined) {
        if (TreeInfo[i].TreeNodeResData.DeviceType == '电源') {
          if (TreeInfo[i].TreeNodeResData.DeviceBrand != undefined && TreeInfo[i].TreeNodeResData.DeviceBrand != '') {
            FinallAlarmCount
              = {
                Brand: TreeInfo[i].TreeNodeResData.DeviceBrand,
                ID: TreeInfo[i].TreeNodeID,

              }
            break
          }
        }
      }
    }
    else if (TreeInfo[i].ChildTreeNodeExInfos && TreeInfo[i].ChildTreeNodeExInfos.length > 0) {
      // 在递归调用时，需要将结果返回给上层调用

      const result = GetAlarmLevelCountByBrand(TreeInfo[i].ChildTreeNodeExInfos, TreeNodeID)
      if (result) {
        return result
      }
    }
  }
  return FinallAlarmCount
}
// 单节蓄电池分析
function BatteryFX(GroupID, TreeNodeID) {
  const TreeMenuRouteStore = getTreeMenuRouteStore()
  const AMcfgStore = AmcfgStore()
  return new Promise((resolve, reject) => {
    TreeMenuRouteStore.GetRelateQuantitys(GroupID, TreeNodeID).then((res) => {
      const Qdata = res.result.CUQuantityIDs
      if (Qdata.length > 0) {
        // const IDs = { QuantityIDs: Qdata };
        const IDs = {
          QuantityIDs: Qdata.result.CUQuantityIDs.map(
            item => item.QuantityID,
          ),
        }
        AMcfgStore.GetRealDataInfo(IDs).then((res) => {
          const Qinfo = res?.result
          if (Qinfo != undefined && Qinfo.length > 0) {
            resolve(Qinfo)
          }
          else {
            resolve([])
          }
        }).catch((err) => {
          reject(err)
        })
      }
      else {
        resolve([])
      }
    }).catch((err) => {
      reject(err)
    })
  })
}
function BatteryBrandFX(TreeInfo) {
  let BatteryNum = [] as any
  if (TreeInfo != undefined && Array.isArray(TreeInfo)) {
    for (let i = 0; i < TreeInfo.length; i++) {
      if (
        TreeInfo[i].TreeNodeType == 'ntDevice'
        && TreeInfo[i].TreeNodeResData?.DeviceType
        && TreeInfo[i].TreeNodeResData.DeviceType == '蓄电池'
      ) {
        BatteryNum.push({
          Brand: TreeInfo[i].TreeNodeResData.DeviceBrand,
          ID: TreeInfo[i].TreeNodeID,
          GroupID: TreeInfo[i].GroupID,
        })
      }
      else if (
        TreeInfo[i].ChildTreeNodeExInfos != undefined
        && TreeInfo[i].ChildTreeNodeExInfos.length > 0
      ) {
        // 递归调用，并返回结果
        const result = BatteryBrandFX(TreeInfo[i].ChildTreeNodeExInfos)
        BatteryNum = BatteryNum.concat(result)
      }
    }
  }
  return BatteryNum
}

export {
  BatteryBrandFX,
  BatterycountByBand,
  BatterycountByVlevel,
  BatteryFX,
  CZDeviceType,
  flattenTree,
  GetAlarmInfos,
  GetAlarmLevelCountByBrand,
  JTHRSerchYHRDeviceCount,
  PowercountByAlarmLevel,
  PowercountByBand,
  SerchBatteryCount,
  SerchBatteryGroupFX,
  SerchHRDeviceCount,
  SerchPowerCount,
  SerchSiteCount,
  SerchYHRDeviceCount,
  SiteVCount,
}
