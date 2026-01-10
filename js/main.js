// 主要JavaScript逻辑
let starsCanvas, particlesCanvas;
let stars = [];
let particles = [];
let animationId;
let countdownInterval; // 倒计时定时器
let isDragging = false;
let offsetX, offsetY;

document.addEventListener('DOMContentLoaded', function () {
    // 初始化各种功能
    initStars();
    initBackgroundParticles();
    updateDates();
    initCountdown(); // 初始化倒计时
    initFireworks();
    initCustomCursor();
    initBlessingFeatures(); // 初始化祝福语功能
    initPet(); // 初始化桌宠

    // 页面加载完成后，先保存原始祝福语内容
    initializeOriginalBlessings();

    // 延迟随机祝福语更新，避免与复制功能冲突
    setTimeout(showRandomBlessings, 2000);

    // 响应式调整
    window.addEventListener('resize', function () {
        resizeStarsCanvas();
        resizeParticlesCanvas();
        resizeCanvas();
        alignDateHeights();
    });

    // 页面卸载时清理资源
    window.addEventListener('beforeunload', function () {
        cleanupFireworks();
        cleanupCountdown(); // 清理倒计时定时器
        if (animationId) {
            cancelAnimationFrame(animationId);
        }
    });
});

// 初始化原始祝福语内容
function initializeOriginalBlessings() {
    const blessingSections = document.querySelectorAll('.left-blessing, .right-blessing');

    blessingSections.forEach(section => {
        const contentElement = section.querySelector('.blessing-content');
        if (contentElement) {
            const originalText = contentElement.textContent;
            originalBlessings.set(section, originalText);
        }
    });
}

// 实时倒计时功能
function initCountdown() {
    // 清理可能存在的旧定时器
    if (countdownInterval) {
        clearInterval(countdownInterval);
    }

    // 立即更新一次
    updateCountdown();

    // 每秒更新一次
    countdownInterval = setInterval(updateCountdown, 1000);
}

function cleanupCountdown() {
    if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
    }
}

function updateCountdown() {
    const now = new Date();
    const currentYear = now.getFullYear();

    // 获取下一个农历新年日期
    const nextChineseNewYear = getNextChineseNewYear(currentYear);

    // 计算剩余时间
    const timeRemaining = calculateTimeRemaining(nextChineseNewYear, now);

    // 显示倒计时
    displayCountdown(timeRemaining);
}

function getNextChineseNewYear(currentYear) {
    // 更准确的农历新年日期计算
    // 2026年农历新年：2026年2月17日
    // 2027年农历新年：2027年2月6日
    // 2028年农历新年：2028年1月26日
    const chineseNewYearDates = [
        new Date(2025, 1, 17),  // 2025年2月17日（蛇年）
        new Date(2026, 1, 17),  // 2026年2月17日（马年）
        new Date(2027, 1, 6),   // 2027年2月6日（羊年）
        new Date(2028, 0, 26),  // 2028年1月26日（猴年）
        new Date(2029, 1, 14),  // 2029年2月14日（鸡年）
        new Date(2030, 1, 3),   // 2030年2月3日（狗年）
        new Date(2031, 1, 23),  // 2031年1月23日（猪年）
        new Date(2032, 1, 11),  // 2032年2月11日（鼠年）
        new Date(2033, 0, 31),  // 2033年1月31日（牛年）
        new Date(2034, 1, 19)   // 2034年2月19日（虎年）
    ];

    const now = new Date();

    // 找到下一个农历新年
    for (let date of chineseNewYearDates) {
        if (date > now) {
            return date;
        }
    }

    // 如果都过了，返回第一个（下一个循环）
    return chineseNewYearDates[0];
}

function calculateTimeRemaining(targetDate, currentDate) {
    const timeLeft = targetDate.getTime() - currentDate.getTime();

    if (timeLeft <= 0) {
        // 如果已经过了新年，显示新年快乐的特殊信息
        return {
            days: 0,
            hours: 0,
            minutes: 0,
            seconds: 0,
            isNewYear: true
        };
    }

    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

    return { days, hours, minutes, seconds, isNewYear: false };
}

