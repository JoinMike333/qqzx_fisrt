<template>
  <div class="user-profile-page">
    <!-- 顶部返回栏 -->
    <div class="profile-header">
      <button class="back-btn" @click="goBack">
        <van-icon name="arrow-left" size="20" />
      </button>
      <h2>{{ userData.name }}</h2>
      <button class="more-btn" @click="showMoreActions">
        <van-icon name="ellipsis" size="20" />
      </button>
    </div>

    <div class="user-profile-content" v-if="userData.id">
      <!-- 用户信息卡片 -->
      <div class="user-info-card">
        <div class="user-basic-info">
          <div class="avatar-section" @click="showUserAvatar(userData)">
            <img :src="userData.avatar" :alt="userData.name" class="user-avatar">
            <div class="avatar-edit-hint">点击查看头像</div>
          </div>
          <div class="user-stats">
            <div class="stat-item" @click="showFollowers">
              <strong>{{ formatNumber(userData.followers) }}</strong>
              <span>粉丝</span>
            </div>
            <div class="stat-item" @click="showFollowing">
              <strong>{{ formatNumber(userData.following) }}</strong>
              <span>关注</span>
            </div>
            <div class="stat-item" @click="showLikes">
              <strong>{{ formatNumber(userData.likes) }}</strong>
              <span>获赞</span>
            </div>
          </div>
        </div>

        <div class="user-details">
          <!-- 昵称编辑 -->
          <div class="editable-field" v-if="isCurrentUser && editingField === 'name'">
            <van-field
              v-model="editForm.name"
              placeholder="请输入昵称"
              maxlength="20"
              show-word-limit
              autofocus
            />
            <div class="edit-actions">
              <button class="save-edit-btn" @click="saveEdit('name')">保存</button>
              <button class="cancel-edit-btn" @click="cancelEdit">取消</button>
            </div>
          </div>
          <h3 class="username" v-else @click="startEdit('name')">
            {{ userData.name }}
            <van-icon name="edit" size="14" class="edit-icon" v-if="isCurrentUser" />
          </h3>

          <!-- 简介编辑 -->
          <div class="editable-field" v-if="isCurrentUser && editingField === 'bio'">
            <van-field
              v-model="editForm.bio"
              type="textarea"
              placeholder="介绍一下自己吧～"
              rows="3"
              autosize
              maxlength="100"
              show-word-limit
              autofocus
            />
            <div class="edit-actions">
              <button class="save-edit-btn" @click="saveEdit('bio')">保存</button>
              <button class="cancel-edit-btn" @click="cancelEdit">取消</button>
            </div>
          </div>
          <p class="user-bio" v-else @click="startEdit('bio')">
            {{ userData.bio || '点击添加个人简介' }}
            <van-icon name="edit" size="12" class="edit-icon" v-if="isCurrentUser" />
          </p>

          <div class="user-meta">
            <span class="meta-item">小红书号: {{ userData.id }}</span>
            <span class="meta-item">IP属地: {{ userData.ipLocation }}</span>
          </div>
        </div>

        <div class="user-actions">
          <button 
            :class="['follow-btn', { following: userData.isFollowing }]"
            @click="toggleFollow"
          >
            <van-icon 
              :name="userData.isFollowing ? 'success' : 'plus'" 
              size="14" 
            />
            {{ userData.isFollowing ? '已关注' : '关注' }}
          </button>
          <button class="message-btn" @click="sendMessage">
            <van-icon name="chat-o" size="14" />
            私信
          </button>
          <!-- 编辑资料按钮 -->
          <button class="edit-profile-btn" @click="showEditPanel" v-if="isCurrentUser">
            <van-icon name="edit" size="14" />
            编辑资料
          </button>
          <button class="more-action-btn" @click="showUserActions">
            <van-icon name="ellipsis" size="14" />
          </button>
        </div>
      </div>

      <!-- 编辑面板 -->
      <div class="edit-panel" v-if="showEditPanelFlag">
        <div class="edit-panel-header">
          <h3>编辑资料</h3>
          <button class="close-edit-btn" @click="closeEditPanel">
            <van-icon name="cross" size="16" />
          </button>
        </div>
        
        <div class="edit-panel-content">
          <!-- 头像编辑 -->
          <div class="edit-section">
            <h4>头像</h4>
            <div class="avatar-edit-options">
              <div class="avatar-option" @click="changeAvatar">
                <van-icon name="photograph" size="20" />
                <span>更换头像</span>
              </div>
              <div class="avatar-option" @click="viewCurrentAvatar">
                <van-icon name="eye-o" size="20" />
                <span>查看头像</span>
              </div>
            </div>
          </div>

          <!-- 更多信息编辑 -->
          <div class="edit-section">
            <h4>详细信息</h4>
            <van-cell-group>
              <van-field
                v-model="editForm.gender"
                label="性别"
                readonly
                is-link
                @click="showGenderPicker = true"
                placeholder="请选择性别"
              />
              <van-field
                v-model="editForm.birthday"
                label="生日"
                readonly
                is-link
                @click="showBirthdayPicker = true"
                placeholder="请选择生日"
              />
              <van-field
                v-model="editForm.location"
                label="所在地"
                readonly
                is-link
                @click="showLocationPicker = true"
                placeholder="请选择所在地"
              />
            </van-cell-group>
          </div>

          <!-- 社交信息 -->
          <div class="edit-section">
            <h4>社交信息</h4>
            <van-cell-group>
              <van-field
                v-model="editForm.weibo"
                label="微博"
                placeholder="请输入微博账号"
              />
              <van-field
                v-model="editForm.wechat"
                label="微信"
                placeholder="请输入微信号"
              />
              <van-field
                v-model="editForm.qq"
                label="QQ"
                placeholder="请输入QQ号"
              />
            </van-cell-group>
          </div>

          <div class="edit-panel-actions">
            <button class="save-all-btn" @click="saveAllChanges" :disabled="saving">
              {{ saving ? '保存中...' : '保存所有更改' }}
            </button>
            <button class="cancel-all-btn" @click="closeEditPanel">
              取消
            </button>
          </div>
        </div>
      </div>

      <!-- 标签页 -->
      <div class="profile-tabs">
        <button 
          v-for="tab in tabs" 
          :key="tab.id"
          :class="['tab-btn', { active: activeTab === tab.id }]"
          @click="changeTab(tab.id)"
        >
          <van-icon :name="tab.icon" size="16" />
          {{ tab.name }}
          <span class="tab-count">({{ getTabCount(tab.id) }})</span>
        </button>
      </div>

      <!-- 内容区域 -->
      <div class="profile-content">
        <!-- 笔记网格 -->
        <div v-if="activeTab === 'notes'" class="user-notes">
          <div class="content-header">
            <h3>我的笔记</h3>
            <div class="sort-options">
              <button 
                :class="['sort-btn', { active: noteSortBy === 'time' }]"
                @click="changeNoteSort('time')"
              >
                最新
              </button>
              <button 
                :class="['sort-btn', { active: noteSortBy === 'popular' }]"
                @click="changeNoteSort('popular')"
              >
                最热
              </button>
            </div>
          </div>
          
          <div v-if="sortedNotes.length > 0" class="notes-grid">
            <div 
              v-for="note in sortedNotes" 
              :key="note.id"
              class="user-note"
              @click="viewNote(note)"
            >
              <img :src="note.images[0]" :alt="note.title">
              <div class="note-overlay">
                <span class="note-likes">❤️ {{ formatNumber(note.likes) }}</span>
                <span class="note-comments">💬 {{ formatNumber(note.comments) }}</span>
              </div>
              <div class="note-title-overlay">
                {{ note.title }}
              </div>
            </div>
          </div>
          <div v-else class="empty-content">
            <div class="empty-icon">📝</div>
            <h4>暂无笔记</h4>
            <p>还没有发布任何笔记</p>
            <button class="publish-first-btn" @click="goToPublish">
              发布第一篇笔记
            </button>
          </div>
        </div>

        <!-- 收藏 -->
        <div v-else-if="activeTab === 'collections'" class="collections-section">
          <div class="content-header">
            <h3>我的收藏</h3>
            <span class="collection-count">{{ userData.collectedNotes?.length || 0 }} 个收藏</span>
          </div>
          
          <div v-if="userData.collectedNotes && userData.collectedNotes.length > 0" class="collections-grid">
            <div 
              v-for="note in userData.collectedNotes" 
              :key="note.id"
              class="collection-item"
              @click="viewNote(note)"
            >
              <div class="collection-image">
                <img :src="note.images[0]" :alt="note.title">
                <div class="collection-badge">
                  <van-icon name="star" size="14" color="#ff9500" />
                </div>
              </div>
              <div class="collection-info">
                <h4 class="collection-title">{{ note.title }}</h4>
                <p class="collection-desc">{{ note.content.substring(0, 50) }}...</p>
                <div class="collection-meta">
                  <span class="author">@{{ note.author.name }}</span>
                  <span class="stats">❤️ {{ formatNumber(note.likes) }}</span>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="empty-content">
            <div class="empty-icon">⭐</div>
            <h4>暂无收藏</h4>
            <p>收藏的笔记会显示在这里</p>
          </div>
        </div>

        <!-- 喜欢 -->
        <div v-else-if="activeTab === 'likes'" class="likes-section">
          <div class="content-header">
            <h3>我的喜欢</h3>
            <span class="likes-count">{{ userData.likedNotes?.length || 0 }} 个喜欢</span>
          </div>
          
          <div v-if="userData.likedNotes && userData.likedNotes.length > 0" class="likes-grid">
            <div 
              v-for="note in userData.likedNotes" 
              :key="note.id"
              class="like-item"
              @click="viewNote(note)"
            >
              <div class="like-image">
                <img :src="note.images[0]" :alt="note.title">
                <div class="like-badge">
                  <van-icon name="like" size="14" color="#ff2442" />
                </div>
              </div>
              <div class="like-info">
                <h4 class="like-title">{{ note.title }}</h4>
                <p class="like-desc">{{ note.content.substring(0, 40) }}...</p>
                <div class="like-meta">
                  <span class="author">@{{ note.author.name }}</span>
                  <span class="time">{{ note.publishTime }}</span>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="empty-content">
            <div class="empty-icon">❤️</div>
            <h4>暂无喜欢</h4>
            <p>点赞的笔记会显示在这里</p>
          </div>
        </div>

        <!-- 专辑 -->
        <div v-else-if="activeTab === 'albums'" class="albums-section">
          <div class="empty-content">
            <div class="empty-icon">📚</div>
            <h4>暂无专辑</h4>
            <p>可以将相关笔记整理到专辑中</p>
            <button class="create-album-btn" @click="createAlbum">
              创建第一个专辑
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div class="loading-state" v-else>
      <div class="loading-content">
        <van-loading size="24px" color="#ff2442">加载中...</van-loading>
        <p>正在加载用户信息</p>
      </div>
    </div>

    <!-- 用户头像预览 -->
    <div class="avatar-preview-overlay" v-if="showAvatarPreview" @click="closeAvatarPreview">
      <div class="avatar-preview-content" @click.stop>
        <div class="preview-header">
          <button class="close-btn" @click="closeAvatarPreview">
            <van-icon name="cross" size="20" color="white" />
          </button>
          <span class="user-name">{{ userData.name }}</span>
          <button class="profile-btn" @click="changeAvatar">
            更换头像
          </button>
        </div>
        <div class="preview-avatar-container">
          <img 
            :src="userData.avatar" 
            :alt="userData.name"
            class="preview-avatar"
          >
        </div>
        <div class="preview-actions">
          <button class="action-btn" @click="downloadAvatar">
            <van-icon name="down" size="16" />
            保存图片
          </button>
          <button class="action-btn" @click="shareAvatar">
            <van-icon name="share-o" size="16" />
            分享头像
          </button>
        </div>
      </div>
    </div>

    <!-- 更多操作面板 -->
    <van-action-sheet v-model:show="showMoreActionSheet" :actions="moreActions" />

    <!-- 用户操作面板 -->
    <van-action-sheet v-model:show="showUserActionSheet" :actions="userActions" />

    <!-- 粉丝/关注列表弹窗 -->
    <van-popup v-model:show="showFollowList" round position="bottom" :style="{ height: '60%' }">
      <div class="follow-list-popup">
        <div class="popup-header">
          <h3>{{ followListTitle }}</h3>
          <button class="close-popup-btn" @click="closeFollowList">
            <van-icon name="cross" size="18" />
          </button>
        </div>
        <div class="follow-list">
          <div v-for="user in followList" :key="user.id" class="follow-item">
            <div class="user-avatar" @click="goToUserProfile(user.id)">
              <img :src="user.avatar" :alt="user.name">
            </div>
            <div class="user-info">
              <h4 @click="goToUserProfile(user.id)">{{ user.name }}</h4>
              <p>{{ user.bio }}</p>
            </div>
            <button 
              :class="['follow-action-btn', { following: user.isFollowing }]"
              @click="toggleUserFollow(user)"
            >
              {{ user.isFollowing ? '已关注' : '关注' }}
            </button>
          </div>
        </div>
      </div>
    </van-popup>

    <!-- 选择器 -->
    <van-popup v-model:show="showGenderPicker" round position="bottom">
      <van-picker
        title="选择性别"
        :columns="genderOptions"
        @confirm="onGenderConfirm"
        @cancel="showGenderPicker = false"
      />
    </van-popup>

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

    <!-- 头像上传 -->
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
import { ref, computed, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showImagePreview } from 'vant'
import type { User, Note } from '../types'

