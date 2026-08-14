import { createRouter, createWebHistory } from 'vue-router'
import Intro from '@/pages/Intro.vue'
import Preview from '@/pages/Preview.vue'
import ButtonShowcase from '@/components/ButtonShowcase.vue'
import InputShowcase from '@/components/InputShowcase.vue'
import ScrollbarShowcase from '@/components/ScrollbarShowcase.vue'
import CheckboxShowcase from '@/components/CheckboxShowcase.vue'
import RadioShowcase from '@/components/RadioShowcase.vue'
import DatePickerShowcase from '@/components/DatePickerShowcase.vue'
import DateTimePickerShowcase from '@/components/DateTimePickerShowcase.vue'
import SwitchShowcase from '@/components/SwitchShowcase.vue'
import SelectShowcase from '@/components/SelectShowcase.vue'
import SliderShowcase from '@/components/SliderShowcase.vue'
import ProgressShowcase from '@/components/ProgressShowcase.vue'
import TagShowcase from '@/components/TagShowcase.vue'
import BadgeShowcase from '@/components/BadgeShowcase.vue'
import TooltipShowcase from '@/components/TooltipShowcase.vue'
import ModalShowcase from '@/components/ModalShowcase.vue'
import MessageShowcase from '@/components/MessageShowcase.vue'
import TabsShowcase from '@/components/TabsShowcase.vue'
import DrawerShowcase from '@/components/DrawerShowcase.vue'
import PopoverShowcase from '@/components/PopoverShowcase.vue'
import CardShowcase from '@/components/CardShowcase.vue'
import AlertShowcase from '@/components/AlertShowcase.vue'
import CollapseShowcase from '@/components/CollapseShowcase.vue'
import LoadingShowcase from '@/components/LoadingShowcase.vue'
import EmptyShowcase from '@/components/EmptyShowcase.vue'
import SkeletonShowcase from '@/components/SkeletonShowcase.vue'
import AvatarShowcase from '@/components/AvatarShowcase.vue'
import RateShowcase from '@/components/RateShowcase.vue'
import PaginationShowcase from '@/components/PaginationShowcase.vue'
import StepsShowcase from '@/components/StepsShowcase.vue'
import BreadcrumbShowcase from '@/components/BreadcrumbShowcase.vue'
import DividerShowcase from '@/components/DividerShowcase.vue'
import StatisticShowcase from '@/components/StatisticShowcase.vue'
import NotificationShowcase from '@/components/NotificationShowcase.vue'
import CarouselShowcase from '@/components/CarouselShowcase.vue'
import TimelineShowcase from '@/components/TimelineShowcase.vue'
import ResultShowcase from '@/components/ResultShowcase.vue'
import SegmentedShowcase from '@/components/SegmentedShowcase.vue'
import MenuShowcase from '@/components/MenuShowcase.vue'
import FormShowcase from '@/components/FormShowcase.vue'
import TableShowcase from '@/components/TableShowcase.vue'

