<template>
  <BasicModal
    v-bind="$attrs"
    @register="register"
    title="编辑用户"
    @visible-change="handleShow"
    :closable="false"
    wrapClassName="DefaultModal" 
    :centered="true"
  >
    <template v-if="!loading">
      <div class="lhx_ReviseuserModaldiv" style="padding: 16px; height: 375px">
        <a-input-group compact>
          <a-input :bordered="false" class="lhx_ReviseuserModallx" type="text" value="角色" onfocus="this.blur()" />
          <a-select v-model:value="valuerole" maxlength="50" class="select1">
            <a-select-option
              v-for="i in optionsrole.length"
              v-model:value="optionsrole[i - 1]"
            ></a-select-option>
          </a-select>
        </a-input-group>
        <a-input-group compact>
          <a-input :bordered="false" class="lhx_ReviseuserModallx" type="text" value="视图组" onfocus="this.blur()" />
          <a-select v-model:value="valuefun" maxlength="100" class="select1">
            <a-select-option
              v-for="i in optionsfun.length"
              v-model:value="optionsfun[i - 1]"
            ></a-select-option>
          </a-select>
        </a-input-group>
        <a-input :bordered="false" class="lhx_ReviseuserModallx" type="text" value="用户名" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_ReviseuserModalnr1"
          type="text"
          v-model:value="userName"
          maxlength="20"
          disabled
        />
        <a-input :bordered="false" class="lhx_ReviseuserModallx" type="text" value="用户实名" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_ReviseuserModalnr2"
          type="text"
          v-model:value="realName"
          maxlength="100"
        />
        <a-input :bordered="false" class="lhx_ReviseuserModallx" type="text" value="密码" onfocus="this.blur()" />
        <a-input
          :bordered="false"
          class="lhx_ReviseuserModalnr2"
          type="text"
          v-model:value="password"
          maxlength="50"
          onfocus="this.blur()"
        />
        <a-input :bordered="false" class="lhx_ReviseuserModallx" type="text" value="描述" onfocus="this.blur()" />
        <div style="position: absolute; left: 96px; top: 234px">
          <a-textarea
            class="lhx_ReviseuserModalnr2"
            style="resize: none; border: 1px solid #e5e7eb"
            v-model:value="userDescription"
            rows="4"
            maxlength="100"
          ></a-textarea>
        </div>
        <br /><a-button class="lhx_ReviseuserModalphbtn" @click="phclick()">用户照片</a-button>
      </div>
    </template>
    <template v-slot:footer>
      <a-button class="lhx_ReviseuserModalxgbtn" @click="xgclick()">修改密码</a-button>
      <a-button type="primary" class="lhx_ReviseuserModalqdbtn" @click="qdclick()">确定</a-button>
      <a-button class="lhx_ReviseuserModalgbbtn" @click="closeModal()">关闭</a-button>
    </template>
  </BasicModal>
  <Modal61 @register="registerM61" />
  <Modal9 @register="registerM9" />
