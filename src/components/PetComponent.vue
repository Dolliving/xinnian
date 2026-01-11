<template>
  <div class="pet-container" ref="petContainerRef" :class="{ 'dragging': isDragging }">
    <!-- 图像元素 -->
    <img 
      src="/img/door.png" 
      alt="门" 
      class="pet-state door" 
      id="door-state" 
      v-show="currentState === 'door'"
      @click="handlePetClick"
      @mousedown="handleMouseDown"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >
    <img 
      src="/img/door-person.png" 
      alt="门-人" 
      class="pet-state door-person" 
      id="door-person-state"
      v-show="currentState === 'door-person'"
      @click="handlePetClick"
      @mousedown="handleMouseDown"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >
    <img 
      src="/img/standing.png" 
      alt="静立" 
      class="pet-state standing" 
      id="standing-state"
      v-show="currentState === 'standing'"
      @click="handlePetClick"
      @mousedown="handleMouseDown"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >

    <!-- 视频元素 -->
    <!-- 预加载元数据，提高播放速度 -->
    <video 
      class="pet-state door-open" 
      id="door-open-video" 
      v-show="currentState === 'door-open'"
      loop="false" 
      preload="metadata"
      @ended="handleDoorOpenEnd"
      @mousedown="handleMouseDown"
      @canplay="handleVideoCanPlay"
      @error="handleVideoError"
    >
      <source src="/img/door-open.mp4" type="video/mp4">
      Your browser does not support the video tag.
    </video>
    <video 
      class="pet-state door-close" 
      id="door-close-video" 
      v-show="currentState === 'door-close'"
      loop="false" 
      preload="metadata"
      @ended="handleDoorCloseEnd"
      @mousedown="handleMouseDown"
      @canplay="handleVideoCanPlay"
      @error="handleVideoError"
    >
      <source src="/img/door-close.mp4" type="video/mp4">
      Your browser does not support the video tag.
    </video>
    <video 
      class="pet-state spring-couplet" 
      id="spring-couplet-video" 
      v-show="currentState === 'spring-couplet'"
      loop="false" 
      preload="metadata"
      @ended="handleSpringCoupletEnd"
      @mousedown="handleMouseDown"
      @canplay="handleVideoCanPlay"
      @error="handleVideoError"
    >
      <source src="/img/spring-couplet.mp4" type="video/mp4">
      Your browser does not support the video tag.
    </video>
    <video 
      class="pet-state put-away-couplet" 
      id="put-away-couplet-video" 
      v-show="currentState === 'put-away-couplet'"
      loop="false" 
      preload="metadata"
      @ended="handlePutAwayCoupletEnd"
      @mousedown="handleMouseDown"
      @canplay="handleVideoCanPlay"
      @error="handleVideoError"
    >
      <source src="/img/put-away-couplet.mp4" type="video/mp4">
      Your browser does not support the video tag.
    </video>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

// 状态管理
const currentState = ref('door') // 初始状态：门
const clickCount = ref(0)
const standingTimer = ref(null)
const waitingTimer = ref(null)
const isProcessing = ref(false) // 防止重复点击
const isDragging = ref(false) // 拖拽状态
const lastClickTime = ref(0) // 最后一次点击时间
const clickWindow = ref(1000) // 点击时间窗口（毫秒），在这个时间内的连续点击才会被计数
const hasOpenedDoor = ref(false) // 是否已经播放过开门动画

// 拖拽相关变量
const isMouseDown = ref(false)
const mouseDownTime = ref(0)
const mouseDownX = ref(0)
const mouseDownY = ref(0)
const offsetX = ref(0)
const offsetY = ref(0)
const DRAG_THRESHOLD = 5 // 拖拽阈值（像素），减小阈值提高拖拽灵敏度
const HOLD_THRESHOLD = 150 // 按住阈值（毫秒），减小阈值提高响应速度

// 元素引用
const petContainerRef = ref(null)
let petContainer
let doorOpenVideo
let doorCloseVideo
let springCoupletVideo
let putAwayCoupletVideo

// 页面加载完成后初始化
onMounted(() => {
  // 获取元素引用
  petContainer = petContainerRef.value
  doorOpenVideo = document.getElementById('door-open-video')
  doorCloseVideo = document.getElementById('door-close-video')
  springCoupletVideo = document.getElementById('spring-couplet-video')
  putAwayCoupletVideo = document.getElementById('put-away-couplet-video')
  
  // 初始化桌宠位置
  initPetPosition()
  
  // 添加鼠标事件监听器
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
})