const route = useRoute()
const router = useRouter()

const userData = ref<User>({} as User)
const activeTab = ref('notes')
const noteSortBy = ref('time')
const showAvatarPreview = ref(false)
const showMoreActionSheet = ref(false)
const showUserActionSheet = ref(false)
const showFollowList = ref(false)
const followListType = ref('followers')
const followList = ref<User[]>([])

// 编辑相关状态
const isCurrentUser = computed(() => {
  const currentUserId = 'current-user'
  return userData.value.id === currentUserId
})
const editingField = ref('')
const showEditPanelFlag = ref(false)
const saving = ref(false)
const showGenderPicker = ref(false)
const showBirthdayPicker = ref(false)
const showLocationPicker = ref(false)
const avatarInput = ref<HTMLInputElement>()

// 编辑表单数据
const editForm = reactive({
  name: '',
  bio: '',
  gender: '',
  birthday: '',
  location: '',
  weibo: '',
  wechat: '',
  qq: ''
})



// 选择器数据
// 在 script 中
const genderOptions = [
  { text: '男', value: 'male' },
  { text: '女', value: 'female' },
  { text: '保密', value: 'secret' }
]
const currentDate = ref(new Date())
const minDate = new Date(1900, 0, 1)
const maxDate = new Date()

const tabs = [
  { id: 'notes', name: '笔记', icon: 'notes-o' },
  { id: 'collections', name: '收藏', icon: 'star-o' },
  { id: 'likes', name: '喜欢', icon: 'like-o' },
  { id: 'albums', name: '专辑', icon: 'photo-o' }
]


