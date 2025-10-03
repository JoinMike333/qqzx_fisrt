<template>
  <div 
    class="short-video-player" 
    @click="togglePlay"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <!-- 视频顶部导航栏 -->
    <div 
      class="video-header" 
      :class="{ 'header-visible': showHeader }"
      @mouseenter="forceShowHeader"
    >
      <!-- 退出按钮 -->
      <div class="exit-button" @click="handleExit">
        <van-icon name="arrow-left" size="20" color="white" />
      </div>

      <!-- 标签栏 -->
      <div class="header-tabs">
        <button 
          v-for="tab in tabs" 
          :key="tab.id"
          :class="['tab-btn', { active: activeTab === tab.id }]"
          @click="changeTab(tab.id)"
        >
          {{ tab.name }}
        </button>
      </div>
    </div>

    <!-- 视频元素 -->
    <video
      ref="videoRef"
      :src="videoData.videoUrl"
      :poster="videoData.coverUrl"
      loop
      preload="auto"
      playsinline
      webkit-playsinline
      class="video-element"
      @loadeddata="onVideoLoaded"
      @error="onVideoError"
      @waiting="onVideoWaiting"
      @canplay="onVideoCanPlay"
      @timeupdate="onTimeUpdate"
      @ended="onVideoEnd"
    ></video>

    <!-- 加载状态 -->
    <div v-show="isLoading" class="loading-state">
      <van-loading size="24px" color="#ff2442">加载中...</van-loading>
    </div>

    <!-- 错误状态 -->
    <div v-show="hasError" class="error-state">
      <van-icon name="warning" size="40" color="#fff" />
      <p>视频加载失败</p>
      <button class="retry-btn" @click.stop="retryLoad">重新加载</button>
    </div>

    <!-- 播放控制层 -->
    <div class="video-controls">
      <!-- 播放按钮 -->
      <div v-show="!isPlaying && !isLoading && !hasError" class="play-button">
        <div class="play-icon">
          <van-icon name="play" size="40" color="white" />
        </div>
      </div>

      <!-- 进度条 -->
      <div class="progress-bar" v-show="isPlaying">
        <div class="progress-track">
          <div 
            class="progress-fill" 
            :style="{ width: `${progress}%` }"
          ></div>
        </div>
      </div>
    </div>

    <!-- 视频信息覆盖层 -->
    <div class="video-overlay">
      <!-- 右侧互动按钮 -->
      <div class="interaction-buttons">
        <div class="button-item" @click.stop="toggleLike">
          <div class="button-icon">
            <van-icon 
              :name="videoData.isLiked ? 'like' : 'like-o'" 
              size="30" 
              :color="videoData.isLiked ? '#ff2442' : 'white'" 
            />
          </div>
          <span class="button-text">{{ formatNumber(videoData.likes) }}</span>
        </div>

        <div class="button-item" @click.stop="showCommentSheet = true">
          <div class="button-icon">
            <van-icon name="chat-o" size="30" color="white" />
          </div>
          <span class="button-text">{{ formatNumber(videoData.comments) }}</span>
        </div>

        <div class="button-item" @click.stop="toggleCollect">
          <div class="button-icon">
            <van-icon 
              :name="videoData.isCollected ? 'star' : 'star-o'" 
              size="30" 
              :color="videoData.isCollected ? '#ff9500' : 'white'" 
            />
          </div>
          <span class="button-text">{{ formatNumber(videoData.collects) }}</span>
        </div>

        <div class="button-item" @click.stop="showShareSheet = true">
          <div class="button-icon">
            <van-icon name="share-o" size="30" color="white" />
          </div>
          <span class="button-text">{{ formatNumber(videoData.shares) }}</span>
        </div>

        <div class="button-item user-avatar" @click.stop="goToUserProfile">
          <img :src="videoData.author.avatar" :alt="videoData.author.name">
        </div>
      </div>

      <!-- 底部视频信息 -->
      <div class="video-info">
        <div class="author-info">
          <div class="author-main">
            <span class="author-name" @click.stop="goToUserProfile">
              @{{ videoData.author.name }}
            </span>
            <button 
              :class="['follow-btn', { following: videoData.isFollowing }]"
              @click.stop="toggleFollow"
            >
              {{ videoData.isFollowing ? '已关注' : '关注' }}
            </button>
          </div>
        </div>

        <div class="video-description">
          {{ videoData.description }}
        </div>

        <div class="video-meta">
          <!-- 音乐信息 -->
          <div class="music-info" @click.stop="playMusic">
            <van-icon name="music-o" size="12" color="white" />
            <span class="music-name">{{ videoData.music.name }} - {{ videoData.music.author }}</span>
            <div class="music-wave">
              <div class="wave-bar" v-for="i in 3" :key="i" :class="{ active: isMusicPlaying }"></div>
            </div>
          </div>

          <!-- 标签 -->
          <div class="video-tags">
            <span 
              v-for="tag in videoData.tags" 
              :key="tag"
              class="tag"
              @click.stop="searchTag(tag)"
            >
              {{ tag }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 评论面板 - 只在当前视频内显示 -->
    <div class="comment-panel-container" v-if="showCommentSheet">
      <div class="comment-panel-overlay" @click="showCommentSheet = false"></div>
      <div class="comment-panel">
        <div class="comment-header">
          <h3>评论 ({{ comments.length }})</h3>
          <button class="close-btn" @click="showCommentSheet = false">
            <van-icon name="cross" size="18" />
          </button>
        </div>
        
        <div class="comments-list">
          <div 
            v-for="comment in comments" 
            :key="comment.id"
            class="comment-item"
          >
            <div class="comment-avatar" @click="goToUserProfile(comment.user.id)">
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
                  <!-- 删除回复按钮 -->
                  <button 
                    v-if="reply.user.id === currentUserId"
                    class="delete-reply-btn"
                    @click="deleteReply(comment.id, reply.id)"
                  >
                    <van-icon name="delete" size="12" color="#999" />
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
                <!-- 删除评论按钮 -->
                <button 
                  v-if="comment.user.id === currentUserId"
                  class="delete-comment-btn"
                  @click="deleteComment(comment.id)"
                >
                  <van-icon name="delete" size="14" color="#999" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 评论输入框 -->
        <div class="comment-input-bar">
          <div class="input-wrapper">
            <input 
              v-model="newComment"
              type="text" 
              :placeholder="replyTo ? `回复@${replyTo.user.name}` : '说点什么...'"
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
          <!-- 取消回复按钮 -->
          <div v-if="replyTo" class="cancel-reply">
            回复 @{{ replyTo.user.name }}
            <button @click="cancelReply">取消</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 分享面板 - 只在当前视频内显示 -->
    <div class="share-panel-container" v-if="showShareSheet">
      <div class="share-panel-overlay" @click="showShareSheet = false"></div>
      <div class="share-panel">
        <div class="share-header">
          <h3>分享到</h3>
          <button class="close-btn" @click="showShareSheet = false">
            <van-icon name="cross" size="18" />
          </button>
        </div>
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
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import type { ShortVideo, Comment, User } from '../types'

interface Props {
  videoData: ShortVideo
  autoPlay?: boolean
  activeTab?: string
}

const props = withDefaults(defineProps<Props>(), {
  autoPlay: false,
  activeTab: 'forYou'
})

const emit = defineEmits<{
  play: [videoId: string]
  pause: [videoId: string]
  like: [videoId: string, liked: boolean]
  collect: [videoId: string, collected: boolean]
  follow: [userId: string, following: boolean]
  exit: []
  tabChange: [tabId: string]
}>()

const router = useRouter()

const videoRef = ref<HTMLVideoElement>()
const isPlaying = ref(false)
const isLoading = ref(false)
const hasError = ref(false)
const progress = ref(0)
const isMusicPlaying = ref(false)
const showShareSheet = ref(false)
const showCommentSheet = ref(false)
const comments = ref<Comment[]>([])
const newComment = ref('')
const replyTo = ref<Comment | null>(null)
const currentUserId = ref('currentUser')
const showHeader = ref(false)

// UI控制
const headerTimeout = ref<number>()

const tabs = [
  { id: 'forYou', name: '推荐' },
  { id: 'following', name: '关注' },
  { id: 'local', name: '同城' }
]

// 为每个视频生成独立的评论数据
const generateComments = (): Comment[] => {
  return [
    {
      id: `comment_${props.videoData.id}_1`,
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
      content: '这个视频拍得太美了！求拍摄地点！',
      time: '2小时前',
      likes: 23,
      isLiked: false,
      replies: [
        {
          id: `reply_${props.videoData.id}_1`,
          user: props.videoData.author,
          content: '在云南大理拍的，真的很美～',
          time: '1小时前',
          likes: 5,
          isLiked: false
        }
      ]
    },
    {
      id: `comment_${props.videoData.id}_2`,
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
      content: '背景音乐很好听，是什么歌呀？',
      time: '1小时前',
      likes: 15,
      isLiked: true
    },
    {
      id: `comment_${props.videoData.id}_3`,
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
      content: '这个视频太棒了！',
      time: '刚刚',
      likes: 0,
      isLiked: false
    }
  ]
}

// UI控制函数
const onMouseEnter = () => {
  if (headerTimeout.value) {
    clearTimeout(headerTimeout.value)
  }
  showHeader.value = true
}

const onMouseLeave = () => {
  // 延迟隐藏header，给用户操作时间
  headerTimeout.value = setTimeout(() => {
    showHeader.value = false
  }, 1000)
}

const forceShowHeader = () => {
  showHeader.value = true
  if (headerTimeout.value) {
    clearTimeout(headerTimeout.value)
  }
}

// 标签切换
const changeTab = (tabId: string) => {
  emit('tabChange', tabId)
}

// 退出功能
const handleExit = () => {
  emit('exit')
}

onMounted(() => {
  loadComments()
  preloadVideo()
  
  if (props.autoPlay) {
    playVideo()
  }
})

onUnmounted(() => {
  pauseVideo()
  if (headerTimeout.value) {
    clearTimeout(headerTimeout.value)
  }
})

const preloadVideo = () => {
  if (!videoRef.value) return
  
  // 设置视频预加载
  videoRef.value.preload = 'auto'
  videoRef.value.load()
}

const playVideo = async () => {
  if (!videoRef.value || hasError.value) return
  
  try {
    isLoading.value = true
    await videoRef.value.play()
    isPlaying.value = true
    isLoading.value = false
    hasError.value = false
    emit('play', props.videoData.id)
  } catch (error) {
    console.error('Video play failed:', error)
    isLoading.value = false
    hasError.value = true
  }
}

const pauseVideo = () => {
  if (!videoRef.value) return
  videoRef.value.pause()
  isPlaying.value = false
  emit('pause', props.videoData.id)
}

const togglePlay = () => {
  if (isLoading.value) return
  
  if (isPlaying.value) {
    pauseVideo()
  } else {
    playVideo()
  }
}

const onVideoLoaded = () => {
  console.log('Video data loaded')
  isLoading.value = false
}

const onVideoError = () => {
  console.error('Video load error')
  isLoading.value = false
  hasError.value = true
}

const onVideoWaiting = () => {
  isLoading.value = true
}

const onVideoCanPlay = () => {
  isLoading.value = false
}

const onTimeUpdate = () => {
  if (!videoRef.value) return
  const currentTime = videoRef.value.currentTime
  const duration = videoRef.value.duration
  progress.value = duration > 0 ? (currentTime / duration) * 100 : 0
}

const onVideoEnd = () => {
  // 视频循环播放，不需要特殊处理
}

const retryLoad = () => {
  hasError.value = false
  isLoading.value = true
  preloadVideo()
  playVideo()
}

const toggleLike = () => {
  props.videoData.isLiked = !props.videoData.isLiked
  props.videoData.likes += props.videoData.isLiked ? 1 : -1
  emit('like', props.videoData.id, props.videoData.isLiked)
  showToast(props.videoData.isLiked ? '点赞成功' : '取消点赞')
}

const toggleCollect = () => {
  props.videoData.isCollected = !props.videoData.isCollected
  props.videoData.collects += props.videoData.isCollected ? 1 : -1
  emit('collect', props.videoData.id, props.videoData.isCollected)
  showToast(props.videoData.isCollected ? '收藏成功' : '取消收藏')
}

const toggleFollow = () => {
  props.videoData.isFollowing = !props.videoData.isFollowing
  emit('follow', props.videoData.author.id, props.videoData.isFollowing)
  showToast(props.videoData.isFollowing ? '关注成功' : '取消关注')
}

const goToUserProfile = () => {
  router.push(`/user/${props.videoData.author.id}`)
}

const playMusic = () => {
  isMusicPlaying.value = !isMusicPlaying.value
  showToast(isMusicPlaying.value ? '音乐播放中' : '音乐已暂停')
}

const searchTag = (tag: string) => {
  showToast(`搜索标签: ${tag}`)
}

// 评论功能 - 每个视频独立
const loadComments = () => {
  // 为每个视频生成独立的评论数据
  comments.value = generateComments()
}

const addComment = () => {
  if (!newComment.value.trim()) {
    showToast('请输入评论内容')
    return
  }

  const newCommentObj: Comment = {
    id: `comment_${props.videoData.id}_${Date.now()}`, // 包含视频ID确保唯一性
    user: {
      id: currentUserId.value,
      name: '当前用户',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
      bio: '',
      followers: 0,
      following: 0,
      likes: 0,
      isFollowing: false
    },
    content: replyTo.value ? `回复@${replyTo.value.user.name}: ${newComment.value}` : newComment.value,
    time: '刚刚',
    likes: 0,
    isLiked: false
  }

  if (replyTo.value) {
    // 如果是回复，找到原评论并添加回复
    const parentComment = comments.value.find(c => c.id === replyTo.value?.id)
    if (parentComment) {
      if (!parentComment.replies) {
        parentComment.replies = []
      }
      // 为回复生成包含视频ID的唯一ID
      const replyId = `reply_${props.videoData.id}_${Date.now()}`
      parentComment.replies.push({
        ...newCommentObj,
        id: replyId
      })
    }
  } else {
    // 如果是新评论，添加到评论列表
    comments.value.unshift(newCommentObj)
    props.videoData.comments += 1
  }

  newComment.value = ''
  cancelReply()
  showToast(replyTo.value ? '回复成功' : '评论成功')
}

const toggleCommentLike = (comment: Comment) => {
  comment.isLiked = !comment.isLiked
  comment.likes += comment.isLiked ? 1 : -1
}

const showReplyInput = (comment: Comment) => {
  replyTo.value = comment
  newComment.value = ''
}

const cancelReply = () => {
  replyTo.value = null
}

// 删除评论
const deleteComment = async (commentId: string) => {
  try {
    await showConfirmDialog({
      title: '删除评论',
      message: '确定要删除这条评论吗？',
      confirmButtonColor: '#ff2442'
    })
    
    const index = comments.value.findIndex(c => c.id === commentId)
    if (index !== -1) {
      comments.value.splice(index, 1)
      props.videoData.comments = Math.max(0, props.videoData.comments - 1)
      showToast('评论删除成功')
    }
  } catch {
    // 用户取消删除
  }
}

// 删除回复
const deleteReply = async (commentId: string, replyId: string) => {
  try {
    await showConfirmDialog({
      title: '删除回复',
      message: '确定要删除这条回复吗？',
      confirmButtonColor: '#ff2442'
    })
    
    const comment = comments.value.find(c => c.id === commentId)
    if (comment && comment.replies) {
      const replyIndex = comment.replies.findIndex(r => r.id === replyId)
      if (replyIndex !== -1) {
        comment.replies.splice(replyIndex, 1)
        showToast('回复删除成功')
      }
    }
  } catch {
    // 用户取消删除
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
  navigator.clipboard.writeText(`https://xiaohongshu.com/video/${props.videoData.id}`)
  showToast('链接已复制到剪贴板')
  showShareSheet.value = false
}

// 暴露方法给父组件
defineExpose({
  playVideo,
  pauseVideo,
  isPlaying,
  isLoading,
  hasError,
  showCommentSheet,
  showShareSheet
})
</script>

<style scoped>
.short-video-player {
  position: relative;
  width: 100%;
  height: 100vh;
  background: #000;
  overflow: hidden;
  cursor: pointer;
}

/* 视频顶部导航栏 */
.video-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  padding: 20px;
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.8) 0%,
    transparent 100%
  );
  transition: all 0.3s ease;
  transform: translateY(-100%);
  opacity: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-header.header-visible {
  transform: translateY(0);
  opacity: 1;
}