// 鼠标进入事件处理
function handleMouseEnter() {
  // 鼠标悬停时可以添加一些效果，比如放大或改变样式
  // 这里暂时不添加具体效果，可以根据需求扩展
}

// 鼠标离开事件处理
function handleMouseLeave() {
  // 鼠标离开时恢复默认状态
}

// 视频可以播放事件处理
function handleVideoCanPlay(e) {
  // 视频可以播放时的处理，移除不必要的日志输出
}

// 视频错误事件处理
function handleVideoError(e) {
  console.error(`Video ${e.target.id} play error:`, e)
  // 根据不同的视频状态调用相应的结束处理函数
  const videoId = e.target.id
  switch (videoId) {
    case 'door-open-video':
      handleDoorOpenEnd()
      break
    case 'door-close-video':
      handleDoorCloseEnd()
      break
    case 'spring-couplet-video':
      handleSpringCoupletEnd()
      break
    case 'put-away-couplet-video':
      handlePutAwayCoupletEnd()
      break
    default:
      break
  }
}

// 页面卸载时清理资源
onUnmounted(() => {
  // 清理定时器
  if (standingTimer.value) {
    clearTimeout(standingTimer.value)
  }
  if (waitingTimer.value) {
    clearTimeout(waitingTimer.value)
  }
  
  // 移除事件监听器
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
  
  // 移除视频可以播放和错误事件监听器
  doorOpenVideo?.removeEventListener('canplay', handleVideoCanPlay)
  doorCloseVideo?.removeEventListener('canplay', handleVideoCanPlay)
  springCoupletVideo?.removeEventListener('canplay', handleVideoCanPlay)
  putAwayCoupletVideo?.removeEventListener('canplay', handleVideoCanPlay)
  
  doorOpenVideo?.removeEventListener('error', handleVideoError)
  doorCloseVideo?.removeEventListener('error', handleVideoError)
  springCoupletVideo?.removeEventListener('error', handleVideoError)
  putAwayCoupletVideo?.removeEventListener('error', handleVideoError)
})

// 初始化桌宠位置
function initPetPosition() {
  if (petContainer) {
    petContainer.style.left = '20px'
    petContainer.style.top = 'auto'
    petContainer.style.right = 'auto'
    petContainer.style.bottom = '20px'
  }
}

// 点击事件处理
function handlePetClick() {
  // 如果正在处理中或正在拖拽，忽略点击
  if (isProcessing.value || isDragging.value) return
  
  // 检查是否是拖拽后的点击（移动距离超过阈值）
  const now = Date.now()
  const timeDiff = now - mouseDownTime.value
  
  if (timeDiff < HOLD_THRESHOLD) {
    const currentClickTime = Date.now()
    const timeSinceLastClick = currentClickTime - lastClickTime.value
    
    // 如果两次点击间隔超过时间窗口，重置点击计数
    if (timeSinceLastClick > clickWindow.value) {
      clickCount.value = 0
    }
    
    // 更新最后一次点击时间
    lastClickTime.value = currentClickTime
    clickCount.value++
    
    switch (currentState.value) {
      case 'door':
        // 只有在时间窗口内连续点击3次，并且没有播放过开门动画才会触发开门动画
        if (clickCount.value >= 3 && !hasOpenedDoor.value) {
          // 开始开门动画
          startDoorOpenAnimation()
        }
        break
      case 'door-person':
        // 只有在时间窗口内连续点击2次才会触发关门动画
        if (clickCount.value >= 2) {
          // 开始关门动画
          startDoorCloseAnimation()
        }
        break
      // 其他状态暂时不处理点击
      default:
        break
    }
  }
}

// 鼠标按下事件处理
function handleMouseDown(e) {
  isMouseDown.value = true
  mouseDownTime.value = Date.now()
  mouseDownX.value = e.clientX
  mouseDownY.value = e.clientY
  
  const rect = e.target.getBoundingClientRect()
  offsetX.value = e.clientX - rect.left
  offsetY.value = e.clientY - rect.top
}

