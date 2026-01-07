import type { ErrorMessageMode } from '/#/axios'
import type { UserInfo } from '/#/store'
import type {
  LoginParams,
  LoginResultModel,
  UserImage,
} from '@/api/sys/model/userModel'
import type { RoleEnum } from '@/enums/roleEnum'
import type { RouteRecordRaw } from 'vue-router'
import { defineStore } from 'pinia'
import { h } from 'vue'
import { loginApi, LoginImage } from '@/api/sys/user'
import { ErrorHandle } from '@/common/common'
import { ROLES_KEY, TOKEN_KEY, USER_INFO_KEY } from '@/enums/cacheEnum'
import { PageEnum } from '@/enums/pageEnum'
import { useI18n } from '@/hooks/web/useI18n'
import { useMessage } from '@/hooks/web/useMessage'
import { router } from '@/router'
import { PAGE_NOT_FOUND_ROUTE } from '@/router/routes/basic'
import { store } from '@/store'
import { usePermissionStore } from '@/store/modules/permission'
import { getTreeMenuRouteStore } from '@/store/modules/treeMenuRoute'
import { UsersInfoStore } from '@/store/modules/usersManage'
import { getAuthCache, setAuthCache } from '@/utils/auth'

interface UserState {
  userInfo: Nullable<UserInfo>
  token?: string
  roleList: RoleEnum[]
  sessionTimeout?: boolean
  lastUpdateTime: number
  LoginName: string // 新加的用户名
  LoginPassword: string // 新增密码
  LoginUserInfo: []
}