/* 退出按钮 */
.exit-button {
  position: absolute;
  top: 20px;
  left: 20px;
  width: 40px;
  height: 40px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  backdrop-filter: blur(10px);
  transition: all 0.3s;
  border: none;
}

.exit-button:hover {
  background: rgba(0, 0, 0, 0.7);
  transform: scale(1.1);
}

/* 标签栏 */
.header-tabs {
  display: flex;
  gap: 32px;
  justify-content: center;
  align-items: center;
}

.tab-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  padding: 8px 16px;
  position: relative;
  transition: all 0.3s;
  border-radius: 20px;
}

.tab-btn:hover {
  color: white;
  background: rgba(255, 255, 255, 0.1);
}

.tab-btn.active {
  color: white;
  background: rgba(255, 36, 66, 0.2);
}

.tab-btn.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  background: #ff2442;
  border-radius: 1px;
}

/* 恢复原有的短视频UI样式 */
.video-element {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.loading-state, .error-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
  text-align: center;
  color: white;
}

.error-state p {
  margin: 12px 0;
  font-size: 14px;
}

.retry-btn {
  background: #ff2442;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 16px;
  cursor: pointer;
  font-size: 12px;
}

.video-controls {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.play-button {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
}

.play-icon {
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  padding: 20px;
  backdrop-filter: blur(10px);
  transition: transform 0.3s;
}

.play-button:hover .play-icon {
  transform: scale(1.1);
}

.progress-bar {
  position: absolute;
  bottom: 100px;
  left: 20px;
  right: 20px;
  z-index: 3;
}

.progress-track {
  width: 100%;
  height: 2px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 1px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #ff2442;
  transition: width 0.1s linear;
}

.video-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    to bottom,
    transparent 0%,
    transparent 60%,
    rgba(0, 0, 0, 0.3) 80%,
    rgba(0, 0, 0, 0.6) 100%
  );
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: white;
}

