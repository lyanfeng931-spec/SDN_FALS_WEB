import { getTreeListStore, getTreeDataStore, getBorderStore } from './treeDataStore';
let changeCenter0;
let changeScale0;
let BorderPoints = [] as any;
let treeNode;
let DataTree = [] as any;
function CreatTree(list) {
  BorderPoints = [];
  DataTree = []; //准备一个树结构容器
  let temp = {};
  //let tree = [];
  let id = '';
  let Treelist = list.varAllTreeNodeInfos.map((v) => {
    //节点添加颜色状态信息
    let nodeState;
    for (let i = 0; i < list.strPowerComColorParams.length; i++) {
      if (v.eNodeState == list.strPowerComColorParams[i].ColorID) {
        nodeState = list.strPowerComColorParams[i];
        break;
      }
    }
    if (v.ExtraData != undefined) {
      // let nodeState;
      // for (let i = 0; i < list.strPowerComColorParams.length; i++) {
      //   if (v.eNodeState == list.strPowerComColorParams[i].ColorID) {
      //     nodeState = list.strPowerComColorParams[i];
      //     break;
      //   }
      // }
      // let Point = [];
      // if(v.eTreeNodeType == 1){//中间节点
      //    Point = [];
      // }else{
      //   Point = v.ExtraData.CenterPoint;
      // }
      return {
        title: v.strTreeNodeName,
        key: v.strTreeNodeID,
        type: v.eTreeNodeType,
        svgid: v.strRefObjectID,
        showType: v.ExtraData.DisplayType,
        strRefObjectID: v.strRefObjectID,
        ZoomScale: v.ExtraData.ZoomScale || 0,
        CenterPoint: v.ExtraData.CenterPoint || [],
        RegionData: v.ExtraData.RegionData || [],
        ChildRegionData: v.ExtraData.ChildRegionData || [],
        SceneUrl: v.ExtraData.SceneUrl || '',
        nodetate: nodeState,
        InputNumber: v.ExtraData.InputNumber || 1,
        ModuleNumber: v.ExtraData.ModuleNumber || 12,
        DCscreenNumber: v.ExtraData.DCscreenNumber || 1,
        DispositionATS: v.ExtraData.DispositionATS || [],
      };
    } else {
      return {
        title: v.strTreeNodeName,
        key: v.strTreeNodeID,
        type: v.eTreeNodeType,
        svgid: v.strRefObjectID,
        showType: 'svg',
        strRefObjectID: v.strRefObjectID,
        ZoomScale: 0,
        CenterPoint: [],
        RegionData: [],
        ChildRegionData: [],
        SceneUrl: '',
        nodetate: nodeState,
        InputNumber: 1,
        ModuleNumber: 12,
        DCscreenNumber: 1,
        DispositionATS: [],
      };
    }
  });
  Treelist.forEach((item) => {
    //先给每个节点添加children属性
    if (item.type == '0') {
      id = item.key;
    }
    item.children = [];
    temp[item.key] = item;
  });
  for (let i = 0; i < Treelist.length; i++) {
    let len1 = Treelist[i].key.length;
    for (let j = i + 1; j < Treelist.length; j++) {
      let len2 = Treelist[j].key.length;
      let id1 = Treelist[j].key.slice(0, len1);
      if (len1 + 3 == len2 && id1 == Treelist[i].key) {
        temp[Treelist[i].key].children.push(Treelist[j]);
      } else if (len1 == len2 || len1 > len2) {
        break;
      }
    }
  }

  for (let i = 0; i < list.varAllTreeNodeInfos.length; i++) {
    let fill = null as any;
    for (let j = 0; j < list.strPowerComColorParams.length; j++) {
      if (
        list.varAllTreeNodeInfos[i].eTreeNodeType == 0 ||
        list.varAllTreeNodeInfos[i].eTreeNodeType == 2 ||
        list.varAllTreeNodeInfos[i].eTreeNodeType == 1
      ) {
        //先给根节点和6个地区的地图填充样式
        if (list.varAllTreeNodeInfos[i].eNodeState == list.strPowerComColorParams[j].ColorID) {
          fill = {
            type: 'simple-fill',
            color: list.strPowerComColorParams[j].ColorValue,
            outline: { color: 'black', width: 1 },
          };
          break;
        }
      }
    }
    if (
      list.varAllTreeNodeInfos[i].eTreeNodeType == 0 ||
      list.varAllTreeNodeInfos[i].eTreeNodeType == 2 ||
      list.varAllTreeNodeInfos[i].eTreeNodeType == 1
    ) {
      if (list.varAllTreeNodeInfos[i].eTreeNodeType == 0) {
        if (list.varAllTreeNodeInfos[i].ExtraData != undefined) {
          changeCenter0 = list.varAllTreeNodeInfos[i].ExtraData.CenterPoint;
          changeScale0 = list.varAllTreeNodeInfos[i].ExtraData.ZoomScale;
        }
      }
      if (list.varAllTreeNodeInfos[i].ExtraData != undefined) {
        let isChildRegionData = false;
        let PointArr;
        let CpointArr;
        if (list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData != undefined) {
          if (list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData.length != 0) {
            isChildRegionData = true; //子区域存在
          }
          if (typeof list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData == 'string') {
            if (list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData != '') {
              CpointArr = eval(list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData);
            } else {
              CpointArr = [];
            }
          } else if (list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData == 0) {
            CpointArr = list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData;
          } else {
            CpointArr = list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData;
          }
        }
        if (typeof list.varAllTreeNodeInfos[i].ExtraData.RegionData == 'string') {
          if (list.varAllTreeNodeInfos[i].ExtraData.RegionData != '') {
            PointArr = eval(list.varAllTreeNodeInfos[i].ExtraData.RegionData);
          } else {
            PointArr = [];
          }
        } else {
          PointArr = list.varAllTreeNodeInfos[i].ExtraData.RegionData;
        }
        //添加是否存在子区域的标志 child  true false
        BorderPoints.push({
          eNodeState: list.varAllTreeNodeInfos[i].eNodeState,
          Points: PointArr,
          changeCenter: list.varAllTreeNodeInfos[i].ExtraData.CenterPoint,
          changeScale: list.varAllTreeNodeInfos[i].ExtraData.ZoomScale,
          text: [
            list.varAllTreeNodeInfos[i].strTreeNodeName,
            list.varAllTreeNodeInfos[i].strTreeNodeID,
            isChildRegionData,
            list.varAllTreeNodeInfos[i].eNodeState,
          ],
          // ChildPoints: list.varAllTreeNodeInfos[i].ExtraData.ChildRegionData || [],
          ChildPoints: CpointArr,
          fillcolor: fill,
        });
      } else {
        let isChildRegionData = false;
        //添加是否存在子区域的标志 child  true false
        BorderPoints.push({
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
        });
      }
      // else{
      //   let isChildRegionData = false;
      //   BorderPoints.push({
      //     Points: [],
      //     changeCenter:[],
      //     changeScale:0,
      //     text: [
      //       list.varAllTreeNodeInfos[i].strTreeNodeName,
      //       list.varAllTreeNodeInfos[i].strTreeNodeID,
      //       isChildRegionData,
      //     ],
      //     ChildPoints:[],
      //     fillcolor: fill,
      //   });
      // }
    }
  }
  DataTree.push(temp[id]);
  const BorderStore = getBorderStore();
  BorderStore.setborderpoint(BorderPoints);
  DataTree = sortTree(DataTree);
  const TreeDataStore = getTreeDataStore();
  TreeDataStore.setTreeData(DataTree);
  return DataTree;
}