function displayCountdown(time) {
    const countdownElement = document.querySelector('.countdown-timer');
    const countdownMessage = document.querySelector('.countdown-message');
    const countdownTitle = document.querySelector('.countdown-title');

    if (countdownElement) {
        const daysElement = countdownElement.querySelector('[data-unit="days"] .countdown-number');
        const hoursElement = countdownElement.querySelector('[data-unit="hours"] .countdown-number');
        const minutesElement = countdownElement.querySelector('[data-unit="minutes"] .countdown-number');
        const secondsElement = countdownElement.querySelector('[data-unit="seconds"] .countdown-number');

        if (time.isNewYear) {
            // 新年到了！
            if (daysElement) daysElement.textContent = '00';
            if (hoursElement) hoursElement.textContent = '00';
            if (minutesElement) minutesElement.textContent = '00';
            if (secondsElement) secondsElement.textContent = '00';

            if (countdownMessage) {
                countdownMessage.textContent = '🎉 新年快乐！新年已经到来！🎉';
                countdownMessage.classList.add('celebration');
            }

            if (countdownTitle) {
                countdownTitle.textContent = '🎊 正在庆祝新年！';
            }

            // 清理定时器，因为不需要再更新了
            cleanupCountdown();

            // 添加庆祝效果
            triggerCelebrationEffect();
        } else {
            // 正常倒计时
            if (daysElement) daysElement.textContent = time.days.toString().padStart(2, '0');
            if (hoursElement) hoursElement.textContent = time.hours.toString().padStart(2, '0');
            if (minutesElement) minutesElement.textContent = time.minutes.toString().padStart(2, '0');
            if (secondsElement) secondsElement.textContent = time.seconds.toString().padStart(2, '0');

            // 更新消息
            if (countdownMessage) {
                const daysText = time.days === 1 ? '天' : '天';
                countdownMessage.textContent = `还有 ${time.days} ${daysText}，让我们一起迎接新年的到来！`;
                countdownMessage.classList.remove('celebration');
            }

            if (countdownTitle) {
                countdownTitle.textContent = '距离下个春节还有';
            }
        }
    }
}

// 庆祝效果
function triggerCelebrationEffect() {
    // 添加一些特殊的视觉效果
    const countdownSection = document.querySelector('.countdown-section');
    if (countdownSection) {
        countdownSection.classList.add('new-year-celebration');
    }

    // 创建多个烟花效果
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const x = Math.random() * window.innerWidth;
            const y = Math.random() * window.innerHeight * 0.6 + window.innerHeight * 0.2;
            createFirework(x, y);
        }, i * 200);
    }
}

// 响应式调整函数 - 移动到全局
function resizeStarsCanvas() {
    if (!starsCanvas) return;
    starsCanvas.width = window.innerWidth;
    starsCanvas.height = window.innerHeight;
}

function resizeParticlesCanvas() {
    if (!particlesCanvas) return;
    particlesCanvas.width = window.innerWidth;
    particlesCanvas.height = window.innerHeight;
}

// 星空背景
function initStars() {
    starsCanvas = document.getElementById('stars-canvas');
    if (!starsCanvas) return;

    const ctx = starsCanvas.getContext('2d');

    function createStars() {
        stars = [];
        const numStars = Math.floor((starsCanvas.width * starsCanvas.height) / 8000);

        for (let i = 0; i < numStars; i++) {
            stars.push({
                x: Math.random() * starsCanvas.width,
                y: Math.random() * starsCanvas.height,
                radius: Math.random() * 2 + 0.5,
                opacity: Math.random() * 0.8 + 0.2,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5
            });
        }
    }

    function animateStars() {
        const ctx = starsCanvas.getContext('2d');
        ctx.clearRect(0, 0, starsCanvas.width, starsCanvas.height);

        stars.forEach(star => {
            star.x += star.speedX;
            star.y += star.speedY;

            if (star.x < 0 || star.x > starsCanvas.width) star.speedX *= -1;
            if (star.y < 0 || star.y > starsCanvas.height) star.speedY *= -1;

            ctx.beginPath();
            ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
            ctx.fill();

            // 添加闪烁效果
            star.opacity += (Math.random() - 0.5) * 0.02;
            star.opacity = Math.max(0.1, Math.min(1, star.opacity));
        });

        animationId = requestAnimationFrame(animateStars);
    }

    resizeStarsCanvas();
    createStars();
    animateStars();
}

