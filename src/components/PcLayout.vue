<!-- PcLayout.vue -->
<template>
  <div class="pc-layout">
    <!-- 顶部导航 -->
    <header class="header">
      <div class="header-content">
        <div class="logo">
          <h1>小红书</h1>
        </div>
        <nav class="nav">
          <router-link 
            to="/" 
            class="nav-item"
            :class="{ active: $route.path === '/' }"
          >
            <van-icon name="home-o" size="18" />
            首页
          </router-link>
          <router-link 
            to="/discover" 
            class="nav-item"
            :class="{ active: $route.path === '/discover' }"
          >
            <van-icon name="search" size="18" />
            发现
          </router-link>
          <router-link 
            to="/message" 
            class="nav-item"
            :class="{ active: $route.path === '/message' }"
          >
            <van-icon name="chat-o" size="18" />
            消息
          </router-link>
          <router-link 
            to="/profile" 
            class="nav-item"
            :class="{ active: $route.path === '/profile' }"
          >
            <van-icon name="user-o" size="18" />
            我
          </router-link>
        </nav>
        <div class="search-bar">
          <van-icon name="search" size="16" color="#999" />
          <input 
            type="text" 
            placeholder="搜索笔记、商品和用户" 
            class="search-input"
            v-model="searchKeyword"
            @keyup.enter="handleSearch"
          >
        </div>
        <div class="user-actions">
          <button class="publish-btn" @click="handlePublish">
            <van-icon name="plus" size="16" />
            发布
          </button>
          <div class="user-avatar" @click="toggleUserMenu" ref="avatarRef">
            <img :src="currentUser.avatar" alt="用户头像">
            <div class="user-menu" v-if="showUserMenu">
              <div class="menu-item" @click="goToProfile">
                <van-icon name="user-o" />
                个人主页
              </div>
              
              <div class="menu-divider"></div>
              <div class="menu-item logout" @click="handleLogout">
                <van-icon name="logout" />
                退出登录
              </div>
            </div>
          </div>
          <button v-if="!isLoggedIn" class="login-btn" @click="goToLogin">
            登录
          </button>
        </div>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <main class="main-content">
      <div class="content-wrapper">
        <!-- 左侧边栏 -->
        <aside class="sidebar">
          <div class="sidebar-section">
            <h3>推荐话题</h3>
            <div class="topic-list">
              <div 
                v-for="topic in hotTopics" 
                :key="topic.id"
                class="topic-item"
                @click="searchTopic(topic.name)"
              >
                # {{ topic.name }}
                <span class="topic-hot">{{ topic.hot }}</span>
              </div>
            </div>
          </div>
          <div class="sidebar-section">
            <h3>常用功能</h3>
            <div class="feature-list">
              <div class="feature-item" @click="openCustomerService">
                <van-icon name="service-o" />
                客服中心
              </div>
              <div class="feature-item" @click="openAboutXhs">
                <van-icon name="info-o" />
                关于小红书
              </div>
              <div class="feature-item" @click="openPrivacyPolicy">
                <van-icon name="shield-o" />
                隐私协议
              </div>
            </div>
          </div>
        </aside>

        <!-- 内容区域 -->
        <section class="content-area">
          <router-view />
        </section>

        <!-- 右侧边栏 -->
        <aside class="right-sidebar">
          <div class="user-card" v-if="isLoggedIn">
            <img :src="currentUser.avatar" alt="用户头像" class="user-card-avatar">
            <h4>{{ currentUser.name }}</h4>
            <p>小红书号: {{ currentUser.id }}</p>
            <div class="user-stats">
              <div class="stat">
                <strong>{{ currentUser.followers }}</strong>
                <span>粉丝</span>
              </div>
              <div class="stat">
                <strong>{{ currentUser.following }}</strong>
                <span>关注</span>
              </div>
              <div class="stat">
                <strong>{{ currentUser.likes }}</strong>
                <span>获赞</span>
              </div>
            </div>
            <button class="edit-profile-btn" @click="goToProfile">编辑资料</button>
          </div>
          <div class="login-promotion" v-else>
            <h4>登录小红书</h4>
            <p>发现更多精彩内容</p>
            <button class="login-promotion-btn" @click="goToLogin">立即登录</button>
          </div>
          
          <div class="recommend-users">
            <div class="section-header">
              <h4>推荐关注</h4>
              <span class="refresh-btn" @click="refreshRecommendUsers">
                <van-icon name="replay" size="14" />
                换一批
              </span>
            </div>
            <div class="user-list">
              <div 
                v-for="user in recommendUsers" 
                :key="user.id"
                class="recommend-user"
              >
                <img :src="user.avatar" alt="推荐用户">
                <div class="user-info">
                  <span class="username">{{ user.name }}</span>
                  <span class="user-desc">{{ user.desc }}</span>
                </div>
                <button 
                  :class="['small-follow-btn', { following: user.isFollowing }]"
                  @click="toggleFollow(user)"
                >
                  {{ user.isFollowing ? '已关注' : '关注' }}
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>

    <!-- 发布弹窗 -->
    <van-dialog 
      v-model:show="showPublishDialog" 
      title="发布笔记" 
      show-cancel-button
      @confirm="handlePublishConfirm"
    >
      <div class="publish-dialog-content">
        <van-field
          v-model="publishContent"
          type="textarea"
          placeholder="分享你的生活..."
          rows="4"
          autosize
        />
        <div class="publish-actions">
          <van-uploader v-model="publishImages" multiple max-count="9" />
          <div class="action-buttons">
            <van-icon name="photograph" size="20" />
            <van-icon name="location-o" size="20" />
            <van-icon name="label-o" size="20" />
          </div>
        </div>
      </div>
    </van-dialog>

    <!-- 客服中心对话框 -->
    <van-popup 
      v-model:show="showCustomerService" 
      position="bottom" 
      round
      :style="{ height: '70%' }"
    >
      <div class="customer-service-dialog">
        <!-- 客服头部 -->
        <div class="cs-header">
          <button class="cs-back-btn" @click="showCustomerService = false">
            <van-icon name="arrow-left" size="18" />
          </button>
          <div class="cs-info">
            <div class="cs-avatar">
              <van-icon name="service-o" size="24" color="#ff2442" />
            </div>
            <div class="cs-details">
              <span class="cs-name">小红书客服</span>
              <span class="cs-status">在线</span>
            </div>
          </div>
          <button class="cs-more-btn">
            <van-icon name="ellipsis" size="18" />
          </button>
        </div>

        <!-- 客服消息区域 -->
        <div class="cs-messages" ref="csMessagesContainer">
          <div class="cs-welcome-msg">
            <div class="message-bubble">
              <div class="message-content">
                您好！我是小红书客服，有什么可以帮助您的吗？
              </div>
              <div class="message-time">
                {{ formatTime(new Date()) }}
              </div>
            </div>
          </div>
          
          <div 
            v-for="message in csMessages" 
            :key="message.id"
            :class="['message-bubble', { own: message.isOwn }]"
          >
            <div class="message-content">
              {{ message.content }}
            </div>
            <div class="message-time">
              {{ formatTime(message.time) }}
            </div>
          </div>
        </div>

        <!-- 快捷问题 -->
        <div class="quick-questions" v-if="csMessages.length === 0">
          <div class="quick-questions-title">常见问题</div>
          <div class="quick-questions-list">
            <div 
              v-for="question in quickQuestions" 
              :key="question.id"
              class="quick-question"
              @click="sendQuickQuestion(question.text)"
            >
              {{ question.text }}
            </div>
          </div>
        </div>

        <!-- 消息输入框 -->
        <div class="cs-input-area">
          <div class="input-wrapper">
            <input 
              type="text" 
              v-model="csMessage" 
              placeholder="输入您的问题..." 
              class="cs-message-input"
              @keyup.enter="sendCsMessage"
            >
            <button class="cs-send-btn" @click="sendCsMessage" :disabled="!csMessage.trim()">
              <van-icon name="arrow" size="16" />
            </button>
          </div>
        </div>
      </div>
    </van-popup>

    <!-- 关于小红书弹窗 -->
    <van-popup 
      v-model:show="showAboutXhs" 
      position="bottom" 
      round
      :style="{ height: '80%' }"
    >
      <div class="about-xhs-dialog">
        <div class="about-header">
          <button class="about-back-btn" @click="showAboutXhs = false">
            <van-icon name="arrow-left" size="18" />
          </button>
          <h3 class="about-title">关于小红书</h3>
          <div class="about-placeholder"></div>
        </div>
        
        <div class="about-content">
          <div class="about-logo">
            <div class="xhs-logo">小红书</div>
            <p class="app-version">版本 8.0.0</p>
          </div>
          
          <div class="about-info">
            <h4>小红书 - 标记我的生活</h4>
            <p>小红书是一个生活方式平台和消费决策入口，创始人为毛文超和瞿芳。截至2019年7月，小红书用户数已超过3亿；截至到2019年10月，小红书月活跃用户数已经过亿，其中70%新增用户是90后。</p>
            
            <div class="feature-list">
              <div class="feature-item">
                <van-icon name="star-o" color="#ff2442" />
                <span>发现真实、多元的世界</span>
              </div>
              <div class="feature-item">
                <van-icon name="share-o" color="#ff2442" />
                <span>记录和分享生活点滴</span>
              </div>
              <div class="feature-item">
                <van-icon name="friends-o" color="#ff2442" />
                <span>找到志同道合的朋友</span>
              </div>
              <div class="feature-item">
                <van-icon name="shopping-cart-o" color="#ff2442" />
                <span>获取靠谱的购物建议</span>
              </div>
            </div>
          </div>
          
          <div class="contact-info">
            <h5>联系我们</h5>
            <p>客服热线: 400-123-4567</p>
            <p>官方网站: www.xiaohongshu.com</p>
            <p>商务合作: business@xiaohongshu.com</p>
          </div>
          
          <div class="copyright">
            <p>© 2024 小红书 All Rights Reserved</p>
          </div>
        </div>
      </div>
    </van-popup>

    <!-- 隐私协议弹窗 -->
    <van-popup 
      v-model:show="showPrivacyPolicy" 
      position="bottom" 
      round
      :style="{ height: '80%' }"
    >
      <div class="privacy-policy-dialog">
        <div class="privacy-header">
          <button class="privacy-back-btn" @click="showPrivacyPolicy = false">
            <van-icon name="arrow-left" size="18" />
          </button>
          <h3 class="privacy-title">隐私协议</h3>
          <div class="privacy-placeholder"></div>
        </div>
        
        <div class="privacy-content">
          <div class="privacy-section">
            <h4>引言</h4>
            <p>小红书非常重视用户的隐私保护，我们制定了本隐私政策，向您说明我们如何收集、使用、存储、共享和保护您的个人信息。</p>
          </div>
          
          <div class="privacy-section">
            <h4>信息收集</h4>
            <p>我们收集的信息包括：</p>
            <ul>
              <li>账号信息：手机号、用户名、头像等</li>
              <li>内容信息：您发布的笔记、评论、收藏等</li>
              <li>设备信息：设备型号、操作系统、IP地址等</li>
              <li>位置信息：在您授权的情况下收集的位置数据</li>
            </ul>
          </div>
          
          <div class="privacy-section">
            <h4>信息使用</h4>
            <p>我们使用收集的信息用于：</p>
            <ul>
              <li>提供和优化我们的服务</li>
              <li>个性化内容推荐</li>
              <li>安全保障和风险控制</li>
              <li>与您沟通和服务通知</li>
            </ul>
          </div>
          
          <div class="privacy-section">
            <h4>信息共享</h4>
            <p>我们不会与任何第三方共享您的个人信息，除非：</p>
            <ul>
              <li>获得您的明确同意</li>
              <li>根据法律法规要求</li>
              <li>保护小红书及其用户的权利和财产</li>
            </ul>
          </div>
          
          <div class="privacy-section">
            <h4>您的权利</h4>
            <p>您有权：</p>
            <ul>
              <li>访问、更正、删除您的个人信息</li>
              <li>撤回已同意的授权</li>
              <li>注销账号</li>
              <li>投诉和建议</li>
            </ul>
          </div>
          
          <div class="privacy-section">
            <h4>联系我们</h4>
            <p>如果您对隐私政策有任何疑问，请联系我们：privacy@xiaohongshu.com</p>
          </div>
          
          <div class="privacy-footer">
            <p>最后更新日期：2024年1月</p>
          </div>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'

