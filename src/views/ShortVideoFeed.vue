<template>
  <div 
    class="short-video-feed"
    @touchstart="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="onTouchEnd"
    @wheel="onWheel"
  >
    <!-- 短视频滑动容器 -->
    <div 
      ref="swipeContainer"
      class="video-swipe-container"
      :style="{ transform: `translateY(${currentIndex * -100}vh)` }"
    >
      <div 
        class="video-slide"
        v-for="(video, index) in visibleVideos"
        :key="video.id"
      >
        <ShortVideoPlayer
          :video-data="video"
          :auto-play="index === currentIndex"
          :active-tab="activeTab"
          @like="handleLike"
          @collect="handleCollect"
          @follow="handleFollow"
          @exit="handleExit"
          @tab-change="handleTabChange"
          ref="videoPlayers"
        />
      </div>
    </div>

    <!-- 加载状态 -->
    <div class="loading-indicator" v-if="loading && videos.length === 0">
      <van-loading size="24px" color="#ff2442">加载中...</van-loading>
    </div>

    <!-- 滑动提示 -->
    <div class="swipe-hint" v-show="showSwipeHint">
      <div class="swipe-hint-content">
        <van-icon name="arrow-up" size="24" color="white" />
        <van-icon name="arrow-down" size="24" color="white" />
        <span>上下滑动切换视频</span>
      </div>
    </div>

    <!-- 滑动进度指示器 -->
    <div class="swipe-progress" v-show="isSwiping">
      <div class="progress-bar">
        <div 
          class="progress-fill" 
          :style="{ height: `${swipeProgress}%` }"
        ></div>
      </div>
      <div class="progress-text">
        {{ Math.round(swipeProgress) }}%
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import ShortVideoPlayer from '../components/ShortVideoPlayer.vue'
import type { ShortVideo } from '../types'

const route = useRoute()
const router = useRouter()

const swipeContainer = ref<HTMLElement>()
const videoPlayers = ref<InstanceType<typeof ShortVideoPlayer>[]>([])
const videos = ref<ShortVideo[]>([])
const currentIndex = ref(0)
const activeTab = ref('forYou')
const loading = ref(false)
const showSwipeHint = ref(true)

// 滑动相关状态
const isSwiping = ref(false)
const startY = ref(0)
const currentY = ref(0)
const swipeProgress = ref(0)

// 计算可见视频
const visibleVideos = computed(() => {
  return videos.value
})

// 模拟短视频数据
const mockShortVideos: ShortVideo[] = [
  {
    id: 'video1',
    title: '秋冬穿搭分享',
    description: '分享几套最近很爱的秋冬穿搭，保暖又不失时尚感～',
    videoUrl: 'https://stream7.iqilu.com/10339/upload_transcode/202002/09/20200209105011F0zPoYzHry.mp4',
    coverUrl: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    author: {
      id: 'user1',
      name: '时尚博主小美',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
      bio: '时尚穿搭博主',
      followers: 12456,
      following: 234,
      likes: 45678,
      isFollowing: false
    },
    likes: 1243,
    comments: 89,
    shares: 45,
    collects: 234,
    isLiked: false,
    isCollected: false,
    isFollowing: false,
    uploadTime: '2小时前',
    duration: 30,
    music: {
      name: '秋天的童话',
      author: '周杰伦',
      cover: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg'
    },
    tags: ['#秋冬穿搭', '#时尚', '#ootd'],
    playCount: 12345
  },
  {
    id: 'video2',
    title: '美食探店',
    description: '发现一家超好吃的火锅店，强烈推荐！',
    videoUrl: 'https://sf1-cdn-tos.huoshanstatic.com/obj/media-fe/xgplayer_doc_video/mp4/xgplayer-demo-360p.mp4',
    coverUrl: 'http://e.hiphotos.baidu.com/image/pic/item/a1ec08fa513d2697e542494057fbb2fb4316d81e.jpg',
    author: {
      id: 'user2',
      name: '美食探索家',
      avatar: 'http://e.hiphotos.baidu.com/image/pic/item/a1ec08fa513d2697e542494057fbb2fb4316d81e.jpg',
      bio: '美食探店博主',
      followers: 8901,
      following: 45,
      likes: 67890,
      isFollowing: false
    },
    likes: 856,
    comments: 67,
    shares: 23,
    collects: 145,
    isLiked: false,
    isCollected: false,
    isFollowing: false,
    uploadTime: '3小时前',
    duration: 25,
    music: {
      name: '美味人生',
      author: '林俊杰',
      cover: 'http://e.hiphotos.baidu.com/image/pic/item/a1ec08fa513d2697e542494057fbb2fb4316d81e.jpg'
    },
    tags: ['#美食探店', '#火锅', '#美食'],
    playCount: 8923
  }
]