// 鼠标移动事件处理
function handleMouseMove(e) {
  if (!isMouseDown.value) return
  
  const timeDiff = Date.now() - mouseDownTime.value
  const xDiff = Math.abs(e.clientX - mouseDownX.value)
  const yDiff = Math.abs(e.clientY - mouseDownY.value)
  
  // 只有当移动超过阈值或按住时间超过阈值时，才开始拖拽
  if (xDiff > DRAG_THRESHOLD || yDiff > DRAG_THRESHOLD || timeDiff > HOLD_THRESHOLD) {
    if (!isDragging.value) {
      isDragging.value = true
      clickCount.value = 0 // 重置点击计数，因为这是拖拽操作
    }
    
    const newX = e.clientX - offsetX.value
    const newY = e.clientY - offsetY.value
    
    // 限制在窗口内
    const petState = document.querySelector('.pet-state:not([v-show*="false"])')
    if (!petState || !petContainer) return
    
    const maxX = window.innerWidth - petState.offsetWidth
    const maxY = window.innerHeight - petState.offsetHeight
    const constrainedX = Math.max(0, Math.min(newX, maxX))
    const constrainedY = Math.max(0, Math.min(newY, maxY))
    
    // 更新位置
    petContainer.style.left = constrainedX + 'px'
    petContainer.style.top = constrainedY + 'px'
    petContainer.style.right = 'auto'
    petContainer.style.bottom = 'auto'
  }
}

// 鼠标释放事件处理
function handleMouseUp() {
  if (isMouseDown.value) {
    isMouseDown.value = false
    
    if (isDragging.value) {
      isDragging.value = false
    }
  }
}

// 开始开门动画
function startDoorOpenAnimation() {
  // 如果已经播放过开门动画，直接切换到 door-person 状态，不重复播放动画
  if (hasOpenedDoor.value) {
    currentState.value = 'door-person'
    isProcessing.value = false
    clickCount.value = 0
    return
  }
  
  isProcessing.value = true
  clickCount.value = 0
  currentState.value = 'door-open'
  
  // 播放视频
  if (doorOpenVideo) {
    doorOpenVideo.currentTime = 0
    doorOpenVideo.play().catch(error => {
      console.error('Failed to play door open video:', error)
      // 如果播放失败，模拟播放完成
      setTimeout(() => {
        handleDoorOpenEnd()
      }, 2000)
    })
  }
}

// 开门动画结束处理
function handleDoorOpenEnd() {
  currentState.value = 'door-person'
  isProcessing.value = false
  clickCount.value = 0
  hasOpenedDoor.value = true // 设置为已播放过开门动画，防止重复播放
}

// 开始关门动画
function startDoorCloseAnimation() {
  isProcessing.value = true
  clickCount.value = 0
  currentState.value = 'door-close'
  
  // 播放视频
  if (doorCloseVideo) {
    doorCloseVideo.currentTime = 0
    doorCloseVideo.play().catch(error => {
      console.error('Failed to play door close video:', error)
      // 如果播放失败，模拟播放完成
      setTimeout(() => {
        handleDoorCloseEnd()
      }, 2000)
    })
  }
}

// 关门动画结束处理
function handleDoorCloseEnd() {
  currentState.value = 'standing'
  isProcessing.value = false
  clickCount.value = 0
  
  // 开始10秒静置倒计时
  startStandingTimer()
}

// 开始10秒静置倒计时
function startStandingTimer() {
  if (standingTimer.value) {
    clearTimeout(standingTimer.value)
  }
  
  standingTimer.value = setTimeout(() => {
    startSpringCoupletAnimation()
  }, 10000)
}

// 开始春联动画
function startSpringCoupletAnimation() {
  currentState.value = 'spring-couplet'
  
  // 播放视频
  if (springCoupletVideo) {
    springCoupletVideo.currentTime = 0
    springCoupletVideo.play().catch(error => {
      console.error('Failed to play spring couplet video:', error)
      // 如果播放失败，模拟播放完成
      setTimeout(() => {
        handleSpringCoupletEnd()
      }, 3000)
    })
  }
}

// 春联动画结束处理
function handleSpringCoupletEnd() {
  currentState.value = 'standing'
  
  // 开始5秒等待
  if (waitingTimer.value) {
    clearTimeout(waitingTimer.value)
  }
  
  waitingTimer.value = setTimeout(() => {
    startPutAwayCoupletAnimation()
  }, 5000)
}

// 开始收春联动画
function startPutAwayCoupletAnimation() {
  currentState.value = 'put-away-couplet'
  
  // 播放视频
  if (putAwayCoupletVideo) {
    putAwayCoupletVideo.currentTime = 0
    putAwayCoupletVideo.play().catch(error => {
      console.error('Failed to play put away couplet video:', error)
      // 如果播放失败，模拟播放完成
      setTimeout(() => {
        handlePutAwayCoupletEnd()
      }, 3000)
    })
  }
}

// 收春联动画结束处理
function handlePutAwayCoupletEnd() {
  currentState.value = 'standing'
  
  // 重新开始10秒静置倒计时
  startStandingTimer()
}
</script>