export const useUserStore = defineStore('appUser', {
  state: (): UserState => ({
    // user info
    userInfo: null,
    // token
    token: undefined,
    // roleList
    roleList: [],
    // Whether the login expired
    sessionTimeout: false,
    // Last fetch time
    lastUpdateTime: 0,
    LoginName: '',
    LoginPassword: '',
    LoginUserInfo: [],
  }),
  getters: {
    getUserInfo(): UserInfo {
      return this.userInfo || getAuthCache<UserInfo>(USER_INFO_KEY) || {}
    },
    getToken(): string {
      return this.token || getAuthCache<string>(TOKEN_KEY)
    },
    getRoleList(): RoleEnum[] {
      return this.roleList.length > 0 ? this.roleList : getAuthCache<RoleEnum[]>(ROLES_KEY)
    },
    getSessionTimeout(): boolean {
      return !!this.sessionTimeout
    },
    getLastUpdateTime(): number {
      return this.lastUpdateTime
    },
    getLoginName(): string {
      return this.LoginName
    },
    getLoginPassword(): string {
      return this.LoginPassword
    },
    getLoginUserInfo(): any {
      return this.LoginUserInfo
    },
  },
  actions: {
    setToken(info: string | undefined) {
      this.token = info ? `Bearer ${info}` : '' // for null or undefined value
      // localStorage.setItem('token', this.token);
      // this.token = info ? info : ''
      setAuthCache(TOKEN_KEY, this.token) // 这个不能用setAuthCache(TOKEN_KEY, info)如果注销掉这个就前面自己配置请求头;
    },
    setRoleList(roleList: RoleEnum[]) {
      this.roleList = roleList
      setAuthCache(ROLES_KEY, roleList)
    },
    setUserInfo(info: UserInfo | null) {
      this.userInfo = info
      this.lastUpdateTime = new Date().getTime()
      setAuthCache(USER_INFO_KEY, info)
    },
    setSessionTimeout(flag: boolean) {
      this.sessionTimeout = flag
    },
    setLoginName(name: string) {
      this.LoginName = name
    },
    setLoginPassword(password: string) {
      this.LoginPassword = password
    },
    resetState() {
      this.userInfo = null
      this.token = ''
      this.roleList = []
      this.sessionTimeout = false
    },
    setLoginUserInfo(info) {
      (this.LoginUserInfo as any) = [info]
      localStorage.setItem('LoginUserInfo', JSON.stringify([info]))
    },
    /**
     * @description: login
     */
    async login(
      params: LoginParams & {
        goHome?: boolean
        mode?: ErrorMessageMode
      },
    ) {
      // : Promise<LoginResultModel | null>
      try {
        const { goHome = true, mode, ...loginParams } = params
        const data = await loginApi(loginParams)
        const { UpdateToken } = data
        localStorage.setItem('UserPass', loginParams.UserPass)
        localStorage.setItem('UserName', loginParams.UserName)
        this.setLoginName(loginParams.UserName)
        localStorage.setItem('GroupID', data.result.UserInfo.GroupID)
        localStorage.setItem('DataSetID', data.result.GroupInfo.DataSetID)
        // save token
        this.setToken(UpdateToken)
        this.afterLoginAction(goHome, data)
        this.setLoginUserInfo(data.result)

        return data
      }
      catch (error) {
        ErrorHandle(error)
        throw error
        // return Promise.reject(error);
      }
    },
    async loginImage(params) {
      try {
        const data = await LoginImage(params) as any
        const { UpdateToken } = data
        this.setToken(UpdateToken)
        if (data.result !== undefined) {
          if (data.result.UserInfo !== undefined) {
            localStorage.setItem('UserPass', data.result.UserInfo.UserPass)
            localStorage.setItem('UserName', data.result.UserInfo.UserName)
            localStorage.setItem('GroupID', data.result.UserInfo.GroupID)
            localStorage.setItem('DataSetID', data.result.GroupInfo.DataSetID)
            this.setLoginName(data.result.UserInfo.UserName)
          }
          this.afterLoginAction(true, data)
          this.setLoginUserInfo(data.result)
        }
        return data
      }
      catch (error) {
        ErrorHandle(error)
        return Promise.reject(error)
      }
    },
    async afterLoginAction(goHome?: boolean, data?): Promise<LoginResultModel | UserImage | null> {
      // : Promise<GetUserInfoModel | null>
      const TreeMenuRouteStore = getTreeMenuRouteStore()
      if (this.getToken) {
        const sessionTimeout = this.sessionTimeout
        if (sessionTimeout) {
          this.setSessionTimeout(false)
        }
        else {
          const permissionStore = usePermissionStore()
          if (!permissionStore.isDynamicAddedRoute) {
            const routes = await permissionStore.buildRoutesAction()
            routes.forEach((route) => {
              router.addRoute(route as unknown as RouteRecordRaw)
            })
            router.addRoute(PAGE_NOT_FOUND_ROUTE as unknown as RouteRecordRaw)
            permissionStore.setDynamicAddedRoute(true)
          }
          goHome && (await router.replace(TreeMenuRouteStore.getMengageTreeNodeInfos[0].path || PageEnum.ERROR_LOG_PAGE))

          // goHome && (await router.push(PageEnum.BASE_HOME));
        }
      }
      return data
    },
    // async getUserInfoAction(): Promise<UserInfo | null> {
    //   if (!this.getToken)
    //     return null
    //   const userInfo = await getUserInfo()
    //   const { roles = [] } = userInfo
    //   if (isArray(roles)) {
    //     const roleList = roles.map(item => item.value) as RoleEnum[]
    //     this.setRoleList(roleList)
    //   }
    //   else {
    //     userInfo.roles = []
    //     this.setRoleList([])
    //   }
    //   this.setUserInfo(userInfo)
    //   return userInfo
    // },
    /**
     * @description: logout
     */
    async logout(goLogin = false) {
      if (this.getToken) {
        try {
          // await doLogout();
          localStorage.removeItem('UserPass')
          localStorage.removeItem('UserName')
          localStorage.removeItem('ISAM')
          localStorage.removeItem('ISmanage')
          localStorage.removeItem('alarmType')
          // getDispositionid('000');
        }
        catch {
          // eslint-disable-next-line no-console
          console.log('注销Token失败')
        }
      }
      localStorage.setItem('Rendern', '0')
      localStorage.setItem('MangeTreeNodeID', '')
      localStorage.setItem('EpolicyTreeNode', '')
      localStorage.setItem('TreeNodeID', '')
      // this.setToken(undefined);
      const UserStore = UsersInfoStore()
      UserStore.setUsers([])
      UserStore.setGroupInfo([])
      this.setToken('')
      this.setSessionTimeout(false)
      this.setUserInfo(null)
      goLogin && router.push(PageEnum.BASE_LOGIN)
    },

    /**
     * @description: Confirm before logging out
     */
    confirmLoginOut() {
      const { createConfirm } = useMessage()
      const { t } = useI18n()
      createConfirm({
        iconType: 'warning',
        title: () => h('span', t('sys.app.logoutTip')),
        content: () => h('span', t('sys.app.logoutMessage')),
        onOk: async () => {
          await this.logout(true)
        },
        class: 'DefaultConfirm',
      })
    },
  },
})

// Need to be used outside the setup
export function useUserStoreWithOut() {
  return useUserStore(store)
}
