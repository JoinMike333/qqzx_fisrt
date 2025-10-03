<template>
  <div class="note-detail-page">
    <!-- 顶部导航 -->
    <div class="detail-header">
      <button class="back-btn" @click="goBack">
        <van-icon name="arrow-left" size="20" />
      </button>
      <h2>笔记详情</h2>
      <button class="more-btn" @click="showMoreActions">
        <van-icon name="ellipsis" size="20" />
      </button>
    </div>

    <div class="note-detail-content" v-if="noteData">
      <!-- 作者信息 -->
      <div class="author-section">
        <div class="author-info">
          <div class="author-avatar" @click="showUserAvatar(noteData.author)">
            <img :src="noteData.author.avatar" :alt="noteData.author.name">
          </div>
          <div class="author-details">
            <h3 @click="goToUserProfile(noteData.author.id)" class="author-name">
              {{ noteData.author.name }}
            </h3>
            <p class="publish-time">{{ noteData.publishTime }} · 阅读 {{ noteData.readCount }}</p>
          </div>
          <button 
            :class="['follow-btn', { following: noteData.author.isFollowing }]"
            @click="toggleFollow"
          >
            {{ noteData.author.isFollowing ? '已关注' : '关注' }}
          </button>
        </div>
      </div>

      <!-- 笔记内容 -->
      <div class="note-content-section">
        <h1 class="note-title">{{ noteData.title }}</h1>
        <div class="note-body">
          <p class="note-text">{{ noteData.content }}</p>
          <div class="note-images" v-if="noteData.images && noteData.images.length > 0">
            <div 
              v-for="(image, index) in noteData.images" 
              :key="index"
              class="image-item"
              @click="showImagePreview(index)"
            >
              <img :src="image" :alt="`笔记图片${index + 1}`">
              <div class="image-count" v-if="noteData.images.length > 1">
                {{ index + 1 }}/{{ noteData.images.length }}
              </div>
            </div>
          </div>
        </div>
        
        <!-- 标签 -->
        <div class="note-tags">
          <span 
            v-for="tag in noteData.tags" 
            :key="tag"
            class="tag"
            @click="searchTag(tag)"
          >
            {{ tag }}
          </span>
        </div>

        <!-- 位置信息 -->
        <div class="location-info" v-if="noteData.location">
          <van-icon name="location-o" size="14" />
          <span>{{ noteData.location }}</span>
        </div>
      </div>

      <!-- 互动统计 -->
      <div class="interaction-stats">
        <div class="stat-item">
          <strong>{{ noteData.likes }}</strong>
          <span>点赞</span>
        </div>
        <div class="stat-item">
          <strong>{{ noteData.comments }}</strong>
          <span>评论</span>
        </div>
        <div class="stat-item">
          <strong>{{ noteData.collects }}</strong>
          <span>收藏</span>
        </div>
        <div class="stat-item">
          <strong>{{ noteData.shares }}</strong>
          <span>分享</span>
        </div>
      </div>

      <!-- 互动按钮 -->
      <div class="interaction-buttons">
        <button 
          :class="['action-btn', 'like-btn', { liked: noteData.isLiked }]"
          @click="toggleLike"
        >
          <van-icon 
            :name="noteData.isLiked ? 'like' : 'like-o'" 
            size="20" 
            :color="noteData.isLiked ? '#ff2442' : '#666'" 
          />
          <span>点赞</span>
        </button>
        <button class="action-btn" @click="focusCommentInput">
          <van-icon name="chat-o" size="20" />
          <span>评论</span>
        </button>
        <button 
          :class="['action-btn', 'collect-btn', { collected: noteData.isCollected }]"
          @click="toggleCollect"
        >
          <van-icon 
            :name="noteData.isCollected ? 'star' : 'star-o'" 
            size="20" 
            :color="noteData.isCollected ? '#ff9500' : '#666'" 
          />
          <span>收藏</span>
        </button>
        <button class="action-btn" @click="showShareSheet = true">
          <van-icon name="share-o" size="20" />
          <span>分享</span>
        </button>
      </div>

      <!-- 评论区域 -->
      <div class="comments-section">
        <div class="comments-header">
          <h3>评论 ({{ comments.length }})</h3>
          <button class="sort-btn" @click="toggleSort">
            {{ sortByTime ? '最新' : '最热' }}
            <van-icon :name="sortByTime ? 'descending' : 'like-o'" size="12" />
          </button>
        </div>
        
        <div class="comments-list">
          <div 
            v-for="comment in sortedComments" 
            :key="comment.id"
            class="comment-item"
          >
            <div class="comment-avatar" @click="showUserAvatar(comment.user)">
              <img :src="comment.user.avatar" :alt="comment.user.name">
            </div>
            <div class="comment-content">
              <div class="comment-header">
                <span 
                  class="comment-author"
                  @click="goToUserProfile(comment.user.id)"
                >
                  {{ comment.user.name }}
                </span>
                <span class="comment-time">{{ comment.time }}</span>
              </div>
              <p class="comment-text">{{ comment.content }}</p>
              
              <!-- 回复 -->
              <div class="comment-replies" v-if="comment.replies && comment.replies.length > 0">
                <div 
                  v-for="reply in comment.replies" 
                  :key="reply.id"
                  class="reply-item"
                >
                  <span 
                    class="reply-author"
                    @click="goToUserProfile(reply.user.id)"
                  >
                    {{ reply.user.name }}
                  </span>
                  ：<span class="reply-text">{{ reply.content }}</span>
                  <button class="reply-action-btn" @click="showReplyInput(comment, reply)">
                    回复
                  </button>
                </div>
              </div>

              <div class="comment-actions">
                <button 
                  :class="['like-btn', { liked: comment.isLiked }]"
                  @click="toggleCommentLike(comment)"
                >
                  <van-icon :name="comment.isLiked ? 'like' : 'like-o'" size="14" />
                  {{ comment.likes }}
                </button>
                <button class="reply-btn" @click="showReplyInput(comment)">
                  回复
                </button>
                <button class="more-btn" @click="showCommentActions(comment)">
                  <van-icon name="ellipsis" size="14" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div class="loading-state" v-else>
      <van-loading size="24px">加载中...</van-loading>
    </div>

    <!-- 评论输入框 -->
    <div class="comment-input-bar" :class="{ 'replying': replyTo }">
      <div class="reply-info" v-if="replyTo">
        <span>回复 @{{ replyTo.user.name }}</span>
        <button class="cancel-reply-btn" @click="cancelReply">×</button>
      </div>
      <div class="input-wrapper">
        <input 
          ref="commentInput"
          v-model="newComment"
          type="text" 
          :placeholder="getCommentPlaceholder()"
          @keyup.enter="addComment"
        >
        <button 
          class="send-btn" 
          @click="addComment" 
          :disabled="!newComment.trim()"
          :class="{ 'active': newComment.trim() }"
        >
          发送
        </button>
      </div>
    </div>

    <!-- 自定义图片预览 -->
    <div class="image-preview-overlay" v-if="showCustomImagePreview" @click="closeImagePreview">
      <div class="image-preview-content" @click.stop>
        <div class="preview-header">
          <button class="close-btn" @click="closeImagePreview">
            <van-icon name="cross" size="20" color="white" />
          </button>
          <span class="image-counter">{{ currentImageIndex + 1 }}/{{ noteData?.images.length }}</span>
          <button class="download-btn" @click="downloadImage">
            <van-icon name="down" size="20" color="white" />
          </button>
        </div>
        <div class="preview-image-container">
          <img 
            :src="currentPreviewImage" 
            alt="预览图片"
            class="preview-image"
            @click="closeImagePreview"
          >
        </div>
        <div class="preview-nav">
          <button 
            class="nav-btn prev-btn" 
            @click="showPrevImage"
            :disabled="currentImageIndex === 0"
          >
            <van-icon name="arrow-left" size="20" color="white" />
          </button>
          <button 
            class="nav-btn next-btn" 
            @click="showNextImage"
            :disabled="currentImageIndex === (noteData?.images.length || 0) - 1"
          >
            <van-icon name="arrow-right" size="20" color="white" />
          </button>
        </div>
      </div>
    </div>

    <!-- 用户头像预览 -->
    <div class="avatar-preview-overlay" v-if="showAvatarPreview" @click="closeAvatarPreview">
      <div class="avatar-preview-content" @click.stop>
        <div class="preview-header">
          <button class="close-btn" @click="closeAvatarPreview">
            <van-icon name="cross" size="20" color="white" />
          </button>
          <span class="user-name">{{ previewUser?.name }}</span>
          <button class="profile-btn" @click="goToUserProfile(previewUser?.id || '')">
            查看主页
          </button>
        </div>
        <div class="preview-avatar-container">
          <img 
            :src="previewUser?.avatar" 
            :alt="previewUser?.name"
            class="preview-avatar"
          >
        </div>
      </div>
    </div>

    <!-- 更多操作面板 -->
    <van-action-sheet v-model:show="showMoreActionSheet" :actions="moreActions" />

    <!-- 评论操作面板 -->
    <van-action-sheet v-model:show="showCommentActionSheet" :actions="commentActions" />
    
    <!-- 分享动作面板 -->
    <van-action-sheet v-model:show="showShareSheet" title="分享到">
      <div class="share-options">
        <div class="share-option" @click="shareToWechat">
          <van-icon name="wechat" size="32" color="#07c160" />
          <span>微信</span>
        </div>
        <div class="share-option" @click="shareToMoments">
          <van-icon name="wechat-moments" size="32" color="#07c160" />
          <span>朋友圈</span>
        </div>
        <div class="share-option" @click="shareToQQ">
          <van-icon name="qq" size="32" color="#12b7f5" />
          <span>QQ</span>
        </div>
        <div class="share-option" @click="shareToWeibo">
          <van-icon name="weibo" size="32" color="#e6162d" />
          <span>微博</span>
        </div>
        <div class="share-option" @click="copyLink">
          <van-icon name="link" size="32" color="#ff2442" />
          <span>复制链接</span>
        </div>
      </div>
    </van-action-sheet>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import type { Note, Comment, User } from '../types'