// 模拟用户数据
const mockUser: User = {
  id: 'current-user',
  name: '时尚博主小美',
  avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
  bio: '时尚穿搭博主 | 分享日常穿搭 | 合作请私信 💄👗✨',
  followers: 12456,
  following: 234,
  likes: 45678,
  isFollowing: false,
  ipLocation: '上海',
  notes: [
    // ... 保持原有的笔记数据不变
    {
      id: '1',
      title: '秋冬穿搭分享 | 温暖又时髦的搭配',
      content: '分享几套最近很爱的秋冬穿搭，保暖又不失时尚感～',
      images: ['https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg'],
      author: {} as User,
      likes: 1243,
      comments: 89,
      shares: 45,
      collects: 234,
      isLiked: false,
      isCollected: false,
      publishTime: '2024-01-15',
      tags: ['#秋冬穿搭'],
      readCount: 12345
    },
    // ... 其他笔记数据
  ],
  collectedNotes: [
    // ... 保持原有的收藏数据不变
  ],
  likedNotes: [
    // ... 保持原有的喜欢数据不变
  ]
}

// 模拟粉丝/关注列表
const mockFollowList: User[] = [
  {
    id: 'follower1',
    name: '小红薯用户',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
    bio: '爱生活爱分享',
    followers: 123,
    following: 45,
    likes: 1234,
    isFollowing: true,
    ipLocation: '杭州',
  },
  {
    id: 'follower2',
    name: '旅行爱好者',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
    bio: '环游世界梦想家',
    followers: 456,
    following: 89,
    likes: 5678,
    isFollowing: false,
    ipLocation: '北京',
  }
]