.interaction-buttons {
  position: absolute;
  right: 15px;
  bottom: 150px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 25px;
}

.button-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: transform 0.2s;
}

.button-item:hover {
  transform: scale(1.1);
}

.button-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 50%;
  backdrop-filter: blur(10px);
}

.button-text {
  font-size: 12px;
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
}

.user-avatar {
  margin-top: 10px;
}

.user-avatar img {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid white;
  transition: border-color 0.3s;
}

.user-avatar:hover img {
  border-color: #ff2442;
}

.video-info {
  margin-bottom: 80px;
}

.author-info {
  margin-bottom: 12px;
}

.author-main {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.author-name {
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.3s;
}

.author-name:hover {
  color: #ff2442;
}

.follow-btn {
  padding: 4px 16px;
  background: #ff2442;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.follow-btn.following {
  background: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.8);
}

.video-description {
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 12px;
  max-height: 42px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.video-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.music-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: transform 0.2s;
  align-self: flex-start;
  background: rgba(0, 0, 0, 0.3);
  padding: 6px 12px;
  border-radius: 16px;
  backdrop-filter: blur(10px);
}

.music-info:hover {
  transform: scale(1.05);
}

.music-name {
  font-size: 12px;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.music-wave {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: 4px;
}

.wave-bar {
  width: 2px;
  height: 8px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 1px;
  transition: all 0.3s ease;
}

.wave-bar.active {
  background: #ff2442;
  animation: wave 1s ease-in-out infinite;
}

.wave-bar:nth-child(1) { animation-delay: 0s; }
.wave-bar:nth-child(2) { animation-delay: 0.2s; }
.wave-bar:nth-child(3) { animation-delay: 0.4s; }

@keyframes wave {
  0%, 100% { height: 8px; }
  50% { height: 16px; }
}

.video-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag {
  font-size: 12px;
  color: #ff2442;
  cursor: pointer;
  transition: opacity 0.3s;
}

.tag:hover {
  opacity: 0.8;
}

/* 自定义评论面板样式 */
.comment-panel-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.comment-panel-overlay {
  flex: 1;
  background: rgba(0, 0, 0, 0.5);
}

.comment-panel {
  background: white;
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
  height: 70%;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.comment-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: #666;
  border-radius: 50%;
}

.comments-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 20px;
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
  padding: 0;
  border-bottom: none;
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
  gap: 8px;
}

