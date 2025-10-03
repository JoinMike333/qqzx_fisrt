<!-- EditProfile.vue -->
<template>
  <div class="edit-profile-page">
    <!-- 顶部导航栏 -->
    <div class="edit-header">
      <button class="back-btn" @click="goBack">
        <van-icon name="arrow-left" size="20" />
      </button>
      <h2>编辑资料</h2>
      <button class="save-btn" @click="saveProfile" :disabled="saving">
        {{ saving ? '保存中...' : '保存' }}
      </button>
    </div>

    <!-- 编辑表单 -->
    <div class="edit-content">
      <!-- 头像编辑 -->
      <div class="edit-section">
        <div class="section-header">
          <h3>头像</h3>
        </div>
        <div class="avatar-edit">
          <div class="avatar-preview" @click="showAvatarActions">
            <img :src="formData.avatar" alt="用户头像" class="current-avatar">
            <div class="avatar-overlay">
              <van-icon name="photograph" size="24" color="white" />
              <span>更换头像</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 基本信息 -->
      <div class="edit-section">
        <div class="section-header">
          <h3>基本信息</h3>
        </div>
        <van-form @submit="saveProfile" ref="formRef">
          <van-cell-group>
            <van-field
              v-model="formData.name"
              label="昵称"
              placeholder="请输入昵称"
              :rules="[{ required: true, message: '请输入昵称' }]"
              maxlength="20"
              show-word-limit
            />
            <van-field
              v-model="formData.bio"
              label="个人简介"
              type="textarea"
              placeholder="介绍一下自己吧～"
              rows="3"
              autosize
              maxlength="100"
              show-word-limit
            />
            <van-field
              v-model="formData.gender"
              label="性别"
              readonly
              is-link
              @click="showGenderPicker = true"
            />
            <van-field
              v-model="formData.birthday"
              label="生日"
              readonly
              is-link
              @click="showBirthdayPicker = true"
            />
            <van-field
              v-model="formData.location"
              label="所在地"
              readonly
              is-link
              @click="showLocationPicker = true"
            />
          </van-cell-group>
        </van-form>
      </div>

      <!-- 社交信息 -->
      <div class="edit-section">
        <div class="section-header">
          <h3>社交信息</h3>
        </div>
        <van-cell-group>
          <van-field
            v-model="formData.weibo"
            label="微博"
            placeholder="请输入微博账号"
          />
          <van-field
            v-model="formData.wechat"
            label="微信"
            placeholder="请输入微信号"
          />
          <van-field
            v-model="formData.qq"
            label="QQ"
            placeholder="请输入QQ号"
          />
        </van-cell-group>
      </div>

      <!-- 隐私设置 -->
      <div class="edit-section">
        <div class="section-header">
          <h3>隐私设置</h3>
        </div>
        <van-cell-group>
          <van-cell title="私信权限" :value="privacySettings.message" @click="showMessagePrivacy = true" is-link />
          <van-cell title="关注权限" :value="privacySettings.follow" @click="showFollowPrivacy = true" is-link />
          <van-cell title="点赞通知" :value="privacySettings.likeNotify ? '开启' : '关闭'">
            <template #right-icon>
              <van-switch v-model="privacySettings.likeNotify" size="20" />
            </template>
          </van-cell>
          <van-cell title="评论通知" :value="privacySettings.commentNotify ? '开启' : '关闭'">
            <template #right-icon>
              <van-switch v-model="privacySettings.commentNotify" size="20" />
            </template>
          </van-cell>
        </van-cell-group>
      </div>

      <!-- 账号安全 -->
      <div class="edit-section">
        <div class="section-header">
          <h3>账号安全</h3>
        </div>
        <van-cell-group>
          <van-cell title="修改密码" is-link @click="goToChangePassword" />
          <van-cell title="绑定手机" :value="formData.phone" is-link @click="goToBindPhone" />
          <van-cell title="账号注销" value="危险操作" @click="showDeleteAccount" is-link />
        </van-cell-group>
      </div>
    </div>

    <!-- 头像操作面板 -->
    <van-action-sheet v-model:show="showAvatarActionSheet" :actions="avatarActions" />

    <!-- 性别选择器 -->
    <van-popup v-model:show="showGenderPicker" round position="bottom">
      <van-picker
        title="选择性别"
        :columns="genderOptions"
        @confirm="onGenderConfirm"
        @cancel="showGenderPicker = false"
      />
    </van-popup>

    <!-- 生日选择器 -->
    <van-popup v-model:show="showBirthdayPicker" round position="bottom">
      <van-datetime-picker
        v-model="currentDate"
        type="date"
        title="选择生日"
        :min-date="minDate"
        :max-date="maxDate"
        @confirm="onBirthdayConfirm"
        @cancel="showBirthdayPicker = false"
      />
    </van-popup>

    <!-- 地区选择器 -->
    <van-popup v-model:show="showLocationPicker" round position="bottom" style="height: 40%;">
      <div class="location-picker">
        <div class="picker-header">
          <h3>选择地区</h3>
          <button class="confirm-btn" @click="onLocationConfirm">确定</button>
        </div>
        <van-area
          :area-list="areaList"
          @confirm="onAreaConfirm"
          @cancel="showLocationPicker = false"
        />
      </div>
    </van-popup>

    <!-- 私信权限选择 -->
    <van-action-sheet v-model:show="showMessagePrivacy" :actions="messagePrivacyActions" @select="onMessagePrivacySelect" />

    <!-- 关注权限选择 -->
    <van-action-sheet v-model:show="showFollowPrivacy" :actions="followPrivacyActions" @select="onFollowPrivacySelect" />

    <!-- 头像上传组件 -->
    <input
      type="file"
      ref="avatarInput"
      accept="image/*"
      style="display: none"
      @change="handleAvatarUpload"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showConfirmDialog, showImagePreview } from 'vant'