const route = useRoute()
const router = useRouter()

const noteData = ref<Note | null>(null)
const comments = ref<Comment[]>([])
const newComment = ref('')
const showMoreActionSheet = ref(false)
const showCommentActionSheet = ref(false)
const showShareSheet = ref(false)
const showCustomImagePreview = ref(false)
const showAvatarPreview = ref(false)
const currentImageIndex = ref(0)
const sortByTime = ref(true)
const replyTo = ref<Comment | null>(null)
const commentInput = ref<HTMLInputElement>()
const selectedComment = ref<Comment | null>(null)
const previewUser = ref<User | null>(null)

// 模拟笔记详情数据
const mockNoteDetail: Note = {
  id: '1',
  title: '秋冬穿搭分享 | 温暖又时髦的搭配',
  content: `最近天气转凉，整理了几套我很喜欢的秋冬穿搭，分享给大家！

第一套：麂皮外套 + 针织连衣裙
这套真的超级温柔！麂皮外套保暖又有质感，搭配米色针织裙，整体色调很和谐。配上一双短靴，既保暖又时尚。

第二套：羊毛大衣 + 牛仔裤
经典不过时的搭配，羊毛大衣选择oversize款式更显瘦，内搭简单的白色毛衣和直筒牛仔裤，轻松打造休闲感。

第三套：羽绒服 + 半身裙
谁说羽绒服不能时尚？选择短款羽绒服搭配A字半身裙，再配上一双长靴，既保暖又显高。

大家最喜欢哪一套呢？欢迎在评论区告诉我～`,
  images: [
    'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
    'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png'
  ],
  author: {
    id: 'user1',
    name: '时尚博主小美',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    bio: '时尚穿搭博主 | 分享日常穿搭',
    followers: 12456,
    following: 234,
    likes: 45678,
    isFollowing: false,
    notes: [
      {
        id: '2',
        title: '春季穿搭指南',
        content: '春季穿搭分享...',
        images: ['https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg'],
        author: {} as User,
        likes: 856,
        comments: 45,
        shares: 23,
        collects: 123,
        isLiked: false,
        isCollected: false,
        publishTime: '2024-01-10',
        tags: ['#春季穿搭'],
        readCount: 2345
      }
    ],
    collectedNotes: [
      {
        id: '3',
        title: '美食探店分享',
        content: '发现一家超棒的餐厅...',
        images: ['https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png'],
        author: {} as User,
        likes: 1234,
        comments: 89,
        shares: 45,
        collects: 567,
        isLiked: false,
        isCollected: true,
        publishTime: '2024-01-08',
        tags: ['#美食探店'],
        readCount: 4567
      }
    ],
    likedNotes: [
      {
        id: '4',
        title: '旅行拍照技巧',
        content: '分享一些旅行拍照的小技巧...',
        images: ['https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg'],
        author: {} as User,
        likes: 2345,
        comments: 167,
        shares: 89,
        collects: 345,
        isLiked: true,
        isCollected: false,
        publishTime: '2024-01-05',
        tags: ['#旅行', '#拍照'],
        readCount: 7890
      }
    ]
  },
  likes: 1243,
  comments: 89,
  shares: 45,
  collects: 234,
  isLiked: false,
  isCollected: false,
  publishTime: '2小时前',
  readCount: 12345,
  location: '上海·静安寺',
  tags: ['#秋冬穿搭', '#时尚搭配', '#ootd', '#穿搭分享', '#冬季穿搭']
}

