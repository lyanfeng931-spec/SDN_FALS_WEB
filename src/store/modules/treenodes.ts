import type { GraphTreeData } from '@/api/sys/model/graphtreeModel'
import { defineStore } from 'pinia'
// import { getAllTreeNodeStateApi, getStationExtraDataApi, postAllTreeNodeStateApi, setStationExtraDataApi } from '@/api/sys/graphtree'

interface GraphTreeState {
  AllTrees: GraphTreeData[]
}

export const useGraphTreeStore = defineStore('app-graphtree', {
  state: (): GraphTreeState => ({
    AllTrees: [],
  }),
  getters: {},
  actions: {
    /**
     * @description: get
     */
    async getAllGraphTree() {
      // const treeList = await getAllTreeNodeStateApi()
      // console.log((treeList as any).varAllTreeNodeInfos);
      this.setGraphTreeList((treeList as any).varAllTreeNodeInfos)
      // return treeList
    },
    setGraphTreeList(TreeList: GraphTreeData[]) {
      this.AllTrees = TreeList
    },
    posttreeTest(treel) {
      let treeresult
      try {
        // treeresult = postAllTreeNodeStateApi(treel)
        return treeresult
      }
      catch (error) {
        return 'error'
      }
    },
    getstationextradata(objid) {
      let result
      try {
        // result = getStationExtraDataApi(objid)
        return result
      }
      catch (error) {
        return 'error'
      }
    },
    setstationextradata(objid, judgment, params) {
      let result
      try {
        // result = setStationExtraDataApi(objid, judgment, params)
        return result
      }
      catch (error) {
        return 'error'
      }
    },
  },
})
