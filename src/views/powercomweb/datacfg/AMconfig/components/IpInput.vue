<template>
  <div class="ip-input">
    <!-- <a-input
      v-for="(value, index) in ipParts"
      :key="index"
      v-model:value="ipParts[index]"
      maxlength="3"
      @input="onInput(index)"
      @keydown="onKeydown($event, index)"
      @blur="onBlur(index)"
      class="ip-segment"
      :suffix="index < 3 ? '.' : ''"
      :ref="el => ipRefs[index] = el"
    /> -->
    <a-input
      v-model:value="ipParts[0]"
      maxlength="3"
      @input="onInput(0)"
      @keydown="onKeydown($event, 0)"
      @blur="onBlur(0)"
      class="ip-segment"
      :ref="el => ipRefs[0] = el"
    />
    <span>.</span>
    <a-input
      v-model:value="ipParts[1]"
      maxlength="3"
      @input="onInput(1)"
      @keydown="onKeydown($event, 1)"
      @blur="onBlur(1)"
      class="ip-segment"
      :ref="el => ipRefs[1] = el"
    />
    <span>.</span>
    <a-input
      v-model:value="ipParts[2]"
      maxlength="3"
      @input="onInput(2)"
      @keydown="onKeydown($event, 2)"
      @blur="onBlur(2)"
      class="ip-segment"
      :ref="el => ipRefs[2] = el"
    />
    <span>.</span>
    <a-input
      v-model:value="ipParts[3]"
      maxlength="3"
      @input="onInput(3)"
      @keydown="onKeydown($event, 3)"
      @blur="onBlur(3)"
      class="ip-segment"
      :suffix="3 < 3 ? '.' : ''"
      :ref="el => ipRefs[3] = el"
    />
  </div>
</template>

<script lang="ts">
import { message } from 'ant-design-vue'
import { computed, defineComponent, onMounted, nextTick, ref,watch } from 'vue'

export default defineComponent({
  props: ['IPvalue'],
  setup(props,{emit}) {
    const ipParts = ref(['', '', '', '']) as any
    const ipRefs = ref([]) as any  // 存储每个输入框的引用
    onMounted(() => {
      nextTick(() => {
        handleIP(props.IPvalue)
      })
    })
    // 每次输入时更新父组件的值
    watch(
      ()=>ipParts.value, 
      (newValue) => {
        //转为11  或 12为的字符串
        let FinallIP = [] as any;
        for (let i = 0; i < newValue.length; i++) {
          // 将数字转换为字符串来检查其长度
          const strValue = newValue[i].toString();
          // 处理不同长度的数字
          if (i === 0 && strValue.length === 1) {
            FinallIP.push('0' + strValue);
          } else{
            if (strValue.length === 1) {
              FinallIP.push('00' + strValue);
            } else if (strValue.length === 2) { 
              FinallIP.push('0' + strValue);
            }else{
              FinallIP.push(strValue);
            }
          }
          // 当处理到最后一个元素时，通过 emit 向父组件发送更新
          if (i === newValue.length - 1) {
            emit('GetIP', FinallIP.join(''));  // 用 '.' 连接各个段
          }
        }
      },
      {deep:true}
    )
    // 处理输入变化
    const onInput = (index) => {
      let val = ipParts.value[index];
      //处理非数字
      val = val.toString().replace(/[^0-9]/g, '');
      val = parseInt(val, 10);
      if (isNaN(val)) {
        val = '';
      }else{
        if (val > 255) val = '255'
        else if (val < 0 || isNaN(val)) val = ''
        val = val.toString().replace(/[^0-9]/g, '');
        if (val.length === 3 && index < 3) {
          ipRefs.value[index + 1]?.focus()  // 切换到下一个输入框
          setTimeout(()=>{
            ipRefs.value[index + 1]?.select()
          },200)
        }
      }
      ipParts.value[index] = val
    }

    // 键盘事件处理
    const onKeydown = (event, index) => {
      if (event.key === 'Tab') {
        return
      } else if (event.key === 'Backspace') {
        if (ipParts.value[index] === '' && index > 0) {
          ipRefs.value[index - 1]?.focus()  // 切换到上一个输入框
        }
      } else if (event.key === '.') {
        if (index < 3) {
          ipRefs.value[index + 1]?.focus()  // 切换到下一个输入框
          setTimeout(()=>{
            ipRefs.value[index + 1]?.select()
          },200)
        }
      }else if (event.key === 'ArrowLeft') {
        // 按左箭头时，切换到上一个输入框（如果有）
        if (index > 0) {
          ipRefs.value[index - 1]?.focus();
        }
      } else if (event.key === 'ArrowRight') {
        // 按右箭头时，切换到下一个输入框（如果有）
        if (index < 3) {
          ipRefs.value[index + 1]?.focus();
        }
      }
    }
    const onBlur = (index) => {
      // if (ipParts.value[index] === '') {
      //   ipParts.value[index] = '0';  // 如果为空，则设置为0
      // }
    };
    // 初始化 IP 值
    const handleIP = (record) => {
      ipRefs.value[0]?.focus();
      record = record.toString().replace(/\s+/g, "")
      if(record && (record.length == 12 || record.length == 11 || record.length == 10)){
        const NewRecordValue = record.toString()
        let groups = [] as any
        //groups = NewRecordValue.length > 11 ? NewRecordValue.match(/.{1,3}/g) : ('0' + NewRecordValue).match(/.{1,3}/g)
        if(NewRecordValue.length === 12){
         groups =  NewRecordValue.match(/.{1,3}/g)
        }else if(NewRecordValue.length === 11){
          groups =  ('0' + NewRecordValue).match(/.{1,3}/g)
        }else if(NewRecordValue.length === 10){
          groups =  ('00' + NewRecordValue).match(/.{1,3}/g)
        }
        ipParts.value = groups.map(section => parseInt(section, 10) || '0')
        emit('GetIP',NewRecordValue)
      }else{
        ipParts.value = ['','','','',]
        emit('GetIP',0)
      }
    }
    return {
      onInput,
      onKeydown,
      ipParts,
      ipRefs,
      onBlur
    }
  }
})
</script>

<style scoped>
.ip-input {
  display: flex;
  justify-content: center;
  align-items: center;
}

.ip-segment {
  width: 320px;
  text-align: center;
}
:deep(.ip-segment .ant-input-group-addon) {
  background: #0a264c;
  border: 0;
}
</style>