// 模拟评论数据
const mockComments: Comment[] = [
  {
    id: 'comment1',
    user: {
      id: 'user2',
      name: '旅行达人',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
      bio: '热爱旅行，分享美景',
      followers: 5678,
      following: 123,
      likes: 12345,
      isFollowing: false
    },
    content: '第一套太好看了！求外套链接！',
    time: '2小时前',
    likes: 23,
    isLiked: false,
    replies: [
      {
        id: 'reply1',
        user: mockNoteDetail.author,
        content: '外套是ZARA的，去年款可能没有了，可以看看类似款哦～',
        time: '1小时前',
        likes: 5,
        isLiked: false
      },
      {
        id: 'reply2',
        user: {
          id: 'user3',
          name: '时尚爱好者',
          avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
          bio: '关注时尚潮流',
          followers: 2345,
          following: 67,
          likes: 1234,
          isFollowing: false
        },
        content: '同求！这个颜色太好看了',
        time: '30分钟前',
        likes: 2,
        isLiked: false
      }
    ]
  },
  {
    id: 'comment2',
    user: {
      id: 'user3',
      name: '美食家',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
      bio: '美食探店博主',
      followers: 8901,
      following: 45,
      likes: 67890,
      isFollowing: false
    },
    content: '颜色搭配很高级，学到了！请问半身裙是什么材质的？',
    time: '1小时前',
    likes: 15,
    isLiked: true
  }
]

