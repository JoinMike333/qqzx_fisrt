<template>
  <div class="nav-bar">
    <div class="nav-content">
      <div class="nav-left">
        <slot name="left">
          <van-icon v-if="showBack" name="arrow-left" @click="handleBack" />
        </slot>
      </div>
      
      <div class="nav-title">
        <slot name="title">
          {{ title }}
        </slot>
      </div>
      
      <div class="nav-right">
        <slot name="right">
          <van-icon name="search" @click="handleSearch" />
        </slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

interface Props {
  title?: string
  showBack?: boolean
}

withDefaults(defineProps<Props>(), {
  title: '小红书',
  showBack: false
})

const router = useRouter()

const handleBack = () => {
  router.back()
}

const handleSearch = () => {
  showToast('搜索功能开发中')
}
</script>

<style scoped>
.nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
}

.nav-content {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 15px;
  max-width: 414px;
  margin: 0 auto;
}

.nav-left, .nav-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.nav-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}
</style>