const moreActions = [
  { name: '分享主页', color: '#333' },
  { name: '举报用户', color: '#ff4444' },
  { name: '拉黑用户', color: '#ff4444' },
  { name: '取消', color: '#666' }
]

const userActions = [
  { name: '设置', color: '#333' },
  { name: '编辑资料', color: '#333' },
  { name: '隐私设置', color: '#333' },
  { name: '退出登录', color: '#ff4444' },
  { name: '取消', color: '#666' }
]

// 计算属性
const sortedNotes = computed(() => {
  if (!userData.value.notes) return []
  
  return [...userData.value.notes].sort((a, b) => {
    if (noteSortBy.value === 'time') {
      return new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime()
    } else {
      return b.likes - a.likes
    }
  })
})

const followListTitle = computed(() => {
  return followListType.value === 'followers' ? '粉丝列表' : '关注列表'
})

// 方法
const getTabCount = (tabId: string) => {
  switch (tabId) {
    case 'notes':
      return userData.value.notes?.length || 0
    case 'collections':
      return userData.value.collectedNotes?.length || 0
    case 'likes':
      return userData.value.likedNotes?.length || 0
    case 'albums':
      return 0
    default:
      return 0
  }
}

const formatNumber = (num: number) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

onMounted(() => {
  loadUserData()
})