const moreActions = [
  { name: '举报', color: '#ff4444' },
  { name: '不感兴趣', color: '#333' },
  { name: '复制链接', color: '#333' },
  { name: '取消', color: '#666' }
]

const commentActions = [
  { name: '举报', color: '#ff4444' },
  { name: '复制评论', color: '#333' },
  { name: '取消', color: '#666' }
]

// 计算属性
const sortedComments = computed(() => {
  return [...comments.value].sort((a, b) => {
    if (sortByTime.value) {
      return new Date(b.time).getTime() - new Date(a.time).getTime()
    } else {
      return b.likes - a.likes
    }
  })
})

const currentPreviewImage = computed(() => {
  return noteData.value?.images[currentImageIndex.value] || ''
})

onMounted(() => {
  loadNoteDetail()
  loadComments()
})

const loadNoteDetail = () => {
  const noteId = route.params.id
  // 模拟API调用
  setTimeout(() => {
    noteData.value = { ...mockNoteDetail, id: noteId as string }
  }, 500)
}

const loadComments = () => {
  comments.value = mockComments
}

const goBack = () => {
  router.back()
}

const goToUserProfile = (userId: string) => {
  router.push(`/user/${userId}`)
}

const toggleFollow = () => {
  if (noteData.value) {
    noteData.value.author.isFollowing = !noteData.value.author.isFollowing
    showToast(noteData.value.author.isFollowing ? '关注成功' : '取消关注')
  }
}

