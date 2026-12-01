<template>
  <div class="reg-root">
    <main class="reg-page">
      <h1>Create your CourseHub account</h1>
      <p class="lead">
        Registration is a separate screen. The dashboard route lives at
        <code>/</code> and <code>/my-learning</code>.
      </p>

      <form class="reg-form" @submit.prevent="submit">
        <label>
          Full name
          <input v-model="name" type="text" placeholder="Jason" />
        </label>
        <label>
          Roll number
          <input v-model="roll" type="text" placeholder="243190832" />
        </label>
        <fluent-button appearance="primary" type="submit">Register</fluent-button>
      </form>

      <router-link class="back" to="/">Back to My Learning</router-link>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const name = ref('');
const roll = ref('');
const submit = () => {
  console.log('register', name.value, roll.value);
};
</script>

<style scoped>
.reg-root {
  min-height: 100vh;
  background: #f7f7fa;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
}

.reg-page {
  max-width: 560px;
  margin: 0 auto;
  padding: 48px 24px;
}

h1 {
  font-size: 24px;
  margin: 0 0 8px;
}

.lead {
  color: #63636b;
  font-size: 14px;
  margin: 0 0 24px;
}

.reg-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: #fff;
  border: 1px solid #e6e6ec;
  border-radius: 12px;
  padding: 24px;
}

label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  color: #33333b;
}

input {
  height: 34px;
  border: 1px solid #d6d6de;
  border-radius: 6px;
  padding: 0 10px;
  font: inherit;
  font-size: 14px;
}

.back {
  display: inline-block;
  margin-top: 18px;
  color: #0056d2;
  font-size: 14px;
}
</style>
