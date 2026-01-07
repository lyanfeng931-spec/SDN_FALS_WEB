import { message } from 'ant-design-vue'
import $ from 'jquery'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  addTreeNode,
  cloneTreeNode,
  delTreeNode,
  editTreeNode,
  getAllTreeNodes,
  getCURelateQuantity,
  getDeviceRelateQuantity,
  getQuantityRelateTreeNodeInfo,
  getRelateQuantity,
  getReportAllTreeNodes,
  getReportAllTreeNodesAsync,
  getReportAsyncResult,
  getReportTreeNodeQuantityAlarmInfos,
  getReportTreeNodeQuantityAlarmInfosAsync,
  getStorageBatteryStateCount,
  getSvgData,
  getTreeNodeStates,
  setRelateQuantity,
} from '@/api/sys/graphtree'
import { ErrorHandle } from '@/common/common'
import { router } from '@/router'
import { useMultipleTabStore } from '@/store/modules/multipleTab'
import { usePermissionStore } from '@/store/modules/permission'
import Network from '@/views/powercomweb/monitorsystem/components/Network'

const dashboardRoute2 = { // 配置管理树的初始路由
  path: '/monitorsystem',
  name: 'Monitorsystem',
  // component: '/powercomweb/monitorsystem/index',
  component: 'LAYOUT',
  redirect: '/monitorsystem/N0000S',
  meta: {
    orderNo: 1,
    title: '监控数据',
    icon: 'Site|svg',
  },
  children: [] as any,
}
interface TreeList {}
interface BorderPoint {
  eNodeState: number
  Points: any[]
  changeCenter: [0, 0]
  changeScale: 0
  fillcolor: any
  text: ['', '', boolean]
  ChildPoints: Array<[]>
}
interface BorderPoints {
  borderpoint: BorderPoint[]
}
const timedata = ref([])
let SvgData = null as any
export const getTreeMenuRouteStore = defineStore('TreeMenuRoute', {
  state: () => ({
    treelist: [] as any,
    treeInfo: null as any,
    BorderPoints: [] as any,
    changeCenter0: null as any,
    changeScale0: null as any,
    SubmenuItemColor: null as any,
    svgtimes: null as any,
    menageTreeinfo: [] as any,
    NewTreeList: [],
    allTreeData: [],
    DPalarmInfo: [],
    workState: [] as any,
    guzhangState: [] as any,
    alarmList: [] as any, // 告警列表
    WqralarmList: [] as any, // 未确认告警列表
    shishialarm: [] as any,
    coordinateNode: [] as any, // 显示站点列表
  }),
  getters: {
    getAllTreeNodeInfos(): TreeList[] {
      return this.treelist
    },
    getTreenodeInfos(): any {
      return this.treeInfo
    },
    getSubmenuItemColor(): any {
      return this.SubmenuItemColor
    },
    getsvgtimes(): any {
      return this.svgtimes
    },
    getMengageTreeNodeInfos(): any { // 配置管理左侧树目录信息
      return this.menageTreeinfo
    },
    getDPAlarmInfo(): any {
      return this.DPalarmInfo
    },
    // 获取故障状态
    getguzhangState(): any {
      return this.guzhangState
    },
    // 获取工作状态
    getworkState(): any {
      return this.workState
    },
    // 获取告警列表
    getalarmList(): any {
      return this.alarmList
    },
    getWqralarmList(): any { // 未确认告警列表
      return this.WqralarmList
    },
    // 获取大屏实时告警
    getshisihalarm(): any {
      return this.shishialarm
    },
    getCoordinateNode(): any {
      return this.coordinateNode
    },

  },
  actions: {
    setReshQuantityInfosFormIDs() {
      return 'update'
    },
    async getTreeMenuList() {
      dashboardRoute2.children = []
      // 获取配置管理的树信息
      let FinallTree = null as any
      try {
        // const tree = await getAllTreeNodes(localStorage.getItem('GroupID') as string)
        const tree = await getAllTreeNodes(localStorage.getItem('DataSetID') as string)
        FinallTree = tree.result
        // this.FillManageBorder(FinallTree);
        this.FinallManageTreeData(FinallTree)
        this.setMengageTreeNodeInfos(FinallTree)
        await this.CreateMenageTreeRoute(FinallTree)
        let menu = [] as any
        dashboardRoute2.children.push(FinallTree[0])
        dashboardRoute2.redirect = FinallTree[0].path
        menu = [dashboardRoute2]
        return menu
      }
      catch (error) {
        ErrorHandle(error)
        let menu = [] as any
        // dashboardRoute2.children.push(FinallTree[0])
        // dashboardRoute2.redirect = '/monitorsystem/N0000S',
        menu = [dashboardRoute2]
        return menu
      }
    },
    sortTree(Tree) {
      for (let m = 0; m < Tree.length; m++) {
        if (Tree[m].children.length != 0) {
          Tree[m].children.sort((a, b) => a.strTreeNodeName.localeCompare(b.strTreeNodeName))
          this.sortTree(Tree[m].children)
        }
      }
      return Tree
    },
    setTreelistseq(treelist) {
      this.treelist = treelist
    },
    setMengageTreeNodeInfos(info) {
      this.menageTreeinfo = info
    },
    FinallManageTreeData(TreeData) {
      // 数据添加chilidren 属性
      TreeData.forEach((item) => {
        // item.children = item.ChildTreeNodeExInfos;
        item.title = item.TreeNodeName
        item.key = item.TreeNodeID
        // item.parentKey = TreeData.TreeNodeID;
        if (item.ChildTreeNodeExInfos) {
          this.FinallManageTreeData(item.ChildTreeNodeExInfos)
        }
      })
    },
    async DelTreeNode(DataSetID, TreeNodeID) {
      await delTreeNode(DataSetID, TreeNodeID)
    },
    async AddTreeNode(param) {
      const addres = await addTreeNode(param)
      return addres
    },
    async EditTreeNode(param) {
      await editTreeNode(param)
    },
    SetRelateQuantitys(param) {
      let setres = setRelateQuantity(param)
      return setres
    },
    GetRelateQuantitys(DataSetID, TreeNodeID, config = {}) {
      let getres = getRelateQuantity(DataSetID, TreeNodeID, config)
      return getres
    },
    GetTreeNodeStates(param) {
      let statesres = getTreeNodeStates(param)
      return statesres
    },
    // 获取采集单元映射量ID
    GetCURelateQuantitys(DataSetID, CUID) {
      let result = [] as any
      getCURelateQuantity(DataSetID, CUID).then((res) => {
        result = res.result
        return result
      }).catch((err) => {
        // message.error('设备映射量ID获取失败')
        ErrorHandle(err)
      })
    },
    // 获取设备映射量ID
    GetDeviceRelateQuantitys(DataSetID, DeviceID) {
      let result = getDeviceRelateQuantity(DataSetID, DeviceID)
      return result
    },

    setTreenodeInfos(tree) {
      this.treeInfo = tree
    },
    setSubMenuItemColor(color) {
      this.SubmenuItemColor = color
    },
    setCoordinateNode(node) {
      this.coordinateNode = node
    },
    editTreelistseq(id, list) {
      // 更新全部信息
      for (let i = 0; i < (this.treelist as any).varAllTreeNodeInfos.length; i++) {
        if ((this.treelist as any).varAllTreeNodeInfos[i].strTreeNodeID == id) {
          (this.treelist as any).varAllTreeNodeInfos[i].ExtraData = {
            ZoomScale: list.ZoomScale,
            RegionData: list.RegionData,
            CenterPoint: list.CenterPoint,
            DisplayType: list.DisplayType,
            ChildRegionData: list.ChildRegionData,
            SceneUrl: list.SceneUrl,
            InputNumber: list.InputNumber,
            ModuleNumber: list.ModuleNumber,
            DCscreenNumber: list.DCscreenNumber,
            DispositionATS: list.DispositionATS,
            Type: list.Type,
            Brand: list.Brand,
            UpTime: list.UpTime,
            GroupIndex: list.GroupIndex,
            LoadCurrentQID: list.LoadCurrentQID,
            SubDevice: list.SubDevice,
            FileName: list.FileName,
          }
          break
        }
      }
      this.setTreelistseq(this.treelist)
    },
    async getSvgdata(svgdata) {
      try {
        const data = await getSvgData(svgdata)
        return data
      }
      catch (error) {
        // console.error(error);
        message.error({
          content: '接口请求超时,请检查数据服务是否断开,或者网络是否连接',
          key: '1',
        })
      }
    },
    FillMapBorder(list) {
      for (let i = 0; i < list.varAllTreeNodeInfos.length; i++) {
        let fill = null as any
        for (let j = 0; j < list.strPowerComColorParams.length; j++) {
          if (
            list.varAllTreeNodeInfos[i].eTreeNodeType == 0
            || list.varAllTreeNodeInfos[i].eTreeNodeType == 2
            || list.varAllTreeNodeInfos[i].eTreeNodeType == 1
          ) {
            // 先给根节点和6个地区的地图填充样式
            if (list.varAllTreeNodeInfos[i].eNodeState == list.strPowerComColorParams[j].ColorID) {
              fill = {
                type: 'simple-fill',
                color: list.strPowerComColorParams[j].ColorValue,
                outline: { color: 'black', width: 1 },
              }
              break
            }
          }
        }
        if (
          list.varAllTreeNodeInfos[i].eTreeNodeType == 0
          || list.varAllTreeNodeInfos[i].eTreeNodeType == 2
          || list.varAllTreeNodeInfos[i].eTreeNodeType == 1
        ) {
          if (list.varAllTreeNodeInfos[i].eTreeNodeType == 0) {
            if (list.varAllTreeNodeInfos[i].ExtraData != undefined) {
              this.changeCenter0 = list.varAllTreeNodeInfos[i].ExtraData.CenterPoint
              this.changeScale0 = list.varAllTreeNodeInfos[i].ExtraData.ZoomScale
            }
          }
          if (list.varAllTreeNodeInfos[i].ExtraData != undefined) {
            let isChildRegionData = false
            let PointArr
            let CpointArr
            if (list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData != undefined) {
              if (list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData.length != 0) {
                isChildRegionData = true // 子区域存在
              }
              if (typeof list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData == 'string') {
                if (list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData != '') {
                  CpointArr = eval(list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData)
                }
                else {
                  CpointArr = []
                }
              }
              else if (list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData == 0) {
                CpointArr = list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData
              }
              else {
                if (list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData == undefined) {
                  CpointArr = []
                }
                else {
                  CpointArr = list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData
                }
              }
            }
            if (typeof list.varAllTreeNodeInfos[i].ExtraData.RegionData == 'string') {
              if (list.varAllTreeNodeInfos[i].ExtraData.RegionData != '') {
                PointArr = eval(list.varAllTreeNodeInfos[i].ExtraData.RegionData)
              }
              else {
                PointArr = []
              }
            }
            else {
              if (list.varAllTreeNodeInfos[i].ExtraData.RegionData == undefined) {
                PointArr = []
              }
              else {
                PointArr = list.varAllTreeNodeInfos[i].ExtraData.RegionData
              }
            }
            // 添加是否存在子区域的标志 child  true false
            this.BorderPoints.push({
              eNodeState: list.varAllTreeNodeInfos[i].eNodeState,
              Points: PointArr,
              changeCenter: (list.varAllTreeNodeInfos[i].ExtraData.CenterPoint == undefined) ? [] : list.varAllTreeNodeInfos[i].ExtraData.CenterPoint,
              changeScale: (list.varAllTreeNodeInfos[i].ExtraData.ZoomScale == undefined) ? [] : list.varAllTreeNodeInfos[i].ExtraData.ZoomScale,
              text: [
                list.varAllTreeNodeInfos[i].strTreeNodeName,
                list.varAllTreeNodeInfos[i].strTreeNodeID,
                isChildRegionData,
                list.varAllTreeNodeInfos[i].eNodeState,
              ],
              // ChildPoints: list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData || [],
              ChildPoints: CpointArr,
              fillcolor: fill,
            })
          }
          else {
            let isChildRegionData = false
            // 添加是否存在子区域的标志 child  true false
            this.BorderPoints.push({
              eNodeState: list.varAllTreeNodeInfos[i].eNodeState,
              Points: [],
              changeCenter: [],
              changeScale: [],
              text: [
                list.varAllTreeNodeInfos[i].strTreeNodeName,
                list.varAllTreeNodeInfos[i].strTreeNodeID,
                isChildRegionData,
              ],
              ChildPoints: [],
              fillcolor: fill,
            })
          }
        }
      }
      const BorderStore = getBorderStore()
      BorderStore.setborderpoint(this.BorderPoints)
    },
    FillManageBorder(list) {
      this.BorderPoints = []
      let fill = null as any
      fill = {
        type: 'simple-fill',
        color: '#FA8072',
        outline: { color: 'black', width: 1 },
      }
      let isChildRegionData = false
      for (let i = 0; i < list.length; i++) {
        this.BorderPoints.push({
          eNodeState: 2,
          Points: eval(list[i].TreeNodeRegionData) || [],
          changeCenter: list[i].TreeNodeDisplayTypeData != null ? list[i].TreeNodeDisplayTypeData.CenterPoint || [] : [],
          changeScale: list[i].TreeNodeDisplayTypeData != null ? list[i].TreeNodeDisplayTypeData.ZoomScale || [] : [],
          text: [
            list[i].TreeNodeName,
            list[i].TreeNodeID,
            isChildRegionData,
          ],
          ChildPoints: [],
          fillcolor: fill,
        })
        if (list[i].ChildTreeNodeExInfos != undefined && list[i].ChildTreeNodeExInfos.length > 0) {
          for (let j = 0; j < list[i].ChildTreeNodeExInfos.length; j++) {
            this.BorderPoints.push({
              eNodeState: 2,
              Points: eval(list[i].ChildTreeNodeExInfos[j].TreeNodeRegionData) || [],
              changeCenter: list[i].ChildTreeNodeExInfos[j].TreeNodeDisplayTypeData != null ? list[i].ChildTreeNodeExInfos[j].TreeNodeDisplayTypeData.CenterPoint || [] : [],
              changeScale: list[i].ChildTreeNodeExInfos[j].TreeNodeDisplayTypeData != null ? list[i].ChildTreeNodeExInfos[j].TreeNodeDisplayTypeData.ZoomScale || [] : [],
              text: [
                list[i].ChildTreeNodeExInfos[j].TreeNodeName,
                list[i].ChildTreeNodeExInfos[j].TreeNodeID,
                isChildRegionData,
              ],
              ChildPoints: [],
              fillcolor: fill,
            })
          }
        }
      }
      const BorderStore = getBorderStore()
      BorderStore.setborderpoint(this.BorderPoints)
    },
    NodeImage(type, treeResult) {
      let imgName = '设备|svg'
      switch (type) {
        case 0:
          imgName = 'globe|svg'
          break
        case 1:
          imgName = 'folder|svg'
          break
        case 2:
          imgName = 'map|svg'
          break
        case 3:
          imgName = '站点|svg'
          break
        case 4:
          if (treeResult.eTreeNodeType == 4) {
            if (treeResult.ExtraData != undefined) {
              if (treeResult.ExtraData.Type != undefined && treeResult.ExtraData.Type.includes('电源')) {
                imgName = '电源|svg'
              }
              else if (treeResult.ExtraData.Type != undefined && treeResult.ExtraData.Type.includes('蓄电池')) {
                imgName = '蓄电池|svg'
              }
              else if (treeResult.ExtraData.Type != undefined && treeResult.ExtraData.Type.includes('核容')) {
                imgName = '核容|svg'
              }
              else {

              }
            }
          }
          break
        default:
          imgName = 'times-circle|svg'
      }
      return imgName
    },
    ManageTreeNodeImage(type, treeResult) {
      let imgName = '其他|svg'
      switch (type) {
        case 'ntRoot':
          imgName = 'globe|svg'
          break
        case 'ntStation':
          imgName = 'folder|svg'
          break
        case 'ntArea':
          imgName = 'map|svg'
          break
        case 'ntRoom':
          imgName = '站点|svg'
          break
        case 'ntDevice':
          if (treeResult.TreeNodeResData != undefined) {
            if (treeResult.TreeNodeResData.EpolicyResourceinfo != undefined && treeResult.TreeNodeResData.EpolicyResourceinfo.DeviceType != undefined) {
              if (treeResult.TreeNodeResData.EpolicyResourceinfo.DeviceType === '700') {
                imgName = '电源|svg'
              }
              else if (treeResult.TreeNodeResData.EpolicyResourceinfo.DeviceType === '701') {
                imgName = '电池|svg'
              }
              else if (treeResult.TreeNodeResData.EpolicyResourceinfo.DeviceType === '800') {
                imgName = '空调|svg'
              }
              else if (treeResult.TreeNodeResData.EpolicyResourceinfo.DeviceType === '801') {
                imgName = '视频|svg'
              }
              else if (treeResult.TreeNodeResData.EpolicyResourceinfo.DeviceType === '802') {
                imgName = '电池|svg'
              }
              else if (treeResult.TreeNodeResData.EpolicyResourceinfo.DeviceType === '803') {
                imgName = '环境|svg'
              }
              else {
                imgName = '其他|svg'
              }
            }
          }

          break
        default:
          imgName = 'times-circle|svg'
      }
      return imgName
    },
    async svgtime() {
      // console.log((this.getAllTreeNodeInfos as any).varAllTreeNodeInfos)

      const treenode = (this.getAllTreeNodeInfos as any).varAllTreeNodeInfos

      const filteredNodes = treenode.filter(
        node => node.ExtraData && node.ExtraData.Type && node.ExtraData.Type.includes('核容'),
      )
      const strTreeNodeArr = filteredNodes.map(node => [
        node.strTreeNodeName,
        node.strRefObjectID,
        node.strTreeNodeID,
      ])
      timedata.value.length = 0
      for (let i = 0; i < strTreeNodeArr.length; i++) {
        await GetSvgtime(
          strTreeNodeArr[i][0],
          strTreeNodeArr[i][1] || strTreeNodeArr[i][2],
          strTreeNodeArr[i][1],
          strTreeNodeArr[i][2],
        )
      }
      this.setsvgtimes(timedata.value)
      // console.log(timedata.value)

      return timedata.value
    },
    setsvgtimes(svgtimes) {
      this.svgtimes = svgtimes
    },
    CreateMenageTreeRoute(FinalTree) {
      if (Array.isArray(FinalTree) && FinalTree.length > 0) {
        FinalTree.forEach((node) => {
          const TreeNodeID = node.TreeNodeID.includes('@')
            ? node.TreeNodeID.replace(/@/g, 'r')
            : node.TreeNodeID

          // 设置节点的路由属性
          Object.assign(node, {
            path: `/monitorsystem/N${TreeNodeID}S`,
            component: '/powercomweb/monitorsystem/index',
            name: `/Monitorsystem/N${TreeNodeID}S`,
            children: node.ChildTreeNodeExInfos || [],
            meta: {
              title: node.TreeNodeName,
              icon: this.ManageTreeNodeImage(node.TreeNodeType, node),
            },
          })

          // 递归处理子节点
          if (node.children.length > 0) {
            this.CreateMenageTreeRoute(node.children)
          }
        })
      }
    },
    // 编辑本地数据 添加 修改  删除
    EditLocalMenageTreeInfo(NewInfo, type, parentID) {
      let currentId = null as any
      if (type == 'Add') {
        currentId = parentID
        NewInfo = this.FillMenageTreeInfo(NewInfo)
        NewInfo.ChildTreeNodeExInfos = []
        NewInfo.children = []
        NewInfo.component = '/powercomweb/monitorsystem/index'
        NewInfo.name = `/Monitorsystem/N${NewInfo.TreeNodeID.replace(/@/g, 'r')}S`
        NewInfo.path = `/monitorsystem/N${NewInfo.TreeNodeID.replace(/@/g, 'r')}S`
        NewInfo.meta = {
          title: NewInfo.TreeNodeName,
          icon: this.ManageTreeNodeImage(NewInfo.TreeNodeType, NewInfo),
        }
        NewInfo.title = NewInfo.TreeNodeName
        NewInfo.key = NewInfo.TreeNodeID
        // 节点排序编辑需要修改两个
        this.EditMenageTreeRouteMenu(NewInfo, type, currentId)
        this.SerchMenageTreeInfo(this.menageTreeinfo, NewInfo, type, parentID)
      }
      else if (type == 'Del') {
        currentId = NewInfo.TreeNodeID
        this.EditMenageTreeRouteMenu(NewInfo, type, currentId)
        this.SerchMenageTreeInfo(this.menageTreeinfo, NewInfo, type, NewInfo.TreeNodeID)
      }
      else if (type == 'Edit') {
        currentId = NewInfo.TreeNodeID
        this.EditMenageTreeRouteMenu(NewInfo, type, currentId)
        this.SerchMenageTreeInfo(this.menageTreeinfo, NewInfo, type, NewInfo.TreeNodeID)
      }
    },
    // 编辑路由 以及菜单 添加 修改  删除
    EditMenageTreeRouteMenu(NewInfo, Type, currentId) {
      const permissionStore = usePermissionStore() as any
      if (Type == 'Add') {
        for (let i = 0; i < permissionStore.getBackMenuList.length; i++) {
          if (permissionStore.getBackMenuList[i].name == '监控数据') {
            for (let j = 0; j < permissionStore.getBackMenuList[i].children?.length; j++) {
              // let CurrentMenu = permissionStore.getBackMenuList[i].children[j].children;
              let CurrentMenu = permissionStore.getBackMenuList[i].children[j]
              // console.log(CurrentMenu)
              this.SerchMenulist([CurrentMenu], this.SerchMenageTreeInfoName(this.menageTreeinfo, currentId), NewInfo)
            }
          }
        }
      }
      else if (Type == 'Edit') {
        for (let i = 0; i < permissionStore.getBackMenuList.length; i++) {
          if (permissionStore.getBackMenuList[i].name == '监控数据') {
            for (let j = 0; j < permissionStore.getBackMenuList[i].children?.length; j++) {
              this.SerchMenageMenuList(permissionStore.getBackMenuList[i].children, currentId, Type, NewInfo)
            }
          }
        }
      }
      else if (Type == 'Del') {
        for (let i = 0; i < permissionStore.getBackMenuList.length; i++) {
          if (permissionStore.getBackMenuList[i].name == '监控数据') {
            this.SerchMenageMenuList(permissionStore.getBackMenuList[i].children, currentId, Type, NewInfo)
            // for (let j = 0; j < permissionStore.getBackMenuList[i].children?.length; j++){
            //   this.SerchMenageMenuList(permissionStore.getBackMenuList[i].children,currentId,Type,NewInfo)
            // }
          }
        }
      }
      permissionStore.setBackMenuList(permissionStore.getBackMenuList) // 设置左侧目录菜单

      // 下面是设置路由
      let NewRoute = {
        name: `/Monitorsystem/N${NewInfo.TreeNodeID.replace(/@/g, 'r')}S`,
        path: `/monitorsystem/N${NewInfo.TreeNodeID.replace(/@/g, 'r')}S`,
        component: () => import('@/views/powercomweb/monitorsystem/index.vue'),
        meta: {
          title: NewInfo.TreeNodeName,
          icon: this.ManageTreeNodeImage(NewInfo.TreeNodeType, NewInfo),
        },
      }
      if (Type == 'Add') { // MonitorsystemParent
        router.addRoute('MonitorsystemParent', NewRoute)
      }
      else {
        if (Type == 'Edit') {
          router.removeRoute(NewInfo.TreeNodeName)
          router.addRoute('MonitorsystemParent', NewRoute)
        }
        else if (Type == 'Del') {
          router.removeRoute(NewInfo.TreeNodeName)
        }
      }
      permissionStore.setDynamicAddedRoute(true)
    },
    // 查找菜单
    SerchMenulist(CurrentMenu, parentPath, NewInfo) {
      for (let i = 0; i < CurrentMenu.length; i++) {
        if (CurrentMenu[i].path == parentPath) {
          if (CurrentMenu[i].children == undefined) {
            CurrentMenu[i].children = []
          }
          CurrentMenu[i].children.push(
            {
              hideMenu: false,
              title: NewInfo.TreeNodeName,
              name: NewInfo.TreeNodeName,
              path: `/monitorsystem/N${NewInfo.TreeNodeID.replace(/@/g, 'r')}S`,
              icon: this.ManageTreeNodeImage(NewInfo.TreeNodeType, NewInfo),
              children: [],
            },
          )
          CurrentMenu[i].children.sort((a, b) => {
            // 通过 TreeNodeName 属性对对象进行排序
            return a.name.localeCompare(b.name)
          })
          break
        }
        else {
          if (CurrentMenu[i].children != undefined && CurrentMenu[i].children.length > 0) {
            this.SerchMenulist(CurrentMenu[i].children, parentPath, NewInfo)
          }
        }
      }
    },
    SerchMenageTreeInfo(menageTreeinfo, NewInfo, type, parentID) {
      if (type == 'Add') { // 父节点ID
        for (let i = 0; i < menageTreeinfo.length; i++) {
          if (menageTreeinfo[i].TreeNodeID == parentID) {
            if (menageTreeinfo[i].ChildTreeNodeExInfos == undefined) {
              menageTreeinfo[i].ChildTreeNodeExInfos = []
            }
            menageTreeinfo[i].ChildTreeNodeExInfos.push(
              NewInfo,
            )
            // menageTreeinfo[i].children.push(
            //   NewInfo
            // )
            // menageTreeinfo[i].ChildTreeNodeExInfos.sort((a, b) => {
            //   // 通过 TreeNodeName 属性对对象进行排序
            //   return a.TreeNodeName.localeCompare(b.TreeNodeName)
            // })
            menageTreeinfo[i].children = menageTreeinfo[i].ChildTreeNodeExInfos
            this.setMengageTreeNodeInfos(this.menageTreeinfo)
            break
          }
          else if (menageTreeinfo[i].ChildTreeNodeExInfos != undefined && menageTreeinfo[i].ChildTreeNodeExInfos.length > 0) {
            this.SerchMenageTreeInfo(menageTreeinfo[i].ChildTreeNodeExInfos, NewInfo, type, parentID)
          }
        }
      }
      else if (type == 'Del') { // 当前节点ID
        for (let i = 0; i < menageTreeinfo.length; i++) {
          if (menageTreeinfo[i].TreeNodeID == parentID) {
            menageTreeinfo.splice(i, 1)
            this.setMengageTreeNodeInfos(this.menageTreeinfo)
            break
          }
          else if (menageTreeinfo[i].ChildTreeNodeExInfos != undefined && menageTreeinfo[i].ChildTreeNodeExInfos.length > 0) {
            this.SerchMenageTreeInfo(menageTreeinfo[i].ChildTreeNodeExInfos, NewInfo, type, parentID)
          }
        }
      }
      else if (type == 'Edit') {
        for (let i = 0; i < menageTreeinfo.length; i++) {
          if (menageTreeinfo[i].TreeNodeID == parentID) { // 当前节点ID
            this.FillMenageTreeInfo(NewInfo)
            menageTreeinfo[i].TreeNodeDescribe = NewInfo.TreeNodeDescribe
            menageTreeinfo[i].TreeNodeDisplayType = NewInfo.TreeNodeDisplayType
            menageTreeinfo[i].TreeNodeDisplayTypeData = NewInfo.TreeNodeDisplayTypeData
            menageTreeinfo[i].TreeNodeName = NewInfo.TreeNodeName
            menageTreeinfo[i].TreeNodeRegionData = NewInfo.TreeNodeRegionData
            menageTreeinfo[i].TreeNodeResData = NewInfo.TreeNodeResData
            menageTreeinfo[i].TreeNodeType = NewInfo.TreeNodeType
            menageTreeinfo[i].TreeNodeRefObjectID = NewInfo.TreeNodeRefObjectID
            menageTreeinfo[i].TreeNodePictureFile = NewInfo.TreeNodePictureFile
            menageTreeinfo[i].meta = {
              title: NewInfo.TreeNodeName,
              icon: this.ManageTreeNodeImage(NewInfo.TreeNodeType, NewInfo),
            }
            menageTreeinfo[i].TreeNodeDisplayTypeString = NewInfo.TreeNodeDisplayTypeString
            menageTreeinfo[i].TreeNodeTypeString = NewInfo.TreeNodeTypeString
            menageTreeinfo[i].title = NewInfo.TreeNodeName
            // menageTreeinfo.sort((a, b) => {
            //   // 通过 TreeNodeName 属性对对象进行排序
            //   return a.TreeNodeName.localeCompare(b.TreeNodeName)
            // })
            this.setMengageTreeNodeInfos(this.menageTreeinfo)
            break
          }
          else if (menageTreeinfo[i].ChildTreeNodeExInfos != undefined && menageTreeinfo[i].ChildTreeNodeExInfos.length > 0) {
            this.SerchMenageTreeInfo(menageTreeinfo[i].ChildTreeNodeExInfos, NewInfo, type, parentID)
          }
        }
      }
    },
    SerchMenageTreeInfoName(menageTreeinfo, ID) {
      const stack = [...menageTreeinfo]

      while (stack.length > 0) {
        const currentNode = stack.pop()

        if (currentNode.TreeNodeID == ID) {
          return currentNode.path
        }

        if (currentNode.ChildTreeNodeExInfos && currentNode.ChildTreeNodeExInfos.length > 0) {
          stack.push(...currentNode.ChildTreeNodeExInfos)
        }
      }
      return null // 如果没有找到匹配的节点，返回 null
    },
    SerchMenageMenuList(menulist, currentId, Type, NewInfo) {
      const targetPath = this.SerchMenageTreeInfoName(this.menageTreeinfo, currentId)
      // 定义递归函数用于处理嵌套层级
      const recursiveProcess = (nodes, parent = null) => {
        for (let i = 0; i < nodes.length; i++) {
          let currentNode = nodes[i]
          // 找到目标节点
          if (currentNode.path === targetPath) {
            if (currentNode.title !== NewInfo.TreeNodeName) {
              const tabStore = useMultipleTabStore()
              tabStore.closeTabByKey(currentNode.path, router)
            }
            if (Type === 'Edit') {
              // 修改节点信息
              currentNode.title = NewInfo.TreeNodeName
              currentNode.name = NewInfo.TreeNodeName
              currentNode.meta = {
                title: NewInfo.TreeNodeName,
                icon: this.ManageTreeNodeImage(NewInfo.TreeNodeType, NewInfo),
              }
              // 这里进行排序
              nodes.sort((a, b) => {
                // 通过 TreeNodeName 属性对对象进行排序
                return a.name.localeCompare(b.name)
              })
              return true // 修改成功后返回
            }
            else if (Type === 'Del') {
              // 删除节点
              if (parent) {
                parent.children.splice(i, 1) // 从父节点的 children 中删除
              }
              else {
                nodes.splice(i, 1) // 顶层节点删除
              }
              return true // 删除成功后返回
            }
          }
          // 如果有子节点，递归处理
          if (currentNode.children && currentNode.children.length > 0) {
            if (recursiveProcess(currentNode.children, currentNode)) {
              return true // 子节点操作成功后停止递归
            }
          }
        }
        return false // 未找到匹配的节点
      }
      // 开始递归处理
      recursiveProcess(menulist)
    },

    // 补充数据
    FillMenageTreeInfo(NewInfo) {
      if (NewInfo.TreeNodeDisplayType == 'dtMap') {
        NewInfo.TreeNodeDisplayTypeString = '地图'
      }
      else if (NewInfo.TreeNodeDisplayType == 'dtList') {
        NewInfo.TreeNodeDisplayTypeString = '列表'
      }
      else if (NewInfo.TreeNodeDisplayType == 'dt3D') {
        NewInfo.TreeNodeDisplayTypeString = '3D'
      }
      else if (NewInfo.TreeNodeDisplayType == 'dtCustom') {
        NewInfo.TreeNodeDisplayTypeString = '自定义'
      }
      if (NewInfo.TreeNodeType == 'ntArea') {
        NewInfo.TreeNodeTypeString = '区域'
      }
      else if (NewInfo.TreeNodeType == 'ntRoot') {
        NewInfo.TreeNodeTypeString = '区域'
      }
      else if (NewInfo.TreeNodeType == 'ntStation') {
        NewInfo.TreeNodeTypeString = '站'
      }
      else if (NewInfo.TreeNodeType == 'ntRoom') {
        NewInfo.TreeNodeTypeString = '机房'
      }
      else if (NewInfo.TreeNodeType == 'ntDevice') {
        NewInfo.TreeNodeTypeString = '设备'
      }
      return NewInfo
    },
    setDPAlarmInfo(info) {
      this.DPalarmInfo = info
      this.setGUZHANGState(info)
    },
    // 生成告警列表
    setAlarmlist(info) {
      this.alarmList = info
      this.setWqralarmList(info)
    },
    setWqralarmList(AlarmList) {
      this.WqralarmList = []
      for (let i = 0; i < AlarmList.length; i++) {
        if (!AlarmList[i].QuantityStateString.includes('已确认')) {
          this.WqralarmList.push(
            AlarmList[i],
          )
        }
      }
    },
    setShishialarm(info) {
      this.shishialarm = info
    },
    // 告警抽屉 告警数量统计
    GetDrawerAlarmCount() {
      let ZAlarm = this.alarmList.length// 总告警
      let YZAlarm = 0// 紧急告警
      let ZYAlarm = 0// 主要告警
      let CYAlarm = 0// 次要告警
      let TiShiAlarm = 0// 提示告警
      let YQRAlarm = 0// 已确认告警
      let WQRAlarm = 0// 未确认告警
      for (let i = 0; i < this.alarmList.length; i++) {
        if (this.alarmList[i].QuantityStateString.includes('已确认')) {
          YQRAlarm = YQRAlarm + 1
        }
        else {
          WQRAlarm = WQRAlarm + 1
        }
        if (this.alarmList[i].QuantityState == 'nsCriticalAck' || this.alarmList[i].QuantityState == 'nsCritical') { // 紧急告警
          YZAlarm = YZAlarm + 1
        }
        else if (this.alarmList[i].QuantityState == 'nsMajorAck' || this.alarmList[i].QuantityState == 'nsMajor') { // 主要告警
          ZYAlarm = ZYAlarm + 1
        }
        else if (this.alarmList[i].QuantityState == 'nsMinorAck' || this.alarmList[i].QuantityState == 'nsMinor') { // 次要告警
          CYAlarm = CYAlarm + 1
        }
        else if (this.alarmList[i].QuantityState == 'nsHint' || this.alarmList[i].QuantityState == 'nsHintAck') { // 提示告警
          TiShiAlarm = TiShiAlarm + 1
        }
      }
      return [ZAlarm, YZAlarm, ZYAlarm, CYAlarm, TiShiAlarm, YQRAlarm, WQRAlarm]
    },
    // 蓄电池组状态统计 工作状态 得去区分根节点  还是  地区节点
    async setWorkState(Info, TreeInfo) {
      this.workState = [] as any
      let FC = 0; let YC = 0; let HRFD = 0; let TDFD = 0; let NZCS = 0; let KDCS = 0; let TDBFD = 0
      if (Info != undefined && Info.length > 0) {
        for (let i = 0; i < Info.length; i++) {
          if (Info[i].QuantityName.includes('通信蓄电池远程核容系统工作状态')) {
            let type = Info[i].QuantityValue
            if (type == 0) {
              FC = FC + 1
            }
            else if (type == 1) {
              YC = YC + 1
            }
            else if (type == 2) {
              HRFD = HRFD + 1
            }
            else if (type == 3) {
              TDFD = TDFD + 1
            }
            else if (type == 4) {
              NZCS = NZCS + 1
            }
            else if (type == 5) {
              KDCS = KDCS + 1
            }
            else if (type == 6) {
              TDBFD = TDBFD + 1
            }
          }
          if (i == Info.length - 1) {
            this.workState.push(
              FC,
              YC,
              HRFD,
              TDFD,
              NZCS,
              KDCS,
              TDBFD,
            )
          }
        }
      }
      else {
        this.workState = [0, 0, 0, 0, 0, 0, 0]
      }
    },
    // 蓄电池组状态统计 故障状态 得去区分根节点  还是  地区节点
    setGUZHANGState(info) {
      this.guzhangState = [] as any
      let jieNZ = 0; let jieDY = 0; let jieWD = 0; let jieRL = 0; let ZUDY = 0; let ZUDL = 0
      if (info != undefined && info.length > 0) {
        for (let i = 0; i < info.length; i++) {
          if (info[i].QuantityAlarmInfos != undefined && info[i].QuantityAlarmInfos.length > 0) {
            for (let j = 0; j < info[i].QuantityAlarmInfos.length; j++) {
              let name = info[i].QuantityAlarmInfos[j].QuantityName
              let type = info[i].QuantityAlarmInfos[j].QuantityType
              if (name.includes('节电池内阻告警') && type == 'AI') {
                jieNZ = jieNZ + 1
              }
              else if (name.includes('节电池电压告警') && type == 'AI') {
                jieDY = jieDY + 1
              }
              else if (name.includes('节电池负极极柱温度') && type == 'AI') {
                jieWD = jieWD + 1
              }
              else if (name.includes('节电池剩余容量告警') && type == 'AI') {
                jieRL = jieRL + 1
              }
              else if (name.includes('组电池组电压') && type == 'AI') {
                ZUDY = ZUDY + 1
              }
              else if (name.includes('组电池组电流') && type == 'AI') {
                ZUDL = ZUDL + 1
              }
            }
          }
          if (i == info.length - 1) {
            this.guzhangState.push(
              jieNZ,
              jieDY,
              jieWD,
              jieRL,
              ZUDY,
              ZUDL,
            )
          }
        }
      }
      else {
        this.guzhangState = [0, 0, 0, 0, 0, 0]
      }
    },
    // 根据组ID获取全部树节点信息报告
    GetReportAllTreeNodes(ID, param = {}) {
      return getReportAllTreeNodes(ID, param)
    },
    // 根据组ID获取全部树节点信息报告异步
    GetReportAllTreeNodesAsync(ID, param = {}) {
      return getReportAllTreeNodesAsync(ID, param)
    },
    // 根据组ID获取全部树节点下面告警量信息报告
    GetReportTreeNodeQuantityAlarmInfos(ID, param = {}) {
      return getReportTreeNodeQuantityAlarmInfos(ID, param)
    },
    // 根据组ID获取全部树节点下面告警量信息报告异步
    GetReportTreeNodeQuantityAlarmInfosAsync(ID, param = {}) {
      return getReportTreeNodeQuantityAlarmInfosAsync(ID, param)
    },
    // 获取异步报告结果
    GetReportAsyncResult(ID) {
      return getReportAsyncResult(ID)
    },
    GetQuantityRelateTreeNodeInfo(DataSetID, QuantityID) {
      return getQuantityRelateTreeNodeInfo(DataSetID, QuantityID)
    },
    CloneTreeNode(param) {
      return cloneTreeNode(param)
    },
    GetStorageBatteryStateCount(DataSetID, TreeNodeID) {
      return getStorageBatteryStateCount(DataSetID, TreeNodeID)
    },

  },
})