const route = useRoute()
const router = useRouter()

console.log('当前路由:', route.path)

// 用户状态
const isLoggedIn = ref(true)
const currentUser = ref({
  id: 'xhs123456',
  name: '小红书用户',
  avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
  followers: 1234,
  following: 567,
  likes: 8901
})

// 搜索相关
const searchKeyword = ref('')

// 用户菜单
const showUserMenu = ref(false)
const avatarRef = ref<HTMLElement>()

// 发布相关
const showPublishDialog = ref(false)
const publishContent = ref('')
const publishImages = ref([])

// 客服中心相关
const showCustomerService = ref(false)
const csMessage = ref('')
const csMessages = ref<any[]>([])
const csMessagesContainer = ref<HTMLElement>()

// 关于小红书和隐私协议
const showAboutXhs = ref(false)
const showPrivacyPolicy = ref(false)

// 推荐数据
const hotTopics = ref([
  { id: 1, name: '旅行', hot: '125w' },
  { id: 2, name: '美食', hot: '98w' },
  { id: 3, name: '穿搭', hot: '87w' },
  { id: 4, name: '美妆', hot: '76w' },
  { id: 5, name: '健身', hot: '65w' },
  { id: 6, name: '摄影', hot: '54w' },
  { id: 7, name: '家居', hot: '43w' },
  { id: 8, name: '数码', hot: '32w' }
])

