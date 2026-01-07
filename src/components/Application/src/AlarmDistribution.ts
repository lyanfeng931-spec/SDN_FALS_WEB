import { defineStore } from 'pinia'

interface sjKey {}
interface SjAlarmKey {
  sjkey: ''
  objid: ''
  roleidsz: ''
  bjrolesz: ''
  functionsz: ''
  rolede: ''
  rnames: ''
  groups: ''
  userde: ''
  bjfun: ''
  bjusername: ''
  bjpassword: ''
  addusername: ''
  groupidsz: ''
  bjgroupsz: ''
  gid: ''
  ytid: ''
  dqjdpdid: ''
  sjhsz: ''
  fzregion: []
  fzchildregion: []
  rolenamesz: []
  usernamesz: []
  groupnamesz: []
  treenodedatapd: ''
  jumpid: ''
  selectsz: []
  xyg: ''
  xygpd: ''
  deletephotopd: ''
  creatree: false
  messagejudgment: true
  dualATSdata: []
  singleATSdata: []
  noATSdata: []
  globalconfig: [boolean, string]
  ykyttype: ''
  protocolnumberdata: []
  protocoldata: []
  dispositionATSdata: []
  realdataQID: ''
  thresholddata: []
  listdata: []
  infotitle: ''
  CurrentID: []
  CUID: ''
  treekeymenukey: []
  menucuid: ''
  cuIDmenukey: []
  datalist: ''
  cuIDcutype: []
  AMwebsocket: ''
  eTreeNodeType: ''
  addsubDevices: []
  addsubDevicesname: []
  editoldsubDevices: []
  editnewsubDevices: []
  strRefObjectID: ''
  Historyalarmid: ''
  LoadAnameid: ''
  ytopenjudgment: ''
  batteryytinfo: []
  listdisplaycontent: ''
  treenodeids: ''
  currenttreenodeid: ''
  AreaName: ''
  WebScoketAlarmQID: []
  AmPageName: ''
  ECONFCONSTATE: '未连接'
  AMSCONSTATE: '未连接'
  TreeNodeStateChangeInfos: []
}

