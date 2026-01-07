import type { AllGraphTreeApiResult } from '@/api/sys/model/allGraphTreeInfo'
import { message } from 'ant-design-vue'
import { defineStore } from 'pinia'
import { getQuantity } from '@/api/sys/AmConfig/Amcfg'
// import { getAllTreeNodeStateApi, getSvgData,getAllTreeNode,addTreeNode,editTreeNode,
//   delTreeNode,relateQuantity,getTreeNodeData,setTreeNodeData
//  } from '@/api/sys/graphtree';
import {
  addTreeNode,
  delTreeNode,
  editTreeNode,
  getAllTreeNodes,
  // getAllTreeNodeStateApi,
  getRelateQuantity,
  getSvgData,
  setRelateQuantity,
} from '@/api/sys/graphtree'

interface TreeList {}
interface TreeData {
  title: string
  key: string
  type: string
  svgid: string
  showType: string
  CenterPoint: []
  nodetate: {}
  SceneUrl: ''
  InputNumber: number
  ModuleNumber: number
  DCscreenNumber: number
  DispositionATS: []
  children: [
    {
      title: string
      key: string
      type: string
      svgid: string
      showType: string
      ZoomScale: number
      CenterPoint: []
      RegionData: []
      ChildRegionData: []
      nodetate: {}
      SceneUrl: ''
      InputNumber: number
      ModuleNumber: number
      DCscreenNumber: number
      DispositionATS: []
    },
  ]
}
interface BorderPoint {
  eNodeState: number
  Points: []
  changeCenter: [0, 0]
  changeScale: 0
  fillcolor: {}
  text: ['', '', boolean]
  ChildPoints: Array<[]>
}
interface TreeListseq {
  treelist: AllGraphTreeApiResult[]
}
interface TreeDataseq {
  treedata: TreeData[]
}
interface BorderPoints {
  borderpoint: BorderPoint[]
}
export const getTreeListStore = defineStore('TreeListStore', {
  state: (): TreeListseq => ({
    treelist: [],
  }),
  getters: {
    getAllTreeNodeInfos(): TreeList[] {
      return this.treelist
    },
  },
  actions: {
    setTreelistseq(treelist) {
      this.treelist = treelist
    },
    editTreelistseq(id, list) {
      // 更新全部信息
      for (let i = 0; i < (this.treelist as any).varAllTreeNodeInfos.length; i++) {
        if ((this.treelist as any).varAllTreeNodeInfos[i].strTreeNodeID == id) {
          // ((this.treelist as any).varAllTreeNodeInfos)[i]["ExtraData"] = {ZoomScale:list.ZoomScale,RegionData:list.RegionData,CenterPoint:list.CenterPoint,DisplayType:list.DisplayType}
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
          }
          break
        }
      }
      this.setTreelistseq(this.treelist)
    },
    async getTreelistseq() {
      let tree: AllGraphTreeApiResult = [] as any
      try {
        // tree = (await getAllTreeNodeStateApi()) as AllGraphTreeApiResult
        this.setTreelistseq(tree)
      }
      catch (error) {
        console.log('getAllTreeNodeState?HaveExtraData=true', error)
        message.error({
          content: '接口请求超时,请检查数据服务是否断开,或者网络是否连接',
          key: '1',
        })
      }
    },
    async getSvgdata(svgdata) {
      try {
        const data = await getSvgData(svgdata)
        return data
      }
      catch (error) {
        // console.error(error);
        console.log('getNodesStateByNodesID', error)
        message.error({
          content: '接口请求超时,请检查数据服务是否断开,或者网络是否连接',
          key: '1',
        })
      }
    },
  },
})
export const getTreeDataStore = defineStore('TreeDataStore', {
  state: (): TreeDataseq => ({
    treedata: [],
  }),
  getters: {
    getTreedata(): TreeData[] {
      return this.treedata
    },
  },
  actions: {
    setTreeData(treedata) {
      this.treedata = treedata
    },
    editTreedata(id, list) {
      // 更新树
      this.FindTreedata(id, this.treedata, list)
      this.setTreeData(this.treedata)
    },
    FindTreedata(id, data, list) {
      // 把 arr换成list
      for (let i in data) {
        if (data[i].key == id) {
          // data[i].showType = type;
          // if (data[i].CenterPoint != undefined) {
          //     data[i].CenterPoint = arr;
          // }
          data[i].ZoomScale = list.ZoomScale
          data[i].RegionData = list.RegionData
          data[i].CenterPoint = list.CenterPoint
          data[i].showType = list.DisplayType
          data[i].ChildRegionData = list.ChildRegionData
          data[i].SceneUrl = list.SceneUrl
          data[i].InputNumber = list.InputNumber
          data[i].ModuleNumber = list.ModuleNumber
          data[i].DCscreenNumber = list.DCscreenNumber
          data[i].DispositionATS = list.DispositionATS
          break
        }
        else if (data[i].children && data[i].children.length > 0) {
          this.FindTreedata(id, data[i].children, list)
        }
      }
    },
  },
})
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
      for (let i = 0; i < this.borderpoint.length; i++) {
        if (id == this.borderpoint[i].text[1]) {
          // for (let j = 0; j < this.borderpoint[i].Points.length; j++) {
          //   (this.borderpoint[i] as any).Points[j] = list.RegionData[j];
          // }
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
export const getNewTreeListStore = defineStore('BorderStore', {
  state: () => ({
    NewTreeList: [],
    allTreeData: [],
  }),
  getters: {
    getTreelist(): any {
      // 最终图形树
      return this.NewTreeList
    },
    getAllNodeInfos(): any {
      // 所有节点数据
      return this.allTreeData
    },
  },
  actions: {
    setTreelist(treelist) {
      this.NewTreeList = treelist
    },
    setNodeInfos(nodeInfos) {
      this.allTreeData = nodeInfos
    },
    async GetAllTreeNodes(UserID) {
      try {
        this.NewTreeList = []
        const result = await getAllTreeNodes(UserID)
        let alltreenodes = result.result
        // console.log(alltreenodes);

        this.FinallTreeData(alltreenodes)

        this.setTreelist(alltreenodes[0])
        this.setNodeInfos(alltreenodes[0])
      }
      catch (error) {
        console.log(error)
      }
    },
    FinallTreeData(TreeData) {
      // 数据添加chilidren 属性
      TreeData.forEach((item) => {
        item.children = item.ChildTreeNodeExInfos
        item.title = item.TreeNodeName
        item.key = item.TreeNodeID
        if (item.ChildTreeNodeExInfos) {
          this.FinallTreeData(item.ChildTreeNodeExInfos)
        }
      })
    },
    DelTreeNode(UserID, TreeNodeID) {
      let delres = delTreeNode(UserID, TreeNodeID)
      return delres
    },
    AddTreeNode(param) {
      let addres = addTreeNode(param)
      return addres
    },
    EditTreeNode(param) {
      let editres = editTreeNode(param)
      return editres
    },
    async SetRelateQuantitys(param) {
      const res = await setRelateQuantity(param)
      return res
    },
    GetRelateQuantitys(GroupID, TreeNodeID) {
      let getres = getRelateQuantity(GroupID, TreeNodeID)
      return getres
    },

    DESerchTree(Treelist, parms, Otype) {
      // 更新本地树 数据 适用于删除和修改
      const {
        TreeNodeID,
        TreeNodeName,
        TreeNodeDisplayType,
        TreeNodeDescribe,
        TreeNodeDisplayTypeData,
        TreeNodeResData,
        TreeNodeRegionData,
      } = parms
      for (let i = 0; i < Treelist.length; i++) {
        if (Treelist[i].TreeNodeID == TreeNodeID) {
          if (Otype == 'Del') {
            Treelist.splice(i, 1)
            if (TreeNodeID.length == 4) {
              this.setTreelist([])
            }
            else {
              this.setTreelist(this.NewTreeList)
            }
          }
          else if (Otype == 'Edit') {
            Treelist[i].title = TreeNodeName
            Treelist[i].TreeNodeName = TreeNodeName
            Treelist[i].TreeNodeDisplayType = TreeNodeDisplayType
            Treelist[i].TreeNodeDescribe = TreeNodeDescribe
            Treelist[i].TreeNodeDisplayTypeData = TreeNodeDisplayTypeData
            Treelist[i].TreeNodeResData = TreeNodeResData
            Treelist[i].TreeNodeRegionData = TreeNodeRegionData
            this.setTreelist(this.NewTreeList)
          }
          break
        }
        else {
          if (Treelist[i].children && Treelist[i].children.length > 0) {
            this.DESerchTree(Treelist[i].children, parms, Otype)
          }
        }
      }
    },
    addSerchTree(Treelist, parms, CurrentID) {
      // 更新本地树 数据 适用于添加
      const {
        UserID,
        TreeNodeID,
        TreeNodeName,
        TreeNodeType,
        TreeNodeDisplayType,
        TreeNodeDescribe,
        TreeNodeDisplayTypeData,
        TreeNodeResData,
        TreeNodeRegionData,
      } = parms
      // console.log(Treelist)
      for (let i = 0; i < Treelist.length; i++) {
        if (Treelist[i].TreeNodeID == CurrentID) {
          // console.log(Treelist[i])
          if (Treelist[i].children == undefined) {
            Treelist[i].children = []
          }
          Treelist[i].children.push({
            key: TreeNodeID,
            title: TreeNodeName,
            UserID,
            TreeNodeID,
            TreeNodeName,
            TreeNodeType,
            TreeNodeDisplayType,
            TreeNodeDescribe,
            TreeNodeDisplayTypeData,
            TreeNodeResData,
            TreeNodeRegionData,
            children: [],
          })
          this.setTreelist(this.getTreelist)
        }
        else {
          if (Treelist[i].children && Treelist[i].children.length > 0) {
            this.addSerchTree(Treelist[i].children, parms, CurrentID)
          }
        }
      }
    },
    UpdateLocaNodeInfos(parms, Otype) {
      this.setNodeInfos(this.getTreelist)
    },
    SetLocalNodeData(parms) {
      const { UserID, NodeID, DisplayType } = parms
      // 更新本地树节点
      let Treelist = this.getTreelist
      this.SetSerchTree([Treelist], parms, 'Edit')
      // 更新全部树数据
      for (let i = 0; i < this.allTreeData.length; i++) {
        if (this.allTreeData[i].UserID == UserID) {
          let Alldata = this.allTreeData[i].varAllTreeNodeInfos
          for (let j = 0; j < Alldata.length; j++) {
            if (Alldata[j].NodeID == NodeID) {
              Alldata[j].DisplayType = DisplayType
            }
          }
        }
      }
      this.setNodeInfos(this.allTreeData)
    },
    SetSerchTree(Treelist, parms, Otype) {
      const { UserID, NodeID, DisplayType } = parms
      for (let i = 0; i < Treelist.length; i++) {
        if (Treelist[i].NodeID == NodeID) {
          if (Otype == 'Edit') {
            Treelist[i].DisplayType = DisplayType
            this.setTreelist(this.getTreelist)
          }
          break
        }
        else {
          if (Treelist[i].children && Treelist[i].children.length > 0) {
            this.SetSerchTree(Treelist[i].children, parms, Otype)
          }
        }
      }
    },
    // 获取设备所有量信息
    async GetQuantityinfo(deviceID) {
      try {
        let result = await getQuantity(deviceID)
        return result
      }
      catch (error) {
        message.error({ content: (error as any).message, key: '1' })
      }
    },

  },
})
