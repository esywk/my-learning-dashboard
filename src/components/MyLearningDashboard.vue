<template>
  <div class="app-root">
    <!-- CourseHub header, shared with the rest of the site -->
    <PageHeader @search="handleSearch" />

    <main class="page">
      <!-- Welcome section -->
      <section class="greeting-row">
        <fluent-avatar
          initials="J"
          color="brand"
          class="user-avatar"
          aria-label="Signed in as Jason"
        />
        <fluent-text class="greeting" block weight="bold" size="500">
          <span>{{ greeting }}</span>
        </fluent-text>
      </section>

      <!-- Goal / recommendation banner -->
      <section
        v-if="bannerVisible"
        class="recommendation"
        aria-label="Learning recommendation"
      >
        <fluent-message-bar intent="info">
          <span slot="icon">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 20 20"
            >
              <path
                fill="currentColor"
                d="M10.492 8.91A.5.5 0 0 0 9.5 9v4.502l.008.09a.5.5 0 0 0 .992-.09V9zm.307-2.16a.75.75 0 1 0-1.5 0a.75.75 0 0 0 1.5 0M18 10a8 8 0 1 0-16 0a8 8 0 0 0 16 0M3 10a7 7 0 1 1 14 0a7 7 0 0 1-14 0"
              />
            </svg>
          </span>
          Need help? Tell me a little about yourself so I can make the best
          recommendations.
          <fluent-button
            appearance="transparent"
            class="goal-link"
            @click="showToast('Opening learning goals')"
          >
            Set your goal
          </fluent-button>
          <fluent-button
            slot="dismiss"
            size="small"
            appearance="transparent"
            icon-only
            aria-label="Dismiss recommendation"
            @click="bannerVisible = false"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              aria-hidden="true"
              width="20"
              height="20"
            >
              <path
                fill="currentColor"
                d="m4.089 4.216l.057-.07a.5.5 0 0 1 .638-.057l.07.057L10 9.293l5.146-5.147a.5.5 0 0 1 .638-.057l.07.057a.5.5 0 0 1 .057.638l-.057.07L10.707 10l5.147 5.146a.5.5 0 0 1 .057.638l-.057.07a.5.5 0 0 1-.638.057l-.07-.057L10 10.707l-5.146 5.147a.5.5 0 0 1-.638.057l-.07-.057a.5.5 0 0 1-.057-.638l.057-.07L9.293 10L4.146 4.854a.5.5 0 0 1-.057-.638l.057-.07z"
              />
            </svg>
          </fluent-button>
        </fluent-message-bar>
      </section>

      <!-- Dashboard tabs (Fluent UI Web Components) -->
      <fluent-tablist
        class="tabs"
        appearance="transparent"
        aria-label="Learning categories"
        :activeid="activeTab"
        @change="onTabChange"
      >
        <fluent-tab v-for="tab in tabs" :key="tab.id" :id="tab.id">
          {{ tab.label }}
        </fluent-tab>
      </fluent-tablist>

      <!-- In Progress courses -->
      <section
        v-if="activeTab === 'in-progress'"
        class="course-list"
        aria-label="Courses in progress"
      >
        <fluent-card
          v-for="course in courses"
          :key="course.id"
          class="course-card"
          :aria-label="`${course.title} course`"
        >
          <div class="card-grid">
            <!-- LEFT: Course info + progress -->
            <div class="course-info">
              <div class="provider-row">
                <span class="ms-logo" aria-hidden="true">
                  <span class="sq red"></span>
                  <span class="sq green"></span>
                  <span class="sq blue"></span>
                  <span class="sq yellow"></span>
                </span>
                <span class="provider-name">{{ course.provider }}</span>
              </div>

              <h2 class="course-title">{{ course.title }}</h2>

              <p class="course-meta">
                Course · {{ course.percent }}% complete · Estimated completion:
                {{ course.estimated }}
              </p>

              <fluent-progress-bar
                class="purple-progress"
                :value="course.percent"
                min="0"
                max="100"
                :aria-label="`Course progress ${course.percent} percent`"
              />
            </div>

            <!-- MIDDLE: Activity box -->
            <div class="activity-panel">
              <h3 class="activity-title">{{ course.activityTitle }}</h3>
              <div class="activity-meta-row">
                <svg
                  v-if="course.activityKind === 'video'"
                  width="16"
                  height="16"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path
                    d="M10 2.5a7.5 7.5 0 1 0 0 15a7.5 7.5 0 0 0 0-15Zm-2.5 4.2 5.4 3.3-5.4 3.3V6.7Z"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.2"
                    stroke-linejoin="round"
                  />
                </svg>
                <svg
                  v-else
                  width="16"
                  height="16"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path
                    d="M5 2.5h7l3 3v12H5v-15Z"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.4"
                  />
                  <path
                    d="M12 2.5v3h3M7.5 10h5M7.5 13h5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.3"
                    stroke-linecap="round"
                  />
                </svg>
                <span>{{ course.activityMeta }}</span>
              </div>
            </div>

            <!-- RIGHT: Actions + overflow menu -->
            <div class="action-area">
              <fluent-button
                appearance="primary"
                class="resume-btn"
                @click="resume(course)"
              >
                Resume
              </fluent-button>

              <div class="menu-area" @keydown.esc="menuOpenId = null">
                <fluent-button
                  appearance="subtle"
                  icon-only
                  class="more-btn"
                  :aria-label="`More options for ${course.title}`"
                  aria-haspopup="menu"
                  :aria-expanded="menuOpenId === course.id ? 'true' : 'false'"
                  @click="toggleMenu(course.id)"
                >
                  <svg
                    slot="start"
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                  >
                    <circle cx="4" cy="10" r="1.5" fill="currentColor" />
                    <circle cx="10" cy="10" r="1.5" fill="currentColor" />
                    <circle cx="16" cy="10" r="1.5" fill="currentColor" />
                  </svg>
                </fluent-button>

                <div
                  v-if="menuOpenId === course.id"
                  class="menu-panel"
                  role="menu"
                  :aria-label="`Actions for ${course.title}`"
                >
                  <button
                    v-for="action in menuActions"
                    :key="action"
                    role="menuitem"
                    @click="choose(action, course)"
                  >
                    {{ action }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </fluent-card>
      </section>

      <!-- Saved / Completed tab empty states -->
      <section v-else class="empty-state" aria-live="polite">
        <h2>{{ activeTabLabel }}</h2>
        <p>{{ tabMessage }}</p>
      </section>

      <!-- Toast notification -->
      <div v-if="toast" class="toast" role="status">
        {{ toast }}
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import PageHeader from './PageHeader.vue';

// Tab data
const activeTab = ref('in-progress');
const tabs = ref([
  { id: 'in-progress', label: 'In Progress' },
  { id: 'saved', label: 'Saved' },
  { id: 'completed', label: 'Completed' },
]);

// Sample course data
const courses = ref([
  {
    id: 'c1',
    provider: 'CourseHub',
    title: 'Vue 3 + Fluent UI Fundamentals',
    percent: 62,
    estimated: 'Nov 28',
    activityTitle: 'Fluent TabList Practice',
    activityKind: 'graded',
    activityMeta: 'Quiz · 10 points',
  },
  {
    id: 'c2',
    provider: 'CourseHub',
    title: 'UI Accessibility Design',
    percent: 34,
    estimated: 'Dec 5',
    activityTitle: 'Watch recording',
    activityKind: 'video',
    activityMeta: 'Video · 20 min',
  },
  {
    id: 'c3',
    provider: 'CourseHub',
    title: 'Web Components in Practice',
    percent: 88,
    estimated: 'Nov 24',
    activityTitle: 'Custom element review',
    activityKind: 'graded',
    activityMeta: 'Assignment · 20 points',
  },
  {
    id: 'c4',
    provider: 'CourseHub',
    title: 'Design Tokens and Theming',
    percent: 17,
    estimated: 'Dec 12',
    activityTitle: 'Set up a theme',
    activityKind: 'video',
    activityMeta: 'Lab · 35 min',
  },
]);

// Menu state
const menuOpenId = ref(null);
const menuActions = ['Share', 'Remove from list'];

// Recommendation banner
const bannerVisible = ref(true);

// Computed tab label
const activeTabLabel = computed(() => {
  const found = tabs.value.find((t) => t.id === activeTab.value);
  return found ? found.label : 'Unknown';
});

// Derived empty state copy, so the template never repeats the lookup
const tabMessage = computed(() => {
  if (activeTab.value === 'saved')
    return 'Your saved courses will appear here. Save a course from its overflow menu to build a study list.';
  if (activeTab.value === 'completed')
    return 'Your finished courses will appear here. Complete 100% of a course to see it in this list.';
  return '';
});

// Greeting, derived from the local clock
const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning, Jason';
  if (hour < 18) return 'Good afternoon, Jason';
  return 'Good evening, Jason';
});