.reply-item:last-child {
  margin-bottom: 0;
}

.reply-author {
  font-weight: 600;
  color: #ff2442;
  cursor: pointer;
  flex-shrink: 0;
}

.reply-text {
  color: #333;
  line-height: 1.4;
  flex: 1;
}

.delete-reply-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px;
  border-radius: 4px;
  transition: background 0.3s;
}

.delete-reply-btn:hover {
  background: #f0f0f0;
}

.comment-actions {
  display: flex;
  gap: 16px;
  align-items: center;
}

.like-btn, .reply-btn, .delete-comment-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: color 0.3s;
  padding: 4px 8px;
  border-radius: 4px;
}

.like-btn.liked {
  color: #ff2442;
}

.like-btn:hover, .reply-btn:hover {
  color: #ff2442;
}

.delete-comment-btn:hover {
  color: #ff2442;
  background: #f0f0f0;
}

.comment-input-bar {
  padding: 16px 20px;
  border-top: 1px solid #f0f0f0;
  background: white;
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

.cancel-reply {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 8px;
  font-size: 12px;
  color: #666;
}

.cancel-reply button {
  background: none;
  border: none;
  color: #ff2442;
  cursor: pointer;
  font-size: 12px;
}

/* 自定义分享面板样式 */
.share-panel-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.share-panel-overlay {
  flex: 1;
  background: rgba(0, 0, 0, 0.5);
}

.share-panel {
  background: white;
  border-top-left-radius: 16px;
  border-top-right-radius: 16px;
  padding: 20px;
  animation: slideUp 0.3s ease-out;
}

.share-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.share-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.share-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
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
  .video-header {
    padding: 16px;
  }
  
  .header-tabs {
    gap: 24px;
  }
  
  .tab-btn {
    font-size: 14px;
    padding: 6px 12px;
  }
  
  .exit-button {
    top: 16px;
    left: 16px;
    width: 36px;
    height: 36px;
  }
  
  .video-overlay {
    padding: 16px;
  }
  
  .interaction-buttons {
    right: 12px;
    bottom: 120px;
    gap: 20px;
  }
  
  .button-icon {
    width: 44px;
    height: 44px;
  }
  
  .user-avatar img {
    width: 44px;
    height: 44px;
  }
}

@media (max-width: 480px) {
  .video-info {
    margin-bottom: 60px;
  }
  
  .video-description {
    font-size: 13px;
  }
  
  .music-name {
    max-width: 150px;
  }
  
  .header-tabs {
    gap: 16px;
  }
  
  .tab-btn {
    font-size: 13px;
    padding: 4px 8px;
  }
  
  .share-options {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>