</template>
<script lang="ts">
  import { defineComponent, ref } from 'vue';
  import { BasicModal, useModalInner, useModal } from '@/components/Modal';
  import { SjKey } from '@/components/Application/src/AlarmDistribution';
  import { message } from 'ant-design-vue';
  import { UsersInfoStore } from '@/store/modules/usersManage';
  import { RolesInfoStore } from '@/store/modules/roleManage';
  import type { SelectProps } from 'ant-design-vue';
  import Modal61 from './ChangepasswordModal.vue';
  import Modal9 from './AddphotoModal.vue';
  export default defineComponent({
    components: { BasicModal, Modal61, Modal9 },
    setup() {
      const loading = ref(true);
      const valuerole = ref();
      const valuefun = ref();
      const userName = ref();
      const realName = ref();
      const password = ref();
      const userDescription = ref();
      const [register, { setModalProps, closeModal }] = useModalInner();
      const [registerM61, { openModal: openModal61 }] = useModal();
      const [registerM9, { openModal: openModal9 }] = useModal();
      let optionsrole = ref<SelectProps['options']>([]) as any;
      let optionsfun = ref<SelectProps['options']>([]) as any;
      const SjKeysl = SjKey();
      let groupinfos;
      let Bjpwd;
      let roleid;
      let groupid;
      let usersInfo;
      const UserStore = UsersInfoStore();

      function handleShow(visible: boolean) {
        if (visible) {
          loading.value = true;
          setModalProps({ loading: true, confirmLoading: true });
          setTimeout(() => {
            let uname = SjKeysl.getBjunameInfos;
            usersInfo = UserStore.getUsers;
            for (let i = 0; i < usersInfo.length; i++) {
              if (usersInfo[i].UserName == uname) {
                valuerole.value = (usersInfo[i].RoleInfo as any).RoleName;
                userName.value = usersInfo[i].UserName;
                realName.value = usersInfo[i].RealName;
                password.value = '********';
                userDescription.value = usersInfo[i].Description;

                Bjpwd = usersInfo[i].Password;
              }
            }
            let rnames = SjKeysl.getrnamesInfos;
            optionsrole.value = [];
            for (let i = 0; i < (rnames as any).length; i++) {
              optionsrole.value.push(rnames[i].RoleName);
            }
            valuefun.value = SjKeysl.getBjfunInfos;
            groupinfos = SjKeysl.getgroupsInfos;
            optionsfun.value = [];
            for (let i = 0; i < (groupinfos as any).length; i++) {
              optionsfun.value.push(groupinfos[i].GroupName);
            }
            loading.value = false;
            setModalProps({ loading: false, confirmLoading: false });
          }, 10);
        }
      }

      SjKeysl.$onAction(({ name, args }) => {
        if (name == 'setBjpassword' && args.length == 1) {
          setTimeout(() => {
            Bjpwd = SjKeysl.getBjpwdInfos;
          }, 10);
        }
      });
      function xgclick() {
        SjKeysl.getBjpassword(Bjpwd);
        setTimeout(() => {
          openModal61(true);
        }, 30);
      }
      function phclick() {
        SjKeysl.getAddusername(userName.value);
        setTimeout(() => {
          openModal9(true);
        }, 30);
      }
      const RoleStore = RolesInfoStore();
      function qdclick() {
        if (realName.value == '') {
          message.error('请填写用户实名，用户实名不可为空！');
        } else {
          let xrname = valuerole.value;
          for (let i = 0; i < usersInfo.length; i++) {
            if ((usersInfo[i].RoleInfo as any).RoleName == xrname) {
              roleid = (usersInfo[i].RoleInfo as any).RoleID;
            }
          }
          for (let i = 0; i < groupinfos.length; i++) {
            if (groupinfos[i].GroupName == valuefun.value) {
              groupid = groupinfos[i].GroupID;
            }
          }
          RoleStore.GetfunctionByid(roleid).then((res) => {
            if (res == 'error') {
            } else {
              let usersz = {
                UserName: userName.value,
                RealName: realName.value,
                Password: Bjpwd,
                Description: userDescription.value,
                RoleInfo: JSON.parse(JSON.stringify(RoleStore.getAllfunctioninfo)),
                GroupID: groupid,
                GroupName: valuefun.value,
              };
              UserStore.UpdateUserByname(userName.value, usersz).then((upres) => {
                if (upres == 'error') {
                } else {
                  closeModal();
                  message.success('修改成功');
                }
              });
            }
          });
        }
      }

      return {
        register,
        loading,
        handleShow,
        userName,
        realName,
        password,
        userDescription,
        closeModal,
        phclick,
        xgclick,
        qdclick,
        optionsrole,
        valuerole,
        optionsfun,
        valuefun,
        registerM61,
        openModal61,
        registerM9,
        openModal9,
      };
    },
  });
</script>
<style scoped>
  /* .lhx_ReviseuserModallx {
    width: 12%;
    min-width: 80px;
    margin: 6px 0px 6px 0px;
  }
  .lhx_ReviseuserModalnr1 {
    width: 74%;
    margin: 6px 0px 6px 10px;
  }
  .lhx_ReviseuserModalnr2 {
    width: 360px;
    margin: 6px 0px 6px 10px;
    border: 1px solid #e5e7eb;
  }
  .lhx_ReviseuserModalxgbtn {
    width: 88px;
    height: 32px;
    right: 30%;
  }
  .lhx_ReviseuserModalqdbtn {
    width: 88px;
    height: 32px;
    right: 20%;
  }
  .lhx_ReviseuserModalgbbtn {
    width: 88px;
    height: 32px;
    right: 10%;
  }
  .lhx_ReviseuserModalphbtn {
    width: 60px;
    height: 60px;
    padding: 0;
    background-color: #1890ff;
    color: white;
    margin: 6px 0 0 12px;
  }
  :deep(div.ant-select.ant-select-single.ant-select-show-arrow) {
    margin-left: 11px;
    margin-top: 8px;
    width: 74%;
  }
  :deep(div.ant-select-selector) {
    height: 24px !important;
    line-height: 24px !important;
  }
  :deep(span.ant-select-selection-item) {
    height: 24px !important;
    line-height: 20px !important;
  }
  :deep(*, ::before, ::after) {
    border-color: white;
  } */
</style>
