<template>
  <div class="discover-page">
    <div class="page-header">
      <h2>发现</h2>
      <p>探索更多精彩内容</p>
    </div>
    
    <!-- 短视频推荐区域 -->
    <div class="short-video-section">
      <div class="section-header">
        <h3>🔥 热门短视频</h3>
        <router-link to="/short-video" class="view-all-btn">
          刷更多 <van-icon name="play-circle-o" />
        </router-link>
      </div>
      <div class="video-preview-grid">
        <div 
          v-for="video in trendingVideos" 
          :key="video.id"
          class="video-preview"
          @click="goToShortVideo"
        >
          <img :src="video.coverUrl" :alt="video.title">
          <div class="video-overlay">
            <span class="play-count">▶️ {{ formatNumber(video.playCount) }}</span>
            <span class="video-duration">{{ formatDuration(video.duration) }}</span>
          </div>
          <div class="video-info">
            <p class="video-title">{{ video.title }}</p>
            <div class="video-author">
              <img :src="video.author.avatar" :alt="video.author.name">
              <span>@{{ video.author.name }}</span>
            </div>
            <div class="video-stats">
              <span>❤️ {{ formatNumber(video.likes) }}</span>
              <span>💬 {{ formatNumber(video.comments) }}</span>
            </div>
          </div>
          <div class="trending-badge">热门</div>
        </div>
      </div>
    </div>

    <!-- 发现页内容 -->
    <div class="discover-content">
      <div class="banner-section">
        <div class="banner">
          <h3>热门话题</h3>
          <div class="topic-tags">
            <span 
              v-for="topic in hotTopics" 
              :key="topic.id"
              class="topic-tag"
              @click="searchTopic(topic.name)"
            >
              {{ topic.name }}
              <span class="topic-count">{{ topic.count }}w</span>
            </span>
          </div>
        </div>
      </div>

      <div class="featured-notes">
        <h3>精选笔记</h3>
        <div class="notes-grid">
          <div 
            v-for="note in featuredNotes" 
            :key="note.id"
            class="featured-note"
            @click="viewNote(note)"
          >
            <img :src="note.image" :alt="note.title">
            <div class="note-info">
              <h4>{{ note.title }}</h4>
              <p>{{ note.description }}</p>
              <div class="note-meta">
                <div class="author-info">
                  <img :src="note.author.avatar" :alt="note.author.name">
                  <span>{{ note.author.name }}</span>
                </div>
                <div class="note-stats">
                  <span>❤️ {{ formatNumber(note.likes) }}</span>
                  <span>💬 {{ formatNumber(note.comments) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 推荐用户 -->
      <div class="recommend-users-section">
        <h3>推荐关注</h3>
        <div class="users-grid">
          <div 
            v-for="user in recommendedUsers" 
            :key="user.id"
            class="user-card"
          >
            <div class="user-header">
              <img :src="user.avatar" :alt="user.name" class="user-avatar">
              <div class="user-info">
                <h4>{{ user.name }}</h4>
                <p>{{ user.bio }}</p>
              </div>
              <button 
                :class="['follow-btn', { following: user.isFollowing }]"
                @click="toggleUserFollow(user)"
              >
                {{ user.isFollowing ? '已关注' : '关注' }}
              </button>
            </div>
            <div class="user-stats">
              <div class="stat">
                <strong>{{ formatNumber(user.followers) }}</strong>
                <span>粉丝</span>
              </div>
              <div class="stat">
                <strong>{{ formatNumber(user.likes) }}</strong>
                <span>获赞</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import type { ShortVideo, Note, User } from '../types'

const router = useRouter()

const trendingVideos = ref<ShortVideo[]>([])
const featuredNotes = ref<Note[]>([])
const recommendedUsers = ref<User[]>([])
const hotTopics = ref([
  { id: 1, name: '#旅行攻略', count: 125 },
  { id: 2, name: '#美食探店', count: 98 },
  { id: 3, name: '#穿搭分享', count: 87 },
  { id: 4, name: '#美妆教程', count: 76 },
  { id: 5, name: '#健身打卡', count: 65 },
  { id: 6, name: '#家居生活', count: 54 }
])

// 模拟热门短视频数据
const mockTrendingVideos: ShortVideo[] = [
  {
    id: 'trend1',
    title: '周末去哪玩？这些地方太出片了！',
    description: '分享几个周末拍照打卡的好地方',
    videoUrl: 'https://example.com/trend1.mp4',
    coverUrl: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    author: {
      id: 'user5',
      name: '拍照达人',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
      bio: '分享拍照技巧',
      followers: 5678,
      following: 123,
      likes: 23456,
      isFollowing: false
    },
    likes: 3456,
    comments: 234,
    shares: 123,
    collects: 456,
    isLiked: false,
    isCollected: false,
    isFollowing: false,
    uploadTime: '5小时前',
    duration: 32,
    music: {
      name: '周末愉快',
      author: '陈奕迅',
      cover: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg'
    },
    tags: ['#周末去哪', '#拍照', '#打卡'],
    playCount: 45678
  },
  {
    id: 'trend2',
    title: '新手化妆避雷指南',
    description: '这些化妆误区你中招了吗？',
    videoUrl: 'https://example.com/trend2.mp4',
    coverUrl: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
    author: {
      id: 'user6',
      name: '美妆师',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
      bio: '专业美妆师',
      followers: 12345,
      following: 67,
      likes: 56789,
      isFollowing: false
    },
    likes: 2789,
    comments: 456,
    shares: 234,
    collects: 567,
    isLiked: true,
    isCollected: false,
    isFollowing: false,
    uploadTime: '3小时前',
    duration: 28,
    music: {
      name: '美丽人生',
      author: '蔡依林',
      cover: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg'
    },
    tags: ['#美妆', '#化妆教程', '#避雷'],
    playCount: 34567
  },
  {
    id: 'trend3',
    title: '健身小白入门训练',
    description: '零基础也能开始的健身计划',
    videoUrl: 'https://example.com/trend3.mp4',
    coverUrl: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
    author: {
      id: 'user7',
      name: '健身教练',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
      bio: '专业健身教练',
      followers: 8901,
      following: 45,
      likes: 34567,
      isFollowing: false
    },
    likes: 1890,
    comments: 345,
    shares: 178,
    collects: 234,
    isLiked: false,
    isCollected: true,
    isFollowing: false,
    uploadTime: '6小时前',
    duration: 35,
    music: {
      name: '运动进行曲',
      author: '健身音乐',
      cover: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png'
    },
    tags: ['#健身', '#新手', '#训练'],
    playCount: 23456
  }
]

// 模拟精选笔记数据
const mockFeaturedNotes: Note[] = [
  {
    id: 'feature1',
    title: '云南旅行全攻略 | 7天6晚深度游',
    description: '超详细的云南旅行攻略，包含大理、丽江、香格里拉',
    image: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    likes: 3456,
    comments: 234,
    isLiked: false,
    author: {
      id: 'user8',
      name: '旅行家',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
      bio: '环球旅行者',
      followers: 23456,
      following: 123,
      likes: 123456,
      isFollowing: false
    },
    tags: ['#云南', '#旅行', '#攻略']
  },
  {
    id: 'feature2',
    title: '家居改造 | 小户型变大空间的秘密',
    description: '分享我的家居改造经验，小户型也能住出大空间',
    image: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
    likes: 2345,
    comments: 178,
    isLiked: true,
    author: {
      id: 'user9',
      name: '家居设计师',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
      bio: '室内设计师',
      followers: 15678,
      following: 89,
      likes: 87654,
      isFollowing: false
    },
    tags: ['#家居', '#改造', '#设计']
  },
  {
    id: 'feature3',
    title: '美食探店 | 隐藏在市中心的宝藏餐厅',
    description: '发现一家环境优雅、菜品精致的餐厅',
    image: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
    likes: 1890,
    comments: 156,
    isLiked: false,
    author: {
      id: 'user10',
      name: '美食侦探',
      avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
      bio: '美食探店博主',
      followers: 12345,
      following: 67,
      likes: 56789,
      isFollowing: false
    },
    tags: ['#美食', '#探店', '#餐厅']
  }
]

// 模拟推荐用户数据
const mockRecommendedUsers: User[] = [
  {
    id: 'rec1',
    name: '摄影大师',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    bio: '分享摄影技巧和作品',
    followers: 12345,
    following: 234,
    likes: 56789,
    isFollowing: false
  },
  {
    id: 'rec2',
    name: '美食博主',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
    bio: '每天分享美食探店',
    followers: 23456,
    following: 123,
    likes: 98765,
    isFollowing: false
  },
  {
    id: 'rec3',
    name: '健身达人',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
    bio: '科学健身，健康生活',
    followers: 15678,
    following: 89,
    likes: 45678,
    isFollowing: false
  }
]

onMounted(() => {
  loadDiscoverData()
})

const loadDiscoverData = () => {
  // 模拟加载数据
  setTimeout(() => {
    trendingVideos.value = mockTrendingVideos
    featuredNotes.value = mockFeaturedNotes
    recommendedUsers.value = mockRecommendedUsers
  }, 800)
}

const goToShortVideo = () => {
  router.push('/short-video')
}

const viewNote = (note: Note) => {
  router.push(`/note/${note.id}`)
}

const searchTopic = (topic: string) => {
  showToast(`搜索话题: ${topic}`)
}

const toggleUserFollow = (user: User) => {
  user.isFollowing = !user.isFollowing
  showToast(user.isFollowing ? '关注成功' : '取消关注')
}

const formatNumber = (num: number) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.discover-page {
  min-height: 600px;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
  padding: 30px 0;
  background: linear-gradient(135deg, #ff6b6b, #ff2442);
  color: white;
  border-radius: 12px;
}

.page-header h2 {
  font-size: 32px;
  margin-bottom: 8px;
}

.page-header p {
  font-size: 16px;
  opacity: 0.9;
}

/* 短视频推荐区域样式 */
.short-video-section {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  margin: 0;
  font-size: 20px;
  color: #333;
  font-weight: 600;
}

.view-all-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #ff2442;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: opacity 0.3s;
}

.view-all-btn:hover {
  opacity: 0.8;
}

.video-preview-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.video-preview {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #000;
}

.video-preview:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.video-preview img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.video-preview:hover img {
  transform: scale(1.05);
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
    rgba(0, 0, 0, 0.6) 100%
  );
  padding: 12px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.play-count, .video-duration {
  color: white;
  font-size: 11px;
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
}

.video-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
}

.video-title {
  margin: 0 0 8px 0;
  color: white;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.video-author {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.video-author img {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
}

.video-author span {
  color: rgba(255, 255, 255, 0.9);
  font-size: 11px;
}

.video-stats {
  display: flex;
  align-items: center;
  gap: 12px;
}

.video-stats span {
  color: rgba(255, 255, 255, 0.8);
  font-size: 11px;
}

.trending-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  background: linear-gradient(135deg, #ff6b6b, #ff2442);
  color: white;
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 10px;
  font-weight: 600;
}

/* 发现页内容样式 */
.discover-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.banner-section {
  margin-bottom: 40px;
}

.banner {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.banner h3 {
  margin-bottom: 20px;
  color: #333;
  font-size: 20px;
}

.topic-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.topic-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
}

.topic-tag:hover {
  background: #ff2442;
  color: white;
  border-color: #ff2442;
  transform: translateY(-2px);
}

.topic-count {
  font-size: 12px;
  opacity: 0.7;
}

.featured-notes h3 {
  margin-bottom: 20px;
  color: #333;
  font-size: 20px;
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.featured-note {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s;
  cursor: pointer;
}

.featured-note:hover {
  transform: translateY(-4px);
}

.featured-note img {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

.note-info {
  padding: 16px;
}

.note-info h4 {
  margin-bottom: 8px;
  font-size: 16px;
  line-height: 1.4;
}

.note-info p {
  color: #666;
  font-size: 14px;
  line-height: 1.5;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.note-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.author-info img {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
}

.author-info span {
  font-size: 12px;
  color: #666;
}

.note-stats {
  display: flex;
  gap: 12px;
}

.note-stats span {
  font-size: 12px;
  color: #999;
}

/* 推荐用户样式 */
.recommend-users-section {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.recommend-users-section h3 {
  margin-bottom: 20px;
  color: #333;
  font-size: 20px;
}

.users-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.user-card {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 20px;
  transition: transform 0.3s;
}

.user-card:hover {
  transform: translateY(-2px);
}

.user-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
}

.user-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.user-info {
  flex: 1;
}

.user-info h4 {
  margin: 0 0 4px 0;
  font-size: 16px;
  color: #333;
}

.user-info p {
  margin: 0;
  color: #666;
  font-size: 13px;
  line-height: 1.4;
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
  white-space: nowrap;
}

.follow-btn.following {
  background: #f0f0f0;
  color: #666;
}

.user-stats {
  display: flex;
  gap: 20px;
}

.stat {
  text-align: center;
}

.stat strong {
  display: block;
  font-size: 16px;
  color: #333;
  margin-bottom: 2px;
}

.stat span {
  font-size: 12px;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    padding: 24px 0;
    margin-bottom: 24px;
  }
  
  .page-header h2 {
    font-size: 24px;
  }
  
  .video-preview-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .notes-grid {
    grid-template-columns: 1fr;
  }
  
  .users-grid {
    grid-template-columns: 1fr;
  }
  
  .short-video-section,
  .banner,
  .recommend-users-section {
    padding: 20px;
  }
}

@media (max-width: 480px) {
  .video-preview-grid {
    grid-template-columns: 1fr;
  }
  
  .video-preview img {
    height: 180px;
  }
  
  .topic-tags {
    gap: 8px;
  }
  
  .topic-tag {
    padding: 8px 12px;
    font-size: 13px;
  }
  
  .user-header {
    flex-direction: column;
    text-align: center;
  }
  
  .user-info {
    text-align: center;
  }
}
</style>