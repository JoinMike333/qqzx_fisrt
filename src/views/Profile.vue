<template>
  <div class="profile-page">
    <!-- 用户信息头部 -->
    <div class="profile-header">
      <div class="user-info">
        <div class="avatar-section">
          <img 
            :src="userInfo.avatar" 
            alt="用户头像" 
            class="user-avatar"
          >
          <button class="edit-avatar-btn" @click="triggerAvatarUpload">
            {{ loading.avatar ? '上传中...' : '编辑' }}
          </button>
          <input 
            type="file" 
            ref="avatarInput"
            accept="image/*"
            @change="handleAvatarSelect"
            class="file-input-hidden"
          >
        </div>
        <div class="user-details">
          <h2 class="username">{{ userInfo.username }}</h2>
          <p class="user-id">小红书号: {{ userInfo.userId }}</p>
          <p class="user-desc">{{ userInfo.description }}</p>
          <div class="user-stats">
            <div class="stat-item" @click="showFollowList('following')">
              <strong>{{ userInfo.stats.following }}</strong>
              <span>关注</span>
            </div>
            <div class="stat-item" @click="showFollowList('followers')">
              <strong>{{ userInfo.stats.followers }}</strong>
              <span>粉丝</span>
            </div>
            <div class="stat-item">
              <strong>{{ userInfo.stats.likes }}</strong>
              <span>获赞与收藏</span>
            </div>
          </div>
          <div class="user-actions">
            <button class="edit-profile-btn" @click="showEditDialog = true">
              编辑资料
            </button>
            <button class="settings-btn" @click="showSettings = true">
              <svg class="settings-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.07-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61 l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41 h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.74,8.87 C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.91,11.36,4.89,11.69,4.89,12s0.02,0.64,0.07,0.94l-2.03,1.58 c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54 c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.44-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96 c0.22,0.08,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.47-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6 s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z"/>
              </svg>
            </button>
            <button class="share-profile-btn" @click="shareProfile">
              分享
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 标签页 -->
    <div class="profile-tabs">
      <button 
        v-for="tab in tabs" 
        :key="tab.id"
        :class="['tab-btn', { active: activeTab === tab.id }]"
        @click="switchTab(tab.id)"
      >
        {{ tab.name }}
      </button>
    </div>

    <!-- 内容区域 -->
    <div class="profile-content">
      <!-- 笔记页面 -->
      <div v-if="activeTab === 'notes'" class="user-notes">
        <div v-if="loading.notes" class="loading-state">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>
        <div v-else-if="userNotes.length === 0" class="empty-state">
          <h3>暂无笔记</h3>
          <p>分享你的第一篇笔记吧</p>
        </div>
        <div v-else class="notes-grid">
          <div class="user-note" v-for="note in userNotes" :key="note.id" @click="viewNote(note.id)">
            <img :src="note.cover" :alt="note.title">
            <div class="note-overlay">
              <span class="note-likes">❤️ {{ note.likes }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 收藏页面 -->
      <div v-else-if="activeTab === 'collections'" class="collections-section">
        <div v-if="loading.collections" class="loading-state">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>
        <div v-else-if="collections.length === 0" class="empty-state">
          <h3>暂无收藏</h3>
          <p>你收藏的笔记会显示在这里</p>
        </div>
        <div v-else class="notes-grid">
          <div class="user-note" v-for="note in collections" :key="note.id" @click="viewNote(note.id)">
            <img :src="note.cover" :alt="note.title">
            <div class="note-overlay">
              <span class="note-likes">❤️ {{ note.likes }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 赞过页面 -->
      <div v-else-if="activeTab === 'likes'" class="likes-section">
        <div v-if="loading.likes" class="loading-state">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>
        <div v-else-if="likes.length === 0" class="empty-state">
          <h3>暂无喜欢</h3>
          <p>你点赞的笔记会显示在这里</p>
        </div>
        <div v-else class="notes-grid">
          <div class="user-note" v-for="note in likes" :key="note.id" @click="viewNote(note.id)">
            <img :src="note.cover" :alt="note.title">
            <div class="note-overlay">
              <span class="note-likes">❤️ {{ note.likes }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 浏览记录页面 -->
      <div v-else-if="activeTab === 'history'" class="history-section">
        <div v-if="loading.history" class="loading-state">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>
        <div v-else-if="browseHistory.length === 0" class="empty-state">
          <h3>暂无浏览记录</h3>
          <p>你浏览过的笔记会显示在这里</p>
        </div>
        <div v-else class="history-list">
          <div class="history-item" v-for="item in browseHistory" :key="item.id" @click="viewNote(item.noteId)">
            <img :src="item.cover" :alt="item.title" class="history-cover">
            <div class="history-info">
              <h4 class="history-title">{{ item.title }}</h4>
              <p class="history-time">{{ formatTime(item.viewTime) }}</p>
            </div>
            <div class="history-actions">
              <button class="history-action-btn" @click.stop="removeFromHistory(item.id)">
                <van-icon name="delete" size="16" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 订单页面 -->
      <div v-else-if="activeTab === 'orders'" class="orders-section">
        <div v-if="loading.orders" class="loading-state">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>
        <div v-else-if="orders.length === 0" class="empty-state">
          <h3>暂无订单</h3>
          <p>你购买的商品会显示在这里</p>
        </div>
        <div v-else class="orders-list">
          <div class="order-item" v-for="order in orders" :key="order.id">
            <div class="order-header">
              <span class="order-id">订单号: {{ order.id }}</span>
              <span :class="['order-status', getStatusClass(order.status)]">
                {{ getStatusText(order.status) }}
              </span>
            </div>
            <div class="order-content">
              <img :src="order.productImage" :alt="order.productName" class="product-image">
              <div class="product-info">
                <h4 class="product-name">{{ order.productName }}</h4>
                <p class="product-spec">{{ order.specification }}</p>
                <div class="product-price">
                  <span class="price">¥{{ order.price }}</span>
                  <span class="quantity">x{{ order.quantity }}</span>
                </div>
              </div>
            </div>
            <div class="order-footer">
              <div class="order-total">
                实付: <span class="total-price">¥{{ order.totalAmount }}</span>
              </div>
              <div class="order-actions">
                <button v-if="order.status === 'pending'" class="order-action-btn cancel" @click="cancelOrder(order.id)">
                  取消订单
                </button>
                <button v-if="order.status === 'pending'" class="order-action-btn pay" @click="payOrder(order.id)">
                  立即支付
                </button>
                <button v-if="order.status === 'shipped'" class="order-action-btn confirm" @click="confirmReceipt(order.id)">
                  确认收货
                </button>
                <button v-if="order.status === 'completed'" class="order-action-btn review" @click="writeReview(order.id)">
                  评价
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑资料弹窗 - 小红书样式 -->
    <div v-if="showEditDialog" class="xiaohongshu-modal-overlay" @click="showEditDialog = false">
      <div class="xiaohongshu-modal" @click.stop>
        <!-- 头部 -->
        <div class="modal-header">
          <button class="modal-close-btn" @click="showEditDialog = false">
            <svg viewBox="0 0 24 24" fill="currentColor" class="close-icon">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
          <h3 class="modal-title">编辑资料</h3>
          <button 
            class="modal-save-btn"
            :disabled="!isFormChanged || loading.profile"
            @click="saveProfile"
          >
            {{ loading.profile ? '保存中...' : '完成' }}
          </button>
        </div>

        <!-- 内容区域 -->
        <div class="modal-content">
          <!-- 头像编辑 -->
          <div class="edit-section">
            <div class="section-header">
              <span class="section-title">头像</span>
            </div>
            <div class="avatar-edit" @click="triggerAvatarUpload">
              <div class="avatar-container">
                <img :src="editForm.avatar" alt="头像" class="edit-avatar">
                <div class="avatar-overlay">
                  <svg viewBox="0 0 24 24" fill="white" class="camera-icon">
                    <path d="M12 15.2C13.767 15.2 15.2 13.767 15.2 12 15.2 10.233 13.767 8.8 12 8.8 10.233 8.8 8.8 10.233 8.8 12 8.8 13.767 10.233 15.2 12 15.2zM20 5h-3.17L15 3H9L7.17 5H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-8 13c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <!-- 基本信息 -->
          <div class="edit-section">
            <div class="section-header">
              <span class="section-title">基本信息</span>
            </div>
            
            <!-- 昵称 -->
            <div class="form-item" @click="editField('username')">
              <div class="form-label">昵称</div>
              <div class="form-value">{{ editForm.username }}</div>
              <svg viewBox="0 0 24 24" fill="currentColor" class="arrow-icon">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
              </svg>
            </div>

            <!-- 小红书号 -->
            <div class="form-item">
              <div class="form-label">小红书号</div>
              <div class="form-value">{{ userInfo.userId }}</div>
              <div class="copy-btn" @click="copyUserId">复制</div>
            </div>

            <!-- 简介 -->
            <div class="form-item" @click="editField('description')">
              <div class="form-label">简介</div>
              <div class="form-value description-value">{{ editForm.description || '这个人很懒，什么都没有写～' }}</div>
              <svg viewBox="0 0 24 24" fill="currentColor" class="arrow-icon">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
              </svg>
            </div>
          </div>

          <!-- 更多信息 -->
          <div class="edit-section">
            <div class="section-header">
              <span class="section-title">更多信息</span>
            </div>
            
            <!-- 性别 -->
            <div class="form-item" @click="editField('gender')">
              <div class="form-label">性别</div>
              <div class="form-value">{{ genderText }}</div>
              <svg viewBox="0 0 24 24" fill="currentColor" class="arrow-icon">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
              </svg>
            </div>

            <!-- 生日 -->
            <div class="form-item" @click="editField('birthday')">
              <div class="form-label">生日</div>
              <div class="form-value">{{ editForm.birthday || '未设置' }}</div>
              <svg viewBox="0 0 24 24" fill="currentColor" class="arrow-icon">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
              </svg>
            </div>

            <!-- 所在地 -->
            <div class="form-item" @click="editField('location')">
              <div class="form-label">所在地</div>
              <div class="form-value">{{ editForm.location || '未设置' }}</div>
              <svg viewBox="0 0 24 24" fill="currentColor" class="arrow-icon">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 字段编辑弹窗 -->
    <div v-if="editingField" class="field-edit-modal-overlay" @click="cancelEdit">
      <div class="field-edit-modal" @click.stop>
        <div class="field-modal-header">
          <button class="field-modal-cancel" @click="cancelEdit">取消</button>
          <h4 class="field-modal-title">{{ fieldTitles[editingField] }}</h4>
          <button 
            class="field-modal-save"
            :disabled="!isFieldValid"
            @click="saveField"
          >
            完成
          </button>
        </div>

        <div class="field-modal-content">
          <!-- 昵称编辑 -->
          <div v-if="editingField === 'username'" class="field-input-group">
            <input
              type="text"
              v-model="tempFieldValue"
              maxlength="20"
              placeholder="请输入昵称"
              class="field-input"
              @input="validateUsername"
            >
            <div class="char-count">{{ tempFieldValue.length }}/20</div>
            <div v-if="fieldError" class="field-error">{{ fieldError }}</div>
          </div>

          <!-- 简介编辑 -->
          <div v-else-if="editingField === 'description'" class="field-input-group">
            <textarea
              v-model="tempFieldValue"
              maxlength="100"
              placeholder="介绍一下自己吧～"
              class="field-textarea"
              rows="4"
            ></textarea>
            <div class="char-count">{{ tempFieldValue.length }}/100</div>
          </div>

          <!-- 性别选择 -->
          <div v-else-if="editingField === 'gender'" class="gender-options">
            <div
              v-for="option in genderOptions"
              :key="option.value"
              class="gender-option"
              :class="{ selected: tempFieldValue === option.value }"
              @click="tempFieldValue = option.value"
            >
              <span class="gender-text">{{ option.label }}</span>
              <svg 
                v-if="tempFieldValue === option.value" 
                viewBox="0 0 24 24" 
                fill="#ff2442" 
                class="check-icon"
              >
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
            </div>
          </div>

          <!-- 生日选择 -->
          <div v-else-if="editingField === 'birthday'" class="birthday-picker">
            <input
              type="date"
              v-model="tempFieldValue"
              :max="new Date().toISOString().split('T')[0]"
              class="birthday-input"
            >
          </div>

          <!-- 所在地选择 -->
          <div v-else-if="editingField === 'location'" class="location-options">
            <div
              v-for="city in cities"
              :key="city"
              class="location-option"
              :class="{ selected: tempFieldValue === city }"
              @click="tempFieldValue = city"
            >
              <span class="location-text">{{ city }}</span>
              <svg 
                v-if="tempFieldValue === city" 
                viewBox="0 0 24 24" 
                fill="#ff2442" 
                class="check-icon"
              >
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 头像预览弹窗 -->
    <div v-if="avatarPreview" class="avatar-preview-modal-overlay" @click="cancelAvatarPreview">
      <div class="avatar-preview-modal" @click.stop>
        <div class="preview-header">
          <button class="preview-cancel" @click="cancelAvatarPreview">取消</button>
          <h4 class="preview-title">预览头像</h4>
          <button class="preview-confirm" @click="confirmAvatar">确认</button>
        </div>
        <div class="preview-content">
          <img :src="avatarPreview" alt="头像预览" class="preview-image">
          <div class="preview-tips">拖动缩放，调整头像位置</div>
        </div>
      </div>
    </div>

    <!-- 设置弹窗 -->
    <div v-if="showSettings" class="settings-modal-overlay" @click="showSettings = false">
      <div class="settings-modal" @click.stop>
        <div class="settings-header">
          <h3 class="settings-title">设置</h3>
          <button class="settings-close-btn" @click="showSettings = false">
            <svg viewBox="0 0 24 24" fill="currentColor" class="close-icon">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
        <div class="settings-content">
          <div class="settings-section">
            <h4 class="section-title">隐私设置</h4>
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-name">私密账号</span>
                <span class="setting-desc">开启后你的内容仅粉丝可见</span>
              </div>
              <label class="switch">
                <input type="checkbox" v-model="settings.privateAccount">
                <span class="slider"></span>
              </label>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-name">允许陌生人私信</span>
                <span class="setting-desc">关闭后非关注用户无法给你发消息</span>
              </div>
              <label class="switch">
                <input type="checkbox" v-model="settings.allowMessages">
                <span class="slider"></span>
              </label>
            </div>
          </div>

          <div class="settings-section">
            <h4 class="section-title">社交账号绑定</h4>
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-name">微信</span>
                <span class="setting-desc">{{ socialAccounts.wechat ? '已绑定' : '未绑定' }}</span>
              </div>
              <button class="bind-btn" @click="bindSocialAccount('wechat')">
                {{ socialAccounts.wechat ? '解绑' : '绑定' }}
              </button>
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-name">微博</span>
                <span class="setting-desc">{{ socialAccounts.weibo ? '已绑定' : '未绑定' }}</span>
              </div>
              <button class="bind-btn" @click="bindSocialAccount('weibo')">
                {{ socialAccounts.weibo ? '解绑' : '绑定' }}
              </button>
            </div>
          </div>

          <div class="settings-section">
            <h4 class="section-title">账号安全</h4>
            <div class="setting-item clickable" @click="showSecurityDialog = true">
              <span class="setting-name">修改密码</span>
              <svg viewBox="0 0 24 24" fill="currentColor" class="arrow-icon">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
              </svg>
            </div>
            <div class="setting-item clickable" @click="showLogoutConfirm = true">
              <span class="setting-name danger">退出登录</span>
              <svg viewBox="0 0 24 24" fill="currentColor" class="arrow-icon">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 安全设置弹窗 -->
    <div v-if="showSecurityDialog" class="security-modal-overlay" @click="showSecurityDialog = false">
      <div class="security-modal" @click.stop>
        <div class="security-header">
          <button class="security-cancel" @click="showSecurityDialog = false">取消</button>
          <h4 class="security-title">修改密码</h4>
          <button class="security-save" @click="changePassword">完成</button>
        </div>
        <div class="security-content">
          <div class="form-group">
            <input
              type="password"
              v-model="passwordForm.currentPassword"
              placeholder="当前密码"
              class="password-input"
            >
          </div>
          <div class="form-group">
            <input
              type="password"
              v-model="passwordForm.newPassword"
              placeholder="新密码"
              class="password-input"
            >
          </div>
          <div class="form-group">
            <input
              type="password"
              v-model="passwordForm.confirmPassword"
              placeholder="确认新密码"
              class="password-input"
            >
          </div>
        </div>
      </div>
    </div>

    <!-- 退出确认弹窗 -->
    <div v-if="showLogoutConfirm" class="confirm-modal-overlay" @click="showLogoutConfirm = false">
      <div class="confirm-modal" @click.stop>
        <div class="confirm-content">
          <h4 class="confirm-title">确认退出</h4>
          <p class="confirm-message">确定要退出登录吗？</p>
        </div>
        <div class="confirm-actions">
          <button class="confirm-cancel" @click="showLogoutConfirm = false">取消</button>
          <button class="confirm-ok" @click="logout">退出</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'

const route = useRoute()
const router = useRouter()

// 响应式数据
const activeTab = ref('notes')
const showEditDialog = ref(false)
const showSettings = ref(false)
const showSecurityDialog = ref(false)
const showLogoutConfirm = ref(false)
const editingField = ref('')
const tempFieldValue = ref('')
const fieldError = ref('')
const avatarPreview = ref('')
const avatarInput = ref<HTMLInputElement>()

// 加载状态
const loading = reactive({
  notes: false,
  avatar: false,
  profile: false,
  collections: false,
  likes: false,
  history: false,
  orders: false
})

// 用户信息
const userInfo = reactive({
  avatar: 'https://fastly.jsdelivr.net/npm/@vant/assets/avatar.png',
  username: '小红书用户',
  userId: 'xhs123456',
  description: '这个人很懒，什么都没有写～',
  gender: 'secret',
  birthday: '',
  location: '',
  stats: {
    following: 128,
    followers: 456,
    likes: 56
  }
})

// 编辑表单
const editForm = reactive({ ...userInfo })

// 设置相关
const settings = reactive({
  privateAccount: false,
  allowMessages: true
})

const socialAccounts = reactive({
  wechat: false,
  weibo: false
})

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 标签页数据
const tabs = ref([
  { id: 'notes', name: '笔记' },
  { id: 'collections', name: '收藏' },
  { id: 'likes', name: '赞过' },
  { id: 'history', name: '浏览记录' },
  { id: 'orders', name: '订单' }
])

// 模拟数据
const genderOptions = [
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
  { value: 'secret', label: '保密' }
]

const cities = ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安', '南京', '苏州']
const userNotes = ref<any[]>([])
const collections = ref<any[]>([])
const likes = ref<any[]>([])
const browseHistory = ref<any[]>([])
const orders = ref<any[]>([])

const fieldTitles: { [key: string]: string } = {
  username: '编辑昵称',
  description: '编辑简介',
  gender: '选择性别',
  birthday: '选择生日',
  location: '选择所在地'
}

// 监听路由参数变化，处理标签页切换
watch(
  () => route.query.tab,
  (newTab) => {
    if (newTab && tabs.value.some(tab => tab.id === newTab)) {
      activeTab.value = newTab as string
      loadTabData(newTab as string)
    }
  },
  { immediate: true }
)

// 监听 activeTab 变化，更新 URL 但避免重复跳转
watch(activeTab, (newTab) => {
  // 只有当不是通过查询参数触发时才更新 URL
  if (route.path === '/profile' && route.query.tab !== newTab) {
    router.replace({
      path: '/profile',
      query: { tab: newTab }
    })
  }
})

// 计算属性
const isFormChanged = computed(() => {
  return Object.keys(editForm).some(key => 
    editForm[key as keyof typeof editForm] !== userInfo[key as keyof typeof userInfo]
  )
})

const genderText = computed(() => {
  const genderMap: { [key: string]: string } = {
    male: '男',
    female: '女',
    secret: '保密'
  }
  return genderMap[editForm.gender]
})

const isFieldValid = computed(() => {
  if (editingField.value === 'username') {
    return tempFieldValue.value.trim().length >= 2 && !fieldError.value
  }
  return true
})

// 方法
const switchTab = (tabId: string) => {
  activeTab.value = tabId
  loadTabData(tabId)
  // 更新 URL 查询参数
  router.replace({
    path: '/profile',
    query: { tab: tabId }
  })
}

const triggerAvatarUpload = () => {
  avatarInput.value?.click()
}

const handleAvatarSelect = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file) {
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('图片大小不能超过5MB')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      avatarPreview.value = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }
}

const confirmAvatar = async () => {
  if (!avatarPreview.value) return

  loading.avatar = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    editForm.avatar = avatarPreview.value
    avatarPreview.value = ''
  } catch (error) {
    alert('头像上传失败，请重试')
  } finally {
    loading.avatar = false
  }
}

