<script setup>
import { onMounted, onBeforeUnmount, reactive } from 'vue';
import EntryCard from './components/EntryCard.vue';
import { initializeLibrary } from './services/library.js';

const view = reactive({ entries: [], total: 0, poems: 0, favorites: 0, filter: 'all', hasQuery: false });
let dispose;
onMounted(() => { dispose = initializeLibrary(view); });
onBeforeUnmount(() => dispose?.());
</script>

<template>
  <div class="container site-app">
    <header class="masthead">
      <a class="logo" href="#top" aria-label="Sher bosh sahifa"><svg><use href="#book" /></svg><span>sher<em>.</em></span></a>
      <nav class="nav" aria-label="Asosiy menyu">
        <a href="#sherlar">She’rlar</a><a href="#kun-satri">Kun satri</a><a href="#haqida">Biz haqimizda</a>
      </nav>
      <div class="header-actions">
        <button class="saved-link" id="show-saved" type="button" :aria-pressed="view.filter === 'favorite'"><svg><use href="#bookmark" /></svg>Saqlanganlar <span class="saved-count">{{ view.favorites }}</span></button>
      </div>
    </header>

    <main id="top">
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-copy">
          <div class="eyebrow">Ko‘ngildan ko‘ngilga bir yo‘l</div>
          <h1 id="hero-title">Ba’zi tuyg‘ular<br />faqat <em>she’rda</em><br />yashaydi.</h1>
          <p>Shoshilayotgan dunyoda bir zum to‘xtang. Qalbingizga yaqin satrlarni toping, o‘qing va o‘zingizga saqlab qo‘ying.</p>
          <div class="hero-actions">
            <a class="primary" href="#sherlar">She’rlarni kashf etish <svg><use href="#arrow" /></svg></a>
            <button class="quiet" id="open-add-dialog" type="button">Yangi she’r yozish</button>
            <button class="quiet" id="random-poem" type="button">Tasodifiy she’r ↗</button>
          </div>
          <div class="hero-note"><span><svg><use href="#book" /></svg>O‘zbek tilida</span><i></i><span>Qalbdan yozilgan</span><i></i><span>Siz uchun</span></div>
        </div>
        <div class="book-scene" aria-label="Pushti muqovali Ko‘ngil daftari kitobi">
          <div class="orb"></div><span class="spark" aria-hidden="true">✳</span><span class="scene-label">bir piyola choy, bir yaxshi she’r...</span>
          <div class="book"><small>SHER. KUTUBXONASI</small><h2>Ko‘ngil<br /><em>daftari</em></h2>
            <svg class="botanical" viewBox="0 0 120 130" aria-hidden="true"><path d="M60 127Q48 83 65 14M59 109Q22 104 22 78q29-2 37 31M58 91Q89 93 100 68 71 67 58 91M59 73Q26 66 31 44q28 7 28 29M62 53Q88 53 92 31 70 29 62 53M64 34Q50 16 65 4q16 14-1 30M59 109 30 86m28 5 34-16M59 73 37 51m25 2 24-17" /></svg>
            <div class="book-foot">SO‘ZLAR · SUKUT · TUYG‘ULAR</div>
          </div>
          <div class="floating"><div class="label">BUGUN O‘ZINGIZGA VAQT AJRATING</div><p>Bir misra ham<br />kuningizni o‘zgartiradi.</p></div>
        </div>
      </section>

      <div class="strip" aria-label="She’riyat olami">
        <span class="strip-title">HAR BIR TUYG‘UGA BIR SATR</span>
        <span class="strip-item"><svg><use href="#heart" /></svg>Muhabbat izhori</span>
        <span class="strip-item"><svg><use href="#sun" /></svg>Hayot nafasi</span>
        <span class="strip-item"><svg><use href="#leaf" /></svg>Vatan mehri</span>
        <span class="strip-item"><svg><use href="#book" /></svg>Sog‘inch satrlari</span>
      </div>

      <section class="catalog" id="sherlar" aria-labelledby="entries-title">
        <div class="section-head">
          <div><div class="eyebrow">O‘qish uchun bir lahza</div><h2 id="entries-title">Qalbingizga yaqin satrlar</h2></div>
          <div class="section-meta">
            <p>Bugun qaysi tuyg‘u sizga hamroh?</p>
          </div>
        </div>
        <div class="toolbar">
          <div class="tabs" role="toolbar" aria-label="She’rlarni saralash">
            <button class="tab filter-chip" data-filter="all" :aria-pressed="view.filter === 'all'">Barchasi</button>
            <button class="tab filter-chip" data-filter="poem" :aria-pressed="view.filter === 'poem'">She’rlar</button>
            <button class="tab filter-chip" data-filter="quote" :aria-pressed="view.filter === 'quote'">Qalbdagi so‘zlar</button>
            <button class="tab filter-chip" data-filter="favorite" :aria-pressed="view.filter === 'favorite'">Sevimlilar</button>
          </div>
          <label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6" /><path d="m15 15 6 6" /></svg><input id="search-input" type="search" placeholder="She’r yoki muallif qidirish" aria-label="She’r yoki muallif qidirish" autocomplete="off" /></label>
        </div>
        <div v-if="view.tags?.length" class="topic-list" aria-label="Mavzu bo‘yicha saralash">
          <span class="topic-label">Mavzular:</span>
          <button v-for="tag in view.tags" :key="tag" class="topic-chip" type="button" :data-tag="tag" :aria-pressed="view.tag === tag">#{{ tag }}</button>
          <button v-if="view.tag" class="topic-clear" type="button" id="clear-topic">Filtrni tozalash ×</button>
        </div>
        <p class="storage-note" id="storage-note">Yozuvlaringiz shu brauzer xotirasida saqlanadi. Bulutli sinxronlash yoqilganda ular barcha qurilmalarda ham ko‘rinadi.</p>
        <div class="grid entry-list" id="entry-list">
          <EntryCard v-for="entry in view.entries" :key="entry.id" :entry="entry" />
          <div v-if="!view.entries.length" class="empty">
            <h3>Bu yer hali jim.</h3>
            <p>Qidiruvga mos she’r topilmadi yoki bu bo‘lim hali bo‘sh.</p>
            <div class="empty-actions">
              <button v-if="view.filter !== 'all' || view.hasQuery" class="quiet" type="button" data-action="reset-filters">Barcha satrlarni ko‘rish</button>
              <button class="primary" type="button" data-action="open-add">Birinchi satrni saqlash</button>
            </div>
          </div>
        </div>
      </section>

      <section class="quote-section" id="kun-satri"><div class="eyebrow">Kun satri</div><blockquote>“Baxt ba’zan katta voqea emas,<br />bir insonning seni tushunishidir.”</blockquote><p>KO‘NGIL DAFTARIDAN</p></section>
    </main>

    <footer class="footer" id="haqida">
      <a class="logo" href="#top">sher<em>.</em></a><p>So‘zga oshno qalblar uchun bir manzil.<br />O‘qing. His qiling. Yana qayting.</p>
      <div class="footer-right"><a href="#sherlar">Yana bir she’r o‘qiymizmi? ↑</a><p>© 2026 Sher. She’rlar qalbdan.</p></div>
    </footer>
  </div>

  <svg class="icon-defs" aria-hidden="true">
    <symbol id="bookmark" viewBox="0 0 24 24"><path d="M6 4h12v17l-6-4-6 4z" /></symbol>
    <symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6" /></symbol>
    <symbol id="leaf" viewBox="0 0 24 24"><path d="M5 19C1 10 9 3 21 3c0 12-6 18-14 14M3 22 15 10" /></symbol>
    <symbol id="book" viewBox="0 0 24 24"><path d="M12 5C8 2 3 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-3-2-7-1-10 1zm0 0v15" /></symbol>
    <symbol id="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" /></symbol>
    <symbol id="heart" viewBox="0 0 24 24"><path d="M12 21 3 12C-3 3 8-1 12 6c4-7 15-3 9 6z" /></symbol>
  </svg>

  <dialog id="entry-dialog" aria-labelledby="dialog-title">
    <div class="dialog-inner"><div class="dialog-heading"><div><h2 id="dialog-title">Yangi yozuv</h2><p id="dialog-description">Yuragingizga yaqin satrni saqlab qo‘ying.</p></div><button class="dialog-close" type="button" id="close-dialog" aria-label="Oynani yopish">×</button></div>
      <form id="entry-form" novalidate><input id="editing-id" type="hidden" /><div class="form-grid">
        <fieldset class="field type-field"><legend class="field-title">Yozuv turi</legend><div class="type-options"><label class="type-option"><input type="radio" name="entry-type" value="poem" checked /> She’r</label><label class="type-option"><input type="radio" name="entry-type" value="quote" /> Qalbdagi so‘zlar</label></div></fieldset>
        <div class="field"><label for="entry-text">Matn</label><textarea id="entry-text" required maxlength="3000" placeholder="Bu yerga she’r yoki gapni yozing…"></textarea></div>
        <div class="field"><label for="entry-author">Muallif <span>(ixtiyoriy)</span></label><input id="entry-author" type="text" maxlength="100" placeholder="Masalan: Abdulla Oripov" /></div>
        <div class="field"><label for="entry-tags">Teglar <span>(vergul bilan ajrating)</span></label><input id="entry-tags" type="text" maxlength="160" placeholder="muhabbat, sog‘inch, hayot" /></div>
        <label class="protect-option" for="entry-protected"><input id="entry-protected" type="checkbox" /><span>Matnni maxfiy kod bilan himoyalash</span></label>
        <div class="protected-fields" id="protected-fields" hidden><div class="field"><label for="entry-passphrase">Maxfiy kod</label><input id="entry-passphrase" type="password" minlength="8" maxlength="128" autocomplete="new-password" placeholder="Kamida 8 belgi" /></div><div class="field"><label for="entry-passphrase-confirm">Kodni takrorlang</label><input id="entry-passphrase-confirm" type="password" minlength="8" maxlength="128" autocomplete="new-password" /></div><p class="field-hint">Matn, muallif va teglar shifrlanadi. Kod unutilsa, ularni tiklab bo‘lmaydi.</p></div>
        <p class="form-error" id="form-error" aria-live="polite"></p><div class="form-actions"><button class="quiet" type="button" id="cancel-dialog">Bekor qilish</button><button class="primary" type="submit" id="save-entry">Saqlash</button></div>
      </div></form>
    </div>
  </dialog>

  <dialog id="unlock-dialog" aria-labelledby="unlock-dialog-title"><div class="dialog-inner"><div class="dialog-heading"><div><h2 id="unlock-dialog-title">Kodli yozuv</h2><p>Matnni o‘qish uchun maxfiy kodni kiriting.</p></div><button class="dialog-close" type="button" id="close-unlock-dialog" aria-label="Oynani yopish">×</button></div><form id="unlock-form"><div class="form-grid"><div class="field"><label for="unlock-passphrase">Maxfiy kod</label><input id="unlock-passphrase" type="password" required autocomplete="off" /></div><p class="form-error" id="unlock-error" aria-live="polite"></p><div class="form-actions"><button class="quiet" type="button" id="cancel-unlock-dialog">Bekor qilish</button><button class="primary" type="submit" id="unlock-submit">Ochish</button></div></div></form></div></dialog>
  <dialog id="reader" class="reader-dialog" aria-labelledby="reader-title"><div class="dialog-inner"><div class="dialog-heading"><div><span class="tag" id="reader-tag"></span><h2 id="reader-title"></h2><div class="dialog-author" id="reader-author"></div><div class="reader-tags" id="reader-tags" hidden></div></div><button class="dialog-close" type="button" id="close-reader-dialog" aria-label="Oynani yopish">×</button></div><div class="reader-controls"><button type="button" id="reader-focus" aria-pressed="false">O‘qish rejimi</button><div class="reader-size"><button type="button" id="reader-smaller" aria-label="Matnni kichraytirish">A−</button><button type="button" id="reader-larger" aria-label="Matnni kattalashtirish">A+</button></div></div><p class="full-poem" id="reader-text"></p><div class="dialog-actions"><button class="primary" type="button" id="reader-share">Ulashish</button><button class="quiet" type="button" id="reader-copy">Nusxa olish</button><button class="quiet" type="button" id="reader-save" hidden>Saqlash</button></div></div></dialog>
  <div class="status toast" id="toast" role="status" aria-live="polite"></div>
</template>
