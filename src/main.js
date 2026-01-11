import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

// 创建Vue应用
const app = createApp(App)

// 烟花特效实现
class FireworksEffect {
  constructor() {
    this.fireworksCanvas = null;
    this.fireworks = [];
    this.mouse = { x: 0, y: 0 };
    this.lastMouseMove = Date.now();
    this.autoFireworkInterval = null;
    this.fireworksCtx = null;
    this.animationId = null;
  }

  init() {
    // 创建画布
    this.fireworksCanvas = document.createElement('canvas');
    this.fireworksCanvas.id = 'fireworks-canvas';
    this.fireworksCanvas.style.position = 'fixed';
    this.fireworksCanvas.style.top = '0';
    this.fireworksCanvas.style.left = '0';
    this.fireworksCanvas.style.width = '100%';
    this.fireworksCanvas.style.height = '100%';
    this.fireworksCanvas.style.pointerEvents = 'none';
    this.fireworksCanvas.style.zIndex = '15';

    document.body.appendChild(this.fireworksCanvas);

    this.fireworksCtx = this.fireworksCanvas.getContext('2d');
    this.fireworks = [];
    this.mouse = { x: 0, y: 0 };

    // 鼠标移动事件
    document.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.lastMouseMove = Date.now();
      this.createTrailParticles(this.mouse.x, this.mouse.y);
    });

    // 点击事件
    document.addEventListener('click', () => {
      this.createFirework(this.mouse.x, this.mouse.y);
    });

    // 自动烟花生成机制
    this.autoFireworkInterval = setInterval(() => this.checkAutoFirework(), 100);

    // 设置画布大小
    this.resizeCanvas();

    // 监听窗口大小变化
    window.addEventListener('resize', () => this.resizeCanvas());

    // 开始动画
    this.animate();
  }

  createTrailParticles(x, y) {
    for (let i = 0; i < 5; i++) {
      this.fireworks.push({
        x: x,
        y: y,
        speedX: (Math.random() - 0.5) * 2,
        speedY: (Math.random() - 0.5) * 2,
        life: 1,
        decay: 0.015,
        color: `hsl(${Math.random() * 360}, 100%, 50%)`,
        size: Math.random() * 2 + 1
      });
    }
  }

  createAutoFirework() {
    const x = Math.random() * window.innerWidth;
    const y = Math.random() * window.innerHeight * 0.7 + window.innerHeight * 0.1; // 避免在底部生成

    for (let i = 0; i < 25; i++) {
      const angle = (Math.PI * 2 * i) / 25;
      const speed = Math.random() * 4 + 2;
      this.fireworks.push({
        x: x,
        y: y,
        speedX: Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed,
        life: 1,
        decay: 0.008,
        color: `hsl(${Math.random() * 360}, 100%, 60%)`,
        size: Math.random() * 3 + 2
      });
    }
  }

  createFirework(x, y) {
    for (let i = 0; i < 30; i++) {
      const angle = (Math.PI * 2 * i) / 30;
      const speed = Math.random() * 3 + 2;
      this.fireworks.push({
        x: x,
        y: y,
        speedX: Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed,
        life: 1,
        decay: 0.008,
        color: `hsl(${Math.random() * 360}, 100%, 60%)`,
        size: Math.random() * 2 + 1
      });
    }
  }

  checkAutoFirework() {
    const now = Date.now();
    const timeSinceLastMove = now - this.lastMouseMove;

    // 如果鼠标超过10秒没有移动，开始自动生成烟花
    if (timeSinceLastMove > 10000 && Math.random() < 0.3) {
      this.createAutoFirework();
    }

    // 清除过多的粒子以确保性能
    if (this.fireworks.length > 200) {
      this.fireworks = this.fireworks.filter(firework => firework.life > 0.5);
    }
  }

  animate() {
    // 确保canvas和context存在
    if (!this.fireworksCanvas || !this.fireworksCtx) return;

    this.fireworksCtx.globalCompositeOperation = 'destination-out';
    this.fireworksCtx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    this.fireworksCtx.fillRect(0, 0, this.fireworksCanvas.width, this.fireworksCanvas.height);
    this.fireworksCtx.globalCompositeOperation = 'lighter';

    this.fireworks = this.fireworks.filter(firework => {
      firework.x += firework.speedX;
      firework.y += firework.speedY;
      firework.speedY += 0.02; // 重力
      firework.life -= firework.decay;

      if (firework.life > 0) {
        this.fireworksCtx.beginPath();
        this.fireworksCtx.arc(firework.x, firework.y, firework.size, 0, Math.PI * 2);
        this.fireworksCtx.fillStyle = firework.color;
        this.fireworksCtx.globalAlpha = firework.life;
        this.fireworksCtx.fill();
        return true;
      }
      return false;
    });

    this.animationId = requestAnimationFrame(() => this.animate());
  }

  resizeCanvas() {
    if (this.fireworksCanvas) {
      this.fireworksCanvas.width = window.innerWidth;
      this.fireworksCanvas.height = window.innerHeight;
    }
  }

  cleanup() {
    if (this.autoFireworkInterval) {
      clearInterval(this.autoFireworkInterval);
      this.autoFireworkInterval = null;
    }
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    if (this.fireworksCanvas) {
      document.body.removeChild(this.fireworksCanvas);
      this.fireworksCanvas = null;
      this.fireworksCtx = null;
    }
  }
}