const cancelAvatarPreview = () => {
  avatarPreview.value = ''
  if (avatarInput.value) {
    avatarInput.value.value = ''
  }
}

const editField = (field: string) => {
  editingField.value = field
  tempFieldValue.value = editForm[field as keyof typeof editForm] as string
  fieldError.value = ''
}

const cancelEdit = () => {
  editingField.value = ''
  tempFieldValue.value = ''
  fieldError.value = ''
}

const saveField = () => {
  if (editingField.value === 'username' && !isFieldValid.value) {
    return
  }

  // 使用实际存在的字符串字段
  if (editingField.value === 'username' || editingField.value === 'description' || editingField.value === 'gender' || editingField.value === 'birthday' || editingField.value === 'location') {
    editForm[editingField.value] = tempFieldValue.value
  }
  editingField.value = ''
  tempFieldValue.value = ''
}

const validateUsername = () => {
  const username = tempFieldValue.value.trim()
  if (username.length === 0) {
    fieldError.value = '昵称不能为空'
  } else if (username.length < 2) {
    fieldError.value = '昵称至少2个字符'
  } else {
    fieldError.value = ''
  }
}

const copyUserId = () => {
  navigator.clipboard.writeText(userInfo.userId)
  alert('小红书号已复制到剪贴板')
}