const loadUserData = () => {
  const userId = route.params.id
  setTimeout(() => {
    userData.value = { ...mockUser, id: userId as string }
    // 初始化编辑表单
    Object.assign(editForm, {
      name: userData.value.name,
      bio: userData.value.bio,
      gender: '',
      birthday: '',
      location: '',
      weibo: '',
      wechat: '',
      qq: ''
    })
  }, 800)
}

// 编辑相关方法
const startEdit = (field: string) => {
  if (!isCurrentUser.value) return
  editingField.value = field
  editForm[field as keyof typeof editForm] = userData.value[field as keyof User] as string
}

const saveEdit = async (field: string) => {
  // 检查字段是否存在于两个对象中
  const formField = field as keyof typeof editForm
  const userField = field as keyof User
  
  if (!editForm[formField]?.trim()) {
    showToast(`${field === 'name' ? '昵称' : '简介'}不能为空`)
    return
  }

  saving.value = true
  setTimeout(() => {
    // 确保类型兼容
    if (typeof userData.value[userField] === typeof editForm[formField]) {
      userData.value[userField] = editForm[formField] as never
    }
    saving.value = false
    editingField.value = ''
    showToast('保存成功')
  }, 500)
}

const cancelEdit = () => {
  editingField.value = ''
}

const showEditPanel = () => {
  showEditPanelFlag.value = true
}

const closeEditPanel = () => {
  showEditPanelFlag.value = false
  // 重置表单数据
  Object.assign(editForm, {
    name: userData.value.name,
    bio: userData.value.bio,
    gender: editForm.gender,
    birthday: editForm.birthday,
    location: editForm.location,
    weibo: editForm.weibo,
    wechat: editForm.wechat,
    qq: editForm.qq
  })
}

const saveAllChanges = async () => {
  saving.value = true
  // 模拟保存所有更改
  setTimeout(() => {
    // 更新昵称和简介
    if (editForm.name.trim()) {
      userData.value.name = editForm.name
    }
    if (editForm.bio.trim()) {
      userData.value.bio = editForm.bio
    }
    
    saving.value = false
    showEditPanelFlag.value = false
    showToast('资料更新成功')
  }, 1000)
}

const changeAvatar = () => {
  avatarInput.value?.click()
}

const viewCurrentAvatar = () => {
  showImagePreview([userData.value.avatar])
}

const handleAvatarUpload = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file) {
    showToast('头像上传中...')
    setTimeout(() => {
      const reader = new FileReader()
      reader.onload = (e) => {
        userData.value.avatar = e.target?.result as string
        showToast('头像更新成功')
      }
      reader.readAsDataURL(file)
    }, 1000)
  }
}

// 选择器方法
const onGenderConfirm = (value: string) => {
  editForm.gender = value
  showGenderPicker.value = false
}

const onBirthdayConfirm = (value: Date) => {
  const dateString = value.toISOString().split('T')[0]
  if (dateString) {
    editForm.birthday = dateString
  } else {
    // 处理异常情况，使用默认值或当前日期
    editForm.birthday = new Date().toISOString().split('T')[0] || ''
  }
  showBirthdayPicker.value = false
}

