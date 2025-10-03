<!-- Login.vue -->
<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <h1>小红书</h1>
        <p>标记我的生活</p>
      </div>
      
      <div class="login-form">
        <h2>登录小红书</h2>
        
        <van-form @submit="handleLogin">
          <van-cell-group>
            <van-field
              v-model="loginForm.phone"
              name="phone"
              label="手机号"
              placeholder="请输入手机号"
              :rules="[{ required: true, message: '请输入手机号' }]"
            />
            <van-field
              v-model="loginForm.password"
              type="password"
              name="password"
              label="密码"
              placeholder="请输入密码"
              :rules="[{ required: true, message: '请输入密码' }]"
            />
          </van-cell-group>
          
          <div class="form-actions">
            <van-button 
              round 
              block 
              type="primary" 
              native-type="submit"
              class="login-btn"
            >
              登录
            </van-button>
          </div>
        </van-form>
        
        <div class="login-options">
          <div class="option-item" @click="goToForgetPassword">
            忘记密码
          </div>
          <div class="option-item" @click="toggleLoginMethod">
            {{ showQRCode ? '密码登录' : '扫码登录' }}
          </div>
        </div>
        
        <div class="qrcode-login" v-if="showQRCode">
          <div class="qrcode-container">
            <div class="qrcode-placeholder">
              <van-icon name="qr-invalid" size="80" color="#ccc" />
              <p>请使用小红书APP扫码登录</p>
            </div>
          </div>
        </div>
        
        <div class="divider">
          <span>或</span>
        </div>
        
        <div class="third-party-login">
          <h3>其他登录方式</h3>
          <div class="third-party-buttons">
            <button class="third-party-btn wechat">
              <van-icon name="wechat" size="20" />
              微信
            </button>
            <button class="third-party-btn qq">
              <van-icon name="qq" size="20" />
              QQ
            </button>
            <button class="third-party-btn weibo">
              <van-icon name="weibo" size="20" />
              微博
            </button>
          </div>
        </div>
        
        <div class="register-link">
          还没有账号？<span @click="goToRegister">立即注册</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

const router = useRouter()

const loginForm = ref({
  phone: '',
  password: ''
})

const showQRCode = ref(false)

const handleLogin = () => {
  // 模拟登录成功
  showToast('登录成功')
  setTimeout(() => {
    router.push('/')
  }, 1000)
}

const toggleLoginMethod = () => {
  showQRCode.value = !showQRCode.value
}

const goToForgetPassword = () => {
  showToast('忘记密码功能开发中')
}

const goToRegister = () => {
  router.push('/register')
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #ff2442 0%, #ff6b8b 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-container {
  background: white;
  border-radius: 20px;
  padding: 40px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h1 {
  color: #ff2442;
  font-size: 32px;
  font-weight: bold;
  margin: 0 0 8px 0;
}

.login-header p {
  color: #666;
  margin: 0;
  font-size: 14px;
}

.login-form h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
  font-size: 24px;
  font-weight: 600;
}

.form-actions {
  margin: 30px 0 20px 0;
}

.login-btn {
  background: #ff2442;
  border: none;
  height: 44px;
  font-size: 16px;
  font-weight: 500;
}

.login-options {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.option-item {
  color: #666;
  font-size: 14px;
  cursor: pointer;
  transition: color 0.3s;
}

.option-item:hover {
  color: #ff2442;
}

.qrcode-login {
  text-align: center;
  margin-bottom: 20px;
}

.qrcode-container {
  padding: 30px;
  border: 1px solid #f0f0f0;
  border-radius: 12px;
}

.qrcode-placeholder {
  color: #999;
}

.qrcode-placeholder p {
  margin: 16px 0 0 0;
  font-size: 14px;
}

.divider {
  position: relative;
  text-align: center;
  margin: 30px 0;
  color: #ccc;
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background: #f0f0f0;
}

.divider span {
  background: white;
  padding: 0 20px;
  position: relative;
  z-index: 1;
}

.third-party-login {
  text-align: center;
  margin-bottom: 30px;
}

.third-party-login h3 {
  margin: 0 0 20px 0;
  color: #666;
  font-size: 14px;
  font-weight: normal;
}

.third-party-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.third-party-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: none;
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  color: #666;
  font-size: 12px;
  width: 80px;
}

.third-party-btn:hover {
  border-color: #ff2442;
  color: #ff2442;
  transform: translateY(-2px);
}

.third-party-btn.wechat:hover {
  border-color: #07c160;
  color: #07c160;
}

.third-party-btn.qq:hover {
  border-color: #12b7f5;
  color: #12b7f5;
}

.third-party-btn.weibo:hover {
  border-color: #e6162d;
  color: #e6162d;
}

.register-link {
  text-align: center;
  color: #666;
  font-size: 14px;
}

.register-link span {
  color: #ff2442;
  cursor: pointer;
  font-weight: 500;
}

.register-link span:hover {
  text-decoration: underline;
}
</style>