// Tab change handler
const onTabChange = (event) => {
  activeTab.value = event.target.activeid;
  menuOpenId.value = null; // a stale menu must not survive a tab switch
};

// Toast notification: one toast for the whole screen, timer reset on every message
const toast = ref('');
let toastTimer = null;
const showToast = (msg) => {
  clearTimeout(toastTimer); // a new message must not be cut short
  toast.value = msg;
  toastTimer = setTimeout(() => (toast.value = ''), 2200);
};

// Header search event
const handleSearch = (keyword) => {
  showToast(`Searching: ${keyword}`);
};

// Course actions
const resume = (course) => {
  showToast(`Resume: ${course.title}`);
};

const toggleMenu = (courseId) => {
  menuOpenId.value = menuOpenId.value === courseId ? null : courseId;
};

const choose = (action, course) => {
  showToast(`${action} → ${course.title}`);
  menuOpenId.value = null; // an action always closes its menu
};
</script>

<style scoped>
.app-root {
  min-height: 100vh;
  background: #f7f7fa;
  font-family: 'Segoe UI', 'Segoe UI Web (West European)', system-ui, -apple-system,
    sans-serif;
  color: #1f1f1f;
}

.page {
  padding: 28px 24px 56px;
  max-width: 1100px;
  margin: 0 auto;
}

