<script setup>
defineProps({ entry: { type: Object, required: true } });
</script>

<template>
  <article class="entry-card reveal-card is-visible" :class="entry.type" :data-id="entry.id">
    <div class="card-topline">
      <span class="type-label"><span class="type-dot" aria-hidden="true"></span>{{ entry.type === 'poem' ? 'She’r' : "Qalbdagi so'zlar" }}<span v-if="entry.protected" class="lock-badge">Kodli</span></span>
      <time class="date" :datetime="entry.createdAt">{{ entry.date }}</time>
    </div>
    <p class="entry-text" :class="{ 'is-locked': entry.locked }">{{ entry.locked ? 'Bu matn maxfiy kod bilan himoyalangan.' : entry.content.text }}</p>
    <p v-if="!entry.locked" class="entry-author">{{ entry.content.author || 'Muallif ko‘rsatilmagan' }}</p>
    <div class="card-footer">
      <div class="tag-list"><span v-for="tag in entry.content?.tags || []" :key="tag" class="tag">#{{ tag }}</span></div>
      <div class="card-actions">
        <button v-if="entry.protected" class="small-button" type="button" :data-action="entry.locked ? 'unlock' : 'lock'">{{ entry.locked ? 'Kod bilan ochish' : 'Yashirish' }}</button>
        <button v-if="entry.canManage" class="small-button" :class="{ 'is-favorite': entry.favorite }" type="button" data-action="favorite" :aria-label="entry.favorite ? 'Sevimlidan olish' : 'Sevimliga qo‘shish'">{{ entry.favorite ? '♥ Sevimli' : '♡ Sevimli' }}</button>
        <button v-if="!entry.locked" class="small-button" type="button" data-action="copy">Nusxa olish</button>
        <button v-if="entry.canManage" class="small-button" type="button" data-action="edit">Tahrirlash</button>
        <button v-if="entry.canManage" class="small-button delete" type="button" data-action="delete">O‘chirish</button>
      </div>
    </div>
  </article>
</template>