onMounted(() => {
  loadVideos()
  setupEventListeners()
  
  // 5秒后隐藏滑动提示
  setTimeout(() => {
    showSwipeHint.value = false
  }, 5000)
})

onUnmounted(() => {
  removeEventListeners()
})

const loadVideos = () => {
  loading.value = true
  // 模拟API调用
  setTimeout(() => {
    // 生成更多视频数据
    const generatedVideos = Array.from({ length: 8 }, (_, index) => {
      const baseVideo = mockShortVideos[index % mockShortVideos.length]
      return {
        ...baseVideo,
        id: `video${index + 1}`,
        likes: baseVideo.likes + Math.floor(Math.random() * 1000),
        comments: baseVideo.comments + Math.floor(Math.random() * 100),
        playCount: baseVideo.playCount + Math.floor(Math.random() * 10000)
      }
    })
    
    videos.value = generatedVideos
    loading.value = false
    
    // 初始播放第一个视频
    nextTick(() => {
      if (videoPlayers.value[0]) {
        videoPlayers.value[0].playVideo()
      }
    })
  }, 1000)
}

const loadMoreVideos = () => {
  if (loading.value) return
  
  loading.value = true
  // 模拟加载更多
  setTimeout(() => {
    const newVideos = Array.from({ length: 4 }, (_, index) => {
      const baseVideo = mockShortVideos[index % mockShortVideos.length]
      return {
        ...baseVideo,
        id: `video${videos.value.length + index + 1}`,
        likes: baseVideo.likes + Math.floor(Math.random() * 1000),
        comments: baseVideo.comments + Math.floor(Math.random() * 100),
        playCount: baseVideo.playCount + Math.floor(Math.random() * 10000)
      }
    })
    
    videos.value.push(...newVideos)
    loading.value = false
  }, 1500)
}

const handleTabChange = (tabId: string) => {
  activeTab.value = tabId
  // 可以在这里处理标签切换的逻辑，比如重新加载对应标签的视频
  console.log('切换到标签:', tabId)
}

const setupEventListeners = () => {
  window.addEventListener('keydown', handleKeyDown)
}

const removeEventListeners = () => {
  window.removeEventListener('keydown', handleKeyDown)
}

const handleKeyDown = (event: KeyboardEvent) => {
  switch (event.key) {
    case 'ArrowUp':
      event.preventDefault()
      swipeToPrev()
      break
    case 'ArrowDown':
      event.preventDefault()
      swipeToNext()
      break
    case ' ':
      event.preventDefault()
      toggleCurrentVideoPlay()
      break
    case 'Escape':
      event.preventDefault()
      handleExit()
      break
  }
}

const onTouchStart = (event: TouchEvent) => {
  isSwiping.value = true
  startY.value = event.touches[0].clientY
  currentY.value = startY.value
}

const onTouchMove = (event: TouchEvent) => {
  if (!isSwiping.value) return
  
  currentY.value = event.touches[0].clientY
  const diffY = currentY.value - startY.value
  const windowHeight = window.innerHeight
  
  // 计算滑动进度
  swipeProgress.value = Math.min(100, Math.max(0, 50 - (diffY / windowHeight) * 100))
  
  // 实时更新容器位置
  if (swipeContainer.value) {
    const translateY = currentIndex.value * -100 + (diffY / windowHeight) * 100
    swipeContainer.value.style.transform = `translateY(${translateY}vh)`
    swipeContainer.value.style.transition = 'none'
  }
}

const onTouchEnd = (event: TouchEvent) => {
  if (!isSwiping.value) return
  
  const endY = event.changedTouches[0].clientY
  const diffY = endY - startY.value
  const windowHeight = window.innerHeight
  const threshold = windowHeight * 0.15 // 15% 阈值
  
  if (Math.abs(diffY) > threshold) {
    if (diffY > 0) {
      // 向下滑动，上一个视频
      swipeToPrev()
    } else {
      // 向上滑动，下一个视频
      swipeToNext()
    }
  } else {
    // 回到当前位置
    goToVideo(currentIndex.value)
  }
  
  isSwiping.value = false
  swipeProgress.value = 0
}

const onWheel = (event: WheelEvent) => {
  event.preventDefault()
  
  if (event.deltaY > 0) {
    // 向下滚动，下一个视频
    swipeToNext()
  } else {
    // 向上滚动，上一个视频
    swipeToPrev()
  }
}