const saveProfile = async () => {
  loading.profile = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    Object.assign(userInfo, { ...editForm })
    showEditDialog.value = false
  } catch (error) {
    alert('保存失败，请重试')
  } finally {
    loading.profile = false
  }
}

const shareProfile = () => {
  if (navigator.share) {
    navigator.share({
      title: `${userInfo.username}的小红书主页`,
      text: `来看看${userInfo.username}在小红书上分享的内容`,
      url: window.location.href
    })
  } else {
    navigator.clipboard.writeText(window.location.href)
    alert('链接已复制到剪贴板')
  }
}

const bindSocialAccount = (platform: string) => {
  alert(`即将跳转到${platform}授权页面`)
}

const changePassword = async () => {
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    alert('两次输入的密码不一致')
    return
  }
  
  if (passwordForm.newPassword.length < 6) {
    alert('密码长度至少6位')
    return
  }

  alert('密码修改成功')
  showSecurityDialog.value = false
  Object.assign(passwordForm, {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
}

const logout = () => {
  alert('已退出登录')
  showLogoutConfirm.value = false
}

const showFollowList = (type: string) => {
  alert(`显示${type === 'following' ? '关注' : '粉丝'}列表`)
}

const viewNote = (noteId: number) => {
  alert(`查看笔记 ${noteId}`)
}

const loadTabData = async (tab: string) => {
  if (loading[tab as keyof typeof loading]) return

  loading[tab as keyof typeof loading] = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    switch (tab) {
      case 'notes':
        if (userNotes.value.length === 0) {
          userNotes.value = Array.from({ length: 9 }, (_, i) => ({
            id: i + 1,
            cover: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
            title: `笔记 ${i + 1}`,
            likes: 100 + i * 10
          }))
        }
        break
        
      case 'collections':
        if (collections.value.length === 0) {
          collections.value = Array.from({ length: 6 }, (_, i) => ({
            id: `col_${i + 1}`,
            cover: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
            title: `收藏的笔记 ${i + 1}`,
            likes: 80 + i * 8
          }))
        }
        break
        
      case 'likes':
        if (likes.value.length === 0) {
          likes.value = Array.from({ length: 4 }, (_, i) => ({
            id: `like_${i + 1}`,
            cover: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
            title: `喜欢的笔记 ${i + 1}`,
            likes: 120 + i * 15
          }))
        }
        break
        
      case 'history':
        if (browseHistory.value.length === 0) {
          browseHistory.value = Array.from({ length: 8 }, (_, i) => ({
            id: `hist_${i + 1}`,
            noteId: i + 1,
            cover: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
            title: `浏览过的笔记 ${i + 1}`,
            viewTime: new Date(Date.now() - i * 3600000).toISOString()
          }))
        }
        break
        
      case 'orders':
        if (orders.value.length === 0) {
          orders.value = [
            {
              id: 'ORD20240101001',
              productImage: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
              productName: '小红书周边商品 - 定制笔记本',
              specification: '红色 / L号',
              price: 89.00,
              quantity: 1,
              totalAmount: 89.00,
              status: 'completed',
              createTime: '2024-01-01 10:00:00'
            },
            {
              id: 'ORD20240102001',
              productImage: 'https://fastly.jsdelivr.net/npm/@vant/assets/dog.jpeg',
              productName: '小红书限定 - 马克杯套装',
              specification: '白色 / 2个装',
              price: 129.00,
              quantity: 1,
              totalAmount: 129.00,
              status: 'shipped',
              createTime: '2024-01-02 14:30:00'
            },
            {
              id: 'ORD20240103001',
              productImage: 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
              productName: '小红书文创 - 贴纸礼包',
              specification: '混合款式 / 30张',
              price: 39.00,
              quantity: 2,
              totalAmount: 78.00,
              status: 'pending',
              createTime: '2024-01-03 09:15:00'
            }
          ]
        }
        break
    }
  } catch (error) {
    console.error(`加载${tab}数据失败:`, error)
    showToast('加载失败，请重试')
  } finally {
    loading[tab as keyof typeof loading] = false
  }
}