const router = createRouter({
  history: createWebHistory(),
  // 切换路由时瞬时回到顶部,避免点完下方菜单后页面仍停在底部而看不到组件展示
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    { path: '/', redirect: '/intro' },
    { path: '/intro', name: 'intro', component: Intro, meta: { title: '介绍' } },
    {
      // 预览页:左侧菜单布局 + 子路由出口
      path: '/preview',
      component: Preview,
      redirect: '/preview/button',
      children: [
        { path: 'button', name: 'preview-button', component: ButtonShowcase, meta: { title: '按钮' } },
        { path: 'input', name: 'preview-input', component: InputShowcase, meta: { title: '输入框' } },
        { path: 'scrollbar', name: 'preview-scrollbar', component: ScrollbarShowcase, meta: { title: '滚动条' } },
        { path: 'checkbox', name: 'preview-checkbox', component: CheckboxShowcase, meta: { title: '多选框' } },
        { path: 'radio', name: 'preview-radio', component: RadioShowcase, meta: { title: '单选框' } },
        { path: 'date-picker', name: 'preview-date-picker', component: DatePickerShowcase, meta: { title: '日期选择器' } },
        { path: 'date-time-picker', name: 'preview-date-time-picker', component: DateTimePickerShowcase, meta: { title: '日期时间选择器' } },
        { path: 'switch', name: 'preview-switch', component: SwitchShowcase, meta: { title: '开关' } },
        { path: 'select', name: 'preview-select', component: SelectShowcase, meta: { title: '下拉选择' } },
        { path: 'slider', name: 'preview-slider', component: SliderShowcase, meta: { title: '滑块' } },
        { path: 'progress', name: 'preview-progress', component: ProgressShowcase, meta: { title: '进度条' } },
        { path: 'tag', name: 'preview-tag', component: TagShowcase, meta: { title: '标签' } },
        { path: 'badge', name: 'preview-badge', component: BadgeShowcase, meta: { title: '徽标' } },
        { path: 'tooltip', name: 'preview-tooltip', component: TooltipShowcase, meta: { title: '文字提示' } },
        { path: 'modal', name: 'preview-modal', component: ModalShowcase, meta: { title: '对话框' } },
        { path: 'message', name: 'preview-message', component: MessageShowcase, meta: { title: '消息提示' } },
        { path: 'tabs', name: 'preview-tabs', component: TabsShowcase, meta: { title: '标签页' } },
        { path: 'drawer', name: 'preview-drawer', component: DrawerShowcase, meta: { title: '抽屉' } },
        { path: 'popover', name: 'preview-popover', component: PopoverShowcase, meta: { title: '气泡卡片' } },
        { path: 'card', name: 'preview-card', component: CardShowcase, meta: { title: '卡片' } },
        { path: 'alert', name: 'preview-alert', component: AlertShowcase, meta: { title: '警告提示' } },
        { path: 'collapse', name: 'preview-collapse', component: CollapseShowcase, meta: { title: '折叠面板' } },
        { path: 'loading', name: 'preview-loading', component: LoadingShowcase, meta: { title: '加载' } },
        { path: 'empty', name: 'preview-empty', component: EmptyShowcase, meta: { title: '空状态' } },
        { path: 'skeleton', name: 'preview-skeleton', component: SkeletonShowcase, meta: { title: '骨架屏' } },
        { path: 'avatar', name: 'preview-avatar', component: AvatarShowcase, meta: { title: '头像' } },
        { path: 'rate', name: 'preview-rate', component: RateShowcase, meta: { title: '评分' } },
        { path: 'pagination', name: 'preview-pagination', component: PaginationShowcase, meta: { title: '分页' } },
        { path: 'steps', name: 'preview-steps', component: StepsShowcase, meta: { title: '步骤条' } },
        { path: 'breadcrumb', name: 'preview-breadcrumb', component: BreadcrumbShowcase, meta: { title: '面包屑' } },
        { path: 'divider', name: 'preview-divider', component: DividerShowcase, meta: { title: '分割线' } },
        { path: 'statistic', name: 'preview-statistic', component: StatisticShowcase, meta: { title: '统计数值' } },
        { path: 'notification', name: 'preview-notification', component: NotificationShowcase, meta: { title: '通知' } },
        { path: 'carousel', name: 'preview-carousel', component: CarouselShowcase, meta: { title: '轮播' } },
        { path: 'timeline', name: 'preview-timeline', component: TimelineShowcase, meta: { title: '时间线' } },
        { path: 'result', name: 'preview-result', component: ResultShowcase, meta: { title: '结果页' } },
        { path: 'segmented', name: 'preview-segmented', component: SegmentedShowcase, meta: { title: '分段控制器' } },
        { path: 'menu', name: 'preview-menu', component: MenuShowcase, meta: { title: '导航菜单' } },
        { path: 'form', name: 'preview-form', component: FormShowcase, meta: { title: '表单' } },
        { path: 'table', name: 'preview-table', component: TableShowcase, meta: { title: '数据表格' } }
      ]
    }
  ]
})

export default router
