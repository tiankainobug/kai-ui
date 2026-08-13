<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import { useTheme } from './composables/useTheme'

const { current_theme, toggle_theme } = useTheme()
</script>

<template>
  <div class="kp-app">
    <!-- 顶部导航栏 -->
    <header class="kp-header">
      <div class="kp-header__brand">
        <span class="kp-header__logo">◆</span>
        <span class="kp-header__name">KAI<span class="kp-header__accent">_UI</span></span>
      </div>
      <nav class="kp-header__nav">
        <RouterLink to="/intro" class="kp-header__link">// 介绍</RouterLink>
        <RouterLink to="/preview" class="kp-header__link">// 预览</RouterLink>
      </nav>
      <div class="kp-header__actions">
        <span class="kp-header__status">
          <span class="kp-header__dot"></span> SYS::ONLINE
        </span>
        <!-- 深/浅主题切换按钮 -->
        <button
          class="kp-theme-toggle"
          :title="current_theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'"
          :aria-label="current_theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'"
          @click="toggle_theme"
        >
          <!-- 月牙图标:深色态显示 -->
          <svg class="kp-theme-icon kp-theme-icon--moon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="currentColor" />
          </svg>
          <!-- 太阳图标:浅色态显示 -->
          <svg class="kp-theme-icon kp-theme-icon--sun" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="5" fill="currentColor" />
            <g stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="12" y1="1" x2="12" y2="4" />
              <line x1="12" y1="20" x2="12" y2="23" />
              <line x1="1" y1="12" x2="4" y2="12" />
              <line x1="20" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="4.22" x2="6.34" y2="6.34" />
              <line x1="17.66" y1="17.66" x2="19.78" y2="19.78" />
              <line x1="4.22" y1="19.78" x2="6.34" y2="17.66" />
              <line x1="17.66" y1="6.34" x2="19.78" y2="4.22" />
            </g>
          </svg>
        </button>
      </div>
    </header>

    <!-- 页面出口 -->
    <main class="kp-main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.kp-app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.kp-header {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-md) var(--space-xl);
  background: var(--mask-bg);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border-color);
  /* 底部霓虹高光线 */
  box-shadow: 0 1px 0 var(--neon-cyan), 0 0 12px var(--cyan-half);
}

.kp-header__brand {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-weight: 700;
  font-size: 18px;
  letter-spacing: 2px;
}

.kp-header__logo {
  color: var(--neon-cyan);
  text-shadow: 0 0 8px var(--neon-cyan);
  animation: kp-pulse 2s infinite;
}

.kp-header__accent {
  color: var(--neon-magenta);
  text-shadow: 0 0 8px var(--neon-magenta);
}

.kp-header__nav {
  display: flex;
  gap: var(--space-lg);
}

.kp-header__link {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 14px;
  letter-spacing: 1px;
  transition: color var(--transition-fast), text-shadow var(--transition-fast);
}

.kp-header__link:hover {
  color: var(--neon-cyan);
  text-shadow: 0 0 8px var(--neon-cyan);
}

.kp-header__link.router-link-active {
  color: var(--neon-cyan);
  text-shadow: 0 0 8px var(--neon-cyan);
}

.kp-header__actions {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.kp-header__status {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: 12px;
  color: var(--neon-green);
  letter-spacing: 1px;
}

/* 深/浅主题切换按钮 */
.kp-theme-toggle {
  position: relative;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  cursor: pointer;
  overflow: hidden;
  transition: color var(--transition-fast), border-color var(--transition-fast), box-shadow var(--transition-fast);
}
.kp-theme-toggle:hover {
  color: var(--neon-cyan);
  border-color: var(--neon-cyan);
  box-shadow: var(--glow-cyan);
}

/* 两个图标绝对定位叠放,通过 :root[data-theme] 切换显隐与旋转 */
.kp-theme-icon {
  position: absolute;
  width: 18px;
  height: 18px;
  transition: opacity var(--transition-base), transform var(--transition-base);
}
/* 月牙:深色态可见,浅色态旋转淡出 */
.kp-theme-icon--moon {
  opacity: 1;
  transform: rotate(0) scale(1);
}
:root[data-theme="light"] .kp-theme-icon--moon {
  opacity: 0;
  transform: rotate(90deg) scale(0.6);
}
/* 太阳:浅色态可见,深色态旋转淡出 */
.kp-theme-icon--sun {
  opacity: 0;
  transform: rotate(-90deg) scale(0.6);
}
:root[data-theme="light"] .kp-theme-icon--sun {
  opacity: 1;
  transform: rotate(0) scale(1);
}

.kp-header__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--neon-green);
  box-shadow: 0 0 8px var(--neon-green);
  animation: kp-pulse 1.5s infinite;
}

.kp-main {
  flex: 1;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--space-xl) var(--space-lg);
}

@media (max-width: 640px) {
  .kp-header__status { display: none; }
  .kp-header { padding: var(--space-md); }
  .kp-header__nav { gap: var(--space-md); }
  .kp-main { padding: var(--space-lg) var(--space-md); }
}
</style>