const toggleLike = () => {
  if (noteData.value) {
    noteData.value.isLiked = !noteData.value.isLiked
    noteData.value.likes += noteData.value.isLiked ? 1 : -1
    showToast(noteData.value.isLiked ? '点赞成功' : '取消点赞')
  }
}

const toggleCollect = () => {
  if (noteData.value) {
    noteData.value.isCollected = !noteData.value.isCollected
    noteData.value.collects += noteData.value.isCollected ? 1 : -1
    showToast(noteData.value.isCollected ? '收藏成功' : '取消收藏')
  }
}

const focusCommentInput = () => {
  nextTick(() => {
    commentInput.value?.focus()
  })
}

const getCommentPlaceholder = () => {
  if (replyTo.value) {
    return `回复@${replyTo.value.user.name}`
  }
  return '说点什么...'
}

const addComment = () => {
  if (!newComment.value.trim()) {
    showToast('请输入评论内容')
    return
  }

  const newCommentObj: Comment = {
    id: `comment${Date.now()}`,
    user: {
      id: 'currentUser',
      name: '当前用户',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
      bio: '',
      followers: 0,
      following: 0,
      likes: 0,
      isFollowing: false
    },
    content: newComment.value,
    time: '刚刚',
    likes: 0,
    isLiked: false
  }

  if (replyTo.value) {
    // 如果是回复，找到原评论并添加回复
    const parentComment = findCommentById(comments.value, replyTo.value.id)
    if (parentComment) {
      if (!parentComment.replies) {
        parentComment.replies = []
      }
      parentComment.replies.push({
        ...newCommentObj,
        content: `回复@${replyTo.value.user.name}: ${newComment.value}`
      })
    }
  } else {
    // 如果是新评论，添加到评论列表
    comments.value.unshift(newCommentObj)
    if (noteData.value) {
      noteData.value.comments += 1
    }
  }

  newComment.value = ''
  cancelReply()
  showToast(replyTo.value ? '回复成功' : '评论成功')
}

// 递归查找评论
const findCommentById = (commentList: Comment[], id: string): Comment | null => {
  for (const comment of commentList) {
    if (comment.id === id) return comment
    if (comment.replies) {
      const found = findCommentById(comment.replies, id)
      if (found) return found
    }
  }
  return null
}

const toggleCommentLike = (comment: Comment) => {
  comment.isLiked = !comment.isLiked
  comment.likes += comment.isLiked ? 1 : -1
}

const showReplyInput = (comment: Comment, reply?: Comment) => {
  replyTo.value = reply || comment
  newComment.value = ''
  focusCommentInput()
}

const cancelReply = () => {
  replyTo.value = null
}

const showCommentActions = (comment: Comment) => {
  selectedComment.value = comment
  showCommentActionSheet.value = true
}

const showMoreActions = () => {
  showMoreActionSheet.value = true
}

const toggleSort = () => {
  sortByTime.value = !sortByTime.value
  showToast(`已切换到${sortByTime.value ? '最新' : '最热'}排序`)
}

const searchTag = (tag: string) => {
  showToast(`搜索标签: ${tag}`)
}

// 图片预览功能
const showImagePreview = (index: number) => {
  currentImageIndex.value = index
  showCustomImagePreview.value = true
}

const closeImagePreview = () => {
  showCustomImagePreview.value = false
}

const showPrevImage = () => {
  if (currentImageIndex.value > 0) {
    currentImageIndex.value--
  }
}

const showNextImage = () => {
  if (noteData.value && currentImageIndex.value < noteData.value.images.length - 1) {
    currentImageIndex.value++
  }
}

