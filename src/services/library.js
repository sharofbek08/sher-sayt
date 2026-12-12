export function initializeLibrary(view) {
      const cleanup = [];
      function listen(target, event, handler) {
        target.addEventListener(event, handler);
        cleanup.push(() => target.removeEventListener(event, handler));
      }
      const STORAGE_KEY = "satrlarim-entries-v1";
      const CLOUD_ROOT = "satrlarim";
      const LOCKED_TEXT = "[locked]";
      const ENCRYPTION_ITERATIONS = 310000;
      const starterEntries = [
        {
          id: "starter-poem",
          type: "poem",
          text: "Sen kelganda gulladi derazam,\nTonglarimga qo‘shildi bir rang.\nAytilmagan mingta so‘zim bor,\nHar birida sening isming — ohang.\n\nKo‘cha bo‘ylab yog‘ar mayin nur,\nYaproqlarda uyg‘onar hayot.\nSen yonimda yursang bir umr,\nHar bir fasl bo‘lar muhabbat.",
          author: "Madina Islomova",
          tags: ["muhabbat", "bahor"],
          favorite: true,
          createdAt: "2026-09-20T08:00:00.000Z"
        },
        {
          id: "starter-poem-2",
          type: "poem",
          text: "Baxt izladim olis yo‘llardan,\nU esa jim yonimda ekan.\nBir piyola choyning taftida,\nOnam aytgan so‘zimda ekan.\n\nDerazamga qo‘ngan bir qushda,\nTonggi shamol keltirgan xatda.\nDunyo shuncha go‘zal tuyular,\nKo‘ngil rozi bo‘lgan fursatda.",
          author: "Sardor Qodirov",
          tags: ["hayot", "baxt"],
          favorite: false,
          createdAt: "2026-09-19T08:00:00.000Z"
        },
        {
          id: "starter-poem-3",
          type: "poem",
          text: "O‘sha ko‘cha, o‘sha eski darvoza,\nFaqat bizning izlarimiz yo‘q.\nDevorlarda qolgan bir ovoz,\nBolaligim menga boqadi cho‘g‘.\n\nTut soyasi hanuz o‘sha-o‘sha,\nAriq suvi qo‘shiq aytadi.\nKo‘zlarimni yumsam bir lahza,\nEski kunlar qaytib keladi.",
          author: "Nilufar Karimova",
          tags: ["sog‘inch", "bolalik"],
          favorite: false,
          createdAt: "2026-09-18T08:00:00.000Z"
        },
        {
          id: "starter-poem-4",
          type: "poem",
          text: "Olis yo‘lda shamol so‘rasa,\nUyim tomon ochaman kaftim.\nBir siqiming yetar, ey Vatan,\nSenda qolgan eng yorug‘ baxtim.\n\nDaraxtlaring ildizi kabi,\nYuragim ham senga bog‘langan.\nQayga borsam, qaysi tong otsa,\nIsming bilan kunim boshlangan.",
          author: "Javohir Ergashev",
          tags: ["vatan", "mehr"],
          favorite: false,
          createdAt: "2026-09-17T08:00:00.000Z"
        },
        {
          id: "starter-quote",
          type: "quote",
          text: "Chiroyli so‘z — qalbga qo‘yilgan eng mayin qo‘ldir.",
          author: "Noma’lum",
          tags: ["so‘z", "ilhom"],
          favorite: false,
          createdAt: "2026-09-16T08:00:00.000Z"
        },
        {
          id: "starter-poem-5",
          type: "poem",
          text: "Yana bir tong eshikni qoqdi,\nYangi umid tutdi qo‘limdan.\nKecha qolgan og‘ir o‘ylarim,\nYaproq kabi tushdi yo‘limdan.\n\nBugun yana boshlash mumkin-ku,\nBir tabassum, bir yaxshi niyat.\nEng kichkina qadam ortida,\nKutib turar yangi bir hayot.",
          author: "Aziz Rahmon",
          tags: ["hayot", "umid"],
          favorite: false,
          createdAt: "2026-09-15T08:00:00.000Z"
        }
      ];

      const entryList = document.getElementById("entry-list");
      const searchInput = document.getElementById("search-input");
      const dialog = document.getElementById("entry-dialog");
      const form = document.getElementById("entry-form");
      const errorMessage = document.getElementById("form-error");
      const toast = document.getElementById("toast");
      const dialogTitle = document.getElementById("dialog-title");
      const dialogDescription = document.getElementById("dialog-description");
      const editingId = document.getElementById("editing-id");
      const textField = document.getElementById("entry-text");
      const authorField = document.getElementById("entry-author");
      const tagsField = document.getElementById("entry-tags");
      const protectedField = document.getElementById("entry-protected");
      const protectedFields = document.getElementById("protected-fields");
      const passphraseField = document.getElementById("entry-passphrase");
      const passphraseConfirmField = document.getElementById("entry-passphrase-confirm");
      const unlockDialog = document.getElementById("unlock-dialog");
      const unlockForm = document.getElementById("unlock-form");
      const unlockPassphraseField = document.getElementById("unlock-passphrase");
      const unlockError = document.getElementById("unlock-error");
      const syncStatus = document.getElementById("sync-status");
      const syncStatusText = document.getElementById("sync-status-text");
      const storageNote = document.getElementById("storage-note");
      const readerDialog = document.getElementById("reader");
      const readerTag = document.getElementById("reader-tag");
      const readerTitle = document.getElementById("reader-title");
      const readerAuthor = document.getElementById("reader-author");
      const readerTags = document.getElementById("reader-tags");
      const readerText = document.getElementById("reader-text");
      const readerCopyBtn = document.getElementById("reader-copy");
      const readerShareBtn = document.getElementById("reader-share");
      const readerFocusBtn = document.getElementById("reader-focus");
      const readerLargerBtn = document.getElementById("reader-larger");
      const readerSmallerBtn = document.getElementById("reader-smaller");
      const readerSaveBtn = document.getElementById("reader-save");
      const closeReaderBtn = document.getElementById("close-reader-dialog");
      const randomPoemBtn = document.getElementById("random-poem");
      
      let activeFilter = "all";
      let activeTag = "";
      let readerFontSize = 23;
      let entries = loadEntries();
      let toastTimer;
      let unlockTargetId = "";
      let unlockNextAction = "view";
      let readerEntryId = "";
      const unlockedEntries = new Map();
      const cloud = {
        mode: "local",
        database: null,
        entriesRef: null,
        user: null,
        valueListener: null
      };

      function loadEntries() {
        try {
          const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
          if (Array.isArray(saved)) return saved;
        } catch (error) {
          console.warn("Yozuvlarni o‘qib bo‘lmadi", error);
        }
        return starterEntries.map((entry) => ({ ...entry, tags: [...entry.tags] }));
      }

      function saveEntries() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
        } catch (error) {
          showToast("Yozuvni saqlash uchun brauzer xotirasi mavjud emas.");
        }
      }

      function firebaseConfig() {
        const config = window.SATRALARIM_FIREBASE_CONFIG;
        const required = ["apiKey", "authDomain", "databaseURL", "projectId", "appId"];
        if (!config || typeof config !== "object") return null;
        return required.every((key) => typeof config[key] === "string" && config[key].trim()) ? config : null;
      }

      function setSyncStatus(message, mode = "local") {
        if (syncStatusText) syncStatusText.textContent = message;
        if (syncStatus) {
          syncStatus.dataset.mode = mode;
          syncStatus.classList.toggle("is-online", mode === "online");
          syncStatus.classList.toggle("is-connecting", mode === "connecting");
          syncStatus.classList.toggle("is-offline", mode === "offline");
        }
        if (storageNote) {
          storageNote.textContent = mode === "online"
            ? "Yozuvlar umumiy bulutli xotirada saqlanadi va barcha qurilmalarda darhol yangilanadi. Ularni faqat yozuv qo'shilgan brauzerdan tahrirlash yoki o'chirish mumkin."
            : mode === "offline"
              ? "Bulutga ulanish ishlamayapti. Yangi yozuvlar hozir yuborilmaydi. Ulanishni tekshirib, sahifani yangilang."
              : "Yozuvlaringiz shu brauzer xotirasida saqlanadi. Bulutli sinxronlash yoqilganda ular barcha qurilmalarda ham ko'rinadi.";
        }
      }

      function isCloudConnecting() {
        return cloud.mode === "connecting";
      }

      function isCloudOnline() {
        return cloud.mode === "online";
      }

      function canManageEntry(entry) {
        return !isCloudOnline() || Boolean(cloud.user && entry.ownerId === cloud.user.uid);
      }

      function createEntryId() {
        return window.crypto?.randomUUID ? window.crypto.randomUUID() : `entry-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      }

      function isValidDatabaseKey(value) {
        return typeof value === "string" && value.length > 0 && !/[.#$\[\]/]/.test(value);
      }

      function normalizeCloudEntry(value, key) {
        if (!value || typeof value !== "object") return null;
        const id = isValidDatabaseKey(value.id) ? value.id : key;
        if (!isValidDatabaseKey(id) || typeof value.text !== "string") return null;
        const tags = Array.isArray(value.tags)
          ? value.tags
          : (value.tags && typeof value.tags === "object" ? Object.values(value.tags) : []);
        return {
          id,
          type: value.type === "quote" ? "quote" : "poem",
          text: value.text,
          author: typeof value.author === "string" ? value.author : "",
          tags: tags.filter((tag) => typeof tag === "string").slice(0, 8),
          favorite: Boolean(value.favorite),
          createdAt: typeof value.createdAt === "string" ? value.createdAt : new Date(0).toISOString(),
          ownerId: typeof value.ownerId === "string" ? value.ownerId : "",
          encryption: value.encryption && typeof value.encryption === "object" ? value.encryption : null
        };
      }

      function isProtectedEntry(entry) {
        return Boolean(entry.encryption);
      }

      function getUnlockedContent(entry) {
        if (!isProtectedEntry(entry)) return entry;
        const unlocked = unlockedEntries.get(entry.id);
        return unlocked?.ciphertext === entry.encryption.ciphertext ? unlocked.content : null;
      }

      function requireWebCrypto() {
        if (!window.crypto?.subtle || !window.crypto?.getRandomValues) {
          throw new Error("Maxfiy kod uchun HTTPS yoki localhost orqali saytni oching.");
        }
        return window.crypto;
      }

      function bytesToBase64(bytes) {
        let binary = "";
        for (const byte of bytes) binary += String.fromCharCode(byte);
        return btoa(binary);
      }

      function base64ToBytes(value) {
        return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
      }

      async function deriveEntryKey(passphrase, salt, iterations, usage) {
        const crypto = requireWebCrypto();
        const material = await crypto.subtle.importKey(
          "raw",
          new TextEncoder().encode(passphrase),
          "PBKDF2",
          false,
          ["deriveKey"]
        );
        return crypto.subtle.deriveKey(
          { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
          material,
          { name: "AES-GCM", length: 256 },
          false,
          [usage]
        );
      }

      async function encryptEntryContent(content, passphrase) {
        const crypto = requireWebCrypto();
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveEntryKey(passphrase, salt, ENCRYPTION_ITERATIONS, "encrypt");
        const plaintext = new TextEncoder().encode(JSON.stringify(content));
        const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);
        return {
          version: 1,
          iterations: ENCRYPTION_ITERATIONS,
          salt: bytesToBase64(salt),
          iv: bytesToBase64(iv),
          ciphertext: bytesToBase64(new Uint8Array(ciphertext))
        };
      }

      async function decryptEntryContent(entry, passphrase) {
        const crypto = requireWebCrypto();
        const encryption = entry.encryption;
        if (!encryption || encryption.version !== 1 || encryption.iterations !== ENCRYPTION_ITERATIONS) {
          throw new Error("Bu kodlangan yozuv formati qo'llab-quvvatlanmaydi.");
        }
        const salt = base64ToBytes(encryption.salt);
        const iv = base64ToBytes(encryption.iv);
        if (salt.length !== 16 || iv.length !== 12) throw new Error("Kodlangan yozuv buzilgan.");
        const key = await deriveEntryKey(passphrase, salt, encryption.iterations, "decrypt");
        const plaintext = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv },
          key,
          base64ToBytes(encryption.ciphertext)
        );
        const content = JSON.parse(new TextDecoder().decode(plaintext));
        if (!content || typeof content.text !== "string" || typeof content.author !== "string" || !Array.isArray(content.tags)) {
          throw new Error("Kodlangan yozuv buzilgan.");
        }
        return content;
      }

      function handleCloudFailure(error) {
        const initialFailure = cloud.mode === "connecting";
        if (cloud.entriesRef && cloud.valueListener) {
          cloud.entriesRef.off("value", cloud.valueListener);
        }
        cloud.mode = initialFailure ? "local" : "offline";
        cloud.entriesRef = null;
        cloud.valueListener = null;
        if (initialFailure) {
          setSyncStatus("Bulutga ulanilmadi — yozuvlar shu qurilmada saqlanadi", "local");
          render();
        } else {
          setSyncStatus("Bulutli ulanish ishlamadi — yangi yozuvlar yuborilmaydi", "offline");
        }
        console.warn("Bulutli sinxronlashda xatolik", error);
      }

      async function initializeCloudSync() {
        const config = firebaseConfig();
        if (!config) {
          setSyncStatus("Bulutli sinxronlash sozlanmagan — yozuvlar faqat shu qurilmada saqlanadi", "local");
          return;
        }

        cloud.mode = "connecting";
        setSyncStatus("Bulutli xotiraga ulanmoqda...", "connecting");

        try {
          if (!window.firebase || !window.firebase.auth || !window.firebase.database) {
            throw new Error("Firebase kutubxonasi yuklanmadi");
          }
          if (!window.firebase.apps.length) window.firebase.initializeApp(config);

          // Anonymous Firebase identity preserves ownership without a login screen.
          const credential = await window.firebase.auth().signInAnonymously();
          cloud.user = credential.user;
          cloud.database = window.firebase.database();

          // Local browser notes are intentionally not uploaded automatically.
          // A person must save a new entry after cloud sync is enabled to share it.
          cloud.entriesRef = cloud.database.ref(`${CLOUD_ROOT}/entries`);
          cloud.valueListener = (snapshot) => {
            const remoteEntries = snapshot.val() || {};
            entries = Object.entries(remoteEntries)
              .map(([key, value]) => normalizeCloudEntry(value, key))
              .filter(Boolean)
              .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
            // Keep local-only notes separate instead of replacing their browser storage.
            cloud.mode = "online";
            setSyncStatus("Yozuvlar barcha qurilmalarda sinxronlanmoqda", "online");
            render();
          };
          cloud.entriesRef.on("value", cloud.valueListener, handleCloudFailure);
        } catch (error) {
          handleCloudFailure(error);
        }
      }

      function ensureCloudReady() {
        if (isCloudConnecting()) {
          showToast("Bulutli ulanish tugashini kuting.");
          return false;
        }
        if (cloud.mode === "offline") {
          showToast("Bulutga ulanmadi. Ulanishni tekshirib, sahifani yangilang.");
          return false;
        }
        return true;
      }

      function formatDate(value) {
        // Numeric format: DD.MM.YYYY (e.g., 20.09.2026)
        try {
          const d = new Date(value);
          if (isNaN(d)) return "00.00.0000";
          const pad = (n) => String(n).padStart(2, "0");
          return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
        } catch {
          return "00.00.0000";
        }
      }

      function normalizeSearchText(value) {
        return (value || "").toLocaleLowerCase("uz-UZ").replace(/[‘’ʻʼ'`]/g, "");
      }

      function buildExcerpt(text) {
        const lines = (text || "").split("\n").map((line) => line.trimEnd());
        const limitedLines = lines.slice(0, 4).join("\n");
        const maxLength = 210;
        if (limitedLines.length > maxLength) {
          return `${limitedLines.slice(0, maxLength).trimEnd()}…`;
        }
        return lines.length > 4 ? `${limitedLines}…` : limitedLines;
      }

      function buildInitials(author) {
        const parts = (author || "").trim().split(/\s+/).filter(Boolean);
        if (!parts.length) return "S";
        if (parts.length === 1) return parts[0].slice(0, 1).toLocaleUpperCase("uz-UZ");
        return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`.toLocaleUpperCase("uz-UZ");
      }

      function getFilteredEntries() {
        const query = normalizeSearchText(searchInput.value.trim());
        return entries.filter((entry) => {
          const matchesFilter = activeFilter === "all"
            || (activeFilter === "favorite" && entry.favorite)
            || entry.type === activeFilter;
          const content = getUnlockedContent(entry);
          const searchable = content
            ? normalizeSearchText([content.text, content.author, ...(content.tags || [])].join(" "))
            : "";
          const matchesTag = !activeTag || Boolean(content?.tags?.some((tag) => normalizeSearchText(tag) === normalizeSearchText(activeTag)));
          return matchesFilter && matchesTag && (!query || searchable.includes(query));
        });
      }

      function render() {
        view.entries = getFilteredEntries().map((entry) => {
          const content = getUnlockedContent(entry);
          const locked = isProtectedEntry(entry) && !content;
          return {
            ...entry,
            content,
            protected: isProtectedEntry(entry),
            locked,
            excerpt: locked ? "" : buildExcerpt(content.text),
            initial: locked ? "K" : buildInitials(content.author),
            canManage: canManageEntry(entry),
            date: formatDate(entry.createdAt)
          };
        });
        view.total = entries.length;
        view.poems = entries.filter((entry) => entry.type === "poem").length;
        view.favorites = entries.filter((entry) => entry.favorite).length;
        view.filter = activeFilter;
        view.tag = activeTag;
        view.tags = [...new Set(entries.flatMap((entry) => getUnlockedContent(entry)?.tags || []))]
          .sort((a, b) => a.localeCompare(b, "uz"));
        view.hasQuery = Boolean(searchInput.value.trim());
        syncReaderDialog();
      }

      function showToast(message) {
        window.clearTimeout(toastTimer);
        toast.textContent = message;
        toast.classList.add("show");
        toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
      }

      

      function openAddDialog() {
        form.reset();
        editingId.value = "";
        errorMessage.textContent = "";
        dialogTitle.textContent = "Yangi yozuv";
        dialogDescription.textContent = "Yuragingizga yaqin satrni saqlab qo‘ying.";
        updateProtectedFields();
        dialog.showModal();
        window.setTimeout(() => textField.focus(), 50);
      }

      function openEditDialog(id) {
        const entry = entries.find((item) => item.id === id);
        if (!entry) return;
        const content = getUnlockedContent(entry);
        if (!content) {
          openUnlockDialog(id, "edit");
          return;
        }
        form.reset();
        editingId.value = entry.id;
        document.querySelector(`input[name="entry-type"][value="${entry.type}"]`).checked = true;
        textField.value = content.text;
        authorField.value = content.author || "";
        tagsField.value = (content.tags || []).join(", ");
        protectedField.checked = isProtectedEntry(entry);
        updateProtectedFields();
        errorMessage.textContent = "";
        dialogTitle.textContent = "Yozuvni tahrirlash";
        dialogDescription.textContent = protectedField.checked
          ? "Saqlash uchun kodni qayta kiriting. Yangi kod kiritsangiz, kod o'zgaradi."
          : "Kerakli joylarini yangilang va qayta saqlang.";
        dialog.showModal();
        window.setTimeout(() => textField.focus(), 50);
      }

      function syncReaderDialog() {
        if (!readerDialog?.open || !readerEntryId) return;
        const entry = entries.find((item) => item.id === readerEntryId);
        const content = entry ? getUnlockedContent(entry) : null;
        if (!entry || !content) {
          closeReaderDialog();
          return;
        }
        if (readerTag) {
          readerTag.textContent = `${entry.type === "poem" ? "She’r" : "Qalbdagi so‘zlar"}${isProtectedEntry(entry) ? " · Kodli" : ""}`;
        }
        if (readerTitle) {
          readerTitle.textContent = content.author || (entry.type === "poem" ? "Ko‘ngil satri" : "Qalbdagi so‘zlar");
        }
        if (readerAuthor) {
          readerAuthor.textContent = `${content.author ? `${content.author} · ` : ""}${formatDate(entry.createdAt)}`;
        }
        if (readerTags) {
          readerTags.replaceChildren();
          const tags = content.tags || [];
          readerTags.hidden = !tags.length;
          tags.forEach((tag) => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "card-tag tag-button";
            chip.dataset.tag = tag;
            chip.textContent = `#${tag}`;
            readerTags.appendChild(chip);
          });
        }
        if (readerText) readerText.textContent = content.text;
        if (readerSaveBtn) {
          readerSaveBtn.hidden = !canManageEntry(entry);
          readerSaveBtn.textContent = entry.favorite ? "Saqlanganlardan olish" : "Saqlash";
        }
      }

      function openReaderDialog(id) {
        const entry = entries.find((item) => item.id === id);
        if (!entry || !readerDialog) return;
        const content = getUnlockedContent(entry);
        if (!content) {
          openUnlockDialog(id, "read");
          return;
        }
        readerEntryId = entry.id;
        if (!readerDialog.open) readerDialog.showModal();
        syncReaderDialog();
      }

      function closeReaderDialog() {
        if (readerDialog?.open) readerDialog.close();
        readerEntryId = "";
      }

      function selectTag(tag) {
        activeTag = activeTag === tag ? "" : tag;
        if (readerDialog?.open) closeReaderDialog();
        render();
        document.getElementById("sherlar")?.scrollIntoView({ behavior: "smooth" });
      }

      function currentReaderEntry() {
        return entries.find((item) => item.id === readerEntryId);
      }

      async function shareEntry(entry) {
        const content = entry && getUnlockedContent(entry);
        if (!content) return;
        const text = `${content.text}${content.author ? `\n— ${content.author}` : ""}`;
        if (!navigator.share) { await copyEntry(entry); return; }
        try {
          await navigator.share({ title: "Sher. — Qalbingizga yaqin satrlar", text });
        } catch (error) {
          if (error.name !== "AbortError") await copyEntry(entry);
        }
      }

      function changeReaderSize(delta) {
        readerFontSize = Math.min(36, Math.max(18, readerFontSize + delta));
        readerDialog.style.setProperty("--reader-font-size", `${readerFontSize}px`);
      }

      function updateProtectedFields() {
        protectedFields.hidden = !protectedField.checked;
        passphraseField.required = protectedField.checked;
        passphraseConfirmField.required = protectedField.checked;
        if (!protectedField.checked) {
          passphraseField.value = "";
          passphraseConfirmField.value = "";
        }
      }

      function openUnlockDialog(id, nextAction = "view") {
        const entry = entries.find((item) => item.id === id);
        if (!entry || !isProtectedEntry(entry)) return;
        try {
          requireWebCrypto();
        } catch (error) {
          showToast(error.message);
          return;
        }
        unlockTargetId = id;
        unlockNextAction = nextAction;
        unlockForm.reset();
        unlockError.textContent = "";
        unlockDialog.showModal();
        window.setTimeout(() => unlockPassphraseField.focus(), 50);
      }

      function closeUnlockDialog() {
        if (unlockDialog.open) unlockDialog.close();
        unlockForm.reset();
        unlockTargetId = "";
        unlockNextAction = "view";
      }

      function closeDialog() {
        if (dialog.open) dialog.close();
      }

      function normalizeTags(value) {
        return [...new Set(value.split(",").map((tag) => tag.trim().replace(/^#/, "")).filter(Boolean))].slice(0, 8);
      }

      async function copyEntry(entry) {
        const visible = getUnlockedContent(entry);
        if (!visible) {
          showToast("Avval matnni maxfiy kod bilan oching.");
          return;
        }
        const content = `${visible.text}${visible.author ? `\n— ${visible.author}` : ""}`;
        try {
          await navigator.clipboard.writeText(content);
          showToast("Yozuv nusxalandi.");
        } catch {
          const helper = document.createElement("textarea");
          helper.value = content;
          helper.style.position = "fixed";
          helper.style.opacity = "0";
          document.body.appendChild(helper);
          helper.select();
          document.execCommand("copy");
          helper.remove();
          showToast("Yozuv nusxalandi.");
        }
      }

      document.querySelectorAll("#open-add-dialog, #open-add-dialog-secondary").forEach((button) => {
        listen(button, "click", openAddDialog);
      });
      listen(document.getElementById("close-dialog"), "click", closeDialog);
      listen(document.getElementById("cancel-dialog"), "click", closeDialog);
      listen(document.getElementById("close-unlock-dialog"), "click", closeUnlockDialog);
      listen(document.getElementById("cancel-unlock-dialog"), "click", closeUnlockDialog);
      if (closeReaderBtn) listen(closeReaderBtn, "click", closeReaderDialog);
      if (readerDialog) {
        listen(readerDialog, "click", (event) => {
          if (event.target === readerDialog) closeReaderDialog();
        });
        listen(readerDialog, "close", () => { readerEntryId = ""; });
      }
      if (readerCopyBtn) {
        listen(readerCopyBtn, "click", async () => {
          const entry = entries.find((item) => item.id === readerEntryId);
          if (entry) await copyEntry(entry);
        });
      }
      if (readerShareBtn) listen(readerShareBtn, "click", () => shareEntry(currentReaderEntry()));
      if (readerFocusBtn) listen(readerFocusBtn, "click", () => {
        const enabled = readerDialog.classList.toggle("reader-focus");
        readerFocusBtn.setAttribute("aria-pressed", String(enabled));
        readerFocusBtn.textContent = enabled ? "Oddiy ko‘rinish" : "O‘qish rejimi";
      });
      if (readerLargerBtn) listen(readerLargerBtn, "click", () => changeReaderSize(2));
      if (readerSmallerBtn) listen(readerSmallerBtn, "click", () => changeReaderSize(-2));
      if (readerTags) listen(readerTags, "click", (event) => {
        const tag = event.target.closest("[data-tag]")?.dataset.tag;
        if (tag) selectTag(tag);
      });
      if (readerSaveBtn) {
        listen(readerSaveBtn, "click", () => toggleFavoriteEntry(readerEntryId));
      }
      if (randomPoemBtn) {
        listen(randomPoemBtn, "click", () => {
          const readable = entries.filter((item) => Boolean(getUnlockedContent(item)));
          if (!readable.length) {
            showToast("O‘qish uchun ochiq satr topilmadi.");
            return;
          }
          const pick = readable[Math.floor(Math.random() * readable.length)];
          openReaderDialog(pick.id);
        });
      }
      listen(dialog, "close", () => {
        passphraseField.value = "";
        passphraseConfirmField.value = "";
      });
      listen(unlockDialog, "close", () => {
        unlockForm.reset();
        unlockTargetId = "";
        unlockNextAction = "view";
      });
      listen(protectedField, "change", updateProtectedFields);
      listen(searchInput, "input", render);
      listen(document.querySelector(".topic-list")?.parentElement || document.getElementById("sherlar"), "click", (event) => {
        const tag = event.target.closest(".topic-chip")?.dataset.tag;
        if (tag) selectTag(tag);
        else if (event.target.closest("#clear-topic")) { activeTag = ""; render(); }
      });
      listen(document, "visibilitychange", () => {
        if (document.hidden && unlockedEntries.size) {
          unlockedEntries.clear();
          render();
        }
      });

      listen(unlockForm, "submit", async (event) => {
        event.preventDefault();
        const entry = entries.find((item) => item.id === unlockTargetId);
        if (!entry || !isProtectedEntry(entry)) {
          closeUnlockDialog();
          return;
        }
        const unlockButton = document.getElementById("unlock-submit");
        unlockButton.disabled = true;
        unlockError.textContent = "";
        try {
          const content = await decryptEntryContent(entry, unlockPassphraseField.value);
          const nextAction = unlockNextAction;
          unlockedEntries.set(entry.id, { ciphertext: entry.encryption.ciphertext, content });
          closeUnlockDialog();
          render();
          if (nextAction === "edit") openEditDialog(entry.id);
          else if (nextAction === "read") openReaderDialog(entry.id);
        } catch (error) {
          unlockError.textContent = error.message?.startsWith("Bu kodlangan yozuv") || error.message?.startsWith("Kodlangan yozuv")
            ? error.message
            : "Kod noto‘g‘ri yoki yozuvni ochib bo‘lmadi.";
          unlockPassphraseField.focus();
        } finally {
          unlockButton.disabled = false;
        }
      });

      document.querySelectorAll(".filter-chip").forEach((button) => {
        listen(button, "click", () => {
          activeFilter = button.dataset.filter;
          render();
        });
      });
      const savedButton = document.getElementById("show-saved");
      if (savedButton) listen(savedButton, "click", () => {
        activeFilter = activeFilter === "favorite" ? "all" : "favorite";
        render();
        if (activeFilter === "favorite") {
          document.getElementById("sherlar")?.scrollIntoView({ behavior: "smooth" });
        }
      });

      listen(form, "submit", async (event) => {
        event.preventDefault();
        const text = textField.value.trim();
        if (!text) {
          errorMessage.textContent = "Avval saqlamoqchi bo‘lgan satringizni yozing.";
          textField.focus();
          return;
        }
        if (!ensureCloudReady()) return;

        const selectedType = document.querySelector('input[name="entry-type"]:checked').value;
        const tags = normalizeTags(tagsField.value);
        if (tags.some((tag) => tag.length > 40)) {
          errorMessage.textContent = "Har bir teg 40 belgidan oshmasin.";
          tagsField.focus();
          return;
        }
        const existingId = editingId.value;
        const existingEntry = existingId ? entries.find((entry) => entry.id === existingId) : null;
        const wantsProtection = protectedField.checked;
        const passphrase = passphraseField.value;
        if (existingId && !existingEntry) {
          errorMessage.textContent = "Tahrirlanayotgan yozuv topilmadi.";
          return;
        }
        if (existingEntry && isProtectedEntry(existingEntry) && !getUnlockedContent(existingEntry)) {
          errorMessage.textContent = "Avval yozuvni maxfiy kod bilan oching.";
          return;
        }
        if (wantsProtection && (passphrase.length < 8 || passphrase.length > 128)) {
          errorMessage.textContent = "Maxfiy kod 8–128 belgidan iborat bo‘lsin.";
          passphraseField.focus();
          return;
        }
        if (wantsProtection && passphrase !== passphraseConfirmField.value) {
          errorMessage.textContent = "Ikkala maxfiy kod bir xil emas.";
          passphraseConfirmField.focus();
          return;
        }
        if (existingEntry && isProtectedEntry(existingEntry) && !wantsProtection
          && !window.confirm("Himoyani olib tashlasangiz, matn hammaga ochiq ko‘rinadi. Davom etasizmi?")) {
          return;
        }
        const saveButton = document.getElementById("save-entry");
        saveButton.disabled = true;
        errorMessage.textContent = "";

        try {
          const entryData = wantsProtection
            ? {
                type: selectedType,
                text: LOCKED_TEXT,
                author: null,
                tags: null,
                encryption: await encryptEntryContent({ text, author: authorField.value.trim(), tags }, passphrase)
              }
            : {
                type: selectedType,
                text,
                author: authorField.value.trim(),
                tags: tags.length ? tags : null,
                encryption: null
              };
          if (isCloudOnline()) {
            if (!cloud.entriesRef || !cloud.user) throw new Error("Bulutli ulanish tayyor emas");
            if (existingId) {
              if (!existingEntry || !canManageEntry(existingEntry)) {
                throw new Error("Bu yozuvni faqat uni kiritgan kishi tahrirlashi mumkin");
              }
              await cloud.entriesRef.child(existingId).update(entryData);
              unlockedEntries.delete(existingId);
              showToast("Yozuv yangilandi.");
            } else {
              const newEntry = {
                id: createEntryId(),
                ...entryData,
                favorite: false,
                createdAt: new Date().toISOString(),
                ownerId: cloud.user.uid
              };
              await cloud.entriesRef.child(newEntry.id).set(newEntry);
              showToast("Yangi yozuv barcha qurilmalarga saqlandi.");
            }
          } else if (existingId) {
            const index = entries.findIndex((entry) => entry.id === existingId);
            if (index !== -1) entries[index] = { ...entries[index], ...entryData };
            unlockedEntries.delete(existingId);
            saveEntries();
            render();
            showToast("Yozuv faqat shu qurilmada yangilandi.");
          } else {
            entries.unshift({ id: createEntryId(), ...entryData, favorite: false, createdAt: new Date().toISOString() });
            saveEntries();
            render();
            showToast("Yozuv faqat shu qurilmada saqlandi; boshqalarga ko'rinmaydi.");
          }
          closeDialog();
        } catch (error) {
          errorMessage.textContent = error.message || "Yozuvni saqlab bo‘lmadi. Qayta urinib ko‘ring.";
          console.warn("Yozuvni saqlashda xatolik", error);
        } finally {
          saveButton.disabled = false;
        }
      });

      async function toggleFavoriteEntry(id) {
        const entry = entries.find((item) => item.id === id);
        if (!entry) return;
        if (!ensureCloudReady()) return;
        if (!canManageEntry(entry)) {
          showToast("Bu yozuvni faqat uni kiritgan kishi o‘zgartira oladi.");
          return;
        }
        try {
          const favorite = !entry.favorite;
          if (isCloudOnline()) {
            await cloud.entriesRef.child(id).update({ favorite });
          } else {
            entry.favorite = favorite;
            saveEntries();
            render();
          }
          showToast(favorite ? "Sevimlilarga qo‘shildi." : "Sevimlilardan olindi.");
        } catch (error) {
          showToast("O‘zgarishni saqlab bo‘lmadi. Qayta urinib ko‘ring.");
          console.warn("Yozuvni yangilashda xatolik", error);
        }
      }

      listen(entryList, "click", async (event) => {
        const target = event.target.closest("button");
        if (!target) return;
        if (target.dataset.action === "open-add") {
          openAddDialog();
          return;
        }
        if (target.dataset.action === "reset-filters") {
          activeFilter = "all";
          activeTag = "";
          searchInput.value = "";
          render();
          return;
        }
        const card = target.closest("[data-id]");
        if (!card) return;
        const id = card.dataset.id;
        const entry = entries.find((item) => item.id === id);
        if (!entry) return;
        const action = target.dataset.action;
        if (action === "tag") { selectTag(target.dataset.tag); return; }
        if (action === "open") {
          openReaderDialog(id);
          return;
        }
        if (action === "unlock") {
          openUnlockDialog(id, "view");
          return;
        }
        if (action === "lock") {
          unlockedEntries.delete(id);
          render();
          return;
        }
        if (action === "copy") {
          await copyEntry(entry);
          return;
        }
        if (action === "share") {
          await shareEntry(entry);
          return;
        }
        if (action === "favorite") {
          await toggleFavoriteEntry(id);
          return;
        }
        if (!ensureCloudReady()) return;
        if (!canManageEntry(entry)) {
          showToast("Bu yozuvni faqat uni kiritgan kishi o‘zgartira oladi.");
          return;
        }

        try {
          if (action === "edit") {
            openEditDialog(id);
            return;
          }

          if (action === "delete" && window.confirm("Bu yozuvni o‘chirmoqchimisiz?")) {
            if (isCloudOnline()) {
              await cloud.entriesRef.child(id).remove();
            } else {
              entries = entries.filter((item) => item.id !== id);
              saveEntries();
              render();
            }
            unlockedEntries.delete(id);
            if (readerEntryId === id) closeReaderDialog();
            showToast("Yozuv o‘chirildi.");
          }
        } catch (error) {
          showToast("O‘zgarishni saqlab bo‘lmadi. Qayta urinib ko‘ring.");
          console.warn("Yozuvni yangilashda xatolik", error);
        }
      });

      // Yorug‘lik aksi sichqoncha bilan siljiydi.
      const glassPointer = window.matchMedia?.("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
      let litCard = null;
      function moveReflection(card) {
        if (litCard && litCard !== card) {
          litCard.style.removeProperty("--glow-x");
          litCard.style.removeProperty("--glow-y");
        }
        litCard = card;
      }
      listen(entryList, "pointermove", (event) => {
        if (!glassPointer?.matches || event.pointerType === "touch") return;
        const card = event.target.closest(".card");
        moveReflection(card);
        if (!card) return;
        const bounds = card.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        card.style.setProperty("--glow-x", `${(100 * (event.clientX - bounds.left)) / bounds.width}%`);
        card.style.setProperty("--glow-y", `${(100 * (event.clientY - bounds.top)) / bounds.height}%`);
      });
      listen(entryList, "pointerleave", () => moveReflection(null));
      if (glassPointer) listen(glassPointer, "change", () => moveReflection(null));

      render();
      initializeCloudSync();

      return () => {
        cleanup.forEach((remove) => remove());
        window.clearTimeout(toastTimer);
        unlockedEntries.clear();
        if (cloud.entriesRef && cloud.valueListener) cloud.entriesRef.off("value", cloud.valueListener);
      };
    }