// 原有的其他方法保持不变
const goBack = () => {
  router.back()
}

const goToUserProfile = (userId: string) => {
  if (userId === userData.value.id) return
  router.push(`/user/${userId}`)
}

const changeTab = (tabId: string) => {
  activeTab.value = tabId
}

const changeNoteSort = (sortBy: string) => {
  noteSortBy.value = sortBy
}

const viewNote = (note: Note) => {
  router.push(`/note/${note.id}`)
}

const toggleFollow = () => {
  userData.value.isFollowing = !userData.value.isFollowing
  userData.value.followers += userData.value.isFollowing ? 1 : -1
  showToast(userData.value.isFollowing ? '关注成功' : '取消关注')
}

const sendMessage = () => {
  showToast('私信功能开发中')
}

const showUserAvatar = (user: User) => {
  showAvatarPreview.value = true
  console.log('查看用户头像:', user.name)
}

const closeAvatarPreview = () => {
  showAvatarPreview.value = false
}

const downloadAvatar = () => {
  showToast('头像保存成功')
}

const shareAvatar = () => {
  showToast('分享头像功能开发中')
}

const showMoreActions = () => {
  showMoreActionSheet.value = true
}

const showUserActions = () => {
  showUserActionSheet.value = true
}

const showFollowers = () => {
  followListType.value = 'followers'
  followList.value = mockFollowList
  showFollowList.value = true
}

const showFollowing = () => {
  followListType.value = 'following'
  followList.value = mockFollowList
  showFollowList.value = true
}

const showLikes = () => {
  showToast(`共获得 ${formatNumber(userData.value.likes)} 次点赞`)
}

const closeFollowList = () => {
  showFollowList.value = false
}

const toggleUserFollow = (user: User) => {
  user.isFollowing = !user.isFollowing
  showToast(user.isFollowing ? '关注成功' : '取消关注')
}

const goToPublish = () => {
  showToast('发布笔记功能开发中')
}

const createAlbum = () => {
  showToast('创建专辑功能开发中')
}
</script>

<style scoped>
/* 原有的样式保持不变，只添加新的编辑相关样式 */

.user-profile-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.profile-header {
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

.back-btn, .more-btn {
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  border-radius: 50%;
  transition: background 0.3s;
}

.back-btn:hover, .more-btn:hover {
  background: #f5f5f5;
}

.profile-header h2 {
  margin: 0;
  font-size: 18px;
  color: #333;
  font-weight: 600;
}

.user-profile-content {
  padding: 20px;
}

.user-info-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.user-basic-info {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.avatar-section {
  position: relative;
  cursor: pointer;
}

.user-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #fff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s;
}

.avatar-section:hover .user-avatar {
  transform: scale(1.05);
}

.avatar-edit-hint {
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 10px;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.3s;
}

.avatar-section:hover .avatar-edit-hint {
  opacity: 1;
}

.user-stats {
  display: flex;
  gap: 30px;
  text-align: center;
}

.stat-item {
  cursor: pointer;
  transition: transform 0.2s;
}

.stat-item:hover {
  transform: scale(1.05);
}

.stat-item strong {
  display: block;
  font-size: 20px;
  color: #333;
  margin-bottom: 4px;
  font-weight: 700;
}

.stat-item span {
  font-size: 13px;
  color: #666;
}

.user-details {
  margin-bottom: 20px;
}

/* 可编辑字段样式 */
.editable-field {
  margin-bottom: 12px;
}

.edit-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.save-edit-btn, .cancel-edit-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s;
}

.save-edit-btn {
  background: #ff2442;
  color: white;
}

.save-edit-btn:hover {
  background: #e0203e;
}

.cancel-edit-btn {
  background: #f0f0f0;
  color: #666;
}

.cancel-edit-btn:hover {
  background: #e0e0e0;
}

.username {
  margin: 0 0 8px 0;
  font-size: 22px;
  color: #333;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
}

.user-bio {
  margin: 0 0 12px 0;
  color: #666;
  line-height: 1.5;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 20px;
}

.edit-icon {
  color: #999;
  opacity: 0;
  transition: opacity 0.3s;
}

.username:hover .edit-icon,
.user-bio:hover .edit-icon {
  opacity: 1;
}

.user-meta {
  display: flex;
  gap: 16px;
}