const recommendUsers = ref([
  {
    id: '1',
    name: '旅行达人',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    desc: '分享旅途风景',
    isFollowing: false
  },
  {
    id: '2',
    name: '美食博主',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
    desc: '探店美食分享',
    isFollowing: true
  }
])

// 快捷问题
const quickQuestions = ref([
  { id: 1, text: '账号问题咨询' },
  { id: 2, text: '笔记发布问题' },
  { id: 3, text: '支付相关问题' },
  { id: 4, text: '举报与投诉' },
  { id: 5, text: '功能使用帮助' },
  { id: 6, text: '其他问题' }
])

// 点击外部关闭用户菜单
const handleClickOutside = (event: MouseEvent) => {
  if (avatarRef.value && !avatarRef.value.contains(event.target as Node)) {
    showUserMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

// 方法
const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
}

const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    // 跳转到发现页面并传递搜索关键词
    router.push({
      path: '/discover',
      query: { q: searchKeyword.value }
    })
    showToast(`搜索: ${searchKeyword.value}`)
  }
}

const handlePublish = () => {
  if (!isLoggedIn.value) {
    showToast('请先登录')
    router.push('/login')
    return
  }
  showPublishDialog.value = true
}

const handlePublishConfirm = () => {
  showToast('发布成功')
  publishContent.value = ''
  publishImages.value = []
}