// 背景粒子
function initBackgroundParticles() {
    particlesCanvas = document.getElementById('particles-canvas');
    if (!particlesCanvas) return;

    const ctx = particlesCanvas.getContext('2d');
    let particles = [];

    function getRandomParticleColor() {
        const colors = [
            'rgba(255, 215, 0, 0.3)',
            'rgba(255, 140, 0, 0.3)',
            'rgba(255, 69, 0, 0.3)',
            'rgba(255, 255, 255, 0.2)'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    function createParticle() {
        return {
            x: Math.random() * particlesCanvas.width,
            y: particlesCanvas.height + 10,
            size: Math.random() * 3 + 1,
            speedY: Math.random() * 2 + 1,
            speedX: (Math.random() - 0.5) * 0.5,
            color: getRandomParticleColor(),
            life: 1,
            decay: Math.random() * 0.01 + 0.005
        };
    }

    function animateBackgroundParticles() {
        const ctx = particlesCanvas.getContext('2d');
        ctx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);

        // 添加新粒子
        if (particles.length < 50 && Math.random() < 0.3) {
            particles.push(createParticle());
        }

        // 更新和绘制粒子
        particles = particles.filter(particle => {
            particle.x += particle.speedX;
            particle.y -= particle.speedY;
            particle.life -= particle.decay;

            if (particle.life > 0 && particle.y > -10) {
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
                ctx.fillStyle = particle.color;
                ctx.fill();
                return true;
            }
            return false;
        });

        requestAnimationFrame(animateBackgroundParticles);
    }

    resizeParticlesCanvas();
    animateBackgroundParticles();
}

// 日期更新
function updateDates() {
    const now = new Date();
    updateLunarDate(now);
    updatePageTitle();
}

function updateLunarDate(solarDate) {
    try {
        const lunar = window.solarLunar.solar2lunar(
            solarDate.getFullYear(),
            solarDate.getMonth() + 1,
            solarDate.getDate()
        );

        const lunarDateElement = document.querySelector('.lunar-date');
        const solarDateElement = document.querySelector('.solar-date');

        if (lunarDateElement) {
            const mainDate = lunarDateElement.querySelector('.lunar-date-main');
            const subDate = lunarDateElement.querySelector('.lunar-date-sub');

            if (mainDate) {
                mainDate.textContent = `${lunar.IMonthCn} ${lunar.IDayCn}`;
            }
            if (subDate) {
                subDate.textContent = `${lunar.gzYear}年 ${lunar.Animal}年`;
            }
        }

        if (solarDateElement) {
            const mainDate = solarDateElement.querySelector('.solar-date-main');
            const subDate = solarDateElement.querySelector('.solar-date-sub');

            if (mainDate) {
                mainDate.textContent = `${solarDate.getMonth() + 1}月${solarDate.getDate()}日`;
            }
            if (subDate) {
                subDate.textContent = `${solarDate.getFullYear()}年`;
            }
        }
    } catch (error) {
        console.warn('农历日期计算失败:', error);
        // 降级到基本显示
        const lunarDateElement = document.querySelector('.lunar-date');
        const solarDateElement = document.querySelector('.solar-date');

        if (lunarDateElement) {
            const mainDate = lunarDateElement.querySelector('.lunar-date-main');
            const subDate = lunarDateElement.querySelector('.lunar-date-sub');

            if (mainDate) mainDate.textContent = '计算中...';
            if (subDate) subDate.textContent = '2026年';
        }

        if (solarDateElement) {
            const mainDate = solarDateElement.querySelector('.solar-date-main');
            const subDate = solarDateElement.querySelector('.solar-date-sub');

            if (mainDate) mainDate.textContent = `${solarDate.getMonth() + 1}月${solarDate.getDate()}日`;
            if (subDate) subDate.textContent = `${solarDate.getFullYear()}年`;
        }
    }
}

function updatePageTitle() {
    const now = new Date();
    document.title = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 - 农历春节庆祝`;
}

function alignDateHeights() {
    const lunarDate = document.querySelector('.lunar-date');
    const solarDate = document.querySelector('.solar-date');

    if (lunarDate && solarDate) {
        const maxHeight = Math.max(lunarDate.offsetHeight, solarDate.offsetHeight);
        lunarDate.style.height = maxHeight + 'px';
        solarDate.style.height = maxHeight + 'px';
    }
}

// 烟花效果
let fireworksCanvas;
let fireworks = [];
let mouse = { x: 0, y: 0 };
let lastMouseMove = Date.now();
let autoFireworkInterval;
let fireworksCtx;

function initFireworks() {
    fireworksCanvas = document.createElement('canvas');
    fireworksCanvas.id = 'fireworks-canvas';
    fireworksCanvas.style.position = 'fixed';
    fireworksCanvas.style.top = '0';
    fireworksCanvas.style.left = '0';
    fireworksCanvas.style.width = '100%';
    fireworksCanvas.style.height = '100%';
    fireworksCanvas.style.pointerEvents = 'none';
    fireworksCanvas.style.zIndex = '15';

    document.body.appendChild(fireworksCanvas);

    fireworksCtx = fireworksCanvas.getContext('2d');
    fireworks = [];
    mouse = { x: 0, y: 0 };

    function createTrailParticles(x, y) {
        for (let i = 0; i < 5; i++) {
            fireworks.push({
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

    function createAutoFirework() {
        const x = Math.random() * window.innerWidth;
        const y = Math.random() * window.innerHeight * 0.7 + window.innerHeight * 0.1; // 避免在底部生成

        for (let i = 0; i < 25; i++) {
            const angle = (Math.PI * 2 * i) / 25;
            const speed = Math.random() * 4 + 2;
            fireworks.push({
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

    function createFirework(x, y) {
        for (let i = 0; i < 30; i++) {
            const angle = (Math.PI * 2 * i) / 30;
            const speed = Math.random() * 3 + 2;
            fireworks.push({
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

    function animate() {
        // 确保canvas和context存在
        if (!fireworksCanvas || !fireworksCtx) return;

        fireworksCtx.globalCompositeOperation = 'destination-out';
        fireworksCtx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        fireworksCtx.fillRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
        fireworksCtx.globalCompositeOperation = 'lighter';

        fireworks = fireworks.filter(firework => {
            firework.x += firework.speedX;
            firework.y += firework.speedY;
            firework.speedY += 0.02; // 重力
            firework.life -= firework.decay;

            if (firework.life > 0) {
                fireworksCtx.beginPath();
                fireworksCtx.arc(firework.x, firework.y, firework.size, 0, Math.PI * 2);
                fireworksCtx.fillStyle = firework.color;
                fireworksCtx.globalAlpha = firework.life;
                fireworksCtx.fill();
                return true;
            }
            return false;
        });

        requestAnimationFrame(animate);
    }

    // 鼠标移动事件
    document.addEventListener('mousemove', function (e) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        lastMouseMove = Date.now();
        createTrailParticles(mouse.x, mouse.y);
    });

    // 点击事件
    document.addEventListener('click', function () {
        createFirework(mouse.x, mouse.y);
    });

    // 自动烟花生成机制
    function checkAutoFirework() {
        const now = Date.now();
        const timeSinceLastMove = now - lastMouseMove;

        // 如果鼠标超过3秒没有移动，开始自动生成烟花
        if (timeSinceLastMove > 3000 && Math.random() < 0.3) {
            createAutoFirework();
        }

        // 清除过多的粒子以确保性能
        if (fireworks.length > 200) {
            fireworks = fireworks.filter(firework => firework.life > 0.5);
        }
    }

    // 每100ms检查一次是否需要自动生成烟花
    autoFireworkInterval = setInterval(checkAutoFirework, 100);

    // 设置画布大小
    fireworksCanvas.width = window.innerWidth;
    fireworksCanvas.height = window.innerHeight;

    // 开始动画
    animate();
}

function resizeCanvas() {
    if (fireworksCanvas) {
        fireworksCanvas.width = window.innerWidth;
        fireworksCanvas.height = window.innerHeight;
    }
}

function cleanupFireworks() {
    if (autoFireworkInterval) {
        clearInterval(autoFireworkInterval);
        autoFireworkInterval = null;
    }
    if (fireworksCanvas) {
        document.body.removeChild(fireworksCanvas);
        fireworksCanvas = null;
        fireworksCtx = null;
    }
}

// 自定义光标
function initCustomCursor() {
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);

    document.addEventListener('mousemove', function (e) {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });

    document.addEventListener('mousedown', function () {
        cursor.classList.add('cursor-clicked');
    });

    document.addEventListener('mouseup', function () {
        cursor.classList.remove('cursor-clicked');
    });
}

// 祝福语功能
function initBlessingFeatures() {
    const blessingSections = document.querySelectorAll('.left-blessing, .right-blessing');

    blessingSections.forEach(section => {
        // 点击复制功能
        section.addEventListener('click', function () {
            const content = this.querySelector('.blessing-content').textContent;
            copyToClipboard(content);
            showCopyFeedback(this);
        });

        // 双击特效
        section.addEventListener('dblclick', function () {
            triggerSpecialEffect(this);
        });
    });
}

function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).catch(err => {
            console.error('复制失败:', err);
            fallbackCopyTextToClipboard(text);
        });
    } else {
        fallbackCopyTextToClipboard(text);
    }
}

function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
        document.execCommand('copy');
    } catch (err) {
        console.error('复制失败:', err);
    }

    document.body.removeChild(textArea);
}

// 全局存储所有祝福语的原始内容
const originalBlessings = new Map();

function showCopyFeedback(element) {
    const contentElement = element.querySelector('.blessing-content');
    const currentText = contentElement.textContent;

    // 如果这个元素还没有保存过原始内容，则保存
    if (!originalBlessings.has(element)) {
        originalBlessings.set(element, currentText);
    }

    // 立即显示复制反馈
    contentElement.textContent = '已复制！';

    // 清除可能存在的其他定时器
    if (element.copyFeedbackTimeout) {
        clearTimeout(element.copyFeedbackTimeout);
    }

    // 设置定时器恢复原始内容
    element.copyFeedbackTimeout = setTimeout(() => {
        const originalText = originalBlessings.get(element);
        if (originalText) {
            contentElement.textContent = originalText;
        }
    }, 1500); // 增加时间确保用户能看到反馈
}

function triggerSpecialEffect(element) {
    // 创建闪烁效果
    const originalColor = element.style.backgroundColor;
    element.style.backgroundColor = 'rgba(255, 215, 0, 0.3)';

    setTimeout(() => {
        element.style.backgroundColor = originalColor;
    }, 500);

    // 触发烟花
    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    createFirework(x, y);
}

function showRandomBlessings() {
    const leftBlessing = document.querySelector('.left-blessing .blessing-content');
    const rightBlessing = document.querySelector('.right-blessing .blessing-content');

    const blessings = [
        '祝您新年快乐，恭喜发财！在新的一年里，愿您财源滚滚，事业蒸蒸日上，家庭幸福美满，身体健康，万事如意！',
        '新的一年，祝您身体倍儿棒，吃嘛嘛香，工作上顺风顺水，步步高升，生活中充满欢声笑语！',
        '愿您和您的家人在新的一年里，相亲相爱，和和美美，所有的愿望都能实现，所有的梦想都能成真！',
        '新的一年，祝您在学习的道路上越走越远，成绩突飞猛进，早日实现自己的理想和抱负！',
        '愿福星永远照耀着您，让您在新的一年里财运亨通，八方来财，生活富足，幸福安康！',
        '新的一年，新的开始，新的希望，愿您在这一年里事事顺心，万事如意，生活充满阳光！',
        '祝您在新的一年里，年年有余，岁岁平安，生活红红火火，事业蒸蒸日上，家庭幸福美满！',
        '新春佳节，祝您快乐无边，吉星高照，好运连连，幸福满满，一切都顺心如意！',
        '新的一年，愿您像龙马一样精神抖擞，在事业上马到成功，一帆风顺，取得辉煌的成就！',
        '新年之际，祝您和家人团聚一堂，共享天伦之乐，幸福美满，其乐融融！',
        '愿您在新的一年里，事业有成，步步高升，职位越来越高，薪水越来越多，生活越来越美好！',
        '祝您在新的一年里，身体健康，福寿康宁，长命百岁，永远保持年轻的心态和活力！',
        '新的一年，祝您财运亨通，富贵吉祥，钱袋子鼓鼓的，日子过得红红火火，幸福美满！',
        '愿吉祥如意永远伴随着您，岁岁平安，年年幸福，生活充满了快乐和阳光！',
        '祝您在新的一年里，前程似锦，大展宏图，实现自己的人生价值，创造更加美好的未来！',
        '愿您在新的一年里，一帆风顺，万事如意，所有的困难都能迎刃而解，所有的梦想都能实现！',
        '新的一年，祝您和气生财，财源滚滚，生意兴隆，事业发达，生活富足，幸福安康！',
        '愿您在新的一年里，笑口常开，好运连连，每天都充满了快乐和幸福，生活越来越美好！',
        '新年到，五福临门，祝您吉祥如意，幸福美满，身体健康，事业有成，家庭和睦！',
        '愿您在新的一年里，平安喜乐，顺遂无忧，没有烦恼和忧愁，只有快乐和幸福！',
        '祝您在新的一年里，幸福安康，吉祥如意，生活充满了阳光和温暖，家人和和美美！',
        '新的一年，祝您事业兴旺，财源广进，生意越来越红火，收入越来越多，生活越来越美好！',
        '愿您在新的一年里，学业进步，前程似锦，早日实现自己的理想和抱负，成为国家的栋梁之才！',
        '祝您和您的家人在新的一年里，家庭和睦，幸福美满，相亲相爱，永远在一起！',
        '新的一年，祝您吉星高照，鸿运当头，好运连连，喜事不断，生活充满了惊喜和快乐！',
        '愿您在新的一年里，万事如意，心想事成，所有的愿望都能实现，所有的梦想都能成真！',
        '新年快乐，愿幸福永远伴随着您，让您的生活充满了快乐和温暖，每一天都过得充实而有意义！',
        '祝您在新的一年里，身体健康，万事如意，吃嘛嘛香，睡嘛嘛甜，生活无忧无虑！',
        '新的一年，祝您工作顺利，事业有成，在自己的岗位上发光发热，取得更加优异的成绩！',
        '愿您在新的一年里，财源广进，富贵吉祥，钱多得花不完，生活过得红红火火，幸福美满！'
    ];

    if (leftBlessing && leftBlessing.textContent === '已复制！') {
        return; // 如果左侧正在显示复制反馈，跳过更新
    }

    if (rightBlessing && rightBlessing.textContent === '已复制！') {
        return; // 如果右侧正在显示复制反馈，跳过更新
    }

    if (leftBlessing) {
        const newBlessing = blessings[Math.floor(Math.random() * blessings.length)];
        leftBlessing.textContent = newBlessing;
        // 更新存储的原始内容
        const leftSection = document.querySelector('.left-blessing');
        if (originalBlessings.has(leftSection)) {
            originalBlessings.set(leftSection, newBlessing);
        }
    }

    if (rightBlessing) {
        const newBlessing = blessings[Math.floor(Math.random() * blessings.length)];
        rightBlessing.textContent = newBlessing;
        // 更新存储的原始内容
        const rightSection = document.querySelector('.right-blessing');
        if (originalBlessings.has(rightSection)) {
            originalBlessings.set(rightSection, newBlessing);
        }
    }
}

// 桌宠状态管理
let petState = 'door'; // 初始状态：门
let clickCount = 0;
let standingTimer = null;
let waitingTimer = null;
let isProcessing = false; // 防止重复点击
// isDragging、offsetX、offsetY 已在文件开头声明

// 拖拽相关变量
let isMouseDown = false;
let mouseDownTime = 0;
let mouseDownX = 0;
let mouseDownY = 0;
const DRAG_THRESHOLD = 10; // 拖拽阈值（像素）
const HOLD_THRESHOLD = 200; // 按住阈值（毫秒）

// 元素引用
let petContainer;
let doorState;
let doorPersonState;
let standingState;
let doorOpenVideo;
let doorCloseVideo;
let springCoupletVideo;
let putAwayCoupletVideo;

// 桌宠功能实现
function initPet() {
    // 获取元素引用
    petContainer = document.querySelector('.pet-container');
    doorState = document.getElementById('door-state');
    doorPersonState = document.getElementById('door-person-state');
    standingState = document.getElementById('standing-state');
    doorOpenVideo = document.getElementById('door-open-video');
    doorCloseVideo = document.getElementById('door-close-video');
    springCoupletVideo = document.getElementById('spring-couplet-video');
    putAwayCoupletVideo = document.getElementById('put-away-couplet-video');

    if (!petContainer) {
        console.error('petContainer not found!');
        return;
    }

    console.log('petContainer found:', petContainer);

    // 为所有状态元素添加点击事件
    const petStates = document.querySelectorAll('.pet-state');
    console.log('Found petStates:', petStates.length);

    petStates.forEach(state => {
        state.addEventListener('click', handlePetClick);
    });

    // 为视频元素添加播放完成事件
    doorOpenVideo.addEventListener('ended', handleDoorOpenEnd);
    doorCloseVideo.addEventListener('ended', handleDoorCloseEnd);
    springCoupletVideo.addEventListener('ended', handleSpringCoupletEnd);
    putAwayCoupletVideo.addEventListener('ended', handlePutAwayCoupletEnd);

    // 初始化桌宠位置为默认值
    console.log('Setting initial position...');
    petContainer.style.left = '20px';
    petContainer.style.top = 'auto';
    petContainer.style.right = 'auto';
    petContainer.style.bottom = '20px';
    petContainer.style.position = 'fixed'; // 确保是固定定位
    petContainer.style.zIndex = '1000'; // 确保层级最高
    
    // 确保door-state是可见的
    doorState.style.display = 'block';
    doorPersonState.style.display = 'none';
    standingState.style.display = 'none';
    doorOpenVideo.style.display = 'none';
    doorCloseVideo.style.display = 'none';
    springCoupletVideo.style.display = 'none';
    putAwayCoupletVideo.style.display = 'none';
    
    console.log('Final position:', petContainer.style.left, petContainer.style.bottom);
    console.log('Door state display:', doorState.style.display);
    console.log('Door state src:', doorState.src);

    // 拖拽功能改进：按住之后拖拽，区分点击和拖拽
    petStates.forEach(state => {
        state.addEventListener('mousedown', function (e) {
            isMouseDown = true;
            mouseDownTime = Date.now();
            mouseDownX = e.clientX;
            mouseDownY = e.clientY;
            const rect = this.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
            // 暂时不改变光标，等待确认是否开始拖拽
        });
    });

    document.addEventListener('mousemove', function (e) {
        if (isMouseDown) {
            const timeDiff = Date.now() - mouseDownTime;
            const xDiff = Math.abs(e.clientX - mouseDownX);
            const yDiff = Math.abs(e.clientY - mouseDownY);

            // 只有当移动超过阈值或按住时间超过阈值时，才开始拖拽
            if (xDiff > DRAG_THRESHOLD || yDiff > DRAG_THRESHOLD || timeDiff > HOLD_THRESHOLD) {
                if (!isDragging) {
                    isDragging = true;
                    petStates.forEach(state => {
                        state.style.cursor = 'grabbing';
                    });
                    document.body.style.cursor = 'grabbing';
                }

                const newX = e.clientX - offsetX;
                const newY = e.clientY - offsetY;

                // 限制在窗口内
                const petState = document.querySelector('.pet-state[style*="display: block"], .pet-state[style*="display: inline"]');
                if (!petState) return;

                try {
                    const petWidth = petState.offsetWidth || 180; // 使用默认宽度作为 fallback
                    const petHeight = petState.offsetHeight || 250; // 使用默认高度作为 fallback

                    const maxX = window.innerWidth - petWidth;
                    const maxY = window.innerHeight - petHeight;
                    const constrainedX = Math.max(0, Math.min(newX, maxX));
                    const constrainedY = Math.max(0, Math.min(newY, maxY));

                    petContainer.style.left = constrainedX + 'px';
                    petContainer.style.top = constrainedY + 'px';
                    petContainer.style.right = 'auto';
                    petContainer.style.bottom = 'auto';
                } catch (error) {
                    console.error('Error updating pet position:', error);
                    // 恢复默认位置
                    petContainer.style.left = '20px';
                    petContainer.style.top = 'auto';
                    petContainer.style.right = 'auto';
                    petContainer.style.bottom = '20px';
                }
            }
        }
    });

    document.addEventListener('mouseup', function () {
        if (isMouseDown) {
            isMouseDown = false;

            if (isDragging) {
                isDragging = false;
                petStates.forEach(state => {
                    state.style.cursor = 'pointer';
                });
                document.body.style.cursor = 'none';
            }
        }
    });
}

// 点击事件处理
function handlePetClick(e) {
    // 防止事件冒泡，避免触发祝福或寄语的点击事件
    e.stopPropagation();

    // 如果正在处理中或正在拖拽，忽略点击
    if (isProcessing || isDragging) return;

    // 检查是否是拖拽后的点击（移动距离超过阈值）
    const xDiff = Math.abs(e.clientX - mouseDownX);
    const yDiff = Math.abs(e.clientY - mouseDownY);
    if (xDiff > DRAG_THRESHOLD || yDiff > DRAG_THRESHOLD) return;

    // 重置静立状态定时器
    if (standingTimer) {
        clearTimeout(standingTimer);
        if (petState === 'standing') {
            startStandingTimer();
        }
    }

    switch (petState) {
        case 'door':
            handleDoorClick();
            break;
        case 'door-person':
            handleDoorPersonClick();
            break;
        // 其他状态暂时不处理点击
        default:
            break;
    }
}

// 门状态点击处理
function handleDoorClick() {
    clickCount++;

    if (clickCount >= 3) {
        // 开始开门动画
        startDoorOpenAnimation();
    }
}

// 门-人状态点击处理
function handleDoorPersonClick() {
    clickCount++;

    if (clickCount >= 2) {
        // 开始关门动画
        startDoorCloseAnimation();
    }
}



// 开始开门动画
function startDoorOpenAnimation() {
    isProcessing = true;
    clickCount = 0;

    // 隐藏门状态
    doorState.style.display = 'none';

    // 显示并播放开门视频
    doorOpenVideo.style.display = 'block';
    doorOpenVideo.play().catch(error => {
        console.error('Failed to play door open video:', error);
        // 如果播放失败，模拟播放完成
        setTimeout(() => {
            handleDoorOpenEnd();
        }, 2000);
    });
}

// 开门动画结束处理
function handleDoorOpenEnd() {
    // 隐藏开门视频
    doorOpenVideo.style.display = 'none';

    // 显示门-人状态
    doorPersonState.style.display = 'block';

    // 更新状态
    petState = 'door-person';
    isProcessing = false;
}

// 开始关门动画
function startDoorCloseAnimation() {
    isProcessing = true;
    clickCount = 0;

    // 隐藏门-人状态
    doorPersonState.style.display = 'none';

    // 显示并播放关门视频
    doorCloseVideo.style.display = 'block';
    doorCloseVideo.play().catch(error => {
        console.error('Failed to play door close video:', error);
        // 如果播放失败，模拟播放完成
        setTimeout(() => {
            handleDoorCloseEnd();
        }, 2000);
    });
}

// 关门动画结束处理
function handleDoorCloseEnd() {
    // 隐藏关门视频
    doorCloseVideo.style.display = 'none';

    // 显示静立状态
    standingState.style.display = 'block';

    // 更新状态
    petState = 'standing';
    isProcessing = false;

    // 开始10秒静置倒计时
    startStandingTimer();
}

// 开始10秒静置倒计时
function startStandingTimer() {
    if (standingTimer) {
        clearTimeout(standingTimer);
    }

    standingTimer = setTimeout(() => {
        startSpringCoupletAnimation();
    }, 10000);
}

// 开始春联动画
function startSpringCoupletAnimation() {
    // 隐藏静立状态
    standingState.style.display = 'none';

    // 显示并播放春联视频
    springCoupletVideo.style.display = 'block';
    springCoupletVideo.play().catch(error => {
        console.error('Failed to play spring couplet video:', error);
        // 如果播放失败，模拟播放完成
        setTimeout(() => {
            handleSpringCoupletEnd();
        }, 3000);
    });
}

// 春联动画结束处理
function handleSpringCoupletEnd() {
    // 隐藏春联视频
    springCoupletVideo.style.display = 'none';

    // 显示静立状态
    standingState.style.display = 'block';

    // 开始5秒等待
    if (waitingTimer) {
        clearTimeout(waitingTimer);
    }

    waitingTimer = setTimeout(() => {
        startPutAwayCoupletAnimation();
    }, 5000);
}

// 开始收春联动画
function startPutAwayCoupletAnimation() {
    // 隐藏静立状态
    standingState.style.display = 'none';

    // 显示并播放收春联视频
    putAwayCoupletVideo.style.display = 'block';
    putAwayCoupletVideo.play().catch(error => {
        console.error('Failed to play put away couplet video:', error);
        // 如果播放失败，模拟播放完成
        setTimeout(() => {
            handlePutAwayCoupletEnd();
        }, 3000);
    });
}

// 收春联动画结束处理
function handlePutAwayCoupletEnd() {
    // 隐藏收春联视频
    putAwayCoupletVideo.style.display = 'none';

    // 显示静立状态
    standingState.style.display = 'block';

    // 更新状态
    petState = 'standing';

    // 重新开始10秒静置倒计时
    startStandingTimer();
}