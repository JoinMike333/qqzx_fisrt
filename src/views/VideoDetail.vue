<template>
  <div class="video-detail-page">
    <!-- 顶部返回栏 -->
    <div class="detail-header">
      <button class="back-btn" @click="$router.back()">
        <van-icon name="arrow-left" size="20" />
      </button>
      <h2>视频详情</h2>
    </div>

    <div class="video-detail-content">
      <!-- 视频播放器 -->
      <div class="video-player-section">
        <video 
          ref="videoRef"
          :src="videoData.videoUrl"
          :poster="videoData.coverUrl"
          controls
          class="video-player"
          @play="onVideoPlay"
          @pause="onVideoPause"
        ></video>
      </div>

      <!-- 视频信息 -->
      <div class="video-info-section">
        <div class="author-info">
          <div class="author-avatar" @click="goToUserProfile(videoData.author.id)">
            <img :src="videoData.author.avatar" :alt="videoData.author.name">
          </div>
          <div class="author-details">
            <h3 @click="goToUserProfile(videoData.author.id)" class="author-name">
              {{ videoData.author.name }}
            </h3>
            <p class="video-time">{{ videoData.uploadTime }}</p>
          </div>
          <button 
            :class="['follow-btn', { following: videoData.isFollowing }]"
            @click="toggleFollow"
          >
            {{ videoData.isFollowing ? '已关注' : '关注' }}
          </button>
        </div>

        <div class="video-description">
          <p>{{ videoData.description }}</p>
          <div class="video-tags">
            <span 
              v-for="tag in videoData.tags" 
              :key="tag" 
              class="tag"
              @click="searchTag(tag)"
            >
              {{ tag }}
            </span>
          </div>
        </div>

        <!-- 互动按钮 -->
        <div class="interaction-buttons">
          <div class="interaction-item" @click="toggleLike">
            <van-icon 
              :name="videoData.isLiked ? 'like' : 'like-o'" 
              size="24" 
              :color="videoData.isLiked ? '#ff2442' : '#666'" 
            />
            <span>{{ videoData.likes }}</span>
          </div>
          <div class="interaction-item" @click="showCommentSheet = true">
            <van-icon name="chat-o" size="24" />
            <span>{{ videoData.comments }}</span>
          </div>
          <div class="interaction-item" @click="toggleCollect">
            <van-icon 
              :name="videoData.isCollected ? 'star' : 'star-o'" 
              size="24" 
              :color="videoData.isCollected ? '#ff9500' : '#666'" 
            />
            <span>{{ videoData.collects }}</span>
          </div>
          <div class="interaction-item" @click="showShareSheet = true">
            <van-icon name="share-o" size="24" />
            <span>{{ videoData.shares }}</span>
          </div>
        </div>
      </div>

      <!-- 评论区域 -->
      <div class="comments-section">
        <div class="comments-header">
          <h3>评论 ({{ comments.length }})</h3>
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

    <!-- 评论输入框 -->
    <div class="comment-input-bar">
      <div class="input-wrapper">
        <input 
          v-model="newComment"
          type="text" 
          placeholder="说点什么..."
          @focus="showCommentInput = true"
        >
        <button class="send-btn" @click="addComment">发送</button>
      </div>
    </div>

    <!-- 评论动作面板 -->
    <van-action-sheet v-model:show="showCommentActionSheet" :actions="commentActions" />
    
    <!-- 分享动作面板 -->
    <van-action-sheet v-model:show="showShareSheet" title="分享到">
      <div class="share-options">
        <div class="share-option">
          <van-icon name="wechat" size="32" color="#07c160" />
          <span>微信</span>
        </div>
        <div class="share-option">
          <van-icon name="wechat-moments" size="32" color="#07c160" />
          <span>朋友圈</span>
        </div>
        <div class="share-option">
          <van-icon name="qq" size="32" color="#12b7f5" />
          <span>QQ</span>
        </div>
        <div class="share-option">
          <van-icon name="weibo" size="32" color="#e6162d" />
          <span>微博</span>
        </div>
        <div class="share-option">
          <van-icon name="link" size="32" color="#ff2442" />
          <span>复制链接</span>
        </div>
      </div>
    </van-action-sheet>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import type { Video, Comment, User } from '../types'

const route = useRoute()
const router = useRouter()

const videoRef = ref<HTMLVideoElement>()
const videoData = ref<Video>({} as Video)
const comments = ref<Comment[]>([])
const newComment = ref('')
const showCommentInput = ref(false)
const showCommentActionSheet = ref(false)
const showShareSheet = ref(false)
const selectedComment = ref<Comment | null>(null)

