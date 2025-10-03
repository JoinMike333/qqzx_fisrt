<template>
  <div class="message-page">
    <!-- 消息头部 -->
    <div class="message-header">
      <h2>消息</h2>
      <div class="message-tabs">
        <button 
          v-for="tab in tabs" 
          :key="tab.id"
          :class="['tab-btn', { active: activeTab === tab.id }]"
          @click="changeTab(tab.id)"
        >
          {{ tab.name }}
          <span v-if="tab.unread > 0" class="unread-badge">{{ tab.unread }}</span>
        </button>
      </div>
    </div>

    <!-- 消息内容区域 -->
    <div class="message-content">
      <!-- 私信列表 -->
      <div v-if="activeTab === 'chat'" class="chat-list">
        <div class="search-box">
          <van-icon name="search" size="16" color="#999" />
          <input 
            type="text" 
            placeholder="搜索私信" 
            v-model="searchKeyword"
            class="search-input"
          >
        </div>
        
        <div class="chat-items">
          <div 
            v-for="chat in filteredChats" 
            :key="chat.id"
            class="chat-item"
            @click="openChat(chat)"
          >
            <div class="chat-avatar">
              <img :src="chat.user.avatar" :alt="chat.user.name">
              <div v-if="chat.isOnline" class="online-indicator"></div>
            </div>
            <div class="chat-info">
              <div class="chat-header">
                <span class="chat-username">{{ chat.user.name }}</span>
                <span class="chat-time">{{ formatTime(chat.lastMessage.time) }}</span>
              </div>
              <div class="chat-preview">
                <p class="last-message">{{ chat.lastMessage.content }}</p>
                <div v-if="chat.unreadCount > 0" class="unread-count">
                  {{ chat.unreadCount }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 评论列表 -->
      <div v-else-if="activeTab === 'comment'" class="comment-list">
        <div class="comment-items">
          <div 
            v-for="comment in comments" 
            :key="comment.id"
            class="comment-item"
          >
            <div class="comment-avatar">
              <img :src="comment.user.avatar" :alt="comment.user.name">
            </div>
            <div class="comment-content">
              <div class="comment-header">
                <span class="comment-username">{{ comment.user.name }}</span>
                <span class="comment-time">{{ formatTime(comment.time) }}</span>
              </div>
              <p class="comment-text">{{ comment.content }}</p>
              <div class="comment-source">
                来自: <span @click="goToNote(comment.noteId)" class="source-link">{{ comment.noteTitle }}</span>
              </div>
              <div class="comment-actions">
                <button 
                  :class="['action-btn', { liked: comment.isLiked }]"
                  @click="toggleCommentLike(comment)"
                >
                  <van-icon :name="comment.isLiked ? 'like' : 'like-o'" size="14" />
                  {{ comment.likes }}
                </button>
                <button class="action-btn reply-btn" @click="replyComment(comment)">
                  <van-icon name="chat-o" size="14" />
                  回复
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 点赞列表 -->
      <div v-else-if="activeTab === 'like'" class="like-list">
        <div class="like-items">
          <div 
            v-for="like in likes" 
            :key="like.id"
            class="like-item"
          >
            <div class="like-avatar">
              <img :src="like.user.avatar" :alt="like.user.name">
            </div>
            <div class="like-content">
              <div class="like-info">
                <span class="like-username">{{ like.user.name }}</span>
                <span>赞了你的{{ like.type === 'note' ? '笔记' : '评论' }}</span>
                <span class="like-time">{{ formatTime(like.time) }}</span>
              </div>
              <div 
                class="like-preview"
                @click="goToNote(like.noteId)"
              >
                {{ like.preview }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 通知列表 -->
      <div v-else-if="activeTab === 'notification'" class="notification-list">
        <div class="notification-items">
          <div 
            v-for="notification in notifications" 
            :key="notification.id"
            class="notification-item"
          >
            <div class="notification-icon">
              <van-icon :name="notification.icon" size="20" :color="notification.color" />
            </div>
            <div class="notification-content">
              <div class="notification-text">
                {{ notification.content }}
              </div>
              <div class="notification-time">
                {{ formatTime(notification.time) }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="showEmptyState" class="empty-state">
        <div class="empty-icon">{{ emptyIcon }}</div>
        <h3>{{ emptyTitle }}</h3>
        <p>{{ emptyDescription }}</p>
        <button v-if="activeTab === 'chat'" class="find-friends-btn" @click="goToDiscover">
          发现好友
        </button>
      </div>
    </div>

    <!-- 聊天对话框 -->
    <van-popup 
      v-model:show="showChatDialog" 
      position="bottom" 
      round
      :style="{ height: '80%' }"
    >
      <div class="chat-dialog" v-if="currentChat">
        <!-- 聊天头部 -->
        <div class="chat-dialog-header">
          <button class="back-btn" @click="showChatDialog = false">
            <van-icon name="arrow-left" size="18" />
          </button>
          <div class="chat-user-info">
            <img :src="currentChat.user.avatar" :alt="currentChat.user.name" class="user-avatar">
            <div class="user-details">
              <span class="username">{{ currentChat.user.name }}</span>
              <span class="user-status">{{ currentChat.isOnline ? '在线' : '离线' }}</span>
            </div>
          </div>
          <button class="more-btn">
            <van-icon name="ellipsis" size="18" />
          </button>
        </div>

        <!-- 聊天消息区域 -->
        <div class="chat-messages" ref="messagesContainer">
          <div 
            v-for="message in currentChat.messages" 
            :key="message.id"
            :class="['message-bubble', { own: message.isOwn }]"
          >
            <div class="message-content">
              {{ message.content }}
            </div>
            <div class="message-time">
              {{ formatMessageTime(message.time) }}
            </div>
          </div>
        </div>

        <!-- 消息输入框 -->
        <div class="chat-input-area">
          <div class="input-wrapper">
            <input 
              type="text" 
              v-model="newMessage" 
              placeholder="输入消息..." 
              class="message-input"
              @keyup.enter="sendMessage"
            >
            <button class="send-btn" @click="sendMessage" :disabled="!newMessage.trim()">
              <van-icon name="arrow" size="16" />
            </button>
          </div>
        </div>
      </div>
    </van-popup>

    <!-- 回复评论弹窗 -->
    <van-popup 
      v-model:show="showReplyDialog" 
      position="bottom" 
      round
      :style="{ height: '40%' }"
    >
      <div class="reply-dialog" v-if="currentComment">
        <div class="reply-header">
          <h4>回复评论</h4>
          <button class="close-btn" @click="showReplyDialog = false">
            <van-icon name="cross" size="18" />
          </button>
        </div>
        <div class="reply-content">
          <div class="original-comment">
            <strong>{{ currentComment.user.name }}</strong>
            <p>{{ currentComment.content }}</p>
          </div>
          <van-field
            v-model="replyContent"
            type="textarea"
            placeholder="输入回复..."
            rows="3"
            autosize
            class="reply-input"
          />
          <button class="send-reply-btn" @click="sendReply" :disabled="!replyContent.trim()">
            发送回复
          </button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

const router = useRouter()

// 响应式数据
const activeTab = ref('chat')
const searchKeyword = ref('')
const showChatDialog = ref(false)
const showReplyDialog = ref(false)
const currentChat = ref<any>(null)
const currentComment = ref<any>(null)
const newMessage = ref('')
const replyContent = ref('')
const messagesContainer = ref<HTMLElement>()

// 标签页数据
const tabs = ref([
  { id: 'chat', name: '私信', unread: 3 },
  { id: 'comment', name: '评论', unread: 12 },
  { id: 'like', name: '点赞', unread: 45 },
  { id: 'notification', name: '通知', unread: 2 }
])

// 模拟私信数据
const chats = ref([
  {
    id: '1',
    user: {
      id: 'user1',
      name: '时尚博主小美',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg'
    },
    lastMessage: {
      content: '你推荐的这家店真的太棒了！',
      time: new Date(Date.now() - 2 * 60 * 1000), // 2分钟前
      isOwn: false
    },
    unreadCount: 2,
    isOnline: true,
    messages: [
      {
        id: '1',
        content: '你好，看到你分享的穿搭笔记，很喜欢你的风格！',
        time: new Date(Date.now() - 30 * 60 * 1000),
        isOwn: false
      },
      {
        id: '2',
        content: '谢谢喜欢！有什么穿搭问题可以随时问我～',
        time: new Date(Date.now() - 25 * 60 * 1000),
        isOwn: true
      },
      {
        id: '3',
        content: '你推荐的这家店真的太棒了！',
        time: new Date(Date.now() - 2 * 60 * 1000),
        isOwn: false
      }
    ]
  },
  {
    id: '2',
    user: {
      id: 'user2',
      name: '美食探索家',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg'
    },
    lastMessage: {
      content: '周末有空一起去探店吗？',
      time: new Date(Date.now() - 5 * 60 * 1000), // 5分钟前
      isOwn: false
    },
    unreadCount: 1,
    isOnline: false,
    messages: [
      {
        id: '1',
        content: '你分享的那家咖啡馆看起来很不错！',
        time: new Date(Date.now() - 60 * 60 * 1000),
        isOwn: true
      },
      {
        id: '2',
        content: '是的，他们家的手冲咖啡特别棒！',
        time: new Date(Date.now() - 50 * 60 * 1000),
        isOwn: false
      },
      {
        id: '3',
        content: '周末有空一起去探店吗？',
        time: new Date(Date.now() - 5 * 60 * 1000),
        isOwn: false
      }
    ]
  },
  {
    id: '3',
    user: {
      id: 'user3',
      name: '旅行达人',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png'
    },
    lastMessage: {
      content: '云南的攻略已经整理好了，发你看看',
      time: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1小时前
      isOwn: false
    },
    unreadCount: 0,
    isOnline: true,
    messages: []
  }
])

// 模拟评论数据
const comments = ref([
  {
    id: '1',
    user: {
      id: 'user1',
      name: '时尚博主小美',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg'
    },
    content: '这件外套的链接可以分享一下吗？太喜欢这个款式了！',
    time: new Date(Date.now() - 10 * 60 * 1000),
    likes: 2,
    isLiked: false,
    noteId: 'note1',
    noteTitle: '秋冬穿搭分享 | 温暖又时髦的搭配'
  },
  {
    id: '2',
    user: {
      id: 'user4',
      name: '美妆博主',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg'
    },
    content: '底妆真的很服帖，求问用的什么粉底液？',
    time: new Date(Date.now() - 25 * 60 * 1000),
    likes: 5,
    isLiked: true,
    noteId: 'note4',
    noteTitle: '日常妆容分享 | 快速出门妆'
  }
])

// 模拟点赞数据
const likes = ref([
  {
    id: '1',
    user: {
      id: 'user2',
      name: '美食探索家',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg'
    },
    type: 'note',
    time: new Date(Date.now() - 2 * 60 * 1000),
    noteId: 'note1',
    preview: '秋冬穿搭分享 | 温暖又时髦的搭配'
  },
  {
    id: '2',
    user: {
      id: 'user3',
      name: '旅行达人',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png'
    },
    type: 'comment',
    time: new Date(Date.now() - 5 * 60 * 1000),
    noteId: 'note1',
    preview: '这件外套的链接可以分享一下吗？太喜欢这个款式了！'
  }
])

// 模拟通知数据
const notifications = ref([
  {
    id: '1',
    icon: 'certificate',
    color: '#ff2442',
    content: '恭喜！你的笔记「秋冬穿搭分享」已获得1000次点赞',
    time: new Date(Date.now() - 30 * 60 * 1000)
  },
  {
    id: '2',
    icon: 'gift-o',
    color: '#07c160',
    content: '收到新粉丝：旅行达人关注了你',
    time: new Date(Date.now() - 2 * 60 * 60 * 1000)
  },
  {
    id: '3',
    icon: 'star-o',
    color: '#ff976a',
    content: '系统提醒：明天是你加入小红书的第100天纪念日',
    time: new Date(Date.now() - 5 * 60 * 60 * 1000)
  }
])

// 计算属性
const filteredChats = computed(() => {
  if (!searchKeyword.value.trim()) {
    return chats.value
  }
  const keyword = searchKeyword.value.toLowerCase()
  return chats.value.filter(chat => 
    chat.user.name.toLowerCase().includes(keyword) ||
    chat.lastMessage.content.toLowerCase().includes(keyword)
  )
})

const showEmptyState = computed(() => {
  switch (activeTab.value) {
    case 'chat':
      return filteredChats.value.length === 0
    case 'comment':
      return comments.value.length === 0
    case 'like':
      return likes.value.length === 0
    case 'notification':
      return notifications.value.length === 0
    default:
      return true
  }
})

const emptyIcon = computed(() => {
  switch (activeTab.value) {
    case 'chat': return '💌'
    case 'comment': return '💬'
    case 'like': return '❤️'
    case 'notification': return '🔔'
    default: return '📝'
  }
})

const emptyTitle = computed(() => {
  switch (activeTab.value) {
    case 'chat': return '暂无私信'
    case 'comment': return '暂无评论'
    case 'like': return '暂无点赞'
    case 'notification': return '暂无通知'
    default: return '暂无内容'
  }
})

const emptyDescription = computed(() => {
  switch (activeTab.value) {
    case 'chat': return '当你收到私信时，会在这里显示'
    case 'comment': return '当你收到评论时，会在这里显示'
    case 'like': return '当你收到点赞时，会在这里显示'
    case 'notification': return '系统通知会在这里显示'
    default: return '暂时没有相关内容'
  }
})

// 方法
const changeTab = (tabId: string) => {
  activeTab.value = tabId
  searchKeyword.value = ''
}

const openChat = (chat: any) => {
  currentChat.value = { ...chat }
  showChatDialog.value = true
  // 标记为已读
  chat.unreadCount = 0
  // 更新标签未读数量
  const chatTab = tabs.value.find(tab => tab.id === 'chat')
  if (chatTab) {
    chatTab.unread = Math.max(0, chatTab.unread - 1)
  }
  
  // 滚动到底部
  nextTick(() => {
    scrollToBottom()
  })
}

const sendMessage = () => {
  if (!newMessage.value.trim() || !currentChat.value) return

  const newMsg = {
    id: Date.now().toString(),
    content: newMessage.value,
    time: new Date(),
    isOwn: true
  }

  currentChat.value.messages.push(newMsg)
  currentChat.value.lastMessage = newMsg
  newMessage.value = ''

  // 模拟对方回复
  setTimeout(() => {
    const replyMsg = {
      id: (Date.now() + 1).toString(),
      content: getRandomReply(),
      time: new Date(),
      isOwn: false
    }
    currentChat.value.messages.push(replyMsg)
    currentChat.value.lastMessage = replyMsg
    scrollToBottom()
  }, 1000 + Math.random() * 2000)

  scrollToBottom()
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

const getRandomReply = () => {
  const replies = [
    '好的，收到！',
    '谢谢分享！',
    '这个建议很棒！',
    '我也有同感',
    '期待下次交流～',
    '明白了，谢谢！'
  ]
  return replies[Math.floor(Math.random() * replies.length)]
}

const replyComment = (comment: any) => {
  currentComment.value = comment
  showReplyDialog.value = true
  replyContent.value = ''
}

const sendReply = () => {
  if (!replyContent.value.trim() || !currentComment.value) return

  showToast('回复成功')
  showReplyDialog.value = false
  replyContent.value = ''
}

const toggleCommentLike = (comment: any) => {
  comment.isLiked = !comment.isLiked
  comment.likes += comment.isLiked ? 1 : -1
  showToast(comment.isLiked ? '点赞成功' : '取消点赞')
}

const goToNote = (noteId: string) => {
  router.push(`/note/${noteId}`)
}

const goToDiscover = () => {
  router.push('/discover')
}

const formatTime = (time: Date) => {
  const now = new Date()
  const diff = now.getTime() - time.getTime()
  
  if (diff < 60 * 1000) {
    return '刚刚'
  } else if (diff < 60 * 60 * 1000) {
    return `${Math.floor(diff / (60 * 1000))}分钟前`
  } else if (diff < 24 * 60 * 60 * 1000) {
    return `${Math.floor(diff / (60 * 60 * 1000))}小时前`
  } else {
    return time.toLocaleDateString()
  }
}

const formatMessageTime = (time: Date) => {
  return time.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

onMounted(() => {
  // 可以在这里加载真实数据
})
</script>

<style scoped>
.message-page {
  min-height: 600px;
  background: white;
  border-radius: 12px;
  padding: 0;
}

.message-header {
  padding: 30px 30px 0;
  border-bottom: 1px solid #f0f0f0;
}

.message-header h2 {
  margin-bottom: 20px;
  font-size: 24px;
  color: #333;
  font-weight: 600;
}

.message-tabs {
  display: flex;
  gap: 0;
  position: relative;
}

.tab-btn {
  position: relative;
  padding: 12px 24px;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  transition: all 0.3s;
  font-weight: 500;
}

.tab-btn.active {
  color: #ff2442;
  border-bottom-color: #ff2442;
}

.unread-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #ff2442;
  color: white;
  border-radius: 10px;
  padding: 2px 6px;
  font-size: 10px;
  min-width: 16px;
  text-align: center;
}

.message-content {
  padding: 0;
}

/* 搜索框 */
.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #f0f0f0;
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

/* 聊天列表 */
.chat-items, .comment-items, .like-items, .notification-items {
  padding: 0;
}

.chat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #f8f8f8;
  cursor: pointer;
  transition: background 0.3s;
}

.chat-item:hover {
  background: #f8f9fa;
}

.chat-avatar {
  position: relative;
  flex-shrink: 0;
}

.chat-avatar img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.online-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  background: #07c160;
  border: 2px solid white;
  border-radius: 50%;
}

.chat-info {
  flex: 1;
  min-width: 0;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.chat-username {
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.chat-time {
  font-size: 12px;
  color: #999;
}

.chat-preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.last-message {
  margin: 0;
  font-size: 14px;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.unread-count {
  background: #ff2442;
  color: white;
  border-radius: 10px;
  padding: 2px 8px;
  font-size: 11px;
  min-width: 18px;
  text-align: center;
}

/* 评论列表 */
.comment-item {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #f8f8f8;
}

.comment-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.comment-content {
  flex: 1;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.comment-username {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.comment-time {
  font-size: 12px;
  color: #999;
}

.comment-text {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #333;
  line-height: 1.5;
}

.comment-source {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.source-link {
  color: #ff2442;
  cursor: pointer;
}

.source-link:hover {
  text-decoration: underline;
}

.comment-actions {
  display: flex;
  gap: 16px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  color: #666;
  padding: 4px 8px;
  border-radius: 6px;
  transition: all 0.3s;
}

.action-btn:hover {
  background: #f5f5f5;
}

.action-btn.liked {
  color: #ff2442;
}

.reply-btn:hover {
  color: #1989fa;
}

/* 点赞列表 */
.like-item {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #f8f8f8;
}

.like-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.like-content {
  flex: 1;
}

.like-info {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
  font-size: 14px;
}

.like-username {
  font-weight: 500;
  color: #333;
}

.like-time {
  color: #999;
  font-size: 12px;
}

.like-preview {
  background: #f8f9fa;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 13px;
  color: #666;
  cursor: pointer;
  transition: background 0.3s;
}

.like-preview:hover {
  background: #e9ecef;
}

/* 通知列表 */
.notification-item {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #f8f8f8;
}

.notification-icon {
  flex-shrink: 0;
  padding-top: 2px;
}

.notification-content {
  flex: 1;
}

.notification-text {
  font-size: 14px;
  color: #333;
  line-height: 1.5;
  margin-bottom: 4px;
}

.notification-time {
  font-size: 12px;
  color: #999;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 30px;
  max-width: 400px;
  margin: 0 auto;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
  opacity: 0.7;
}

.empty-state h3 {
  margin-bottom: 12px;
  color: #333;
  font-size: 20px;
  font-weight: 600;
}

.empty-state p {
  color: #666;
  margin-bottom: 24px;
  line-height: 1.6;
  font-size: 14px;
}

.find-friends-btn {
  padding: 12px 32px;
  background: #ff2442;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.3s;
  font-size: 14px;
}

.find-friends-btn:hover {
  background: #e0203e;
}

/* 聊天对话框 */
.chat-dialog {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chat-dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background: white;
}

.back-btn, .more-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #333;
  padding: 8px;
}

.chat-user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.username {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.user-status {
  font-size: 12px;
  color: #999;
}

.chat-messages {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background: #f8f9fa;
}

.message-bubble {
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  max-width: 70%;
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

.chat-input-area {
  padding: 16px 20px;
  background: white;
  border-top: 1px solid #f0f0f0;
}

.input-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #f8f9fa;
  border-radius: 24px;
  padding: 8px 16px;
}

.message-input {
  flex: 1;
  border: none;
  background: none;
  outline: none;
  font-size: 14px;
  color: #333;
}

.message-input::placeholder {
  color: #999;
}

.send-btn {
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

.send-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.send-btn:not(:disabled):hover {
  background: #e0203e;
}

/* 回复对话框 */
.reply-dialog {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.reply-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.reply-header h4 {
  margin: 0;
  font-size: 16px;
  color: #333;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  padding: 4px;
}

.reply-content {
  flex: 1;
  padding: 20px;
}

.original-comment {
  background: #f8f9fa;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.original-comment strong {
  color: #333;
  font-size: 14px;
}

.original-comment p {
  margin: 4px 0 0 0;
  color: #666;
  font-size: 14px;
  line-height: 1.4;
}

.reply-input {
  margin-bottom: 20px;
}

.send-reply-btn {
  width: 100%;
  padding: 12px;
  background: #ff2442;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.3s;
  font-size: 14px;
}

.send-reply-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.send-reply-btn:not(:disabled):hover {
  background: #e0203e;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .message-header {
    padding: 20px 16px 0;
  }
  
  .tab-btn {
    padding: 10px 16px;
    font-size: 13px;
  }
  
  .chat-item, .comment-item, .like-item, .notification-item {
    padding: 12px 16px;
  }
  
  .message-bubble {
    max-width: 85%;
  }
}
</style>