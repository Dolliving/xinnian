<template>
  <div class="container">
    <!-- 顶部标题 -->
    <header class="header">
      <h1 class="main-title">2026新年快乐</h1>
      <h2 class="horse-year">丙午马年</h2>
    </header>

    <!-- 主要内容区域 -->
    <main class="main-content">
      <!-- 左侧祝福语 -->
      <section class="left-blessing">
        <div class="blessing-icon">
          <i class="fas fa-star"></i>
        </div>
        <h3 class="blessing-title">祝福</h3>
        <div class="blessing-content">{{ leftBlessing }}</div>
      </section>

      <!-- 中央内容区域 -->
      <section class="center-content">
        <!-- 日期显示区域 -->
        <div class="date-display">
          <div class="lunar-date">
            <div class="lunar-date-title">农历日期</div>
            <div class="lunar-date-main">{{ lunarDate }}</div>
            <div class="lunar-date-sub">{{ lunarYear }}</div>
          </div>

          <div class="solar-date">
            <div class="solar-date-title">公历日期</div>
            <div class="solar-date-main">{{ solarDate }}</div>
            <div class="solar-date-sub">{{ solarYear }}</div>
          </div>
        </div>

        <!-- 倒计时区域 -->
        <section class="countdown-section" :class="{ 'new-year-celebration': isNewYear }">
          <h2 class="countdown-title">{{ countdownTitle }}</h2>
          <div class="countdown-timer">
            <div class="countdown-item" data-unit="days">
              <span class="countdown-number">{{ countdown.days }}</span>
              <span class="countdown-label">天</span>
            </div>
            <div class="countdown-item" data-unit="hours">
              <span class="countdown-number">{{ countdown.hours }}</span>
              <span class="countdown-label">时</span>
            </div>
            <div class="countdown-item" data-unit="minutes">
              <span class="countdown-number">{{ countdown.minutes }}</span>
              <span class="countdown-label">分</span>
            </div>
            <div class="countdown-item" data-unit="seconds">
              <span class="countdown-number">{{ countdown.seconds }}</span>
              <span class="countdown-label">秒</span>
            </div>
          </div>
          <div class="countdown-message">{{ countdownMessage }}</div>
        </section>
      </section>

      <!-- 右侧祝福语 -->
      <section class="right-blessing">
        <div class="blessing-icon">
          <i class="fas fa-heart"></i>
        </div>
        <h3 class="blessing-title">寄语</h3>
        <div class="blessing-content">{{ rightBlessing }}</div>
      </section>
    </main>

    <!-- 底部信息 -->
    <footer class="footer">
      <p class="footer-text">愿您在新的一年里心想事成，万事如意！</p>
      <p class="footer-text">点击祝福语可复制内容，双击查看特效 ✨</p>
    </footer>
  </div>

  <!-- 桌宠组件 -->
  <PetComponent />
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import PetComponent from './components/PetComponent.vue'

// 祝福语数据 - 祝福数组
const blessings = [
  '祝您新年快乐，恭喜发财！',
  '祝您身体健康，工作顺利！',
  '祝您万事如意，心想事成！',
  '祝您阖家幸福，美满安康！',
  '祝您事业蒸蒸日上，财源广进！',
  '祝您学业有成，前程似锦！',
  '祝您龙马精神，吉祥如意！',
  '祝您福如东海，寿比南山！',
  '祝您春风得意，步步高升！',
  '祝您平安喜乐，岁岁无忧！'
]

// 寄语数组
const messages = [
  '愿新的一年里，幸福与你常相伴！',
  '愿所有的美好都如期而至！',
  '愿你在新的一年里收获满满！',
  '愿你所遇皆温暖，所想皆成真！',
  '愿你在新的一年里事业有成，家庭美满！',
  '愿你心如花木，向阳而生！',
  '愿你在新的一年里遇见更好的自己！',
  '愿你所行皆坦途，所遇皆良人！',
  '愿你在新的一年里充满阳光和希望！',
  '愿你在新的一年里平安健康，快乐无忧！'
]