// 模拟视频数据
const mockVideo: Video = {
  id: '1',
  title: '秋冬穿搭分享',
  description: '分享几套最近很爱的秋冬穿搭，保暖又不失时尚感～希望大家喜欢！',
  videoUrl: 'https://example.com/video1.mp4',
  coverUrl: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
  author: {
    id: 'user1',
    name: '时尚博主小美',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    bio: '时尚穿搭博主 | 分享日常穿搭',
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
  tags: ['#穿搭', '#秋冬', '#时尚', '#ootd']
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
    content: '这套穿搭太好看了！求链接！',
    time: '1小时前',
    likes: 23,
    isLiked: false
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
    content: '颜色搭配很高级，学到了！',
    time: '45分钟前',
    likes: 15,
    isLiked: true
  }
]

const commentActions = [
  { name: '举报', color: '#ff4444' },
  { name: '复制评论', color: '#333' },
  { name: '取消', color: '#666' }
]

onMounted(() => {
  loadVideoData()
  loadComments()
})

const loadVideoData = () => {
  const videoId = route.params.id
  // 模拟API调用
  videoData.value = { ...mockVideo, id: videoId as string }
}

const loadComments = () => {
  comments.value = mockComments
}

const onVideoPlay = () => {
  console.log('视频开始播放')
}

const onVideoPause = () => {
  console.log('视频暂停')
}

const toggleLike = () => {
  videoData.value.isLiked = !videoData.value.isLiked
  videoData.value.likes += videoData.value.isLiked ? 1 : -1
  showToast(videoData.value.isLiked ? '点赞成功' : '取消点赞')
}

const toggleCollect = () => {
  videoData.value.isCollected = !videoData.value.isCollected
  videoData.value.collects += videoData.value.isCollected ? 1 : -1
  showToast(videoData.value.isCollected ? '收藏成功' : '取消收藏')
}

const toggleFollow = () => {
  videoData.value.isFollowing = !videoData.value.isFollowing
  showToast(videoData.value.isFollowing ? '关注成功' : '取消关注')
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

  comments.value.unshift(newCommentObj)
  videoData.value.comments += 1
  newComment.value = ''
  showCommentInput.value = false
  showToast('评论成功')
}

const toggleCommentLike = (comment: Comment) => {
  comment.isLiked = !comment.isLiked
  comment.likes += comment.isLiked ? 1 : -1
}

const showReplyInput = (comment: Comment) => {
  newComment.value = `@${comment.user.name} `
  showCommentInput.value = true
}

const showCommentActions = (comment: Comment) => {
  selectedComment.value = comment
  showCommentActionSheet.value = true
}

const goToUserProfile = (userId: string) => {
  router.push(`/user/${userId}`)
}

const searchTag = (tag: string) => {
  showToast(`搜索标签: ${tag}`)
  // 实际项目中这里可以跳转到搜索页面
}
</script>

<style scoped>
.video-detail-page {
  min-height: 100vh;
  background: white;
}

.detail-header {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background: white;
  position: sticky;
  top: 0;
  z-index: 100;
}

.back-btn {
  background: none;
  border: none;
  padding: 8px;
  margin-right: 16px;
  cursor: pointer;
  border-radius: 50%;
  transition: background 0.3s;
}

.back-btn:hover {
  background: #f5f5f5;
}

.detail-header h2 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.video-detail-content {
  padding-bottom: 80px;
}

.video-player-section {
  background: black;
}

.video-player {
  width: 100%;
  height: 400px;
  object-fit: contain;
  background: black;
}

.video-info-section {
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.author-avatar {
  cursor: pointer;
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

.video-time {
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

.video-description {
  margin-bottom: 20px;
}

.video-description p {
  margin: 0 0 12px 0;
  line-height: 1.6;
  color: #333;
}

.video-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  color: #ff2442;
  font-size: 12px;
  cursor: pointer;
  transition: opacity 0.3s;
}

.tag:hover {
  opacity: 0.8;
}

.interaction-buttons {
  display: flex;
  gap: 32px;
  justify-content: space-around;
}

.interaction-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  transition: transform 0.2s;
}

.interaction-item:hover {
  transform: scale(1.1);
}

.interaction-item span {
  font-size: 12px;
  color: #666;
}

.comments-section {
  padding: 20px;
}

.comments-header {
  margin-bottom: 20px;
}

.comments-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.comment-item {
  display: flex;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #f8f8f8;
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

.comment-input-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  border-top: 1px solid #f0f0f0;
  padding: 12px 16px;
}

.input-wrapper {
  display: flex;
  gap: 12px;
  align-items: center;
}

.input-wrapper input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid #e8e8e8;
  border-radius: 20px;
  outline: none;
  font-size: 14px;
}

.input-wrapper input:focus {
  border-color: #ff2442;
}

.send-btn {
  padding: 10px 20px;
  background: #ff2442;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s;
}

.send-btn:hover {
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
}

.share-option:hover {
  transform: scale(1.1);
}

.share-option span {
  font-size: 12px;
  color: #666;
}
</style>