import { SjKey } from '@/components/Application/src/AlarmDistribution';
let dispositionid;
let strrefobjectid;
let pdjbid;
let fztype;
let fzscale;
let fzlatiandlang;
let fzregion;
let sceneurl;
let inputnum;
let modulenum;
let DCscreennum;
let dispositionATS;
let fzid;
let fzname;
let sjh;
export let fzchildregion;
//获取当前节点id
function getDispositionid(e) {
  dispositionid = e;
  return dispositionid;
}
//获取当前节点objid
function getstrRefobjectid(e) {
  strrefobjectid = e;
  return strrefobjectid;
}
function pdjb(e) {
  if (e == 3 || e == 9 || e == 12) {
    pdjbid = 1;
  } else if (e == 6) {
    pdjbid = 2;
  } else if (e == 15) {
    pdjbid = 3;
  }
  fzfun();
  return pdjbid;
}
function fzfun() {
  sjhfun();
  const SjKeysl = SjKey();
  SjKeysl.getdqjdpdid(1);
  return sjh;
}
function sjhfun() {
  const TreeListStore = getTreeListStore();
  let nodeinfos = (TreeListStore.getAllTreeNodeInfos as any).varAllTreeNodeInfos;
  fztype = '';
  fzscale = '';
  fzlatiandlang = [];
  fzregion = [];
  sceneurl = '';
  inputnum = 1;
  modulenum = 12;
  DCscreennum = 1;
  dispositionATS = [];
  fzid = '';
  fzname = '';
  fzchildregion = [];
  for (let i = 0; i < nodeinfos.length; i++) {
    if (nodeinfos[i].strTreeNodeID == dispositionid) {
      if (nodeinfos[i].ExtraData) {
        fztype = nodeinfos[i].ExtraData.DisplayType;
        sceneurl = nodeinfos[i].ExtraData.SceneUrl;
        inputnum = nodeinfos[i].ExtraData.InputNumber;
        modulenum = nodeinfos[i].ExtraData.ModuleNumber;
        DCscreennum = nodeinfos[i].ExtraData.DCscreenNumber;
        dispositionATS = nodeinfos[i].ExtraData.DispositionATS;
        if (pdjbid == 1 || pdjbid == 2) {
          fzscale = nodeinfos[i].ExtraData.ZoomScale;
          fzlatiandlang = nodeinfos[i].ExtraData.CenterPoint;
          // if (pdjbid == 2) {
          fzregion = nodeinfos[i].ExtraData.RegionData;
          const SjKeysl = SjKey();
          SjKeysl.getfzregion(fzregion);
          // console.log(typeof fzregion,fzregion);
          fzchildregion = nodeinfos[i].ExtraData.ChildRegionData;
          SjKeysl.getfzchildregion(fzchildregion);
          // console.log(typeof fzchildregion);
          // }
        }
      }
      fzid = nodeinfos[i].strTreeNodeID;
      fzname = nodeinfos[i].strTreeNodeName;
    }
  }
  sjh = [
    { title: '树节点ID', value: fzid },
    { title: '树节点名称', value: fzname },
    { title: '显示类型', value: fztype },
    { title: '变焦比例', value: fzscale },
    { title: '中心点', value: fzlatiandlang },
    { title: '区域数据', value: fzregion },
    { title: '场景地址', value: sceneurl },
    { title: '输入个数', value: inputnum },
    { title: '模块个数', value: modulenum },
    { title: '直流分配屏个数', value: DCscreennum },
    { title: 'ATS配置', value: dispositionATS },
  ];

  const SjKeysl = SjKey();
  //SjKeysl.getsjhsz(sjh);
}
export {
  CreatTree,
  treeNode,
  changeCenter0,
  changeScale0,
  BorderPoints,
  getDispositionid,
  getstrRefobjectid,
  dispositionid,
  strrefobjectid,
  pdjb,
  pdjbid,
  fztype,
  fzscale,
  fzlatiandlang,
  fzregion,
  fzid,
  fzname,
  sjh,
  sjhfun,
};
