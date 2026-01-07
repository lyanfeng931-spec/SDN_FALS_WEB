<script lang="ts">
import { Icon } from '@/components/Icon'
import { BasicModal, useModal, useModalInner } from '@/components/Modal'
import { UsersInfoStore } from '@/store/modules/usersManage'
import { message, Modal } from 'ant-design-vue'
import { computed, defineComponent, h, onBeforeUnmount, onMounted, reactive, ref, VNode } from 'vue'
import Modal5 from './AddroleModal.vue'
import Modal7 from './DeleteroleModal.vue'
import PasswordModal from './EditpasswordModle.vue'
import Modal8 from './FunctionpointModal.vue'
import ImageFaceModal from './PhotoList.vue'
import Modal6 from './ReviseroleModal.vue'

export default defineComponent({
  components: { Icon, Modal5, Modal6, Modal7, Modal8, ImageFaceModal, PasswordModal, BasicModal },
  setup() {
    let resizeObserver = null as any
    const [registerImageFaceModal, { openModal: openImageFaceModal }] = useModal()// registerPasswordModal
    const [registerPasswordModal, { openModal: openPasswordModal }] = useModal()// registerBasicModal
    const [registerBasicModal, { openModal: openBasicModal, closeModal }] = useModal()
    const [registerM5, { openModal: openModal5 }] = useModal()
    const HandleType = ref('') as any
    const HandleFtype = ref([]) as any
    const RecordData = ref('') as any
    let RecordData2 = ref('') as any
    const ISselect = ref(true)
    const ISAdd = ref(false)
    const ISEdit = ref(false)
    const ISDel = ref(false)
    const ISEditPd = ref(false)
    const UserStore = UsersInfoStore()
    const CurrentUserInfo = ref(null) as any
    UserStore.$onAction(({ name, args }) => { // 获取用户信息
      if (name == 'setUsers') {
        setTimeout(() => {
          UsersInfo = UserStore.getUsers || []
          if (UsersInfo && UsersInfo.length > 0) {
            setTimeout(() => {
              // HandleUserInfo()
              GetUserInfo()
            }, 100)
          }
        }, 100)
      } else if (name == 'setCurrentUserInfo') {
        setTimeout(() => {
          // HandleCurrentInfo()
        }, 100)
      } else if (name == 'setFunctionInfo') {
        setTimeout(() => {
          FillChilddata2()
        }, 100)
      }
    })
    const scrollY = ref(500)
    const RefTable = ref(null) as any
    const pagination1 = ref({
      current: 1,
      pageSize: 20,
      defaultPageSize: 20,
      pageSizeOptions: ['20', '40', '100'],
      showSizeChanger: true,
    })
    function handleChange1(p, filters, sorter) { // 未确认量告警分页
      // pagination1.value.current = p.current;//当前也页码
      // pagination1.value.pageSize = p.pageSize;//当前一页显示的数量
      if (p.pageSize !== pagination1.value.pageSize) {
        pagination1.value.current = 1
      } else {
        pagination1.value.current = p.current
      }
      pagination1.value.pageSize = p.pageSize
    }
    const stateTable1 = reactive({
      selectedRowKeys: [],
    }) as any
    const columns1 = [
      {
        title: '组ID',
        dataIndex: 'GroupID',
        width: 60,
        fixed: 'left',
        ellipsis: true,
      },
      {
        title: '所属用户组',
        dataIndex: 'GroupName',
        width: 60,
        fixed: 'left',
        ellipsis: true,
      },
      {
        title: '用户名',
        dataIndex: 'UserName',
        width: 80,
        ellipsis: true,
      },
      {
        title: '密码',
        dataIndex: 'UserPass',
        width: 0,
        ellipsis: true,
      },
      {
        title: '描述',
        dataIndex: 'UserDescribe',
        width: 160,
        ellipsis: true,
      },
    ]
    const data1 = ref([]) as any// 用户信息table
    const columns2 = [
      {
        title: '功能类型',
        dataIndex: 'FunctionType',
        width: 120,
        ellipsis: true,
      },
      {
        title: '功能名称',
        dataIndex: 'FunctionTypeName',
        width: 150,
        ellipsis: true,
      },
      {
        title: '描述',
        dataIndex: 'FunctionTypeDescribe',
        width: 150,
        ellipsis: true,
      },
      {
        title: '组ID',
        dataIndex: 'GroupID',
        width: 0.1,
        ellipsis: true,
      },

    ]
    const rowSelection = computed(() => {
      return {
        getCheckboxProps: () => ({
          style: { display: 'none' },
        }),
        hideSelectAll: true,
        columnWidth: 0,
        selectedRowKeys: stateTable1.selectedRowKeys,
        onChange: (selectedRowKeys) => {
          stateTable1.selectedRowKeys = selectedRowKeys
        },
      }
    })
    function selectRowTable1(record, e) {
      if (e == 1) {
        if (stateTable1.selectedRowKeys[0] == record.key) {
          stateTable1.selectedRowKeys = []
        } else {
          stateTable1.selectedRowKeys = [record.key]
        }
      } else {
        if (stateTable1.selectedRowKeys[0] != record.key) {
          stateTable1.selectedRowKeys = [record.key]
        }
      }
    }
    function rightClick(record) {
      return {
        onContextmenu: (event) => {
          ISselect.value = false
          RecordData.value = record
          if (UsersInfo.length != 0) {
            FillData2(record)
          }
          RightclickValidation()
          selectRowTable1(record, 2)
          event.preventDefault()
        },
        onClick: () => {
          ISselect.value = false
          RecordData.value = null
          if (UsersInfo.length != 0) {
            FillData2(record)
          }
          selectRowTable1(record, 1)
        },
      }
    }
    function FillData2(record) {
      data2.value = []
      let groupInfo = UserStore.getGroup
      for (let i = 0; i < groupInfo.length; i++) {
        if (groupInfo[i].GroupID == record.GroupID) {
          for (let j = 0; j < groupInfo[i].GroupFunctionTypeInfos.length; j++) {
            const { GroupID, FunctionType, FunctionTypeName, FunctionTypeDescribe } = groupInfo[i].GroupFunctionTypeInfos[j]
            data2.value.push(
              {
                GroupID,
                FunctionType,
                FunctionTypeName,
                FunctionTypeDescribe,
              },
            )
          }
          break
        }
      }
    }
    function RightclickValidation() {
      if (RecordData.value.UserName == CurrentUserInfo.value[0].UserInfo.UserName) { // 当前登录用户不可以执行删除操作
        ISDel.value = true// 自己登录 不能删除自己
      } else {
        ISDel.value = false
      }
    }
    function TableMenuvisibleChange(visible: boolean) {
      if (!visible) {
        RecordData.value = null
        stateTable1.selectedRowKeys = []
      }
    }
    const data2 = ref([]) as any// 功能组信息table
    const pagination2 = ref({
      current: 1,
      pageSize: 20,
      defaultPageSize: 20,
      pageSizeOptions: ['20', '40', '100'],
      showSizeChanger: true,
    })
    function handleChange2(p, filters, sorter) { // 未确认量告警分页
      // pagination2.value.current = p.current;//当前也页码
      // pagination2.value.pageSize = p.pageSize;//当前一页显示的数量
      if (p.pageSize !== pagination2.value.pageSize) {
        pagination2.value.current = 1
      } else {
        pagination2.value.current = p.current
      }
      pagination2.value.pageSize = p.pageSize
    }
    const ChildColums2 = [
      {
        title: '序号',
        dataIndex: 'key',
        width: 80,
        ellipsis: true,
        customRender: (record) => {
          if (pagination2.value.current > 1) {
            return record.index + 1 + (pagination2.value.current - 1) * (pagination2.value.pageSize)
          } else {
            return record.index + 1
          }
        },
      },
      {
        title: '服务名',
        dataIndex: 'ServerName',
        width: 120,
        ellipsis: true,
      },
      {
        title: '功能名',
        dataIndex: 'FunctionName',
        width: 120,
        ellipsis: true,
      },
      {
        title: '功能描述',
        dataIndex: 'FunctionDescribe',
        width: 120,
        ellipsis: true,
      },
    ]
    const Childdata2 = ref([]) as any
    let RecChilddata2 = [] as any

    let UsersInfo = [] as any
    onMounted(() => { // 先判断权限 (有权限还需要获取一下用户组信息  添加用户需要指定用户组)
      CurrentUserInfo.value = JSON.parse(localStorage.getItem('LoginUserInfo') as any)
      pagination1.value.current = 1
      pagination1.value.pageSize = 20
      GetUserInfo()
      resizeObserver = new ResizeObserver((entries) => {
        const { width, height } = entries[0].contentRect
        scrollY.value = height
      })
      resizeObserver.observe(RefTable.value)
    })
    async function GetUserInfo() {
      if (CurrentUserQuanxian()) { // 有权限
        if (UserStore.getGroup.length == 0) { // 用户组为空 就获取一下
          await UserStore.getGroups()
        }
        if (UserStore.getUsers.length == 0) { // 调取用户信息接口
          await UserStore.getAllUser()
        } else {
          UsersInfo = UserStore.getUsers
          setTimeout(async () => {
            await HandleUserInfo()
          }, 100)
        }
      } else { // 无权限
        HandleCurrentInfo()
        // UserStore.setCurrentUserInfo(JSON.parse(localStorage.getItem('LoginUserInfo') as any))
      }
      if (UserStore.getFunctionInfo.length == 0) { // 获取功能点
        UserStore.getFTypes()
      } else {
        FillChilddata2()
      }
    }
    onBeforeUnmount(() => {
      resizeObserver.disconnect()
    })

    // 处理用户信息 当前用户权限高所获取的用户
    function HandleUserInfo() {
      data1.value = []
      for (let i = 0; i < UsersInfo.length; i++) {
        let GroupName = ''; let GroupFunctionTypeInfos = [] as any
        const { GroupID, UserDescribe, UserName, UserPass } = UsersInfo[i]
        for (let j = 0; j < UserStore.getGroup.length; j++) {
          if (UserStore.getGroup[j].GroupID == GroupID) {
            GroupFunctionTypeInfos = UserStore.getGroup[j].GroupFunctionTypeInfos
            GroupName = UserStore.getGroup[j].GroupName
            break
          }
        }
        data1.value.push({
          key: i + 1,
          GroupID,
          GroupName,
          UserDescribe,
          UserName,
          UserPass,
          GroupFunctionTypeInfos,
        })
        if (i === UsersInfo.length - 1) {
          if (RecordData.value) {
            stateTable1.selectedRowKeys = [RecordData.value.key]
            FillData2(RecordData.value)
            RecordData.value = null
          } else {
            stateTable1.selectedRowKeys = [data1.value[0].key]
            FillData2(data1.value[0])
          }
        }
      }
    }
    // 处理当前用户信息
    function HandleCurrentInfo() {
      data1.value = []
      data2.value = []
      if (CurrentUserInfo.value.length > 0) {
        const { GroupID, UserDescribe, UserName, UserPass } = CurrentUserInfo.value[0].UserInfo
        const { GroupName } = CurrentUserInfo.value[0].GroupInfo
        data1.value.push({
          GroupID,
          GroupName,
          UserDescribe,
          UserName,
          UserPass,
        })
        for (let i = 0; i < CurrentUserInfo.value[0].GroupInfo.GroupFunctionTypeInfos.length; i++) {
          const { FunctionType, FunctionTypeName, FunctionTypeDescribe } = CurrentUserInfo.value[0].GroupInfo.GroupFunctionTypeInfos[i]
          data2.value.push(
            {
              GroupID,
              FunctionType,
              FunctionTypeName,
              FunctionTypeDescribe,
            },
          )
        }
      }
    }

    function add() {
      HandleType.value = 'add'
      HandleFtype.value = []
      setTimeout(() => {
        openModal5(true)
      }, 500)
    }
    function revise() {
      HandleType.value = 'edit'
      HandleFtype.value = data2.value
      setTimeout(() => {
        openModal5(true)
      }, 500)
    }
    function deleter() {
      Modal.confirm({
        title: '操作提示',
        content: `是否要删除--${RecordData.value.UserName}`,
        onOk() {
          let list = {
            UserName: RecordData.value.UserName,
          }
          UserStore.DelUser(list)
        },
        class: 'DefaultConfirm',
      })
    }
    function AddImage() {
      openImageFaceModal(true)
    }
    function EditPd() {
      openPasswordModal(true)
    }
    // 应该先判断用户权限
    function CurrentUserQuanxian() {
      let ISAddnum = 0
      let flag = false
      if (CurrentUserInfo.value[0].GroupInfo != undefined) {
        let FunType = CurrentUserInfo.value[0].GroupInfo.GroupFunctionTypeInfos
        for (let i = 0; i < FunType.length; i++) {
          if (FunType[i].FunctionType == 'U') {
            ISAddnum = ISAddnum + 1
          }
          if (i == FunType.length - 1) {
            if (ISAddnum == 0) { // 当前用户没有U 权限  无法获取用户 以及用户组
              flag = false
            } else {
              flag = true
            }
          }
        }
      }
      return flag
    }
    // 填充详细功能信息
    function FillChilddata2() {
      RecChilddata2 = []
      Childdata2.value = []
      for (let i = 0; i < UserStore.getFunctionInfo.length; i++) {
        let FunctionInfo = UserStore.getFunctionInfo[i].FunctionInfos
        let FunctionData = [] as any
        for (let j = 0; j < FunctionInfo.length; j++) {
          const { ServerName, FunctionName, FunctionDescribe } = FunctionInfo[j]
          FunctionData.push(
            {
              key: j + 1,
              ServerName,
              FunctionName,
              FunctionDescribe,
            },
          )
          if (j == FunctionInfo.length - 1) {
            RecChilddata2.push(
              {
                key: UserStore.getFunctionInfo[i].FunctionType,
                data: FunctionData,
              },
            )
          }
        }
      }
    }
    function rightClick1(record) {
      return {
        onContextmenu: (event) => {
          RecordData2 = record
          event.preventDefault()
        },
      }
    }
    function XiangxiFinfo() {
      pagination2.value.current = 1
      pagination2.value.pageSize = 20
      for (let i = 0; i < RecChilddata2.length; i++) {
        if (RecChilddata2[i].key == RecordData2.FunctionType) {
          Childdata2.value = RecChilddata2[i].data
          break
        }
      }
      openBasicModal(true)
    }
    function close() {
      closeModal()
    }

    function updatePageSize(size: number) {
      pagination1.value.pageSize = size
    }
    return {
      handleChange2,
      scrollY,
      RefTable,
      columns1,
      columns2,
      data1,
      data2,
      rightClick,
      ISselect,
      add,
      revise,
      deleter,
      registerM5,
      HandleType,
      HandleFtype,
      RecordData,
      AddImage,
      registerImageFaceModal,
      ISAdd,
      ISEdit,
      ISDel,
      ISEditPd,
      EditPd,
      registerPasswordModal,
      CurrentUserQuanxian,
      Childdata2,
      ChildColums2,
      rightClick1,
      XiangxiFinfo,
      registerBasicModal,
      close,
      rowSelection,
      TableMenuvisibleChange,
      pagination2,
      pagination1,
      handleChange1,
      CurrentUserInfo,
      updatePageSize,
    }
  },
})
</script>