.meta-item {
  font-size: 12px;
  color: #999;
}

.user-actions {
  display: flex;
  gap: 12px;
}

.follow-btn, .message-btn, .edit-profile-btn, .more-action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
  font-size: 14px;
}

.follow-btn {
  flex: 2;
  background: #ff2442;
  color: white;
}

.follow-btn.following {
  background: #f0f0f0;
  color: #666;
}

.message-btn {
  flex: 2;
  background: white;
  color: #333;
  border: 1px solid #e8e8e8;
}

.edit-profile-btn {
  flex: 2;
  background: white;
  color: #333;
  border: 1px solid #e8e8e8;
}

.more-action-btn {
  flex: 1;
  background: white;
  color: #333;
  border: 1px solid #e8e8e8;
}

.follow-btn:hover, .message-btn:hover, .edit-profile-btn:hover, .more-action-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.edit-profile-btn:hover {
  background: #f8f9fa;
}

/* 编辑面板样式 */
.edit-panel {
  background: white;
  border-radius: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.edit-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.edit-panel-header h3 {
  margin: 0;
  font-size: 16px;
  color: #333;
  font-weight: 600;
}

.close-edit-btn {
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: #666;
  border-radius: 50%;
  transition: background 0.3s;
}

.close-edit-btn:hover {
  background: #f5f5f5;
}

.edit-panel-content {
  padding: 20px;
}

.edit-section {
  margin-bottom: 24px;
}

.edit-section h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #333;
  font-weight: 600;
}

.avatar-edit-options {
  display: flex;
  gap: 16px;
}

.avatar-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  min-width: 80px;
}

.avatar-option:hover {
  border-color: #ff2442;
  background: #fff0f0;
}

.avatar-option span {
  font-size: 12px;
  color: #666;
}

.edit-panel-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.save-all-btn, .cancel-all-btn {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
  font-size: 14px;
}

.save-all-btn {
  background: #ff2442;
  color: white;
}

.save-all-btn:hover:not(:disabled) {
  background: #e0203e;
}

.save-all-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.cancel-all-btn {
  background: #f8f9fa;
  color: #666;
  border: 1px solid #e8e8e8;
}

.cancel-all-btn:hover {
  background: #e9ecef;
}

/* 原有的其他样式保持不变 */
.profile-tabs {
  background: white;
  border-radius: 16px;
  margin-bottom: 16px;
  display: flex;
  gap: 0;
  padding: 0 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.tab-btn {
  flex: 1;
  padding: 16px 12px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  border-bottom: 2px solid transparent;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.tab-btn.active {
  color: #ff2442;
  border-bottom-color: #ff2442;
}

.tab-count {
  font-size: 12px;
  opacity: 0.7;
}

.profile-content {
  background: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.content-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
  font-weight: 600;
}

.sort-options {
  display: flex;
  gap: 8px;
}

.sort-btn {
  padding: 6px 12px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 12px;
  cursor: pointer;
  font-size: 12px;
  color: #666;
  transition: all 0.3s;
}

.sort-btn.active {
  background: #ff2442;
  color: white;
  border-color: #ff2442;
}

.collection-count, .likes-count {
  font-size: 14px;
  color: #666;
}

/* 笔记网格样式 */
.notes-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.user-note {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  aspect-ratio: 1;
  cursor: pointer;
  transition: all 0.3s ease;
}

.user-note:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.user-note img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.note-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.6));
  padding: 8px;
  display: flex;
  justify-content: space-between;
  color: white;
  font-size: 10px;
}

.note-title-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  background: linear-gradient(rgba(0, 0, 0, 0.5), transparent);
  padding: 8px;
  color: white;
  font-size: 11px;
  line-height: 1.2;
  overflow: hidden;
  
  /* 多行文本截断的兼容性写法 */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  
  /* 标准属性 */
  display: box;
  line-clamp: 2;
  box-orient: vertical;
}

/* 收藏和喜欢列表样式 */
.collections-grid, .likes-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.collection-item, .like-item {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.collection-item:hover, .like-item:hover {
  background: #e9ecef;
  transform: translateY(-2px);
}

.collection-image, .like-image {
  position: relative;
  flex-shrink: 0;
}

.collection-image img, .like-image img {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
}

.collection-badge, .like-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background: rgba(255, 255, 255, 0.9);
  padding: 2px;
  border-radius: 50%;
}