const goToLogin = () => {
  router.push('/login')
}

const goToProfile = () => {
  router.push('/profile')
  showUserMenu.value = false
}

const handleLogout = () => {
  isLoggedIn.value = false
  showToast('已退出登录')
  showUserMenu.value = false
}

const searchTopic = (topic: string) => {
  searchKeyword.value = `#${topic}`
  // 跳转到发现页面进行话题搜索
  router.push({
    path: '/discover',
    query: { topic: topic }
  })
  showToast(`搜索话题: ${topic}`)
}

const refreshRecommendUsers = () => {
  showToast('推荐用户已更新')
}

const toggleFollow = (user: any) => {
  user.isFollowing = !user.isFollowing
  showToast(user.isFollowing ? '关注成功' : '取消关注')
}

// 左侧导航功能方法
const openCustomerService = () => {
  showCustomerService.value = true
  csMessages.value = []
  csMessage.value = ''
  
  // 滚动到底部
  nextTick(() => {
    scrollCsToBottom()
  })
}

const openAboutXhs = () => {
  showAboutXhs.value = true
}

const openPrivacyPolicy = () => {
  showPrivacyPolicy.value = true
}

const sendCsMessage = () => {
  if (!csMessage.value.trim()) return

  const newMsg = {
    id: Date.now().toString(),
    content: csMessage.value,
    time: new Date(),
    isOwn: true
  }

  csMessages.value.push(newMsg)
  csMessage.value = ''

  // 模拟客服回复
  setTimeout(() => {
    const replyMsg = {
      id: (Date.now() + 1).toString(),
      content: getCsReply(newMsg.content),
      time: new Date(),
      isOwn: false
    }
    csMessages.value.push(replyMsg)
    scrollCsToBottom()
  }, 1000 + Math.random() * 2000)

  scrollCsToBottom()
}

