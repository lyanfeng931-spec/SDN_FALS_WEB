<template>
  <BasicModal 
  @register="register" 
  v-bind="$attrs" 
  :title="ModalTile"  
  @visible-change="handleShow"
  width="45%"
  :minHeight="530"
  :canFullscreen="false"
  :centered="true"
   wrapClassName="DefaultModal" 
  >
    <div style="padding: 16px;" class="DefaultTable">
      <a-table :columns="Imagecolumn" :data-source="Imagedata" :scroll="{ y:400}" @change="handleChange1" :pagination="false">
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'Image'">
            <img :src="record.Image" style="width:50px;height:50px;margin-left:44%" class="zoom-image"/>
          </template>
          <template v-else-if="column.dataIndex === 'Action'">
            <a-popconfirm
              v-if="Imagedata.length"
              title="确定要删除当前照片吗？"
              @confirm="DelImage(record.ImageID,record.key)"
            >
             <span>
              <a style="font-size:18px">删除</a>
             </span>
            </a-popconfirm>
           
          </template>
        </template>
      </a-table>
    </div>
    <template v-slot:footer>
      <a-button type="primary"  @click="okclick()">添加照片</a-button>
      <a-popconfirm
          v-if="Imagedata.length"
          title="确定要删除当前照片吗？"
          @confirm="DelAllImage()"
          style="left:10px"
        >
        <span>
         <a-button type="primary" style="left:10px" >删除所有照片</a-button>
        </span>
      </a-popconfirm>
    </template>
  </BasicModal>
  <AddImageFaceModal @register="ImageFaceModal" @UpdateImage="UpdateImage" :RecordData="RecordData"></AddImageFaceModal>
</template>
<script lang="ts">
  import { defineComponent,ref } from 'vue';
  import { BasicModal,useModalInner,useModal } from '@/components/Modal';
  import { UsersInfoStore } from '@/store/modules/usersManage';
  import AddImageFaceModal from '@/views/powercomweb/userCfg/user/components/AddphotoModal.vue'
  import { message } from 'ant-design-vue';
  import{ ErrorHandle} from '@/common/common'
  export default defineComponent({
    components: { BasicModal,AddImageFaceModal},
    props:["RecordData"],
    setup(props) {//添加成功之后通知父组件在重新获取一下照片列表
      const ModalTile = ref('编辑照片')
      const Imagedata = ref([]) as any;
      const ISDellAll = ref(true)
      const Imagecolumn = ref([
        {
          title: '序号',
          dataIndex: 'Tablekey',
          align: 'center',
          width: 40,
          customRender: (record) => {
            if(current > 1){
              return record.index + 1 +( current-1) * (pageSize)
            }else{
              return record.index + 1
            }
          },
          resizable: true,
        },
        {
          title: '照片',
          dataIndex: 'Image',
          width:120,
          align:'center',
        },
        {
          title: '操作',
          dataIndex: 'Action',
          width:120,
           align:'center',
        },
        {
          title: '照片ID',
          dataIndex: 'ImageID',
          width:0.01,
          align:'center',
          ellipsis: true,
        },

      ]);
      let current = 1;
      let pageSize = 4;
      function handleChange1(pagination, filters, sorter) {//未确认量告警分页
        current = pagination.current;//当前也页码
        pageSize = pagination.pageSize;//当前一页显示的数量
      }
      const [ImageFaceModal, { openModal: openFaceModal,}] = useModal();//registerPasswordModal
      const UserStore = UsersInfoStore();
      const [register, { setModalProps, closeModal }] = useModalInner();
      function handleShow(visible: boolean) {
        if(visible){
          ModalTile.value = props.RecordData.UserName  + '---照片列表'
          // if(props.RecordData.UserName == localStorage.getItem('UserName')){
          //   ISDellAll.value = true
          // }else{
          //   ISDellAll.value = false
          // }
          ISDellAll.value = true
          getImageList()
        }
      }
      function okclick(){
       openFaceModal(true)
      }
      function cnlick(){
        closeModal()
      }
      //获取照片列表
      function getImageList(){
        message.loading({content:'照片获取中......',key:'1'})
        const {UserName} = props.RecordData
        Imagedata.value = []
        let resImage = UserStore.GetUserFace(UserName) 
        resImage.then((res)=>{
          let result = res.result;
          for(let i=0;i<result.length;i++){
            Imagedata.value.push(
              {
                Image:result[i].ImageBase64,
                ImageID:result[i].ImageID,
                key:i,
              }
            )
          }
          if(result.length == 0){
            message.success({ content: `当前用户还没有添加照片`,key:'1'});
          }else{
            message.success({ content: `照片获取成功`,key:'1'});
          }
        }).catch((err)=>{+
          ErrorHandle(err)
        })


      }
      //删除照片
      function DelImage(id,key){
        let result = UserStore.DelUserFace(props.RecordData.UserName,id)//删除之后在获取一次 照片
        result.then((res)=>{
          message.success('删除成功');
          for(let i=0;i<Imagedata.value.length;i++){
            if(Imagedata.value[i].key === key){
              Imagedata.value.splice(i,1)
              break;
            }
          }
        }).catch((err)=>{
          ErrorHandle(err)
        })
      }
      //删除所有照片
      function DelAllImage(){
        let result = UserStore.DelAllFace(props.RecordData.UserName);
        result.then((res)=>{
         message.success('删除成功');
         Imagedata.value = [];
        }).catch((err)=>{
          ErrorHandle(err)
          //message.error('当前用户照片删除失败')
        })
      }
      function UpdateImage(){
        getImageList();
      }
      return {
        ModalTile,
        handleShow,
        cnlick,
        okclick,
        register,
        ImageFaceModal,
        Imagedata,
        Imagecolumn,
        DelImage,
        DelAllImage,
        UpdateImage,
        handleChange1,
        ISDellAll,
        pagination: {
          defaultPageSize: 4,
          pageSizeOptions: ['4', '8', '16'],
        },
      };
    },
  });
</script>
