import { createRouter, createWebHistory } from 'vue-router';
import MyLearningDashboard from '../components/MyLearningDashboard.vue';
import Registration from '../components/Registration.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: MyLearningDashboard,
    },
    {
      path: '/my-learning',
      name: 'my-learning',
      component: MyLearningDashboard,
    },
    {
      path: '/register',
      name: 'register',
      component: Registration,
    },
  ],
});

export default router;