const formatTime = (timeString: string) => {
  const time = new Date(timeString)
  const now = new Date()
  const diff = now.getTime() - time.getTime()
  
  if (diff < 60000) {
    return '刚刚'
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  } else if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  } else {
    return time.toLocaleDateString('zh-CN')
  }
}

const getStatusClass = (status: string) => {
  const statusMap: { [key: string]: string } = {
    pending: 'status-pending',
    paid: 'status-paid',
    shipped: 'status-shipped',
    completed: 'status-completed',
    cancelled: 'status-cancelled'
  }
  return statusMap[status] || 'status-pending'
}

const getStatusText = (status: string) => {
  const statusMap: { [key: string]: string } = {
    pending: '待支付',
    paid: '已支付',
    shipped: '已发货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || '未知状态'
}

const removeFromHistory = (id: string) => {
  browseHistory.value = browseHistory.value.filter(item => item.id !== id)
  showToast('已从浏览记录中移除')
}

const cancelOrder = (orderId: string) => {
  const order = orders.value.find(o => o.id === orderId)
  if (order) {
    order.status = 'cancelled'
    showToast('订单已取消')
  }
}

const payOrder = (orderId: string) => {
  const order = orders.value.find(o => o.id === orderId)
  if (order) {
    order.status = 'paid'
    showToast('支付成功')
  }
}

const confirmReceipt = (orderId: string) => {
  const order = orders.value.find(o => o.id === orderId)
  if (order) {
    order.status = 'completed'
    showToast('确认收货成功')
  }
}

const writeReview = (orderId: string) => {
  // 实际使用 orderId 参数
  console.log('评价订单:', orderId)
  showToast('跳转到评价页面')
  
  // 或者在实际跳转时使用
  // router.push(`/review/${orderId}`)
}

// 生命周期
onMounted(() => {
  // 如果 URL 中有 tab 参数，使用参数值，否则使用默认值
  const tabFromQuery = route.query.tab as string
  if (tabFromQuery && tabs.value.some(tab => tab.id === tabFromQuery)) {
    activeTab.value = tabFromQuery
    loadTabData(tabFromQuery)
  } else {
    loadTabData(activeTab.value)
  }
})
</script>

<style scoped>
/* 基础样式 */
.profile-page {
  min-height: 100vh;
  background: #f5f5f5;
  position: relative;
}

.profile-header {
  background: white;
  padding: 20px;
  margin-bottom: 12px;
}

.user-info {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.avatar-section {
  text-align: center;
}

.user-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 8px;
}

.edit-avatar-btn {
  padding: 4px 12px;
  border: 1px solid #ff2442;
  color: #ff2442;
  background: white;
  border-radius: 12px;
  cursor: pointer;
  font-size: 12px;
}

.user-details {
  flex: 1;
}

.username {
  font-size: 20px;
  margin-bottom: 4px;
  color: #333;
  font-weight: 600;
}

.user-id {
  color: #666;
  margin-bottom: 8px;
  font-size: 14px;
}

.user-desc {
  color: #666;
  margin-bottom: 16px;
  line-height: 1.4;
  font-size: 14px;
}

.user-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
}