export const SjKey = defineStore('SjKey', {
  state: (): SjAlarmKey => ({
    sjkey: '',
    objid: '',
    roleidsz: '',
    bjrolesz: '',
    functionsz: '',
    rolede: '',
    rnames: '',
    groups: '',
    userde: '',
    bjfun: '',
    bjusername: '',
    bjpassword: '',
    addusername: '',
    groupidsz: '',
    bjgroupsz: '',
    gid: '',
    ytid: '',
    dqjdpdid: '',
    sjhsz: '',
    fzregion: [],
    fzchildregion: [],
    rolenamesz: [],
    usernamesz: [],
    groupnamesz: [],
    treenodedatapd: '',
    jumpid: '',
    selectsz: [],
    xyg: '',
    xygpd: '',
    deletephotopd: '',
    creatree: false,
    messagejudgment: true,
    dualATSdata: [],
    singleATSdata: [],
    noATSdata: [],
    globalconfig: [] as any,
    ykyttype: '',
    protocolnumberdata: [],
    protocoldata: [],
    dispositionATSdata: [],
    realdataQID: '',
    thresholddata: [],
    listdata: [],
    infotitle: '',
    CurrentID: [],
    CUID: '',
    treekeymenukey: [],
    menucuid: '',
    cuIDmenukey: [],
    datalist: '',
    cuIDcutype: [],
    AMwebsocket: '',
    eTreeNodeType: '',
    addsubDevices: [],
    addsubDevicesname: [],
    editoldsubDevices: [],
    editnewsubDevices: [],
    strRefObjectID: '',
    Historyalarmid: '',
    LoadAnameid: '',
    ytopenjudgment: '',
    batteryytinfo: [],
    listdisplaycontent: '',
    treenodeids: '',
    currenttreenodeid: '',
    AreaName: '',
    WebScoketAlarmQID: [],
    AmPageName: '',
    ECONFCONSTATE: '未连接',
    AMSCONSTATE: '未连接',
    TreeNodeStateChangeInfos: [],
  }),
  getters: {
    getECONFCONSTATE(): any {
      return this.ECONFCONSTATE
    },
    getAMSCONSTATE(): any {
      return this.AMSCONSTATE
    },
    getSjKeyInfos(): SjAlarmKey {
      return this.sjkey
    },
    getTreeobjidInfos(): SjAlarmKey {
      return this.objid
    },
    // 角色页面增删改查用到
    getRoleIDszInfos(): sjKey {
      return this.roleidsz
    },
    getBjroleszInfos(): sjKey {
      return this.bjrolesz
    },
    getfunszInfos(): sjKey {
      return this.functionsz
    },
    getroledeInfos(): sjKey {
      return this.rolede
    },
    // 获取角色中的所有角色名，用户中用到
    getrnamesInfos(): sjKey {
      return this.rnames
    },
    // 获取用户中的所有视图组，用户中用到
    getgroupsInfos(): sjKey {
      return this.groups
    },
    // 获取要删除的用户信息
    getuserdeInfos(): sjKey {
      return this.userde
    },
    // 获取编辑用户的视图组
    getBjfunInfos(): sjKey {
      return this.bjfun
    },
    // 获取编辑用户的用户名
    getBjunameInfos(): sjKey {
      return this.bjusername
    },
    // 获取编辑用户的密码
    getBjpwdInfos(): sjKey {
      return this.bjpassword
    },
    // 获取新增用户的用户名
    getAddunameInfos(): sjKey {
      return this.addusername
    },
    // 视图组管理增删改查
    getGroupIDszInfos(): sjKey {
      return this.groupidsz
    },
    getBjgroupszInfos(): sjKey {
      return this.bjgroupsz
    },
    getgidInfos(): sjKey {
      return this.gid
    },
    // 当前设备id，遥调用
    getytidInfos(): sjKey {
      return this.ytid
    },
    getdqjdpdidInfos(): sjKey {
      return this.dqjdpdid
    },
    getsjhszInfos(): sjKey {
      return this.sjhsz
    },
    getfzregionInfos(): sjKey {
      return this.fzregion
    },
    getfzchildregionInfos(): sjKey {
      return this.fzchildregion
    },
    getrolenameszInfos(): sjKey {
      return this.rolenamesz
    },
    getusernameszInfos(): sjKey {
      return this.usernamesz
    },
    getgroupnameszInfos(): sjKey {
      return this.groupnamesz
    },
    gettreenodedatapd(): string {
      return this.treenodedatapd
    },
    getjumpidInfos(): string {
      return this.jumpid
    },
    getselectszInfos(): [] {
      return this.selectsz
    },
    getxygInfos(): string {
      return this.xyg
    },
    getxygpdInfos(): string {
      return this.xygpd
    },
    getdeletephotopd(): string {
      return this.deletephotopd
    },
    getcreatreeinfo(): boolean {
      return this.creatree
    },
    getmessagejudgment(): boolean {
      return this.messagejudgment
    },
    getdualATSdata(): [] {
      return this.dualATSdata
    },
    getsingleATSdata(): [] {
      return this.singleATSdata
    },
    getnoATSdata(): [] {
      return this.noATSdata
    },
    getglobalconfig(): [boolean, string] {
      return this.globalconfig
    },
    getykyttype(): string {
      return this.ykyttype
    },
    getprotocolnumberdata(): [] {
      return this.protocolnumberdata
    },
    getprotocoldata(): [] {
      return this.protocoldata
    },
    getdispositionATSdata(): [] {
      return this.dispositionATSdata
    },
    getrealdataQID(): string {
      return this.realdataQID
    },
    getthresholddata(): [] {
      return this.thresholddata
    },
    getlistdata(): [] {
      return this.listdata
    },
    getinfotitle(): string {
      return this.infotitle
    },
    getCurrentID(): any {
      return this.CurrentID
    },
    getCUID(): any {
      return this.CUID
    },
    gettreekeymenukey(): any {
      return this.treekeymenukey
    },
    getmenucuid(): any {
      return this.menucuid
    },
    getcuIDmenukey(): any {
      return this.cuIDmenukey
    },
    getdatalist(): any {
      return this.datalist
    },
    getcuIDcutype(): any {
      return this.cuIDcutype
    },
    getAMwebsocket(): any {
      return this.AMwebsocket
    },
    geteTreeNodeType(): any {
      return this.eTreeNodeType
    },
    getaddsubDevices(): any {
      return this.addsubDevices
    },
    getaddsubDevicesname(): any {
      return this.addsubDevicesname
    },
    geteditoldsubDevices(): any {
      return this.editoldsubDevices
    },
    geteditnewsubDevices(): any {
      return this.editnewsubDevices
    },
    getstrRefObjectID(): any {
      return this.strRefObjectID
    },
    getHistoryalarmid(): any {
      return this.Historyalarmid
    },
    getLoadAnameid(): any {
      return this.LoadAnameid
    },
    getytopenjudgment(): any {
      return this.ytopenjudgment
    },
    getbatteryytinfo(): any {
      return this.batteryytinfo
    },
    getlistdisplaycontent(): any {
      return this.listdisplaycontent
    },
    gettreenodeids(): any {
      return this.treenodeids
    },
    getcurrenttreenodeid(): any {
      return this.currenttreenodeid
    },
    getAreaName(): any {
      return this.AreaName
    },
    getWebScoketAlarmQID(): any {
      return this.WebScoketAlarmQID
    },
    getAmPageName(): string {
      return this.AmPageName
    },
    getTreeNodeStateChangeInfos(): any {
      return this.TreeNodeStateChangeInfos
    },

  },
  actions: {
    setRpaMenu(key) {
      return key
    },
    setAmPageName(Name): any {
      this.AmPageName = Name
    },
    setWebScoketAlarmQID(ID) {
      this.WebScoketAlarmQID = ID
    },
    setAreaName(name) {
      this.AreaName = name
    },
    async createSjKeyTest(e) {
      let sj = ''
      try {
        sj = e
        this.setSjKey(sj)
      }
      catch (error) {
        console.error(error)
      }
    },
    getTreeobjid(id) {
      let objid = ''
      try {
        objid = id
        this.setTreeobjid(objid)
      }
      catch (error) {
        console.error(error)
      }
    },
    getRoleIDsz(idsz) {
      let roleidsz = ''
      try {
        roleidsz = idsz
        this.setRoleIDsz(roleidsz)
      }
      catch (error) {
        console.error(error)
      }
    },
    getBjrolesz(rolesz) {
      let bjrolesz = ''
      try {
        bjrolesz = rolesz
        this.setBjrolesz(bjrolesz)
      }
      catch (error) {
        console.error(error)
      }
    },
    getfunctionsz(funsz) {
      let functionsz = ''
      try {
        functionsz = funsz
        this.setfunctionsz(functionsz)
      }
      catch (error) {
        console.error(error)
      }
    },
    getrolede(de) {
      let rolede = ''
      try {
        rolede = de
        this.setrolede(rolede)
      }
      catch (error) {
        console.error(error)
      }
    },
    getrolenames(names) {
      let rnames = ''
      try {
        rnames = names
        this.setrolenames(rnames)
      }
      catch (error) {
        console.error(error)
      }
    },
    getgroups(gs) {
      let groups = ''
      try {
        groups = gs
        this.setgroups(groups)
      }
      catch (error) {
        console.error(error)
      }
    },
    getuserde(de) {
      let userde = ''
      try {
        userde = de
        this.setuserde(userde)
      }
      catch (error) {
        console.error(error)
      }
    },
    getBjfun(fun) {
      let bjfun = ''
      try {
        bjfun = fun
        this.setBjfun(bjfun)
      }
      catch (error) {
        console.error(error)
      }
    },
    getBjusername(name) {
      let bjusername = ''
      try {
        bjusername = name
        this.setBjusername(bjusername)
      }
      catch (error) {
        console.error(error)
      }
    },
    getBjpassword(pwd) {
      let bjpassword = ''
      try {
        bjpassword = pwd
        this.setBjpassword(bjpassword)
      }
      catch (error) {
        console.error(error)
      }
    },
    getAddusername(name) {
      let addusername = ''
      try {
        addusername = name
        this.setAddusername(addusername)
      }
      catch (error) {
        console.error(error)
      }
    },
    getGroupIDsz(idsz) {
      let groupidsz = ''
      try {
        groupidsz = idsz
        this.setGroupIDsz(groupidsz)
      }
      catch (error) {
        console.error(error)
      }
    },
    getBjgroupsz(groupsz) {
      let bjgroupsz = ''
      try {
        bjgroupsz = groupsz
        this.setBjgroupsz(bjgroupsz)
      }
      catch (error) {
        console.error(error)
      }
    },
    getgroupid(id) {
      let gid = ''
      try {
        gid = id
        this.setgroupid(gid)
      }
      catch (error) {
        console.error(error)
      }
    },
    getYTid(id) {
      let ytid = ''
      try {
        ytid = id
        this.setytid(ytid)
      }
      catch (error) {
        console.error(error)
      }
    },
    getdqjdpdid(id) {
      let dqjdpdid = ''
      try {
        dqjdpdid = id
        this.setdqjdpdid(dqjdpdid)
      }
      catch (error) {
        console.error(error)
      }
    },
    getsjhsz(sz) {
      let sjhsz = ''
      try {
        sjhsz = sz
        this.setsjhsz(sjhsz)
      }
      catch (error) {
        console.error(error)
      }
    },
    getfzregion(fz) {
      let fzregion = []
      try {
        fzregion = fz
        this.setfzregion(fzregion)
      }
      catch (error) {
        console.error(error)
      }
    },
    getfzchildregion(fz) {
      let fzchildregion = []
      try {
        fzchildregion = fz
        this.setfzchildregion(fzchildregion)
      }
      catch (error) {
        console.error(error)
      }
    },
    getrolenamesz(sz) {
      let rolenamesz = []
      try {
        rolenamesz = sz
        this.setrolenamesz(rolenamesz)
      }
      catch (error) {
        console.error(error)
      }
    },
    getusernamesz(sz) {
      let usernamesz = []
      try {
        usernamesz = sz
        this.setusernamesz(usernamesz)
      }
      catch (error) {
        console.error(error)
      }
    },
    getgroupnamesz(sz) {
      let groupnamesz = []
      try {
        groupnamesz = sz
        this.setgroupnamesz(groupnamesz)
      }
      catch (error) {
        console.error(error)
      }
    },
    gettreenoded(pd) {
      let treenodedata = ''
      try {
        treenodedata = pd
        this.settreenoded(treenodedata)
      }
      catch (error) {
        console.error(error)
      }
    },
    getjumpid(id) {
      let jumpid = ''
      try {
        jumpid = id
        this.setjumpid(jumpid)
      }
      catch (error) {
        console.error(error)
      }
    },
    getselectsz(sz) {
      let selectsz = []
      try {
        selectsz = sz
        this.setselectsz(selectsz)
      }
      catch (error) {
        console.error(error)
      }
    },
    getxyg(x) {
      let xyg = ''
      try {
        xyg = x
        this.setxyg(xyg)
      }
      catch (error) {
        console.error(error)
      }
    },
    getxygpd(xpd) {
      let xygpd = '2'
      try {
        xygpd = xpd
        this.setxygpd(xygpd)
      }
      catch (error) {
        console.error(error)
      }
    },
    createdeletephotopd(deletepd) {
      let deletephotopd = 'false'
      try {
        deletephotopd = deletepd
        this.setdeletephotopd(deletephotopd)
      }
      catch (error) {
        console.error(error)
      }
    },
    createcreatree(tree) {
      let creatree = false
      try {
        creatree = tree
        this.setcreatree(creatree)
      }
      catch (error) {
        console.error(error)
      }
    },
    createmessagejudgment(judgment) {
      let messagejudgment = true
      try {
        messagejudgment = judgment
        this.setmessagejudgment(messagejudgment)
      }
      catch (error) {
        console.error(error)
      }
    },
    createdualATSdata(dATSdata) {
      let dualATSdata = []
      try {
        dualATSdata = dATSdata
        this.setdualATSdata(dualATSdata)
      }
      catch (error) {
        console.error(error)
      }
    },
    createsingleATSdata(sATSdata) {
      let singleATSdata = []
      try {
        singleATSdata = sATSdata
        this.setsingleATSdata(singleATSdata)
      }
      catch (error) {
        console.error(error)
      }
    },
    createnoATSdata(nATSdata) {
      let noATSdata = []
      try {
        noATSdata = nATSdata
        this.setnoATSdata(noATSdata)
      }
      catch (error) {
        console.error(error)
      }
    },
    createglobalconfig(globalcfg) {
      let globalconfig = []
      try {
        globalconfig = globalcfg
        this.setglobalconfig(globalconfig)
      }
      catch (error) {
        console.error(error)
      }
    },
    createykyttype(type) {
      let ykyttype = ''
      try {
        ykyttype = type
        this.setykyttype(ykyttype)
      }
      catch (error) {
        console.error(error)
      }
    },
    createprotocolnumberdata(data) {
      let protocolnumberdata = []
      try {
        protocolnumberdata = data
        this.setprotocolnumberdata(protocolnumberdata)
      }
      catch (error) {
        console.error(error)
      }
    },
    createprotocoldata(data) {
      let protocoldata = []
      try {
        protocoldata = data
        this.setprotocoldata(protocoldata)
      }
      catch (error) {
        console.error(error)
      }
    },
    createdispositionATSdata(data) {
      let dispositionATSdata = []
      try {
        dispositionATSdata = data
        this.setdispositionATSdata(dispositionATSdata)
      }
      catch (error) {
        console.error(error)
      }
    },
    createrealdataQID(data) {
      let realdataQID = []
      try {
        realdataQID = data
        this.setrealdataQID(realdataQID)
      }
      catch (error) {
        console.error(error)
      }
    },
    createthresholddata(data) {
      let thresholddata = []
      try {
        thresholddata = data
        this.setthresholddata(thresholddata)
      }
      catch (error) {
        console.error(error)
      }
    },
    createlistdata(data) {
      // let listdata = []
      try {
        // listdata = data
        this.setlistdata(data)
      }
      catch (error) {
        console.error(error)
      }
    },
    createinfotitle(title) {
      let infotitle = ''
      try {
        infotitle = title
        this.setinfotitle(infotitle)
      }
      catch (error) {
        console.error(error)
      }
    },
    createCurrentID(id) {
      let CurrentID = []
      try {
        CurrentID = id
        this.setCurrentID(CurrentID)
      }
      catch (error) {
        console.error(error)
      }
    },
    createCUID(id) {
      let CUID = []
      try {
        CUID = id
        this.setCUID(CUID)
      }
      catch (error) {
        console.error(error)
      }
    },
    createtreekeymenukey(key) {
      let treekeymenukey = []
      try {
        treekeymenukey = key
        this.settreekeymenukey(treekeymenukey)
      }
      catch (error) {
        console.error(error)
      }
    },
    createmenucuid(cuid) {
      let menucuid = []
      try {
        menucuid = cuid
        this.setmenucuid(menucuid)
      }
      catch (error) {
        console.error(error)
      }
    },
    createcuIDmenukey(key) {
      let cuIDmenukey = []
      try {
        cuIDmenukey = key
        this.setcuIDmenukey(cuIDmenukey)
      }
      catch (error) {
        console.error(error)
      }
    },
    createdatalist(list) {
      let datalist = []
      try {
        datalist = list
        this.setdatalist(datalist)
      }
      catch (error) {
        console.error(error)
      }
    },
    createcuIDcutype(arr) {
      let cuIDcutype = []
      try {
        cuIDcutype = arr
        this.setcuIDcutype(cuIDcutype)
      }
      catch (error) {
        console.error(error)
      }
    },
    createAMwebsocket(websocket) {
      let AMwebsocket = []
      try {
        AMwebsocket = websocket
        this.setAMwebsocket(AMwebsocket)
      }
      catch (error) {
        console.error(error)
      }
    },
    createeTreeNodeType(tyoe) {
      let eTreeNodeType = ''
      try {
        eTreeNodeType = tyoe
        this.seteTreeNodeType(eTreeNodeType)
      }
      catch (error) {
        console.error(error)
      }
    },
    createaddsubDevices(devices) {
      let addsubDevices = []
      try {
        addsubDevices = devices
        this.setaddsubDevices(addsubDevices)
      }
      catch (error) {
        console.error(error)
      }
    },
    createaddsubDevicesname(devices) {
      let addsubDevicesname = []
      try {
        addsubDevicesname = devices
        this.setaddsubDevicesname(addsubDevicesname)
      }
      catch (error) {
        console.error(error)
      }
    },
    createeditoldsubDevices(devices) {
      let editoldsubDevices = []
      try {
        editoldsubDevices = devices
        this.seteditoldsubDevices(editoldsubDevices)
      }
      catch (error) {
        console.error(error)
      }
    },
    createeditnewsubDevices(devices) {
      let editnewsubDevices = []
      try {
        editnewsubDevices = devices
        this.seteditnewsubDevices(editnewsubDevices)
      }
      catch (error) {
        console.error(error)
      }
    },
    createstrRefObjectID(id) {
      let strRefObjectID = []
      try {
        strRefObjectID = id
        this.setstrRefObjectID(strRefObjectID)
      }
      catch (error) {
        console.error(error)
      }
    },
    createHistoryalarmid(id) {
      let Historyalarmid = []
      try {
        Historyalarmid = id
        this.setHistoryalarmid(Historyalarmid)
      }
      catch (error) {
        console.error(error)
      }
    },
    createLoadAnameid(id) {
      let LoadAnameid = []
      try {
        LoadAnameid = id
        this.setLoadAnameid(LoadAnameid)
      }
      catch (error) {
        console.error(error)
      }
    },
    createytopenjudgment(judgment) {
      let ytopenjudgment = []
      try {
        ytopenjudgment = judgment
        this.setytopenjudgment(ytopenjudgment)
      }
      catch (error) {
        console.error(error)
      }
    },
    createbatteryytinfo(info) {
      let batteryytinfo = []
      try {
        batteryytinfo = info
        this.setbatteryytinfo(batteryytinfo)
      }
      catch (error) {
        console.error(error)
      }
    },
    createlistdisplaycontent(content) {
      try {
        this.setlistdisplaycontent(content)
      }
      catch (error) {
        console.error(error)
      }
    },
    createtreenodeids(treenodeids) {
      try {
        this.settreenodeids(treenodeids)
      }
      catch (error) {
        console.error(error)
      }
    },
    createcurrenttreenodeid(currenttreenodeid) {
      try {
        this.setcurrenttreenodeid(currenttreenodeid)
      }
      catch (error) {
        console.error(error)
      }
    },
    setSjKey(sjkey) {
      this.sjkey = sjkey
    },
    setTreeobjid(objid) {
      this.objid = objid
    },
    setRoleIDsz(roleidsz) {
      this.roleidsz = roleidsz
    },
    setBjrolesz(bjrolesz) {
      this.bjrolesz = bjrolesz
    },
    setfunctionsz(functionsz) {
      this.functionsz = functionsz
    },
    setrolede(rolede) {
      this.rolede = rolede
    },
    setrolenames(rnames) {
      this.rnames = rnames
    },
    setgroups(groups) {
      this.groups = groups
    },
    setuserde(userde) {
      this.userde = userde
    },
    setBjfun(bjfun) {
      this.bjfun = bjfun
    },
    setBjusername(bjusername) {
      this.bjusername = bjusername
    },
    setBjpassword(bjpassword) {
      this.bjpassword = bjpassword
    },
    setAddusername(addusername) {
      this.addusername = addusername
    },
    setGroupIDsz(groupidsz) {
      this.groupidsz = groupidsz
    },
    setBjgroupsz(bjgroupsz) {
      this.bjgroupsz = bjgroupsz
    },
    setgroupid(gid) {
      this.gid = gid
    },
    setytid(ytid) {
      this.ytid = ytid
    },
    setdqjdpdid(dqjdpdid) {
      this.dqjdpdid = dqjdpdid
    },
    setsjhsz(sjhsz) {
      this.sjhsz = sjhsz
    },
    setfzregion(fzregion) {
      this.fzregion = fzregion
    },
    setfzchildregion(fzchildregion) {
      this.fzchildregion = fzchildregion
    },
    setrolenamesz(rolenamesz) {
      this.rolenamesz = rolenamesz
    },
    setusernamesz(usernamesz) {
      this.usernamesz = usernamesz
    },
    setgroupnamesz(groupnamesz) {
      this.groupnamesz = groupnamesz
    },
    settreenoded(treenodedata) {
      this.treenodedatapd = treenodedata
    },
    setjumpid(jumpid) {
      this.jumpid = jumpid
    },
    setselectsz(selectsz) {
      this.selectsz = selectsz
    },
    setxyg(xyg) {
      this.xyg = xyg
    },
    setxygpd(xygpd) {
      this.xygpd = xygpd
    },
    setdeletephotopd(deletephotopd) {
      this.deletephotopd = deletephotopd
    },
    setcreatree(creatree) {
      this.creatree = creatree
    },
    setmessagejudgment(messagejudgment) {
      this.messagejudgment = messagejudgment
    },
    setdualATSdata(dualATSdata) {
      this.dualATSdata = dualATSdata
    },
    setsingleATSdata(singleATSdata) {
      this.singleATSdata = singleATSdata
    },
    setnoATSdata(noATSdata) {
      this.noATSdata = noATSdata
    },
    setglobalconfig(globalconfig) {
      this.globalconfig = globalconfig
    },
    setykyttype(ykyttype) {
      this.ykyttype = ykyttype
    },
    setprotocolnumberdata(protocolnumberdata) {
      this.protocolnumberdata = protocolnumberdata
    },
    setprotocoldata(protocoldata) {
      this.protocoldata = protocoldata
    },
    setdispositionATSdata(dispositionATSdata) {
      this.dispositionATSdata = dispositionATSdata
    },
    setrealdataQID(realdataQID) {
      this.realdataQID = realdataQID
    },
    setthresholddata(thresholddata) {
      this.thresholddata = thresholddata
    },
    setlistdata(listdata) {
      this.listdata = listdata
    },
    setinfotitle(infotitle) {
      this.infotitle = infotitle
    },
    setCurrentID(CurrentID) {
      this.CurrentID = CurrentID
    },
    setCUID(CUID) {
      this.CUID = CUID
    },
    settreekeymenukey(treekeymenukey) {
      this.treekeymenukey = treekeymenukey
    },
    setmenucuid(menucuid) {
      this.menucuid = menucuid
    },
    setcuIDmenukey(cuIDmenukey) {
      this.cuIDmenukey = cuIDmenukey
    },
    setdatalist(datalist) {
      this.datalist = datalist
    },
    setcuIDcutype(cuIDcutype) {
      this.cuIDcutype = cuIDcutype
    },
    setAMwebsocket(AMwebsocket) {
      this.AMwebsocket = AMwebsocket
    },
    seteTreeNodeType(eTreeNodeType) {
      this.eTreeNodeType = eTreeNodeType
    },
    setaddsubDevices(addsubDevices) {
      this.addsubDevices = addsubDevices
    },
    setaddsubDevicesname(addsubDevicesname) {
      this.addsubDevicesname = addsubDevicesname
    },
    seteditoldsubDevices(editoldsubDevices) {
      this.editoldsubDevices = editoldsubDevices
    },
    seteditnewsubDevices(editnewsubDevices) {
      this.editnewsubDevices = editnewsubDevices
    },
    setstrRefObjectID(strRefObjectID) {
      this.strRefObjectID = strRefObjectID
    },
    setHistoryalarmid(Historyalarmid) {
      this.Historyalarmid = Historyalarmid
    },
    setLoadAnameid(LoadAnameid) {
      this.LoadAnameid = LoadAnameid
    },
    setytopenjudgment(ytopenjudgment) {
      this.ytopenjudgment = ytopenjudgment
    },
    setbatteryytinfo(batteryytinfo) {
      this.batteryytinfo = batteryytinfo
    },
    setlistdisplaycontent(listdisplaycontent) {
      this.listdisplaycontent = listdisplaycontent
    },
    settreenodeids(treenodeids) {
      this.treenodeids = treenodeids
    },
    setcurrenttreenodeid(currenttreenodeid) {
      this.currenttreenodeid = currenttreenodeid
    },
    setECONFCONSTATE(info): any {
      this.ECONFCONSTATE = info
    },
    setAMSCONSTATE(info): any {
      this.AMSCONSTATE = info
    },
    setTreeNodeStateChangeInfos(info): any {
      this.TreeNodeStateChangeInfos = info
    },
  },
})
export const AficationStore = defineStore('ANotfication', {
  state: () => (
    {
      NotConfigchecked: '',
      NotConfigSY: '',
      NotConfigVideo: '',
      NotConfigCC: '',
      NotConfigAL: '',
    }
  ),
  getters: {
    getAlarmState() {
      let State = [] as any
      State.push(
        this.NotConfigchecked,
        this.NotConfigSY,
        this.NotConfigVideo,
      )
      return State
    },
    getAlarmglobalconfig() {
      let config = [] as any
      config.push(
        this.NotConfigCC,
        this.NotConfigAL,
      )
      return config
    },
  },
  actions: {
    setAlarmState(info) {
      this.NotConfigchecked = info[0]
      this.NotConfigSY = info[1]
      this.NotConfigVideo = info[2]
    },
    setAlarmglobalconfig(config) {
      this.NotConfigCC = config[0]
      this.NotConfigAL = config[1]
    },
  },
})