// 星空特效实现
class StarEffect {
  constructor() {
    this.starsCanvas = null;
    this.starsCtx = null;
    this.stars = [];
    this.animationId = null;
  }

  init() {
    // 创建画布
    this.starsCanvas = document.createElement('canvas');
    this.starsCanvas.id = 'stars-canvas';
    this.starsCanvas.style.position = 'fixed';
    this.starsCanvas.style.top = '0';
    this.starsCanvas.style.left = '0';
    this.starsCanvas.style.width = '100%';
    this.starsCanvas.style.height = '100%';
    this.starsCanvas.style.pointerEvents = 'none';
    this.starsCanvas.style.zIndex = '1';

    document.body.appendChild(this.starsCanvas);

    this.starsCtx = this.starsCanvas.getContext('2d');

    // 生成星星
    this.generateStars();

    // 设置画布大小
    this.resizeCanvas();

    // 监听窗口大小变化
    window.addEventListener('resize', () => this.resizeCanvas());

    // 开始动画
    this.animate();
  }

  generateStars() {
    this.stars = [];
    const starCount = 300; // 增加星星数量
    const starColors = [
      '#ffffff', // 白色
      '#ffffcc', // 浅黄色
      '#ccccff', // 浅蓝色
      '#ffcccc', // 浅红色
      '#ccffcc', // 浅绿色
      '#ffff99', // 亮黄色
      '#ccffff', // 亮蓝色
      '#ffccff'  // 亮粉色
    ];

    for (let i = 0; i < starCount; i++) {
      this.stars.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 2 + 1, // 星星大小范围：1-3像素
        speedX: Math.random() * 0.3 + 0.1, // 水平移动速度
        speedY: Math.random() * 0.2 - 0.1, // 垂直移动速度（正负值，上下移动）
        opacity: Math.random() * 0.8 + 0.2, // 初始透明度
        maxOpacity: Math.random() * 0.5 + 0.5, // 最大透明度
        minOpacity: Math.random() * 0.3 + 0.1, // 最小透明度
        color: starColors[Math.floor(Math.random() * starColors.length)], // 随机颜色
        twinkleSpeed: Math.random() * 0.02 + 0.01, // 闪烁速度
        twinklePhase: Math.random() * Math.PI * 2, // 闪烁相位
        // 拖尾相关属性
        trailLength: Math.floor(Math.random() * 5) + 3, // 拖尾长度
        trail: [] // 拖尾数组，存储历史位置和透明度
      });
    }
  }

  animate() {
    if (!this.starsCanvas || !this.starsCtx) return;

    // 直接清除整个画布
    this.starsCtx.clearRect(0, 0, this.starsCanvas.width, this.starsCanvas.height);

    // 绘制星星
    this.stars.forEach(star => {
      // 更新星星位置
      const prevX = star.x;
      const prevY = star.y;
      
      star.x += star.speedX;
      star.y += star.speedY;

      // 边界检测
      if (star.x > this.starsCanvas.width) {
        star.x = 0;
      } else if (star.x < 0) {
        star.x = this.starsCanvas.width;
      }

      if (star.y > this.starsCanvas.height) {
        star.y = 0;
      } else if (star.y < 0) {
        star.y = this.starsCanvas.height;
      }

      // 星星闪烁效果
      star.twinklePhase += star.twinkleSpeed;
      star.opacity = star.minOpacity + (star.maxOpacity - star.minOpacity) * 
        Math.abs(Math.sin(star.twinklePhase));
      
      // 更新拖尾数组
      // 添加当前位置到拖尾数组开头
      star.trail.unshift({
        x: prevX,
        y: prevY,
        opacity: star.opacity
      });
      
      // 限制拖尾长度
      if (star.trail.length > star.trailLength) {
        star.trail.pop();
      }
      
      // 绘制拖尾效果
      for (let i = star.trail.length - 1; i >= 0; i--) {
        const trailPoint = star.trail[i];
        // 拖尾透明度随时间变浅
        const trailOpacity = trailPoint.opacity * (i / star.trail.length) * 0.5;
        
        // 创建拖尾的径向渐变
        const trailGradient = this.starsCtx.createRadialGradient(
          trailPoint.x, trailPoint.y, 0,
          trailPoint.x, trailPoint.y, star.size * 2 * (i / star.trail.length + 0.5)
        );
        trailGradient.addColorStop(0, star.color);
        trailGradient.addColorStop(0.5, star.color + Math.floor(trailOpacity * 255).toString(16).padStart(2, '0'));
        trailGradient.addColorStop(1, 'transparent');
        
        // 绘制拖尾发光外圈
        this.starsCtx.save();
        this.starsCtx.beginPath();
        this.starsCtx.arc(trailPoint.x, trailPoint.y, star.size * 2 * (i / star.trail.length + 0.5), 0, Math.PI * 2);
        this.starsCtx.fillStyle = trailGradient;
        this.starsCtx.globalAlpha = trailOpacity;
        this.starsCtx.fill();
        
        // 绘制拖尾星星本体
        this.starsCtx.beginPath();
        this.starsCtx.arc(trailPoint.x, trailPoint.y, star.size * (i / star.trail.length + 0.5), 0, Math.PI * 2);
        this.starsCtx.fillStyle = star.color;
        this.starsCtx.fill();
        this.starsCtx.restore();
      }
      
      // 绘制星星本体
      this.starsCtx.save();
      
      // 创建星星本体的径向渐变
      const starGradient = this.starsCtx.createRadialGradient(
        star.x, star.y, 0,
        star.x, star.y, star.size * 3
      );
      starGradient.addColorStop(0, star.color);
      starGradient.addColorStop(0.5, star.color + Math.floor(star.opacity * 255).toString(16).padStart(2, '0'));
      starGradient.addColorStop(1, 'transparent');
      
      // 绘制星星本体发光外圈
      this.starsCtx.beginPath();
      this.starsCtx.arc(star.x, star.y, star.size * 3, 0, Math.PI * 2);
      this.starsCtx.fillStyle = starGradient;
      this.starsCtx.globalAlpha = star.opacity;
      this.starsCtx.fill();
      
      // 绘制星星本体
      this.starsCtx.beginPath();
      this.starsCtx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      this.starsCtx.fillStyle = star.color;
      this.starsCtx.fill();
      
      this.starsCtx.restore();
    });

    this.animationId = requestAnimationFrame(() => this.animate());
  }

  resizeCanvas() {
    if (this.starsCanvas) {
      this.starsCanvas.width = window.innerWidth;
      this.starsCanvas.height = window.innerHeight;
    }
  }

  cleanup() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    if (this.starsCanvas) {
      document.body.removeChild(this.starsCanvas);
      this.starsCanvas = null;
      this.starsCtx = null;
    }
  }
}

// 初始化特效
const fireworksEffect = new FireworksEffect();
const starEffect = new StarEffect();

// 挂载Vue应用后初始化特效
app.mount('#app');

// 初始化特效
fireworksEffect.init();
starEffect.init();

// 页面卸载时清理资源
window.addEventListener('beforeunload', () => {
  fireworksEffect.cleanup();
  starEffect.cleanup();
});