.stat-item {
  text-align: center;
  cursor: pointer;
}

.stat-item strong {
  display: block;
  font-size: 16px;
  color: #333;
  margin-bottom: 2px;
  font-weight: 600;
}

.stat-item span {
  font-size: 12px;
  color: #666;
}

.user-actions {
  display: flex;
  gap: 12px;
}

.edit-profile-btn {
  padding: 8px 20px;
  background: #ff2442;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
}

.settings-btn {
  padding: 8px 16px;
  background: white;
  color: #333;
  border: 1px solid #e8e8e8;
  border-radius: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
}

.settings-icon {
  width: 16px;
  height: 16px;
}

.share-profile-btn {
  padding: 8px 20px;
  background: white;
  color: #333;
  border: 1px solid #e8e8e8;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
}

.profile-tabs {
  background: white;
  padding: 0 20px;
  margin-bottom: 12px;
  display: flex;
  gap: 0;
}

.tab-btn {
  padding: 16px 24px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  color: #666;
  border-bottom: 2px solid transparent;
  transition: all 0.3s;
  font-weight: 500;
}

.tab-btn.active {
  color: #ff2442;
  border-bottom-color: #ff2442;
}

.profile-content {
  background: white;
  border-radius: 0;
  min-height: 400px;
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2px;
}