<template>
  <div id="sjpzrole" class="sjpzrole DefaultTable" style="width:100%;height:100%">
    <div class="lhx_rolepart1">
      <!-- :scroll="{ y: scrollY}" -->
      <div ref="RefTable" class="listrole" style="height:100%" v-auto-page-size="{callback: updatePageSize}">
        <a-dropdown :trigger="['contextmenu']" @visible-change="TableMenuvisibleChange">
          <div>
            <a-table
              :columns="columns1"
              :data-source="data1"
              :row-selection="rowSelection"
              :custom-row="rightClick"
              :pagination="pagination1"
              :style="{ height: `${scrollY - 50}px` }"
              size="small"
              bordered
              @change="handleChange1"
            />
          </div>
          <template #overlay>
            <a-menu
              v-if="RecordData
                && CurrentUserInfo
                && CurrentUserInfo[0].UserInfo.GroupID != '0000'
                && CurrentUserInfo[0].UserInfo.UserName == RecordData.UserName"
            >
              <a-menu-item @click="AddImage()">
                <template #icon>
                  <Icon icon="照片编辑|svg" />
                </template>照片编辑
              </a-menu-item>
              <a-menu-item @click="EditPd()">
                <template #icon>
                  <Icon icon="修改节点|svg" />
                </template>修改密码
              </a-menu-item>
            </a-menu>
            <a-menu
              v-else-if="RecordData
                && CurrentUserInfo
                && CurrentUserInfo[0].UserInfo.UserName !== 'Admin'
                && CurrentUserInfo[0].UserInfo.GroupID == '0000'"
            >
              <a-menu-item key="1" @click="add()">
                <template #icon>
                  <Icon icon="添加节点|svg" />
                </template>添加用户
              </a-menu-item>
              <a-menu-item v-if="RecordData.GroupID != '0000'" key="2" @click="revise()">
                <template #icon>
                  <Icon icon="修改节点|svg" />
                </template>编辑用户
              </a-menu-item>
              <a-menu-item v-if="RecordData.GroupID != '0000'" key="3" :disabled="ISDel" @click="deleter()">
                <template #icon>
                  <Icon icon="删除节点|svg" />
                </template>删除用户
              </a-menu-item>
              <a-menu-item v-if="RecordData.GroupID != '0000'" key="4" @click="AddImage()">
                <template #icon>
                  <Icon icon="照片编辑|svg" />
                </template>照片编辑
              </a-menu-item>
              <a-menu-item v-if="RecordData.GroupID != '0000'" key="5" @click="EditPd()">
                <template #icon>
                  <Icon icon="修改节点|svg" />
                </template>修改密码
              </a-menu-item>
            </a-menu>
            <a-menu
              v-else-if="RecordData
                && CurrentUserInfo
                && CurrentUserInfo[0].UserInfo.UserName == 'Admin'
                && CurrentUserInfo[0].UserInfo.GroupID == '0000'"
            >
              <a-menu-item key="1" @click="add()">
                <template #icon>
                  <Icon icon="添加节点|svg" />
                </template>添加用户
              </a-menu-item>
              <a-menu-item key="2" @click="revise()">
                <template #icon>
                  <Icon icon="修改节点|svg" />
                </template>编辑用户
              </a-menu-item>
              <a-menu-item key="3" :disabled="ISDel" @click="deleter()">
                <template #icon>
                  <Icon icon="删除节点|svg" />
                </template>删除用户
              </a-menu-item>
              <a-menu-item key="4" @click="AddImage()">
                <template #icon>
                  <Icon icon="照片编辑|svg" />
                </template>照片编辑
              </a-menu-item>
              <a-menu-item key="5" @click="EditPd()">
                <template #icon>
                  <Icon icon="修改节点|svg" />
                </template>修改密码
              </a-menu-item>
            </a-menu>
            <a-menu v-else-if="!RecordData && CurrentUserInfo && CurrentUserInfo[0].UserInfo.GroupID == '0000'">
              <a-menu-item key="1" @click="add()">
                <template #icon>
                  <Icon icon="添加节点|svg" />
                </template>添加用户
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </div>
    <div class="lhx_rolepart2">
      <div class="listfunpoint" style="height:100%">
        <a-dropdown :trigger="['contextmenu']">
          <div>
            <a-table
              :columns="columns2"
              :data-source="data2"
              :pagination="false"
              size="small"
              bordered
              :custom-row="rightClick1"
            />
          </div>
          <template #overlay>
            <a-menu>
              <a-menu-item v-if="data2.length > 0" @click="XiangxiFinfo()">
                <template #icon>
                  <Icon icon="详细信息|svg" />
                </template>详细功能信息
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </div>
  </div>
  <Modal5 :HandleType="HandleType" :HandleFtype="HandleFtype" :RecordData="RecordData" @register="registerM5" />
  <Modal6 @register="registerM6" />
  <Modal7 @register="registerM7" />
  <Modal8 @register="registerM8" />
  <ImageFaceModal :RecordData="RecordData" @register="registerImageFaceModal" />
  <PasswordModal :RecordData="RecordData" @register="registerPasswordModal" />
  <BasicModal
    v-bind="$attrs"
    title="功能信息"
    width="1100px"
    wrap-class-name="DefaultModal"
    :show-cancel-btn="false"
    :show-ok-btn="false"
    :centered="true"
    @register="registerBasicModal"
    @visible-change="handleShow"
  >
    <a-table
      :columns="ChildColums2"
      :data-source="Childdata2"
      :scroll="{ x: 300, y: 430 }"
      :pagination="pagination2"
      bordered
      class="DefaultTable"
      size="small"
      @change="handleChange2"
    />
    <!-- <template v-slot:footer >

        <div style="height:35px">
          <a-button style="position:absolute;right:20px" @click="close()">关闭</a-button>
        </div>
      </template> -->
  </BasicModal>
</template>

<style scoped>

</style>