const downloadImage = () => {
  showToast('图片下载功能开发中')
}

// 用户头像预览
const showUserAvatar = (user: User) => {
  previewUser.value = user
  showAvatarPreview.value = true
}

const closeAvatarPreview = () => {
  showAvatarPreview.value = false
  previewUser.value = null
}

// 分享相关方法
const shareToWechat = () => {
  showToast('分享到微信')
  showShareSheet.value = false
}

const shareToMoments = () => {
  showToast('分享到朋友圈')
  showShareSheet.value = false
}

const shareToQQ = () => {
  showToast('分享到QQ')
  showShareSheet.value = false
}

const shareToWeibo = () => {
  showToast('分享到微博')
  showShareSheet.value = false
}

const copyLink = () => {
  navigator.clipboard.writeText(`${window.location.origin}/note/${noteData.value?.id}`)
  showToast('链接已复制到剪贴板')
  showShareSheet.value = false
}
</script>

<style scoped>
.note-detail-page {
  min-height: 100vh;
  background: white;
  padding-bottom: 80px;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background: white;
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

.detail-header h2 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.note-detail-content {
  padding: 0 20px;
}

.author-section {
  padding: 20px 0;
  border-bottom: 1px solid #f8f8f8;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.author-avatar {
  cursor: pointer;
  transition: transform 0.3s;
}

.author-avatar:hover {
  transform: scale(1.05);
}

.author-avatar img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.author-details {
  flex: 1;
}

.author-name {
  margin: 0 0 4px 0;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.3s;
}

.author-name:hover {
  color: #ff2442;
}

.publish-time {
  margin: 0;
  color: #999;
  font-size: 12px;
}

.follow-btn {
  padding: 6px 16px;
  background: #ff2442;
  color: white;
  border: none;
  border-radius: 16px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s;
}

.follow-btn.following {
  background: #f0f0f0;
  color: #666;
}

.note-content-section {
  padding: 24px 0;
  border-bottom: 1px solid #f8f8f8;
}

.note-title {
  margin: 0 0 16px 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.4;
  color: #333;
}

.note-text {
  margin: 0 0 20px 0;
  font-size: 16px;
  line-height: 1.8;
  color: #333;
  white-space: pre-line;
}

.note-images {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.image-item {
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s;
  position: relative;
}

.image-item:hover {
  transform: scale(1.02);
}

.image-item img {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.image-count {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
}

.note-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.tag {
  color: #ff2442;
  font-size: 14px;
  cursor: pointer;
  transition: opacity 0.3s;
}

.tag:hover {
  opacity: 0.8;
}

.location-info {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #666;
  font-size: 14px;
}

.interaction-stats {
  display: flex;
  justify-content: space-around;
  padding: 20px 0;
  border-bottom: 1px solid #f8f8f8;
}

.stat-item {
  text-align: center;
}

.stat-item strong {
  display: block;
  font-size: 18px;
  color: #333;
  margin-bottom: 4px;
}

.stat-item span {
  font-size: 12px;
  color: #666;
}

.interaction-buttons {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  padding: 20px 0;
  border-bottom: 1px solid #f8f8f8;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  padding: 12px 8px;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.3s;
  color: #666;
}

.action-btn:hover {
  background: #f8f9fa;
  color: #333;
}

.action-btn.liked {
  color: #ff2442;
}

.action-btn.collected {
  color: #ff9500;
}

.action-btn span {
  font-size: 12px;
}

.comments-section {
  padding: 24px 0;
}

.comments-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.comments-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.sort-btn {
  background: none;
  border: 1px solid #e8e8e8;
  padding: 6px 12px;
  border-radius: 12px;
  cursor: pointer;
  font-size: 12px;
  color: #666;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 4px;
}

.sort-btn:hover {
  border-color: #ff2442;
  color: #ff2442;
}

.comment-item {
  display: flex;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #f8f8f8;
}

.comment-item:last-child {
  border-bottom: none;
}

.comment-avatar {
  cursor: pointer;
  transition: transform 0.3s;
}

.comment-avatar:hover {
  transform: scale(1.1);
}

.comment-avatar img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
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

.comment-author {
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.3s;
}

.comment-author:hover {
  color: #ff2442;
}

.comment-time {
  font-size: 12px;
  color: #999;
}

.comment-text {
  margin: 0 0 8px 0;
  line-height: 1.5;
  color: #333;
}

.comment-replies {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 8px;
}

.reply-item {
  margin-bottom: 8px;
  display: flex;
  align-items: flex-start;
  gap: 4px;
  flex-wrap: wrap;
}

.reply-item:last-child {
  margin-bottom: 0;
}

.reply-author {
  font-weight: 600;
  color: #ff2442;
  cursor: pointer;
  transition: opacity 0.3s;
}

.reply-author:hover {
  opacity: 0.8;
}

.reply-text {
  color: #333;
  line-height: 1.4;
  flex: 1;
}

.reply-action-btn {
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  font-size: 12px;
  transition: color 0.3s;
}

.reply-action-btn:hover {
  color: #ff2442;
}

.comment-actions {
  display: flex;
  gap: 16px;
  align-items: center;
}

.like-btn, .reply-btn, .more-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: color 0.3s;
}

.like-btn.liked {
  color: #ff2442;
}

.like-btn:hover, .reply-btn:hover {
  color: #ff2442;
}

.loading-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 20px;
}

/* 评论输入框样式 */
.comment-input-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  border-top: 1px solid #f0f0f0;
  padding: 12px 16px;
  transition: all 0.3s;
}

