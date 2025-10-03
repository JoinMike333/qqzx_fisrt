<template>
  <div class="video-container" @click="togglePlay">
    <video 
      ref="videoRef"
      :src="videoSrc"
      :poster="poster"
      loop
      preload="auto"
      playsinline
      webkit-playsinline
      class="video-player"
      @loadedmetadata="onVideoLoad"
    ></video>
    
    <!-- 播放按钮 -->
    <div v-show="!isPlaying" class="play-button">
      <van-icon name="play" size="40" color="white" />
    </div>
    
    <!-- 视频控制层 -->
    <div class="video-overlay">
      <!-- 右侧互动按钮 -->
      <div class="interaction-buttons">
        <div class="button-item" @click.stop="handleLike">
          <van-icon :name="isLiked ? 'like' : 'like-o'" size="30" :color="isLiked ? '#ff2442' : 'white'" />
          <span class="button-text">{{ likeCount }}</span>
        </div>
        
        <div class="button-item" @click.stop="handleComment">
          <van-icon name="chat-o" size="30" color="white" />
          <span class="button-text">{{ commentCount }}</span>
        </div>
        
        <div class="button-item" @click.stop="handleShare">
          <van-icon name="share-o" size="30" color="white" />
          <span class="button-text">分享</span>
        </div>
      </div>
      
      <!-- 底部视频信息 -->
      <div class="video-info">
        <div class="author-info">
          <van-image
            round
            width="40"
            height="40"
            :src="authorAvatar"
            class="author-avatar"
          />
          <span class="author-name">@{{ authorName }}</span>
          <van-button size="mini" color="linear-gradient(to right, #ff6034, #ee0a24)" class="follow-btn">
            {{ isFollowing ? '已关注' : '关注' }}
          </van-button>
        </div>
        <div class="video-description">{{ description }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { showToast } from 'vant'

const props = defineProps({
  videoSrc: String,
  poster: String,
  authorName: String,
  authorAvatar: String,
  description: String,
  initialLikeCount: Number,
  initialCommentCount: Number
})

const videoRef = ref(null)
const isPlaying = ref(false)
const isLiked = ref(false)
const isFollowing = ref(false)
const likeCount = ref(props.initialLikeCount || 0)
const commentCount = ref(props.initialCommentCount || 0)

const togglePlay = () => {
  if (!videoRef.value) return
  
  if (isPlaying.value) {
    videoRef.value.pause()
  } else {
    videoRef.value.play().catch(error => {
      console.error('Video play failed:', error)
    })
  }
  isPlaying.value = !isPlaying.value
}

const handleLike = () => {
  isLiked.value = !isLiked.value
  likeCount.value += isLiked.value ? 1 : -1
  showToast(isLiked.value ? '点赞成功' : '取消点赞')
}

const handleComment = () => {
  showToast('评论功能开发中')
}

const handleShare = () => {
  showToast('分享功能开发中')
}

const onVideoLoad = () => {
  console.log('Video metadata loaded')
}

// 自动播放处理
const observer = ref(null)

onMounted(() => {
  // 使用Intersection Observer实现自动播放
  if ('IntersectionObserver' in window) {
    observer.value = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && videoRef.value) {
          videoRef.value.play().then(() => {
            isPlaying.value = true
          }).catch(error => {
            console.log('Auto-play prevented:', error)
          })
        } else if (videoRef.value) {
          videoRef.value.pause()
          isPlaying.value = false
        }
      })
    }, {
      threshold: 0.8 // 80%可见时播放
    })
    
    if (videoRef.value) {
      observer.value.observe(videoRef.value)
    }
  }
})

onUnmounted(() => {
  if (observer.value && videoRef.value) {
    observer.value.unobserve(videoRef.value)
  }
})
</script>

<style scoped>
.video-container {
  position: relative;
  width: 100%;
  height: 100vh;
  background: black;
  overflow: hidden;
}

.video-player {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.play-button {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
}

.video-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 3;
  background: linear-gradient(transparent, rgba(0,0,0,0.5));
  padding: 20px;
  color: white;
}

.interaction-buttons {
  position: absolute;
  right: 15px;
  bottom: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 25px;
}

.button-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.button-text {
  font-size: 12px;
  color: white;
}

.video-info {
  margin-bottom: 60px; /* 为底部导航留出空间 */
}

.author-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.author-name {
  font-size: 14px;
  font-weight: bold;
}

.follow-btn {
  font-size: 12px;
  height: 24px;
  line-height: 22px;
}

.video-description {
  font-size: 13px;
  line-height: 1.4;
  max-height: 42px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
</style>