const sendQuickQuestion = (question: string) => {
  csMessage.value = question
  sendCsMessage()
}

const scrollCsToBottom = () => {
  nextTick(() => {
    if (csMessagesContainer.value) {
      csMessagesContainer.value.scrollTop = csMessagesContainer.value.scrollHeight
    }
  })
}

const getCsReply = (userMessage: string) => {
  const lowerMessage = userMessage.toLowerCase()
  
  if (lowerMessage.includes('账号') || lowerMessage.includes('登录')) {
    return '关于账号问题，您可以尝试重新登录或重置密码。如果需要进一步帮助，请提供具体问题描述。'
  } else if (lowerMessage.includes('笔记') || lowerMessage.includes('发布')) {
    return '笔记发布遇到问题了吗？请检查网络连接和内容是否符合社区规范。具体问题可以详细描述一下。'
  } else if (lowerMessage.includes('支付') || lowerMessage.includes('钱')) {
    return '支付相关问题请联系我们的支付客服专线：400-123-4567，工作时间：9:00-18:00'
  } else if (lowerMessage.includes('举报') || lowerMessage.includes('投诉')) {
    return '感谢您的反馈！请提供需要举报的内容链接和具体原因，我们会尽快处理。'
  } else {
    const replies = [
      '我明白了，请问能再详细描述一下您的问题吗？',
      '感谢您的咨询，我会尽力帮助您解决这个问题。',
      '这个问题我需要进一步了解，请您提供更多详细信息。',
      '建议您检查网络连接或更新App到最新版本试试。',
      '我已记录您的问题，会有专人跟进处理。'
    ]
    return replies[Math.floor(Math.random() * replies.length)]
  }
}

const formatTime = (time: Date) => {
  return time.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}
</script>

<style scoped>
.pc-layout {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: white;
  border-bottom: 1px solid #e8e8e8;
  position: sticky;
  top: 0;
  z-index: 1000;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 64px;
}

.logo h1 {
  color: #ff2442;
  font-size: 26px;
  font-weight: bold;
  margin: 0;
}

.nav {
  display: flex;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
  color: #333;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 20px;
  transition: all 0.3s;
  position: relative;
  font-size: 14px;
}

.nav-item:hover {
  background: #fff0f0;
  color: #ff2442;
}

.nav-item.active {
  background: #ff2442;
  color: white;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f8f9fa;
  border-radius: 20px;
  padding: 8px 16px;
  width: 280px;
  transition: all 0.3s;
}

.search-bar:focus-within {
  background: white;
  box-shadow: 0 0 0 2px rgba(255, 36, 66, 0.1);
}

.search-input {
  border: none;
  background: none;
  outline: none;
  font-size: 14px;
  width: 100%;
  color: #333;
}

.search-input::placeholder {
  color: #999;
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.publish-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 20px;
  background: #ff2442;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.3s;
  font-size: 14px;
}

.publish-btn:hover {
  background: #e0203e;
}

.login-btn {
  padding: 8px 20px;
  background: transparent;
  color: #ff2442;
  border: 1px solid #ff2442;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
  font-size: 14px;
}

.login-btn:hover {
  background: #ff2442;
  color: white;
}

.user-avatar {
  position: relative;
  cursor: pointer;
}

.user-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid transparent;
  transition: border-color 0.3s;
}

.user-avatar:hover img {
  border-color: #ff2442;
}

.user-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 8px 0;
  min-width: 160px;
  z-index: 1001;
  margin-top: 8px;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.3s;
  font-size: 14px;
  color: #333;
}

.menu-item:hover {
  background: #f8f9fa;
}

.menu-item.logout {
  color: #ff4444;
}

.menu-divider {
  height: 1px;
  background: #f0f0f0;
  margin: 4px 0;
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 20px;
}

