<!-- Register.vue -->
<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-header">
        <h1>小红书</h1>
        <p>标记我的生活</p>
      </div>
      
      <div class="register-form">
        <h2>注册小红书账号</h2>
        
        <van-form @submit="handleRegister">
          <van-cell-group>
            <van-field
              v-model="registerForm.phone"
              name="phone"
              label="手机号"
              placeholder="请输入手机号"
              :rules="[
                { required: true, message: '请输入手机号' },
                { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确' }
              ]"
            />
            <van-field
              v-model="registerForm.smsCode"
              name="smsCode"
              label="验证码"
              placeholder="请输入验证码"
              :rules="[{ required: true, message: '请输入验证码' }]"
            >
              <template #button>
                <van-button 
                  size="small" 
                  type="primary" 
                  :disabled="smsCountdown > 0"
                  @click="sendSmsCode"
                >
                  {{ smsCountdown > 0 ? `${smsCountdown}s` : '发送验证码' }}
                </van-button>
              </template>
            </van-field>
            <van-field
              v-model="registerForm.password"
              type="password"
              name="password"
              label="密码"
              placeholder="请输入密码（6-20位字符）"
              :rules="[
                { required: true, message: '请输入密码' },
                { pattern: /^.{6,20}$/, message: '密码长度6-20位' }
              ]"
            />
            <van-field
              v-model="registerForm.confirmPassword"
              type="password"
              name="confirmPassword"
              label="确认密码"
              placeholder="请再次输入密码"
              :rules="[
                { required: true, message: '请确认密码' },
                { validator: validateConfirmPassword, message: '两次输入密码不一致' }
              ]"
            />
          </van-cell-group>
          
          <div class="form-agreement">
            <van-checkbox v-model="agreed" shape="square">
              我已阅读并同意
              <span class="agreement-link" @click.stop="showAgreement">
                《小红书用户协议》
              </span>
              和
              <span class="agreement-link" @click.stop="showPrivacy">
                《隐私政策》
              </span>
            </van-checkbox>
          </div>
          
          <div class="form-actions">
            <van-button 
              round 
              block 
              type="primary" 
              native-type="submit"
              class="register-btn"
              :disabled="!agreed"
            >
              注册
            </van-button>
          </div>
        </van-form>
        
        <div class="login-link">
          已有账号？<span @click="goToLogin">立即登录</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'

const router = useRouter()

const registerForm = ref({
  phone: '',
  smsCode: '',
  password: '',
  confirmPassword: ''
})

const agreed = ref(false)
const smsCountdown = ref(0)

const validateConfirmPassword = (val: string) => {
  return val === registerForm.value.password
}

const sendSmsCode = () => {
  if (!registerForm.value.phone) {
    showToast('请输入手机号')
    return
  }
  
  if (!/^1[3-9]\d{9}$/.test(registerForm.value.phone)) {
    showToast('手机号格式不正确')
    return
  }
  
  // 模拟发送验证码
  showToast('验证码已发送')
  smsCountdown.value = 60
  
  const timer = setInterval(() => {
    smsCountdown.value--
    if (smsCountdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

const handleRegister = () => {
  if (!agreed.value) {
    showToast('请同意用户协议和隐私政策')
    return
  }
  
  // 模拟注册成功
  showToast('注册成功')
  setTimeout(() => {
    router.push('/login')
  }, 1000)
}

const showAgreement = () => {
  showConfirmDialog({
    title: '用户协议',
    message: '这里是小红书用户协议内容...',
    confirmButtonText: '同意',
    cancelButtonText: '取消'
  })
}

const showPrivacy = () => {
  showConfirmDialog({
    title: '隐私政策',
    message: '这里是小红书隐私政策内容...',
    confirmButtonText: '同意',
    cancelButtonText: '取消'
  })
}

const goToLogin = () => {
  router.push('/login')
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #ff2442 0%, #ff6b8b 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.register-container {
  background: white;
  border-radius: 20px;
  padding: 40px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.register-header {
  text-align: center;
  margin-bottom: 30px;
}

.register-header h1 {
  color: #ff2442;
  font-size: 32px;
  font-weight: bold;
  margin: 0 0 8px 0;
}

.register-header p {
  color: #666;
  margin: 0;
  font-size: 14px;
}

.register-form h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
  font-size: 24px;
  font-weight: 600;
}

.form-agreement {
  margin: 20px 0;
  padding: 0 16px;
}

.agreement-link {
  color: #ff2442;
  cursor: pointer;
}

.agreement-link:hover {
  text-decoration: underline;
}

.form-actions {
  margin: 30px 0 20px 0;
}

.register-btn {
  background: #ff2442;
  border: none;
  height: 44px;
  font-size: 16px;
  font-weight: 500;
}

.register-btn:disabled {
  background: #ccc;
}

.login-link {
  text-align: center;
  color: #666;
  font-size: 14px;
}

.login-link span {
  color: #ff2442;
  cursor: pointer;
  font-weight: 500;
}

.login-link span:hover {
  text-decoration: underline;
}

/* 响应式调整 */
@media (max-width: 480px) {
  .register-container {
    padding: 30px 20px;
    margin: 20px;
  }
  
  .register-header h1 {
    font-size: 28px;
  }
  
  .register-form h2 {
    font-size: 20px;
  }
}
</style>