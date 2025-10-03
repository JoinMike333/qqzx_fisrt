<template>
  <div class="home-page">
    <!-- 内容筛选器 -->
    <div class="content-filter">
      <button 
        v-for="tab in tabs" 
        :key="tab.id"
        :class="['filter-tab', { active: activeTab === tab.id }]"
        @click="changeTab(tab.id)"
      >
        {{ tab.name }}
      </button>
    </div>

    <!-- 短视频推荐区域 -->
    <div class="short-video-section">
      <div class="section-header">
        <h3>🎬 短视频推荐</h3>
        <router-link to="/short-video" class="view-all-btn">
          查看全部 <van-icon name="arrow" />
        </router-link>
      </div>
      <div class="video-preview-grid">
        <div 
          v-for="video in shortVideos.slice(0, 3)" 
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
            <div class="video-stats">
              <span>❤️ {{ formatNumber(video.likes) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 笔记网格布局 -->
    <div class="notes-grid">
      <div 
        v-for="note in filteredNotes" 
        :key="note.id"
        class="note-card"
        @click="viewNote(note)"
      >
        <div class="note-image">
          <img :src="note.images[0]" :alt="note.title">
          <div class="note-stats">
            <span class="stat-item">❤️ {{ note.likes }}</span>
            <span class="stat-item">💬 {{ note.comments }}</span>
          </div>
          <div class="note-tags">
            <span 
              v-for="tag in note.tags.slice(0, 2)" 
              :key="tag"
              class="tag"
              @click.stop="searchTag(tag)"
            >
              {{ tag }}
            </span>
          </div>
        </div>
        <div class="note-content">
          <h3 class="note-title">{{ note.title }}</h3>
          <p class="note-desc">{{ note.content }}</p>
          <div class="note-author" @click.stop="goToUserProfile(note.author.id)">
            <img :src="note.author.avatar" :alt="note.author.name" class="author-avatar">
            <span class="author-name">{{ note.author.name }}</span>
          </div>
          <div class="note-actions">
            <button 
              :class="['action-btn', { liked: note.isLiked }]"
              @click.stop="toggleNoteLike(note)"
            >
              <van-icon :name="note.isLiked ? 'like' : 'like-o'" size="16" />
              {{ note.likes }}
            </button>
            <button class="action-btn" @click.stop="showNoteComment(note)">
              <van-icon name="chat-o" size="16" />
              {{ note.comments }}
            </button>
            <button class="action-btn" @click.stop="shareNote(note)">
              <van-icon name="share-o" size="16" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 加载更多 -->
    <div class="load-more" v-if="hasMore">
      <button class="load-more-btn" @click="loadMore" :disabled="loading">
        {{ loading ? '加载中...' : '加载更多' }}
      </button>
    </div>

    <!-- 空状态 -->
    <div class="empty-state" v-if="filteredNotes.length === 0 && !loading">
      <div class="empty-icon">📝</div>
      <h3>暂无内容</h3>
      <p>暂时没有找到相关笔记</p>
    </div>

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
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import type { Note, User, ShortVideo } from '../types'

const router = useRouter()

const activeTab = ref('recommend')
const notes = ref<Note[]>([])
const shortVideos = ref<ShortVideo[]>([])
const loading = ref(false)
const hasMore = ref(true)
const currentPage = ref(1)
const showShareSheet = ref(false)
const selectedNote = ref<Note | null>(null)

const tabs = [
  { id: 'recommend', name: '推荐' },
  { id: 'fashion', name: '穿搭' },
  { id: 'food', name: '美食' },
  { id: 'travel', name: '旅行' },
  { id: 'beauty', name: '美妆' },
  { id: 'fitness', name: '健身' }
]

// 模拟用户数据
const mockUsers: User[] = [
  {
    id: 'user1',
    name: '时尚博主小美',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    bio: '时尚穿搭博主 | 分享日常穿搭',
    followers: 12456,
    following: 234,
    likes: 45678,
    isFollowing: false,
    ipLocation:'上海'
  },
  {
    id: 'user2',
    name: '美食探索家',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
    bio: '美食探店博主 | 分享美味生活',
    followers: 8901,
    following: 123,
    likes: 23456,
    isFollowing: false,
    ipLocation:'杭州'
  },
  {
    id: 'user3',
    name: '旅行达人',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
    bio: '旅行博主 | 分享旅途风景',
    followers: 15678,
    following: 89,
    likes: 56789,
    isFollowing: false,
    ipLocation:'北京'
  },
  {
    id: 'user4',
    name: '美妆博主',
    avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    bio: '美妆达人 | 分享化妆技巧',
    followers: 23456,
    following: 156,
    likes: 78901,
    isFollowing: false,
    ipLocation:'广州'
  }
]

// 创建安全的获取用户函数
const getMockUser = (index: number): User => {
  if (index >= 0 && index < mockUsers.length) {
    return mockUsers[index]!
  }
  // 返回默认用户作为后备
  return mockUsers[0]!
}

// 模拟短视频数据
const mockShortVideos: ShortVideo[] = [
  {
    id: 'video1',
    title: '秋冬穿搭分享',
    description: '分享几套最近很爱的秋冬穿搭，保暖又不失时尚感～',
    videoUrl: 'https://example.com/video1.mp4',
    coverUrl: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    author: getMockUser(0), // 使用安全的获取方式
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
    title: '美食探店vlog',
    description: '发现一家超有格调的咖啡馆，手冲咖啡太棒了！',
    videoUrl: 'https://example.com/video2.mp4',
    coverUrl: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
    author: getMockUser(1), // 使用安全的获取方式
    likes: 856,
    comments: 45,
    shares: 23,
    collects: 123,
    isLiked: true,
    isCollected: false,
    isFollowing: false,
    uploadTime: '4小时前',
    duration: 25,
    music: {
      name: '阳光午后',
      author: '林俊杰',
      cover: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg'
    },
    tags: ['#美食探店', '#咖啡', '#vlog'],
    playCount: 8765
  },
  {
    id: 'video3',
    title: '旅行风景记录',
    description: '云南的风景真的太美了，随手一拍都是大片！',
    videoUrl: 'https://example.com/video3.mp4',
    coverUrl: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
    author: getMockUser(2), // 使用安全的获取方式
    likes: 2107,
    comments: 156,
    shares: 89,
    collects: 345,
    isLiked: false,
    isCollected: true,
    isFollowing: false,
    uploadTime: '1天前',
    duration: 35,
    music: {
      name: '远方的风景',
      author: '许巍',
      cover: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png'
    },
    tags: ['#旅行', '#风景', '#云南'],
    playCount: 23456
  },
  {
    id: 'video4',
    title: '健身日常打卡',
    description: '今天也是努力健身的一天，坚持就是胜利！',
    videoUrl: 'https://example.com/video4.mp4',
    coverUrl: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    author: getMockUser(3), // 使用安全的获取方式
    likes: 893,
    comments: 67,
    shares: 34,
    collects: 178,
    isLiked: false,
    isCollected: false,
    isFollowing: false,
    uploadTime: '3小时前',
    duration: 28,
    music: {
      name: '力量训练',
      author: '健身音乐',
      cover: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg'
    },
    tags: ['#健身', '#打卡', '#运动'],
    playCount: 5678
  }
]

// 模拟笔记数据
const mockNotes: Note[] = [
  {
    id: '1',
    title: '秋冬穿搭分享 | 温暖又时髦的搭配',
    content: '分享几套最近很爱的秋冬穿搭，保暖又不失时尚感～麂皮外套和针织裙的搭配真的太温柔了！',
    images: ['https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg'],
    likes: 1243,
    comments: 89,
    shares: 45,
    collects: 234,
    isLiked: false,
    isCollected: false,
    publishTime: '2024-01-15',
    author: getMockUser(0),
    tags: ['#秋冬穿搭', '#时尚', '#ootd', '#搭配分享']
  },
  {
    id: '2',
    title: '探店 | 藏在胡同里的宝藏咖啡馆',
    content: '偶然发现的宝藏店铺，手冲咖啡绝了！环境也很适合拍照，强烈推荐他们家的拿铁～',
    images: ['https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg'],
    likes: 856,
    comments: 45,
    shares: 23,
    collects: 123,
    isLiked: true,
    isCollected: false,
    publishTime: '2024-01-14',
    author: getMockUser(1),
    tags: ['#探店', '#咖啡', '#美食', '#下午茶']
  },
  {
    id: '3',
    title: '云南旅行攻略 | 7天6晚自由行',
    content: '超详细的云南旅行攻略，收藏这一篇就够了！包含大理、丽江、香格里拉的行程安排和美食推荐。',
    images: ['https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png'],
    likes: 2107,
    comments: 156,
    shares: 89,
    collects: 345,
    isLiked: false,
    isCollected: false,
    publishTime: '2024-01-13',
    author: getMockUser(2),
    tags: ['#旅行攻略', '#云南', '#自由行', '#大理']
  },
  {
    id: '4',
    title: '日常妆容分享 | 快速出门妆',
    content: '10分钟搞定日常通勤妆，新手也能轻松学会。重点分享底妆和眼妆的小技巧！',
    images: ['https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg'],
    likes: 1567,
    comments: 234,
    shares: 67,
    collects: 456,
    isLiked: false,
    isCollected: false,
    publishTime: '2024-01-12',
    author: getMockUser(3),
    tags: ['#美妆', '#日常妆', '#化妆教程', '#快速出门']
  },
  {
    id: '5',
    title: '健身打卡 | 居家训练计划',
    content: '分享我的居家训练计划，不需要器械也能练出好身材。每周4次，每次30分钟！',
    images: ['https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg'],
    likes: 893,
    comments: 67,
    shares: 34,
    collects: 178,
    isLiked: true,
    isCollected: false,
    publishTime: '2024-01-11',
    author: getMockUser(0),
    tags: ['#健身', '#居家训练', '#运动', '#健康生活']
  },
  {
    id: '6',
    title: '周末Brunch | 自制美味早午餐',
    content: '周末的仪式感从一顿丰盛的Brunch开始！分享我的早午餐菜单和制作方法。',
    images: ['https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png'],
    likes: 723,
    comments: 34,
    shares: 12,
    collects: 89,
    isLiked: false,
    isCollected: false,
    publishTime: '2024-01-10',
    author: getMockUser(1),
    tags: ['#美食', '#早午餐', '#自制', '#料理']
  }
]

// 计算属性：根据活跃标签过滤笔记
const filteredNotes = computed(() => {
  if (activeTab.value === 'recommend') {
    return notes.value
  }
  return notes.value.filter(note => 
    note.tags.some(tag => tag.toLowerCase().includes(activeTab.value))
  )
})

onMounted(() => {
  loadNotes()
  loadShortVideos()
})

const loadNotes = () => {
  loading.value = true
  // 模拟API调用延迟
  setTimeout(() => {
    notes.value = [...mockNotes]
    loading.value = false
  }, 800)
}

const loadShortVideos = () => {
  // 模拟加载短视频数据
  setTimeout(() => {
    shortVideos.value = mockShortVideos
  }, 500)
}

const loadMore = () => {
  if (loading.value || !hasMore.value) return
  
  loading.value = true
  // 模拟加载更多数据
  setTimeout(() => {
    const newNotes = mockNotes.map((note, index) => ({
      ...note,
      id: (notes.value.length + index + 1).toString(),
      likes: note.likes + Math.floor(Math.random() * 100),
      comments: note.comments + Math.floor(Math.random() * 20)
    }))
    
    notes.value.push(...newNotes)
    currentPage.value += 1
    loading.value = false
    
    // 模拟没有更多数据的情况
    if (currentPage.value >= 3) {
      hasMore.value = false
      showToast('没有更多内容了')
    } else {
      showToast('加载成功')
    }
  }, 1000)
}

const changeTab = (tabId: string) => {
  activeTab.value = tabId
  // 在实际项目中，这里可以触发重新加载数据
  showToast(`切换到${tabs.find(t => t.id === tabId)?.name}`)
}

const viewNote = (note: Note) => {
  router.push(`/note/${note.id}`)
}

const goToUserProfile = (userId: string) => {
  router.push(`/user/${userId}`)
}

const goToShortVideo = () => {
  router.push('/short-video')
}

const toggleNoteLike = (note: Note) => {
  note.isLiked = !note.isLiked
  note.likes += note.isLiked ? 1 : -1
  showToast(note.isLiked ? '点赞成功' : '取消点赞')
}

const showNoteComment = (note: Note) => {
  // 在实际项目中，这里可以跳转到评论页面或显示评论弹窗
  showToast(`查看${note.title}的评论`)
}

const shareNote = (note: Note) => {
  selectedNote.value = note
  showShareSheet.value = true
}

const searchTag = (tag: string) => {
  showToast(`搜索标签: ${tag}`)
  // 在实际项目中，这里可以跳转到搜索页面
  activeTab.value = 'recommend'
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
  // 模拟复制链接
  navigator.clipboard.writeText(`https://xiaohongshu.com/note/${selectedNote.value?.id}`)
  showToast('链接已复制到剪贴板')
  showShareSheet.value = false
}
</script>

<style scoped>
.home-page {
  padding: 20px 0;
  min-height: 600px;
}

.content-filter {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  padding: 0 4px;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.content-filter::-webkit-scrollbar {
  display: none;
}

.filter-tab {
  flex-shrink: 0;
  padding: 8px 20px;
  border: 1px solid #e8e8e8;
  background: white;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
  white-space: nowrap;
}

.filter-tab:hover {
  border-color: #ff2442;
  color: #ff2442;
}

.filter-tab.active {
  background: #ff2442;
  color: white;
  border-color: #ff2442;
}

/* 短视频推荐区域样式 */
.short-video-section {
  background: white;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
  font-weight: 600;
}

.view-all-btn {
  display: flex;
  align-items: center;
  gap: 4px;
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
  gap: 12px;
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
  height: 160px;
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
  padding: 12px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
}

.video-title {
  margin: 0 0 4px 0;
  color: white;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  /* 添加标准属性 */
  display: box;
  line-clamp: 2;
  box-orient: vertical;
}

.video-stats {
  display: flex;
  align-items: center;
  gap: 8px;
}

.video-stats span {
  color: rgba(255, 255, 255, 0.8);
  font-size: 10px;
}

/* 笔记网格样式 */
.notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.note-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.note-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.note-image {
  position: relative;
  width: 100%;
  height: 200px;
  overflow: hidden;
}

.note-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.note-card:hover .note-image img {
  transform: scale(1.05);
}

.note-stats {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  display: flex;
  gap: 8px;
  backdrop-filter: blur(4px);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 2px;
}

.note-tags {
  position: absolute;
  bottom: 12px;
  left: 12px;
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tag {
  background: rgba(255, 255, 255, 0.9);
  color: #ff2442;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 10px;
  cursor: pointer;
  transition: all 0.3s;
  backdrop-filter: blur(4px);
}

.tag:hover {
  background: #ff2442;
  color: white;
}

.note-content {
  padding: 16px;
}

.note-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  line-height: 1.4;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  /* 添加标准属性 */
  display: box;
  line-clamp: 2;
  box-orient: vertical;
}

.note-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  /* 添加标准属性 */
  display: box;
  line-clamp: 2;
  box-orient: vertical;
}

.note-author {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: opacity 0.3s;
}

.note-author:hover {
  opacity: 0.8;
}

.author-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #f0f0f0;
}

.author-name {
  font-size: 12px;
  color: #999;
}

.note-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f8f8f8;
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
  color: #333;
}

.action-btn.liked {
  color: #ff2442;
}

.load-more {
  text-align: center;
  margin-top: 30px;
}

.load-more-btn {
  padding: 12px 32px;
  background: white;
  border: 1px solid #e8e8e8;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
  color: #666;
}

.load-more-btn:hover:not(:disabled) {
  background: #ff2442;
  color: white;
  border-color: #ff2442;
}

.load-more-btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-state h3 {
  margin-bottom: 8px;
  color: #333;
  font-size: 18px;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

.share-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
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
  .notes-grid {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 16px;
  }
  
  .content-filter {
    margin-bottom: 20px;
  }
  
  .filter-tab {
    padding: 6px 16px;
    font-size: 13px;
  }
  
  .video-preview-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .video-preview img {
    height: 140px;
  }
}

@media (max-width: 480px) {
  .home-page {
    padding: 16px 0;
  }
  
  .notes-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .note-image {
    height: 180px;
  }
  
  .video-preview-grid {
    grid-template-columns: 1fr;
  }
  
  .short-video-section {
    padding: 16px;
  }
}
</style>