import type { AreaList } from '@vant/area-data'

const route = useRoute()
const router = useRouter()

// 表单数据
const formData = reactive({
  name: '',
  bio: '',
  avatar: '',
  gender: '',
  birthday: '',
  location: '',
  phone: '',
  weibo: '',
  wechat: '',
  qq: ''
})

// 隐私设置
const privacySettings = reactive({
  message: '所有人',
  follow: '所有人',
  likeNotify: true,
  commentNotify: true
})

// 控制状态
const saving = ref(false)
const showGenderPicker = ref(false)
const showBirthdayPicker = ref(false)
const showLocationPicker = ref(false)
const showAvatarActionSheet = ref(false)
const showMessagePrivacy = ref(false)
const showFollowPrivacy = ref(false)
const formRef = ref()
const avatarInput = ref<HTMLInputElement>()

// 选择器数据
const genderOptions = ['男', '女', '保密']
const currentDate = ref(new Date())
const minDate = new Date(1900, 0, 1)
const maxDate = new Date()

// 地区数据（简化版）
const areaList: AreaList = {
  province_list: {
    110000: '北京市',
    120000: '天津市',
    130000: '河北省',
    // ... 其他省份
  },
  city_list: {
    110100: '北京市',
    120100: '天津市',
    130100: '石家庄市',
    // ... 其他城市
  },
  county_list: {
    110101: '东城区',
    110102: '西城区',
    // ... 其他区县
  }
}

// 操作选项
const avatarActions = [
  { name: '拍照', callback: takePhoto },
  { name: '从相册选择', callback: chooseFromAlbum },
  { name: '查看当前头像', callback: viewCurrentAvatar }
]

const messagePrivacyActions = [
  { name: '所有人', value: '所有人' },
  { name: '我关注的人', value: '我关注的人' },
  { name: '关闭', value: '关闭' }
]

const followPrivacyActions = [
  { name: '所有人', value: '所有人' },
  { name: '需要我确认', value: '需要我确认' },
  { name: '关闭', value: '关闭' }
]

onMounted(() => {
  loadUserData()
})

// 加载用户数据
const loadUserData = () => {
  // 模拟从API加载用户数据
  setTimeout(() => {
    Object.assign(formData, {
      name: '时尚博主小美',
      bio: '时尚穿搭博主 | 分享日常穿搭 | 合作请私信 💄👗✨',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
      gender: '女',
      birthday: '1995-06-15',
      location: '上海',
      phone: '138****5678',
      weibo: '时尚小美',
      wechat: 'fashion_xiaomei',
      qq: ''
    })
  }, 500)
}

// 返回上一页
const goBack = () => {
  router.back()
}

// 保存资料
const saveProfile = async () => {
  try {
    await formRef.value?.validate()
    saving.value = true
    
    // 模拟API调用
    setTimeout(() => {
      saving.value = false
      showToast('资料保存成功')
      router.back()
    }, 1000)
  } catch (error) {
    showToast('请完善资料信息')
  }
}

