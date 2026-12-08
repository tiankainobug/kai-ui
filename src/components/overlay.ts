// 弹层全局管理:滚动锁引用计数 + ESC 层级栈,供 Modal / Drawer 共享

// 当前持有滚动锁的弹层数量
let lock_count = 0

// 锁定页面滚动:多弹层叠加时计数,全部关闭后才恢复滚动
export const lock_body_scroll = () => {
  if (lock_count === 0) document.body.style.overflow = 'hidden'
  lock_count++
  return () => {
    lock_count = Math.max(0, lock_count - 1)
    if (lock_count === 0) document.body.style.overflow = ''
  }
}

// ESC 关闭栈:按打开顺序入栈,每次 ESC 只关闭最上层的弹层
let esc_stack: (() => void)[] = []

const handle_esc_keydown = (event: KeyboardEvent) => {
  if (event.key !== 'Escape' || esc_stack.length === 0) return
  esc_stack[esc_stack.length - 1]()
}

// 注册 ESC 关闭层,返回注销函数
export const push_esc_layer = (close: () => void) => {
  if (esc_stack.length === 0) document.addEventListener('keydown', handle_esc_keydown)
  esc_stack.push(close)
  return () => {
    esc_stack = esc_stack.filter(fn => fn !== close)
    if (esc_stack.length === 0) document.removeEventListener('keydown', handle_esc_keydown)
  }
}
