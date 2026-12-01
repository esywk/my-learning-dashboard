<template>
  <header class="page-header">
    <div class="header-inner">
      <router-link class="brand" to="/" aria-label="CourseHub home">
        <span class="brand-mark" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 20 20">
            <path d="M5 3.5h6.2L15 7.3v9.2H5V3.5Z" fill="none" stroke="currentColor" stroke-width="1.4" />
            <path d="M9 3.5v4h4" fill="none" stroke="currentColor" stroke-width="1.2" />
            <path d="M7.2 10.2h5.4M7.2 12.5h3.6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
          </svg>
        </span>
        <span class="brand-name">CourseHub</span>
      </router-link>

      <nav class="nav" aria-label="Primary">
        <fluent-button appearance="primary" class="nav-explore">
          Explore
          <svg slot="end" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
          </svg>
        </fluent-button>
        <fluent-button appearance="outline" class="nav-link" aria-current="page">
          My Learning
        </fluent-button>
        <fluent-button appearance="outline" class="nav-link" @click="go('/register')">
          Register
        </fluent-button>
        <fluent-button appearance="outline" class="nav-link">Degrees</fluent-button>
      </nav>

      <div class="search">
        <input
          v-model="keyword"
          class="search-input"
          type="search"
          placeholder="What do you want to learn?"
          aria-label="Search courses"
          @keyup.enter="submit"
        />
        <fluent-button
          appearance="primary"
          shape="circular"
          icon-only
          class="search-btn"
          aria-label="Search"
          @click="submit"
        >
          <svg slot="start" width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5" fill="none" stroke="currentColor" stroke-width="1.4" />
            <path d="m12.4 12.4 4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
          </svg>
        </fluent-button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const emit = defineEmits(['search']);
const router = useRouter();
const keyword = ref('');

const submit = () => {
  const value = keyword.value.trim();
  if (!value) return;
  emit('search', value);
};

const go = (path) => router.push(path);
</script>

<style scoped>
.page-header {
  position: sticky;
  top: 0;
  z-index: 30;
  background: #ffffff;
  border-bottom: 1px solid #ececf1;
}

.header-inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 10px 24px;
  display: flex;
  align-items: center;
  gap: 18px;
  min-height: 60px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: #0056d2;
  margin-right: 6px;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: #eaf1ff;
  color: #0056d2;
}

.brand-name {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.3px;
}

.nav {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-explore,
.nav-link {
  --colorNeutralBackground1: #ffffff;
  font-size: 13px;
  font-weight: 600;
}

.nav-explore {
  --colorBrandBackground: #0056d2;
  --colorBrandBackgroundHover: #004aa8;
  min-width: 92px;
}

.nav-link {
  --colorNeutralStroke1: #dcdce4;
  --colorNeutralStroke1Hover: #c9c9d4;
  min-width: 0;
}

.nav-link[aria-current='page'] {
  border-color: #b9c6e6;
  color: #0056d2;
}

.search {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  max-width: 440px;
}

.search-input {
  flex: 1 1 auto;
  height: 34px;
  border: 1px solid #d8d8e0;
  border-radius: 6px;
  padding: 0 12px;
  font: inherit;
  font-size: 13px;
  color: #26262e;
  background: #fff;
}

.search-input::placeholder {
  color: #86868f;
}

.search-input:focus {
  outline: none;
  border-color: #0056d2;
}

.search-btn {
  --colorBrandBackground: #0056d2;
  --colorBrandBackgroundHover: #004aa8;
  width: 34px;
  height: 34px;
}

.search-btn svg {
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
}

@media (max-width: 900px) {
  .header-inner {
    flex-wrap: wrap;
    gap: 10px;
    padding: 10px 16px;
  }

  .nav {
    order: 3;
    width: 100%;
    overflow-x: auto;
  }

  .search {
    order: 2;
    max-width: none;
  }
}

@media (max-width: 700px) {
  /* the field would force its own row; the round button keeps search reachable */
  .search-input {
    display: none;
  }

  .search {
    width: auto;
    max-width: none;
    margin-left: auto;
  }
}
</style>