.collection-info, .like-info {
  flex: 1;
  min-width: 0;
}

.collection-title, .like-title {
  margin: 0 0 6px 0;
  font-size: 15px;
  color: #333;
  font-weight: 600;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  /* 添加标准属性 */
  display: box;
  line-clamp: 1;
  box-orient: vertical;
}

.collection-desc, .like-desc {
  margin: 0 0 8px 0;
  color: #666;
  font-size: 13px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  /* 添加标准属性 */
  display: box;
  line-clamp: 2;
  box-orient: vertical;
}

.collection-meta, .like-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #999;
}

.author {
  color: #ff2442;
}

/* 空状态样式 */
.empty-content {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-content h4 {
  margin: 0 0 8px 0;
  color: #333;
  font-size: 16px;
}

.empty-content p {
  margin: 0 0 20px 0;
  font-size: 14px;
}

.publish-first-btn, .create-album-btn {
  padding: 12px 24px;
  background: #ff2442;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s;
}

.publish-first-btn:hover, .create-album-btn:hover {
  background: #e0203e;
}

/* 加载状态 */
.loading-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.loading-content {
  text-align: center;
}

.loading-content p {
  margin-top: 12px;
  color: #666;
  font-size: 14px;
}

/* 头像预览样式 */
.avatar-preview-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-preview-content {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
}

.preview-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 20px;
  background: linear-gradient(to bottom, rgba(0,0,0,0.5), transparent);
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 1001;
}

.close-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  padding: 8px;
  border-radius: 50%;
  cursor: pointer;
  backdrop-filter: blur(10px);
  transition: background 0.3s;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.user-name {
  color: white;
  font-size: 16px;
  font-weight: 600;
}

.profile-btn {
  background: #ff2442;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 16px;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.3s;
}

.profile-btn:hover {
  background: #e0203e;
}

.preview-avatar-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
}

.preview-avatar {
  width: 300px;
  height: 300px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid white;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.preview-actions {
  position: absolute;
  bottom: 40px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 0 20px;
}

.action-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  backdrop-filter: blur(10px);
  transition: background 0.3s;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* 粉丝/关注列表弹窗 */
.follow-list-popup {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.popup-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
  font-weight: 600;
}

.close-popup-btn {
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: #666;
  border-radius: 50%;
  transition: background 0.3s;
}

.close-popup-btn:hover {
  background: #f5f5f5;
}

.follow-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 20px;
}

.follow-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #f8f8f8;
}

.follow-item:last-child {
  border-bottom: none;
}

.user-avatar {
  cursor: pointer;
}

.user-avatar img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.user-info {
  flex: 1;
  min-width: 0;
}

.user-info h4 {
  margin: 0 0 4px 0;
  font-size: 16px;
  color: #333;
  cursor: pointer;
  transition: color 0.3s;
}

.user-info h4:hover {
  color: #ff2442;
}

.user-info p {
  margin: 0;
  color: #666;
  font-size: 13px;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  /* 添加标准属性 */
  display: box;
  line-clamp: 1;
  box-orient: vertical;
}

.follow-action-btn {
  padding: 6px 16px;
  background: #ff2442;
  color: white;
  border: none;
  border-radius: 16px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s;
  white-space: nowrap;
}

.follow-action-btn.following {
  background: #f0f0f0;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .user-profile-content {
    padding: 16px;
  }
  
  .notes-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .preview-avatar {
    width: 250px;
    height: 250px;
  }
  
  .user-stats {
    gap: 20px;
  }
  
  .stat-item strong {
    font-size: 18px;
  }
  
  .avatar-edit-options {
    flex-direction: column;
  }
  
  .edit-panel-actions {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .profile-header {
    padding: 12px 16px;
  }
  
  .user-info-card {
    padding: 20px;
  }
  
  .user-basic-info {
    flex-direction: column;
    gap: 16px;
    align-items: center;
    text-align: center;
  }
  
  .user-stats {
    width: 100%;
    justify-content: space-around;
  }
  
  .user-actions {
    flex-direction: column;
  }
  
  .preview-avatar {
    width: 200px;
    height: 200px;
  }
  
  .tab-btn {
    padding: 12px 8px;
    font-size: 13px;
  }
}
</style>