.greeting-row {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 24px;
}

.user-avatar {
  --avatar-size: 48px;
}

.greeting {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.2;
  color: #1b1b1b;
}

.recommendation {
  margin-bottom: 22px;
}

.tabs {
  margin-bottom: 20px;
  border-bottom: 1px solid #e7e7ee;
}

.course-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.course-card {
  width: 100%;
  padding: 22px 24px;
  --card-border-radius: 12px;
  --card-elevation: none;
  --card-border: 1px solid #e6e6ec;
  transition: border-color 0.15s ease;
}

.course-card:hover {
  --card-border: 1px solid #d7d7e0;
}

.card-grid {
  display: grid;
  grid-template-columns: 1.35fr 0.95fr auto;
  gap: 24px;
  align-items: center;
}

.provider-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #5f5f66;
}

.ms-logo {
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  gap: 2px;
  width: 13px;
  height: 13px;
}

.sq {
  width: 5.5px;
  height: 5.5px;
}

.red {
  background: #f25022;
}

.green {
  background: #7fba00;
}

.blue {
  background: #00a4ef;
}

.yellow {
  background: #ffb900;
}

.course-title {
  font-size: 21px;
  font-weight: 600;
  line-height: 1.25;
  margin: 10px 0 8px;
  color: #16161a;
}

.course-meta {
  color: #63636b;
  font-size: 13px;
  margin: 0 0 12px;
}

/* the progress fill lives inside the custom element, so the colour is
   driven through design tokens rather than through markup */
.purple-progress {
  --colorCompoundBrandBackground: #772ce8;
  --colorCompoundBrandBackgroundHover: #772ce8;
  --colorNeutralBackground6: #e7e7ee;
  --progress-fill: #772ce8;
  --progress-background: #e7e7ee;
}

.activity-panel {
  border: 1px solid #e6e6ec;
  border-radius: 10px;
  padding: 16px 18px;
  min-width: 236px;
  background: #fbfbfd;
}

.activity-title {
  font-size: 16px;
  margin: 0 0 8px;
  font-weight: 600;
  color: #22222a;
}

.activity-meta-row {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #61616a;
  font-size: 13px;
}

.action-area {
  display: flex;
  align-items: center;
  gap: 10px;
}

.resume-btn {
  --colorBrandBackground: #0056d2;
  --colorBrandBackgroundHover: #004aa8;
  --colorBrandBackgroundPressed: #003c8a;
  --colorNeutralForegroundOnBrand: #ffffff;
  font-size: 15px;
  padding: 8px 20px;
  min-width: 104px;
}

.more-btn {
  width: 32px;
  height: 32px;
}

/* the icon sits in the button's start slot, so it must not shrink away */
.more-btn svg {
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
}

.menu-area {
  position: relative;
}

.menu-panel {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  background: #ffffff;
  border: 1px solid #e2e2e9;
  border-radius: 8px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12), 0 1px 3px rgba(0, 0, 0, 0.06);
  padding: 4px 0;
  z-index: 20;
  min-width: 168px;
}

.menu-panel button {
  display: block;
  width: 100%;
  text-align: left;
  padding: 9px 14px;
  border: none;
  background: transparent;
  font: inherit;
  font-size: 13px;
  color: #24242c;
  cursor: pointer;
}

.menu-panel button:hover {
  background: #f4f4f8;
}

.menu-panel button:focus-visible {
  outline: 2px solid #0056d2;
  outline-offset: -2px;
}

.empty-state {
  padding: 56px 0;
  color: #66666e;
  text-align: center;
}

.empty-state h2 {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 600;
  color: #2a2a32;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: #222228;
  color: #ffffff;
  padding: 10px 18px;
  border-radius: 8px;
  font-size: 14px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
  z-index: 99;
}

@media (max-width: 900px) {
  .page {
    padding: 24px 16px 48px;
  }

  .greeting {
    font-size: 20px;
  }

  .card-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .activity-panel {
    min-width: 0;
  }

  .action-area {
    justify-content: flex-start;
  }
}
</style>