// 初始化祝福和寄语
const leftBlessing = ref('')
const rightBlessing = ref('')

// 随机获取祝福
function getRandomBlessing() {
  return blessings[Math.floor(Math.random() * blessings.length)]
}

// 随机获取寄语
function getRandomMessage() {
  return messages[Math.floor(Math.random() * messages.length)]
}

// 更新祝福和寄语
function updateBlessings() {
  leftBlessing.value = getRandomBlessing()
  rightBlessing.value = getRandomMessage()
}

// 日期数据
const lunarDate = ref('计算中...')
const lunarYear = ref('马年')
const solarDate = ref('计算中...')
const solarYear = ref('2026年')

// 倒计时数据
const countdown = reactive({
  days: '00',
  hours: '00',
  minutes: '00',
  seconds: '00'
})
const countdownTitle = ref('距离下个春节还有')
const countdownMessage = ref('让我们一起迎接新年的到来！')
const isNewYear = ref(false)

// 页面加载完成后初始化
onMounted(() => {
  updateDates()
  initCountdown()
  alignDateHeights()
  updateBlessings()
  
  // 响应式调整
  window.addEventListener('resize', resizeHandler)
})

// 页面卸载时清理资源
onUnmounted(() => {
  window.removeEventListener('resize', resizeHandler)
  if (countdownInterval) {
    clearInterval(countdownInterval)
  }
})

// 农历日期计算备用实现
const LunarCalendar = {
  // 生肖
  zodiacAnimals: ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'],
  // 天干
  heavenlyStems: ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'],
  // 地支
  earthlyBranches: ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'],
  // 农历月份名称
  lunarMonthNames: ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'],
  // 农历日期名称
  lunarDayNames: ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'],
  
  // 简化的农历计算
  solar2lunar: function(year, month, day) {
    // 简单的映射，实际应该使用更复杂的算法
    const zodiacIndex = (year - 4) % 12;
    const stemIndex = (year - 4) % 10;
    const branchIndex = (year - 4) % 12;
    const ganZhiYear = this.heavenlyStems[stemIndex] + this.earthlyBranches[branchIndex];
    
    return {
      IMonthCn: this.lunarMonthNames[month - 1],
      IDayCn: this.lunarDayNames[day - 1],
      gzYear: ganZhiYear,
      Animal: this.zodiacAnimals[zodiacIndex]
    };
  }
};

// 日期更新
function updateDates() {
  const now = new Date()
  updateLunarDate(now)
  updatePageTitle()
}

function updateLunarDate(solarDateObj) {
  try {
    let lunar;
    // 优先使用全局的 solarLunar 对象，如果不存在则使用备用实现
    if (window.solarLunar && window.solarLunar.solar2lunar) {
      lunar = window.solarLunar.solar2lunar(
        solarDateObj.getFullYear(),
        solarDateObj.getMonth() + 1,
        solarDateObj.getDate()
      );
    } else {
      // 使用备用实现
      lunar = LunarCalendar.solar2lunar(
        solarDateObj.getFullYear(),
        solarDateObj.getMonth() + 1,
        solarDateObj.getDate()
      );
    }

    lunarDate.value = `${lunar.IMonthCn} ${lunar.IDayCn}`
    lunarYear.value = `${lunar.gzYear}年 ${lunar.Animal}年`
    solarDate.value = `${solarDateObj.getMonth() + 1}月${solarDateObj.getDate()}日`
    solarYear.value = `${solarDateObj.getFullYear()}年`
  } catch (error) {
    console.warn('农历日期计算失败:', error)
    // 降级到基本显示
    const year = solarDateObj.getFullYear();
    const month = solarDateObj.getMonth() + 1;
    const day = solarDateObj.getDate();
    lunarDate.value = `${month}月${day}日`
    lunarYear.value = `${year}年`
    solarDate.value = `${month}月${day}日`
    solarYear.value = `${year}年`
  }
}

