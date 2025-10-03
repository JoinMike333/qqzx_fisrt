export interface User {
  id: string
  name: string
  avatar: string
  bio: string
  followers: number
  following: number
  likes: number
  isFollowing: boolean
  ipLocation: string
  notes?: Note[] // 用户发布的笔记
  collectedNotes?: Note[] // 用户收藏的笔记
  likedNotes?: Note[] // 用户点赞的笔记
}

export interface Comment {
  id: string
  user: User
  content: string
  time: string
  likes: number
  isLiked: boolean
  replies?: Comment[]
  parentId?: string // 父评论ID，用于回复
}

export interface Video {
  id: string
  title: string
  description: string
  videoUrl: string
  coverUrl: string
  author: User
  likes: number
  comments: number
  shares: number
  collects: number
  isLiked: boolean
  isCollected: boolean
  isFollowing: boolean
  uploadTime: string
  tags: string[]
}

export interface Note {
  id: string
  title: string
  content: string
  images: string[]
  author: User
  likes: number
  comments: number
  shares: number
  collects: number
  isLiked: boolean
  isCollected: boolean
  publishTime: string
  location?: string
  tags: string[]
  readCount?: number
}

export interface ShortVideo {
  id: string
  title: string
  description: string
  videoUrl: string
  coverUrl: string
  author: User
  likes: number
  comments: number
  shares: number
  collects: number
  isLiked: boolean
  isCollected: boolean
  isFollowing: boolean
  uploadTime: string
  duration: number
  music: {
    name: string
    author: string
    cover: string
  }
  tags: string[]
  playCount: number
}