.user-note {
  position: relative;
  overflow: hidden;
  aspect-ratio: 1;
  cursor: pointer;
}

.user-note img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.note-overlay {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.loading-state {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #ff2442;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: #999;
}

.empty-state h3 {
  margin-bottom: 8px;
  color: #666;
  font-size: 16px;
}

.empty-state p {
  font-size: 14px;
}

.file-input-hidden {
  display: none;
}

/* 浏览记录样式 */
.history-list {
  padding: 0;
}

.history-item {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
  transition: background-color 0.3s;
}

.history-item:hover {
  background-color: #fafafa;
}

.history-cover {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
  margin-right: 12px;
}

.history-info {
  flex: 1;
}

.history-title {
  margin: 0 0 4px 0;
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.history-time {
  margin: 0;
  font-size: 12px;
  color: #999;
}

.history-actions {
  margin-left: 12px;
}

.history-action-btn {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: all 0.3s;
}

.history-action-btn:hover {
  background: #f5f5f5;
  color: #ff2442;
}

/* 订单样式 */
.orders-list {
  padding: 0;
}

.order-item {
  background: white;
  margin-bottom: 12px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.order-id {
  font-size: 14px;
  color: #666;
}

.order-status {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 12px;
  font-weight: 500;
}

.status-pending {
  background: #fff0f0;
  color: #ff2442;
}

.status-paid {
  background: #f0f7ff;
  color: #1989fa;
}

.status-shipped {
  background: #f0f9ff;
  color: #07c160;
}

.status-completed {
  background: #f6ffed;
  color: #52c41a;
}

.status-cancelled {
  background: #f5f5f5;
  color: #999;
}

.order-content {
  display: flex;
  padding: 16px;
  gap: 12px;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
}

.product-info {
  flex: 1;
}

.product-name {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.product-spec {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #666;
}

.product-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  font-size: 16px;
  color: #ff2442;
  font-weight: 600;
}

.quantity {
  font-size: 14px;
  color: #999;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
}

.order-total {
  font-size: 14px;
  color: #333;
}

.total-price {
  font-size: 16px;
  color: #ff2442;
  font-weight: 600;
}

.order-actions {
  display: flex;
  gap: 8px;
}

.order-action-btn {
  padding: 6px 12px;
  border: 1px solid #e8e8e8;
  background: white;
  border-radius: 16px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.order-action-btn.cancel {
  color: #666;
  border-color: #d9d9d9;
}

.order-action-btn.cancel:hover {
  background: #f5f5f5;
}

.order-action-btn.pay {
  background: #ff2442;
  color: white;
  border-color: #ff2442;
}

.order-action-btn.pay:hover {
  background: #e0203e;
}

.order-action-btn.confirm {
  background: #07c160;
  color: white;
  border-color: #07c160;
}

.order-action-btn.confirm:hover {
  background: #06a652;
}

.order-action-btn.review {
  background: #1989fa;
  color: white;
  border-color: #1989fa;
}

.order-action-btn.review:hover {
  background: #177ee6;
}

/* 原有弹窗样式保持不变 */
.xiaohongshu-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.xiaohongshu-modal {
  background: white;
  border-radius: 16px 16px 0 0;
  margin-top: auto;
  min-height: 70vh;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f5f5f5;
  flex-shrink: 0;
}

.modal-close-btn {
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  color: #666;
}

.close-icon {
  width: 20px;
  height: 20px;
}

.modal-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.modal-save-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: #ff2442;
  cursor: pointer;
  padding: 8px 12px;
}

.modal-save-btn:disabled {
  color: #ccc;
  cursor: not-allowed;
}

.modal-content {
  flex: 1;
  overflow-y: auto;
  padding: 0 20px;
}

.edit-section {
  padding: 20px 0;
  border-bottom: 1px solid #f5f5f5;
}

.edit-section:last-child {
  border-bottom: none;
}

.section-header {
  margin-bottom: 16px;
}

.section-title {
  font-size: 14px;
  color: #999;
  font-weight: 500;
}

.avatar-edit {
  display: flex;
  justify-content: center;
}

.avatar-container {
  position: relative;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
}

.edit-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.avatar-container:hover .avatar-overlay {
  opacity: 1;
}

.camera-icon {
  width: 24px;
  height: 24px;
}

.form-item {
  display: flex;
  align-items: center;
  padding: 16px 0;
  cursor: pointer;
  border-bottom: 1px solid #f5f5f5;
}

.form-item:last-child {
  border-bottom: none;
}

.form-label {
  font-size: 16px;
  color: #333;
  width: 80px;
  flex-shrink: 0;
}

.form-value {
  flex: 1;
  font-size: 16px;
  color: #333;
  margin-right: 8px;
}

.description-value {
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.arrow-icon {
  width: 16px;
  height: 16px;
  color: #ccc;
  flex-shrink: 0;
}

.copy-btn {
  font-size: 14px;
  color: #ff2442;
  padding: 6px 12px;
  border: 1px solid #ff2442;
  border-radius: 12px;
  cursor: pointer;
}

/* 字段编辑弹窗 */
.field-edit-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1001;
  display: flex;
  flex-direction: column;
}

.field-edit-modal {
  background: white;
  border-radius: 16px 16px 0 0;
  margin-top: auto;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}

.field-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f5f5f5;
}

.field-modal-cancel {
  background: none;
  border: none;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.field-modal-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.field-modal-save {
  background: none;
  border: none;
  font-size: 14px;
  color: #ff2442;
  cursor: pointer;
}

.field-modal-save:disabled {
  color: #ccc;
  cursor: not-allowed;
}

.field-modal-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.field-input-group {
  margin-bottom: 20px;
}

.field-input {
  width: 100%;
  border: none;
  border-bottom: 1px solid #e8e8e8;
  padding: 12px 0;
  font-size: 16px;
  outline: none;
}

.field-input:focus {
  border-bottom-color: #ff2442;
}

.field-textarea {
  width: 100%;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px;
  font-size: 16px;
  resize: none;
  outline: none;
  font-family: inherit;
}

.field-textarea:focus {
  border-color: #ff2442;
}

.char-count {
  text-align: right;
  font-size: 12px;
  color: #999;
  margin-top: 8px;
}

.field-error {
  color: #ff2442;
  font-size: 12px;
  margin-top: 8px;
}

.gender-options,
.location-options {
  display: flex;
  flex-direction: column;
}

.gender-option,
.location-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
}

.gender-option:last-child,
.location-option:last-child {
  border-bottom: none;
}

.gender-option.selected,
.location-option.selected {
  color: #ff2442;
}

.check-icon {
  width: 20px;
  height: 20px;
}

.birthday-input {
  width: 100%;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px;
  font-size: 16px;
  outline: none;
}

/* 头像预览弹窗 */
.avatar-preview-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  z-index: 1002;
  display: flex;
  flex-direction: column;
}

.avatar-preview-modal {
  background: white;
  border-radius: 16px 16px 0 0;
  margin-top: auto;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f5f5f5;
}

.preview-cancel {
  background: none;
  border: none;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.preview-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.preview-confirm {
  background: none;
  border: none;
  font-size: 14px;
  color: #ff2442;
  cursor: pointer;
}

.preview-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.preview-image {
  width: 300px;
  height: 300px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 20px;
}

.preview-tips {
  color: #999;
  font-size: 14px;
}

/* 设置弹窗 */
.settings-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.settings-modal {
  background: white;
  border-radius: 16px 16px 0 0;
  margin-top: auto;
  min-height: 60vh;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}

.settings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f5f5f5;
}

.settings-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.settings-close-btn {
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  color: #666;
}

.settings-content {
  flex: 1;
  overflow-y: auto;
  padding: 0 20px;
}

.settings-section {
  padding: 20px 0;
  border-bottom: 1px solid #f5f5f5;
}

.settings-section:last-child {
  border-bottom: none;
}

.settings-section .section-title {
  font-size: 14px;
  color: #999;
  font-weight: 500;
  margin-bottom: 16px;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
}

.setting-item.clickable {
  cursor: pointer;
}

.setting-info {
  flex: 1;
}

.setting-name {
  display: block;
  font-size: 16px;
  color: #333;
  margin-bottom: 4px;
}

.setting-name.danger {
  color: #ff2442;
}

.setting-desc {
  font-size: 12px;
  color: #999;
}

.switch {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: .4s;
  border-radius: 24px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: #ff2442;
}

input:checked + .slider:before {
  transform: translateX(20px);
}

.bind-btn {
  padding: 6px 12px;
  border: 1px solid #ff2442;
  color: #ff2442;
  background: white;
  border-radius: 12px;
  cursor: pointer;
  font-size: 12px;
}

/* 安全设置弹窗 */
.security-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1001;
  display: flex;
  flex-direction: column;
}