const swipeToPrev = () => {
  if (currentIndex.value <= 0) {
    showToast('已经是第一个视频了')
    goToVideo(0)
    return
  }
  
  goToVideo(currentIndex.value - 1)
}

const swipeToNext = () => {
  if (currentIndex.value >= videos.value.length - 1) {
    showToast('已经是最后一个视频了')
    goToVideo(videos.value.length - 1)
    return
  }
  
  goToVideo(currentIndex.value + 1)
}

const goToVideo = (index: number) => {
  // 暂停当前视频并关闭面板
  if (videoPlayers.value[currentIndex.value]) {
    videoPlayers.value[currentIndex.value].pauseVideo()
    // 强制关闭当前视频的评论和分享面板
    videoPlayers.value[currentIndex.value].showCommentSheet = false
    videoPlayers.value[currentIndex.value].showShareSheet = false
  }
  
  const oldIndex = currentIndex.value
  currentIndex.value = index
  
  // 播放新视频
  nextTick(() => {
    if (videoPlayers.value[currentIndex.value]) {
      videoPlayers.value[currentIndex.value].playVideo()
    }
    
    // 恢复容器位置
    if (swipeContainer.value) {
      swipeContainer.value.style.transform = `translateY(${currentIndex.value * -100}vh)`
      swipeContainer.value.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
    }
    
    // 检查是否需要预加载更多视频
    if (currentIndex.value >= videos.value.length - 3) {
      loadMoreVideos()
    }
  })
  
  console.log(`Switched from video ${oldIndex + 1} to video ${index + 1}`)
}

const toggleCurrentVideoPlay = () => {
  if (!videoPlayers.value[currentIndex.value]) return
  
  if (videoPlayers.value[currentIndex.value].isPlaying) {
    videoPlayers.value[currentIndex.value].pauseVideo()
  } else {
    videoPlayers.value[currentIndex.value].playVideo()
  }
}

// 退出功能
const handleExit = () => {
  router.back()
}

const handleLike = (videoId: string, liked: boolean) => {
  const video = videos.value.find(v => v.id === videoId)
  if (video) {
    video.isLiked = liked
    video.likes += liked ? 1 : -1
  }
}

const handleCollect = (videoId: string, collected: boolean) => {
  const video = videos.value.find(v => v.id === videoId)
  if (video) {
    video.isCollected = collected
    video.collects += collected ? 1 : -1
  }
}

const handleFollow = (userId: string, following: boolean) => {
  videos.value.forEach(video => {
    if (video.author.id === userId) {
      video.author.isFollowing = following
      video.isFollowing = following
    }
  })
}
</script>

<style scoped>
.short-video-feed {
  position: relative;
  width: 100%;
  height: 100vh;
  background: #000;
  overflow: hidden;
  user-select: none;
}

/* 视频滑动容器 */
.video-swipe-container {
  height: 100vh;
  transition: transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.video-slide {
  height: 100vh;
  width: 100%;
}

/* 加载状态 */
.loading-indicator {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
  background: rgba(0, 0, 0, 0.7);
  padding: 20px 30px;
  border-radius: 20px;
  backdrop-filter: blur(10px);
}

/* 滑动提示 */
.swipe-hint {
  position: absolute;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 90;
  color: white;
  text-align: center;
  animation: fadeBounce 3s ease-in-out;
}

.swipe-hint-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  background: rgba(0, 0, 0, 0.7);
  padding: 16px 24px;
  border-radius: 24px;
  backdrop-filter: blur(10px);
}

.swipe-hint span {
  font-size: 14px;
}

@keyframes fadeBounce {
  0%, 100% {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
  20%, 80% {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

/* 滑动进度指示器 */
.swipe-progress {
  position: fixed;
  right: 30px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 90;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.progress-bar {
  width: 4px;
  height: 120px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
  overflow: hidden;
  position: relative;
}

.progress-fill {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ff2442;
  transition: height 0.1s ease;
}

.progress-text {
  color: white;
  font-size: 12px;
  font-weight: 600;
  background: rgba(0, 0, 0, 0.5);
  padding: 4px 8px;
  border-radius: 12px;
  backdrop-filter: blur(10px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .swipe-progress {
    right: 20px;
  }
  
  .progress-bar {
    height: 100px;
  }
}

@media (max-width: 480px) {
  .swipe-hint-content {
    padding: 12px 20px;
  }
  
  .swipe-hint span {
    font-size: 12px;
  }
}
</style>