// 头像相关操作
const showAvatarActions = () => {
  showAvatarActionSheet.value = true
}

const takePhoto = () => {
  showToast('拍照功能开发中')
  showAvatarActionSheet.value = false
}

const chooseFromAlbum = () => {
  avatarInput.value?.click()
  showAvatarActionSheet.value = false
}

const viewCurrentAvatar = () => {
  showImagePreview([formData.avatar])
  showAvatarActionSheet.value = false
}

const handleAvatarUpload = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file) {
    // 模拟上传过程
    showToast('头像上传中...')
    setTimeout(() => {
      const reader = new FileReader()
      reader.onload = (e) => {
        formData.avatar = e.target?.result as string
        showToast('头像上传成功')
      }
      reader.readAsDataURL(file)
    }, 1000)
  }
}

// 选择器确认事件
const onGenderConfirm = (value: string) => {
  formData.gender = value
  showGenderPicker.value = false
}

const onBirthdayConfirm = (value: Date) => {
  formData.birthday = value.toISOString().split('T')[0]
  showBirthdayPicker.value = false
}

const onLocationConfirm = () => {
  showLocationPicker.value = false
}

const onAreaConfirm = (values: any[]) => {
  formData.location = values.map(item => item.name).join(' ')
  showLocationPicker.value = false
}

const onMessagePrivacySelect = (action: any) => {
  privacySettings.message = action.value
  showMessagePrivacy.value = false
}

const onFollowPrivacySelect = (action: any) => {
  privacySettings.follow = action.value
  showFollowPrivacy.value = false
}

// 安全相关操作
const goToChangePassword = () => {
  showToast('修改密码功能开发中')
}

const goToBindPhone = () => {
  showToast('绑定手机功能开发中')
}

const showDeleteAccount = () => {
  showConfirmDialog({
    title: '账号注销',
    message: '确定要注销账号吗？此操作不可恢复，所有数据将被永久删除。',
    confirmButtonText: '确定注销',
    cancelButtonText: '再想想',
    confirmButtonColor: '#ff4444'
  }).then(() => {
    showToast('账号注销功能开发中')
  })
}
</script>

<style scoped>
.edit-profile-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.edit-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: white;
  border-bottom: 1px solid #f0f0f0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.back-btn {
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  border-radius: 50%;
  transition: background 0.3s;
  color: #333;
}

.back-btn:hover {
  background: #f5f5f5;
}

.edit-header h2 {
  margin: 0;
  font-size: 18px;
  color: #333;
  font-weight: 600;
}

.save-btn {
  background: #ff2442;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 16px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background 0.3s;
}

.save-btn:hover:not(:disabled) {
  background: #e0203e;
}

.save-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.edit-content {
  padding: 20px;
}

.edit-section {
  background: white;
  border-radius: 12px;
  margin-bottom: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.section-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f8f8f8;
}

.section-header h3 {
  margin: 0;
  font-size: 16px;
  color: #333;
  font-weight: 600;
}

.avatar-edit {
  padding: 24px;
  display: flex;
  justify-content: center;
}

.avatar-preview {
  position: relative;
  cursor: pointer;
  border-radius: 50%;
  overflow: hidden;
  width: 100px;
  height: 100px;
}

.current-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  border: 3px solid #fff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: opacity 0.3s;
  border-radius: 50%;
}

.avatar-preview:hover .avatar-overlay {
  opacity: 1;
}

.avatar-overlay span {
  font-size: 12px;
  margin-top: 4px;
}

.location-picker {
  background: white;
}

.picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.picker-header h3 {
  margin: 0;
  font-size: 16px;
  color: #333;
  font-weight: 600;
}

.confirm-btn {
  background: none;
  border: none;
  color: #ff2442;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  padding: 4px 8px;
}

.confirm-btn:hover {
  background: #fff0f0;
  border-radius: 4px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .edit-content {
    padding: 16px;
  }
  
  .edit-header {
    padding: 12px 16px;
  }
  
  .avatar-preview {
    width: 80px;
    height: 80px;
  }
}

@media (max-width: 480px) {
  .edit-header h2 {
    font-size: 16px;
  }
  
  .save-btn {
    padding: 6px 12px;
    font-size: 13px;
  }
  
  .section-header {
    padding: 12px 16px;
  }
  
  .avatar-edit {
    padding: 20px;
  }
}
</style>