.comment-input-bar.replying {
  background: #f8f9fa;
}

.reply-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding: 4px 8px;
  background: #e8f4ff;
  border-radius: 6px;
  font-size: 12px;
  color: #1890ff;
}

.cancel-reply-btn {
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  font-size: 16px;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.input-wrapper {
  display: flex;
  gap: 12px;
  align-items: center;
}

.input-wrapper input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #e8e8e8;
  border-radius: 20px;
  outline: none;
  font-size: 14px;
  transition: border-color 0.3s;
}

.input-wrapper input:focus {
  border-color: #ff2442;
}

.send-btn {
  padding: 12px 20px;
  background: #ccc;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
}

.send-btn.active {
  background: #ff2442;
}

.send-btn.active:hover {
  background: #e0203e;
}

.send-btn:disabled {
  cursor: not-allowed;
}

/* 自定义图片预览样式 */
.image-preview-overlay {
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

.image-preview-content {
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
  padding: 16px 20px;
  background: linear-gradient(to bottom, rgba(0,0,0,0.5), transparent);
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 1001;
}

.close-btn, .download-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  padding: 8px;
  border-radius: 50%;
  cursor: pointer;
  backdrop-filter: blur(10px);
  transition: background 0.3s;
}

.close-btn:hover, .download-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.image-counter {
  color: white;
  font-size: 14px;
  font-weight: 500;
}

.preview-image-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
}

.preview-nav {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 20px;
  display: flex;
  justify-content: space-between;
  padding: 0 20px;
}

.nav-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  padding: 12px;
  border-radius: 50%;
  cursor: pointer;
  backdrop-filter: blur(10px);
  transition: background 0.3s;
}

.nav-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.3);
}

.nav-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

/* 用户头像预览样式 */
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

.preview-avatar-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}

.preview-avatar {
  width: 300px;
  height: 300px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid white;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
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

.share-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  padding: 30px;
}

.share-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: transform 0.2s;
  padding: 12px;
  border-radius: 8px;
}

.share-option:hover {
  transform: scale(1.1);
  background: #f8f9fa;
}

.share-option span {
  font-size: 12px;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .note-title {
    font-size: 20px;
  }
  
  .note-text {
    font-size: 15px;
  }
  
  .preview-avatar {
    width: 250px;
    height: 250px;
  }
}

@media (max-width: 480px) {
  .note-detail-content {
    padding: 0 16px;
  }
  
  .note-images {
    grid-template-columns: 1fr;
  }
  
  .preview-avatar {
    width: 200px;
    height: 200px;
  }
}
</style>