.security-modal {
  background: white;
  border-radius: 16px 16px 0 0;
  margin-top: auto;
  max-height: 50vh;
  display: flex;
  flex-direction: column;
}

.security-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f5f5f5;
}

.security-cancel {
  background: none;
  border: none;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.security-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.security-save {
  background: none;
  border: none;
  font-size: 14px;
  color: #ff2442;
  cursor: pointer;
}

.security-content {
  flex: 1;
  padding: 20px;
}

.form-group {
  margin-bottom: 16px;
}

.password-input {
  width: 100%;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px;
  font-size: 16px;
  outline: none;
}

.password-input:focus {
  border-color: #ff2442;
}

/* 确认弹窗 */
.confirm-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1001;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.confirm-modal {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 300px;
  overflow: hidden;
}

.confirm-content {
  padding: 24px 20px;
  text-align: center;
}

.confirm-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.confirm-message {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.confirm-actions {
  display: flex;
  border-top: 1px solid #f5f5f5;
}

.confirm-cancel,
.confirm-ok {
  flex: 1;
  padding: 16px;
  border: none;
  background: none;
  font-size: 16px;
  cursor: pointer;
}

.confirm-cancel {
  color: #666;
  border-right: 1px solid #f5f5f5;
}

.confirm-ok {
  color: #ff2442;
  font-weight: 500;
}

/* 动画效果 */
.xiaohongshu-modal,
.field-edit-modal,
.avatar-preview-modal,
.settings-modal,
.security-modal {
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

/* 响应式设计 */
@media (max-width: 768px) {
  .user-info {
    flex-direction: column;
    text-align: center;
  }
  
  .user-stats {
    justify-content: center;
  }
  
  .notes-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .xiaohongshu-modal {
    border-radius: 16px 16px 0 0;
    min-height: 60vh;
  }
  
  .history-item {
    padding: 12px 16px;
  }
  
  .history-cover {
    width: 50px;
    height: 50px;
  }
  
  .order-content {
    padding: 12px;
  }
  
  .product-image {
    width: 60px;
    height: 60px;
  }
  
  .order-actions {
    flex-direction: column;
    gap: 6px;
  }
  
  .order-action-btn {
    padding: 4px 8px;
    font-size: 11px;
  }
}

/* 触摸友好的交互 */
@media (hover: none) and (pointer: coarse) {
  .tab-btn,
  .edit-profile-btn,
  .share-profile-btn,
  .settings-btn,
  .form-item,
  .setting-item.clickable {
    min-height: 44px;
  }
  
  .user-note {
    cursor: default;
  }
  
  .user-note:hover img {
    transform: none;
  }
  
  .avatar-container:hover .avatar-overlay {
    opacity: 1;
  }
}
</style>