.content-wrapper {
  display: grid;
  grid-template-columns: 250px 1fr 300px;
  gap: 24px;
  align-items: start;
}

.sidebar, .right-sidebar {
  background: white;
  border-radius: 12px;
  padding: 20px;
  height: fit-content;
  position: sticky;
  top: 88px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.sidebar-section {
  margin-bottom: 24px;
}

.sidebar-section:last-child {
  margin-bottom: 0;
}

.sidebar-section h3 {
  margin-bottom: 16px;
  color: #333;
  font-size: 16px;
  font-weight: 600;
}

.topic-list, .feature-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.topic-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  background: #f8f9fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
}

.topic-item:hover {
  background: #ff2442;
  color: white;
  transform: translateX(4px);
}

.topic-hot {
  font-size: 12px;
  color: #999;
}

.topic-item:hover .topic-hot {
  color: rgba(255, 255, 255, 0.8);
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #f8f9fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
}

.feature-item:hover {
  background: #ff2442;
  color: white;
  transform: translateX(4px);
}

.content-area {
  min-height: 600px;
}

.user-card {
  text-align: center;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 20px;
}

.user-card-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 12px;
  border: 3px solid #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.user-card h4 {
  margin: 0 0 8px 0;
  color: #333;
  font-size: 16px;
  font-weight: 600;
}

.user-card p {
  margin: 0 0 16px 0;
  color: #666;
  font-size: 14px;
}

.user-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 16px;
  padding: 12px 0;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
}

.stat {
  text-align: center;
}

.stat strong {
  display: block;
  font-size: 16px;
  color: #333;
  font-weight: 600;
}

.stat span {
  font-size: 12px;
  color: #999;
}

.edit-profile-btn {
  width: 100%;
  padding: 10px;
  background: #ff2442;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.3s;
  font-size: 14px;
}

.edit-profile-btn:hover {
  background: #e0203e;
}

.login-promotion {
  text-align: center;
  padding: 30px 20px;
  background: linear-gradient(135deg, #ff2442, #ff6b8b);
  border-radius: 12px;
  color: white;
  margin-bottom: 20px;
}

.login-promotion h4 {
  margin: 0 0 8px 0;
  font-size: 18px;
}

.login-promotion p {
  margin: 0 0 16px 0;
  opacity: 0.9;
  font-size: 14px;
}

.login-promotion-btn {
  padding: 8px 20px;
  background: white;
  color: #ff2442;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 500;
  transition: transform 0.3s;
}

.login-promotion-btn:hover {
  transform: translateY(-2px);
}

.recommend-users .section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h4 {
  margin: 0;
  color: #333;
  font-size: 16px;
  font-weight: 600;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  transition: color 0.3s;
}

.refresh-btn:hover {
  color: #ff2442;
}

.user-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recommend-user {
  display: flex;
  align-items: center;
  gap: 12px;
}

.recommend-user img {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
}

.user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.username {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.user-desc {
  font-size: 12px;
  color: #999;
}

.small-follow-btn {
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

.small-follow-btn:hover {
  background: #e0203e;
}

.small-follow-btn.following {
  background: #f0f0f0;
  color: #666;
}

.publish-dialog-content {
  padding: 20px 0;
}

.publish-actions {
  margin-top: 16px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.action-buttons .van-icon {
  color: #666;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.3s;
}

.action-buttons .van-icon:hover {
  background: #f5f5f5;
  color: #ff2442;
}

/* 客服中心对话框样式 */
.customer-service-dialog {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: white;
}

.cs-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background: white;
}

.cs-back-btn, .cs-more-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #333;
  padding: 8px;
}

.cs-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cs-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #fff0f0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cs-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cs-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.cs-status {
  font-size: 12px;
  color: #07c160;
}

.cs-messages {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background: #f8f9fa;
}

.cs-welcome-msg {
  margin-bottom: 16px;
}

.message-bubble {
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  max-width: 80%;
}

.message-bubble.own {
  align-self: flex-end;
  align-items: flex-end;
}

.message-content {
  padding: 12px 16px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
}

.message-bubble:not(.own) .message-content {
  background: white;
  border-bottom-left-radius: 4px;
  color: #333;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.message-bubble.own .message-content {
  background: #ff2442;
  border-bottom-right-radius: 4px;
  color: white;
}

.message-time {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
  padding: 0 8px;
}

.quick-questions {
  padding: 16px 20px;
  border-top: 1px solid #f0f0f0;
}

.quick-questions-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
  font-weight: 500;
}

