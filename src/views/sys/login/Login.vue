<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import LoginForm from './LoginForm.vue'
import UserImage from './userImage.vue'

defineProps({
  sessionTimeout: {
    type: Boolean,
  },
})

const SystemName = ref('')
onMounted(async () => {
  const response = await fetch('/config.json')
  const config = await response.json()
  SystemName.value = config.SystemName
})
</script>

<template>
  <div class="LoginDiv">
    <div class="LogiDivContainer">
      <div class="LogiDivContainerleft">
        <div class="logoDiv">
          <img src="../../../assets/images/login/国家电网.png"><img>
          <span>{{ SystemName }}</span>
        </div>
      </div>
      <div class="LogiDivContainerright">
        <div class="Loginright">
          <div class="LoginrightTitle">
            动力环境监控管理系统
          </div>
          <div class="LoginrightCon">
            <LoginForm />
            <UserImage />
          </div>
        </div>
      </div>
    </div>
    <div class="LogiDivfooter">
      保定市毅格通信自动化有限公司
    </div>
  </div>
</template>

<style lang="less">
.LoginDiv {
  width: 100·vw;
  height: 100vh;
  display: flex;
  justify-content: center; /* 水平居中 */
  align-items: center; /* 垂直居中 */
  // background-image: url('/gif/login.gif');
  background-image: url('../../../assets/gif/login.gif');
  // background-image: url('../../../assets/images/login/background.png');
  /* 设置背景图片 */
  background-size: cover;
  /* 使背景图片充满div */
  background-position: center;
  /* 设置背景图片居中 */
  background-repeat: no-repeat;
  /* 设置背景图片不重复 */
  position: relative;
  min-width: 1300px;
  // min-width:1325px;
  // min-height: 838px;
  // overflow: auto;
}

.LogiDivContainer {
  width: 864px;
  height: 381px;
  display: flex;
  border-radius: 5px;
  filter: drop-shadow(5px 5px 5px rgba(0, 0, 0, 0.3));
  position: absolute; /* 绝对定位，使子div相对于父div定位 */
}
.LogiDivContainerleft {
  width: 50%;
  height: 100%;
  background-color: rgba(0, 101, 105, 0.5);
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.logoDiv {
  font-size: 23px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
  color: #fff;
  border-bottom-left-radius: 5px;
  border-top-left-radius: 5px;
  img {
    width: 80%;
    height: auto;
  }
}
.LogiDivContainerright {
  width: 50%;
  height: 100%;
  background-image: url('../../../assets/images/login/inputBackground.png');
  /* 设置背景图片 */
  background-size: cover;
  /* 使背景图片充满div */
  background-position: center;
  /* 设置背景图片居中 */
  background-repeat: no-repeat;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.Loginright {
  width: 100%;
  height: 100%;
  display: flex;
  flex-flow: column;
  position: relative;
  .LoginrightTitle {
    position: absolute;
    color: black;
    font-size: 30px;
    left: 15%;
    top: 20%;
  }
  .LoginrightCon {
    position: absolute;
    top: 33%;
    width: 100%;
  }
}

.LogiDivfooter {
  // top: 90%;
  // left: 43%;
  // height: 80px;
  // color: #fff;
  // font-size: 20px;
  // justify-content: center;
  // align-items: center;
  // position: absolute;
  top: 90%;
  left: 50%;
  transform: translateX(-50%);
  height: 80px;
  color: #fff;
  font-size: 20px;
  display: flex; /* 确保子元素也居中 */
  justify-content: center;
  align-items: center;
  position: absolute;
}
</style>