async function GetSvgtime(strTreeNodeName, id, strRefObjectID, strTreeNodeID) {
  return new Promise((resolve, reject) => {
    Network.get(`/pwsvg/svg/${id}.svg`)
      .then((result) => {
        const TreeMenuRouteStore = getTreeMenuRouteStore()
        let $svg = $(result).find('svg')
        $svg.prevObject = $svg.prevObject.attr('id', 'svg_main')
        let objHaveSignID = $svg.prevObject.find('[eaglesign]')
        let objSignIDs = new Set()
        $.each(objHaveSignID, (index, e) => {
          objSignIDs.add(e.getAttribute('eaglesign'))
          index = index
        })
        let objIDArray = Array.from(objSignIDs)
        // console.log(objIDArray);
        let strJSON = JSON.stringify(objIDArray)
        let strjson = eval(`(${strJSON})`)
        TreeMenuRouteStore.getSvgdata(strjson)
          .then((strjson) => {
            SvgData = Object.values(strjson as any)
            let NCendtime = [] as any
            const dataMapping = [
              {
                key: '第1组最后一次核容结束时间',
                target: NCendtime,
                index: 0,
                transform: timeconversion2,
              },
              {
                key: '第2组最后一次核容结束时间',
                target: NCendtime,
                index: 1,
                transform: timeconversion2,
              },
            ]
            for (let j = 0; j < SvgData.length; j++) {
              const nodeName = SvgData[j].NodesName
              const nodeValue = SvgData[j].NodesValue.trim()

              for (const mapping of dataMapping) {
                if (nodeName.includes(mapping.key)) {
                  const targetArray = mapping.target
                  const index = mapping.index

                  targetArray[index]
                    = nodeValue === '无效' ? '无效' : mapping.transform(nodeValue)
                  break
                }
              }
            }

            for (let k = 0; k < dataMapping.length; k++) {
              (timedata.value as any).push({
                DeviceName: strTreeNodeName,
                ObjectID: strRefObjectID,
                DeviceID: strTreeNodeID,
                NCendtime: NCendtime[k] || '',
              })
            }
            // console.log(timedata.value)
            // console.log(SvgData, data1.value, strTreeNodeNameArr);
            resolve(undefined)
          })
          .catch((err) => {
            ErrorHandle(err)
            reject(err)
          })
      })
      .catch(() => {
        reject()
      })
  })
}
function timeconversion2(inputseconds) {
  const startDate = new Date(0) // 时间戳起始日期为 1970-01-01 00:00:00
  startDate.setSeconds(inputseconds - 28800)

  const year = startDate.getFullYear()
  const month = `0${startDate.getMonth() + 1}`.slice(-2)
  const day = `0${startDate.getDate()}`.slice(-2)
  const hours = `0${startDate.getHours()}`.slice(-2)
  const minutes = `0${startDate.getMinutes()}`.slice(-2)
  const seconds = `0${startDate.getSeconds()}`.slice(-2)

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}
export const getBorderStore = defineStore('BorderStore', {
  state: (): BorderPoints => ({
    borderpoint: [],
  }),
  getters: {
    getBorderPoint(): BorderPoint[] {
      return this.borderpoint
    },
  },
  actions: {
    setborderpoint(borderpoint) {
      this.borderpoint = borderpoint
      // console.log(this.borderpoint)
    },
    editborderpoint(id, list) {
      // console.log(list)
      for (let i = 0; i < this.borderpoint.length; i++) {
        if (id == this.borderpoint[i].text[1]) {
          (this.borderpoint[i] as any).Points = list.RegionData
          this.borderpoint[i].changeScale = list.changeScale
          this.borderpoint[i].changeCenter[0] = list.CenterPoint[0]
          this.borderpoint[i].changeCenter[1] = list.CenterPoint[1]
          if (typeof list.ChildRegionData != 'string' && list.ChildRegionData.length > 0) {
            this.borderpoint[i].text[2] = true
          }
          else {
            this.borderpoint[i].text[2] = false
          }
          if (list.ChildRegionData === 0) {
            this.borderpoint[i].text[2] = true
          }
          else {
            this.borderpoint[i].text[2] = false
          }
          // for (let j = 0; j < this.borderpoint[i].ChildPoints.length; j++) {
          //   (this.borderpoint[i] as any).ChildPoints[j] = list.ChildRegionData[j];
          // }
          (this.borderpoint[i] as any).ChildPoints = list.ChildRegionData
          break
        }
      }
      this.setborderpoint(this.borderpoint)
    },
  },
})