.quick-questions-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.quick-question {
  background: #f8f9fa;
  padding: 8px 12px;
  border-radius: 16px;
  font-size: 12px;
  color: #666;
  cursor: pointer;
  text-align: center;
  transition: all 0.3s;
  border: 1px solid #e8e8e8;
}

.quick-question:hover {
  background: #ff2442;
  color: white;
  border-color: #ff2442;
}

.cs-input-area {
  padding: 16px 20px;
  background: white;
  border-top: 1px solid #f0f0f0;
}

.cs-input-area .input-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #f8f9fa;
  border-radius: 24px;
  padding: 8px 16px;
}

.cs-message-input {
  flex: 1;
  border: none;
  background: none;
  outline: none;
  font-size: 14px;
  color: #333;
}

.cs-message-input::placeholder {
  color: #999;
}

.cs-send-btn {
  background: #ff2442;
  color: white;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s;
}

.cs-send-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.cs-send-btn:not(:disabled):hover {
  background: #e0203e;
}

/* 关于小红书弹窗样式 */
.about-xhs-dialog {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: white;
}

.about-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.about-back-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #333;
  padding: 8px;
}

.about-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.about-placeholder {
  width: 40px;
}

.about-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.about-logo {
  text-align: center;
  margin-bottom: 30px;
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
}

.xhs-logo {
  font-size: 32px;
  font-weight: bold;
  color: #ff2442;
  margin-bottom: 8px;
}

.app-version {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.about-info {
  margin-bottom: 30px;
}

.about-info h4 {
  color: #333;
  margin-bottom: 12px;
  font-size: 18px;
}

.about-info p {
  color: #666;
  line-height: 1.6;
  margin-bottom: 20px;
}

.feature-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
}

.feature-item span {
  color: #333;
  font-size: 14px;
}

.contact-info {
  margin-bottom: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.contact-info h5 {
  color: #333;
  margin-bottom: 12px;
  font-size: 16px;
}

.contact-info p {
  color: #666;
  margin: 4px 0;
  font-size: 14px;
}

.copyright {
  text-align: center;
  padding: 20px 0;
  border-top: 1px solid #f0f0f0;
}

.copyright p {
  color: #999;
  font-size: 12px;
  margin: 0;
}

/* 隐私协议弹窗样式 */
.privacy-policy-dialog {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: white;
}

.privacy-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.privacy-back-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #333;
  padding: 8px;
}

.privacy-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.privacy-placeholder {
  width: 40px;
}

.privacy-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.privacy-section {
  margin-bottom: 24px;
}

.privacy-section h4 {
  color: #333;
  margin-bottom: 12px;
  font-size: 16px;
  font-weight: 600;
}

.privacy-section p {
  color: #666;
  line-height: 1.6;
  margin-bottom: 12px;
}

.privacy-section ul {
  color: #666;
  padding-left: 20px;
  margin-bottom: 12px;
}

.privacy-section li {
  margin-bottom: 6px;
  line-height: 1.5;
}

.privacy-footer {
  text-align: center;
  padding: 20px 0;
  border-top: 1px solid #f0f0f0;
  margin-top: 20px;
}

.privacy-footer p {
  color: #999;
  font-size: 12px;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .content-wrapper {
    grid-template-columns: 200px 1fr 280px;
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .content-wrapper {
    grid-template-columns: 1fr;
  }
  
  .sidebar, .right-sidebar {
    display: none;
  }
  
  .header-content {
    padding: 0 16px;
  }
  
  .search-bar {
    width: 200px;
  }
  
  .nav {
    gap: 4px;
  }
  
  .nav-item {
    padding: 6px 12px;
    font-size: 13px;
  }
  
  .quick-questions-list {
    grid-template-columns: 1fr;
  }
  
  .message-bubble {
    max-width: 90%;
  }
}
</style>