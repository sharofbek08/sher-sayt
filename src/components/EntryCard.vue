<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
defineProps({ entry: { type: Object, required: true } });
const card = ref(null);
let observer;
onMounted(() => {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    card.value?.classList.add('is-revealed');
    return;
  }
  observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      card.value?.classList.add('is-revealed');
      observer?.disconnect();
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
  if (card.value) observer.observe(card.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <article ref="card" class="card entry-card" :class="entry.type" :data-id="entry.id">
    <div class="card-top">
      <span class="tag">{{ entry.type === 'poem' ? 'She’r' : 'Qalbdagi so‘zlar' }}<span v-if="entry.protected" class="lock-badge"> · Kodli</span></span>
      <button v-if="entry.canManage" class="bookmark" type="button" data-action="favorite" :aria-label="entry.favorite ? 'Sevimlilardan olib tashlash' : 'Sevimlilarga qo‘shish'" :aria-pressed="entry.favorite"><svg><use href="#bookmark" /></svg></button>
    </div>
    <button class="poem-open" type="button" data-action="open" :aria-label="entry.locked ? 'Kodli yozuvni ochish' : 'Yozuvni to‘liq o‘qish'">
      <p class="excerpt" :class="{ 'is-locked': entry.locked }">{{ entry.locked ? 'Bu matn maxfiy kod bilan himoyalangan.' : entry.excerpt }}</p>
    </button>
    <div v-if="!entry.locked && entry.content?.tags?.length" class="card-tags">
      <button v-for="tag in entry.content.tags" :key="tag" class="card-tag tag-button" type="button" data-action="tag" :data-tag="tag">#{{ tag }}</button>
    </div>
    <div class="card-bottom">
      <div class="byline"><span class="avatar" aria-hidden="true">{{ entry.initial }}</span><span class="author">{{ entry.locked ? 'Maxfiy yozuv' : (entry.content.author || 'Muallif ko‘rsatilmagan') }}</span></div>
      <time class="read-time" :datetime="entry.createdAt">{{ entry.date }}</time>
    </div>
    <div class="card-actions">
      <button v-if="entry.protected" class="small-button" type="button" :data-action="entry.locked ? 'unlock' : 'lock'">{{ entry.locked ? 'Kod bilan ochish' : 'Yashirish' }}</button>
      <button v-if="!entry.locked" class="small-button" type="button" data-action="copy">Nusxa olish</button>
      <button v-if="!entry.locked" class="small-button" type="button" data-action="share">Ulashish</button>
      <button v-if="entry.canManage" class="small-button" type="button" data-action="edit">Tahrirlash</button>
      <button v-if="entry.canManage" class="small-button delete" type="button" data-action="delete">O‘chirish</button>
    </div>
  </article>
</template>