function updatePageTitle() {
  const now = new Date()
  document.title = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 - 农历春节庆祝`
}

// 倒计时功能
let countdownInterval

function initCountdown() {
  // 清理可能存在的旧定时器
  if (countdownInterval) {
    clearInterval(countdownInterval)
  }

  // 立即更新一次
  updateCountdown()

  // 每秒更新一次
  countdownInterval = setInterval(updateCountdown, 1000)
}

function updateCountdown() {
  const now = new Date()
  const currentYear = now.getFullYear()

  // 获取下一个农历新年日期
  const nextChineseNewYear = getNextChineseNewYear(currentYear)

  // 计算剩余时间
  const timeRemaining = calculateTimeRemaining(nextChineseNewYear, now)

  // 显示倒计时
  displayCountdown(timeRemaining)
}

function getNextChineseNewYear(currentYear) {
  // 更准确的农历新年日期计算
  const chineseNewYearDates = [
    new Date(2025, 1, 17),  // 2025年2月17日（蛇年）
    new Date(2026, 1, 17),  // 2026年2月17日（马年）
    new Date(2027, 1, 6),   // 2027年2月6日（羊年）
    new Date(2028, 0, 26),  // 2028年1月26日（猴年）
    new Date(2029, 1, 14),  // 2029年2月14日（鸡年）
    new Date(2030, 1, 3),   // 2030年2月3日（狗年）
    new Date(2031, 0, 23),  // 2031年1月23日（猪年）
    new Date(2032, 1, 11),  // 2032年2月11日（鼠年）
    new Date(2033, 0, 31),  // 2033年1月31日（牛年）
    new Date(2034, 1, 19)   // 2034年2月19日（虎年）
  ]

  const now = new Date()

  // 找到下一个农历新年
  for (let date of chineseNewYearDates) {
    if (date > now) {
      return date
    }
  }

  // 如果都过了，返回第一个（下一个循环）
  return chineseNewYearDates[0]
}

function calculateTimeRemaining(targetDate, currentDate) {
  const timeLeft = targetDate.getTime() - currentDate.getTime()

  if (timeLeft <= 0) {
    // 如果已经过了新年，显示新年快乐的特殊信息
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isNewYear: true
    }
  }

  const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24))
  const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000)

  return { days, hours, minutes, seconds, isNewYear: false }
}

function displayCountdown(time) {
  if (time.isNewYear) {
    // 新年到了！
    countdown.days = '00'
    countdown.hours = '00'
    countdown.minutes = '00'
    countdown.seconds = '00'

    countdownTitle.value = '🎊 正在庆祝新年！'
    countdownMessage.value = '🎉 新年快乐！新年已经到来！🎉'
    isNewYear.value = true

    // 清理定时器，因为不需要再更新了
    if (countdownInterval) {
      clearInterval(countdownInterval)
    }
  } else {
    // 正常倒计时
    countdown.days = time.days.toString().padStart(2, '0')
    countdown.hours = time.hours.toString().padStart(2, '0')
    countdown.minutes = time.minutes.toString().padStart(2, '0')
    countdown.seconds = time.seconds.toString().padStart(2, '0')

    // 更新消息
    countdownTitle.value = '距离下个春节还有'
    countdownMessage.value = `还有 ${time.days} 天，让我们一起迎接新年的到来！`
    isNewYear.value = false
  }
}

// 响应式调整
function resizeHandler() {
  alignDateHeights()
}

function alignDateHeights() {
  const lunarDateEl = document.querySelector('.lunar-date')
  const solarDateEl = document.querySelector('.solar-date')

  if (lunarDateEl && solarDateEl) {
    const maxHeight = Math.max(lunarDateEl.offsetHeight, solarDateEl.offsetHeight)
    lunarDateEl.style.height = maxHeight + 'px'
    solarDateEl.style.height = maxHeight + 'px'
  }
}
</script>
