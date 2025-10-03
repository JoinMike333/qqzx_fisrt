<template>
  <div class="tab-bar">
    <van-tabbar v-model="active" fixed placeholder>
      <van-tabbar-item name="home" icon="home-o" @click="goTo('/')">首页</van-tabbar-item>
      <van-tabbar-item name="discover" icon="search" @click="goTo('/discover')">发现</van-tabbar-item>
      <van-tabbar-item name="add" icon="add" @click="handleAdd">发布</van-tabbar-item>
      <van-tabbar-item name="message" icon="chat-o" @click="goTo('/message')">消息</van-tabbar-item>
      <van-tabbar-item name="profile" icon="user-o" @click="goTo('/profile')">我</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

const active = ref('home')
const router = useRouter()

const goTo = (path: string) => {
  router.push(path)
}

const handleAdd = () => {
  showToast('发布功能开发中')
}
</script>

<style scoped>
.tab-bar {
  z-index: 1000;
}
</style>