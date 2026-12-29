// Everything works without this file, one page at a time. It adds: instant hearts, the enlarged view, sending many photos, copying.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

async function send(url, data) {
  const reply = await fetch(url, { method: "POST", body: data, headers: { Accept: "application/json" }, credentials: "same-origin" });
  const json = await reply.json().catch(() => ({}));
  if (!reply.ok) throw Object.assign(new Error(json.message || "Le serveur ne répond pas. Réessayez."), { status: reply.status });
  return json;
}

/* The lens closes while logging in, logging out or going back to the site. The next page opens it. */
const lens = $(".obturateur");
const leave = (e, go) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  e.preventDefault();
  if (lens.dataset.phase === "closing") return;
  lens.dataset.phase = "closing";
  setTimeout(go, 400);
};
for (const form of $$(".entree form, form[action$='/quitter']")) form.addEventListener("submit", (e) => leave(e, () => form.submit()));
for (const link of $$("a[href='/']:not([target])")) link.addEventListener("click", (e) => leave(e, () => (location.href = link.href)));
addEventListener("pageshow", (e) => e.persisted && delete lens.dataset.phase);

/* Show or hide a password */
for (const input of $$("[data-oeil]")) {
  const box = document.createElement("div");
  const button = Object.assign(document.createElement("button"), { type: "button", textContent: "Afficher" });
  box.className = "oeil";
  input.replaceWith(box);
  box.append(input, button);
  button.addEventListener("click", () => {
    const hidden = input.type === "password";
    input.type = hidden ? "text" : "password";
    button.textContent = hidden ? "Masquer" : "Afficher";
  });
  if (input.autofocus) input.focus();
}

/* Copy */
for (const button of $$("[data-copie]")) {
  const label = button.textContent;
  button.addEventListener("click", async () => {
    const source = document.getElementById(button.dataset.copie);
    try {
      await navigator.clipboard.writeText(source.value ?? source.textContent);
      button.textContent = "Copié";
    } catch {
      getSelection().selectAllChildren(source);
      source.select?.();
      button.textContent = "Sélectionné, copiez-le";
    }
    setTimeout(() => (button.textContent = label), 2000);
  });
}

/* Filters and search: an item shows when both agree */
const refresh = (list) => {
  const chosen = $(`.filtres[data-liste="${list}"] [aria-pressed=true]`)?.value ?? "*";
  const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const words = plain($(`[type=search][data-liste="${list}"]`)?.value ?? "").trim();
  const items = $$(list);
  for (const item of items) item.hidden = !item.matches(chosen) || !plain(item.textContent).includes(words);
  const nothing = $(`[data-rien="${list}"]`);
  if (nothing) nothing.hidden = items.some((item) => !item.hidden);
};
for (const box of $$(".filtres, [type=search][data-liste]")) {
  box.hidden = false;
  box.addEventListener("input", () => refresh(box.dataset.liste));
  box.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    for (const other of $$("button", box)) other.setAttribute("aria-pressed", other === button);
    refresh(box.dataset.liste);
  });
}

/* Favourites and enlarged view */
const favourites = $("#favoris");
if (favourites) {
  const items = $$(".photos li", favourites);
  const view = $("#vue");
  const image = $("img", view);
  const video = $("video", view);
  const viewHeart = $(".coeur", view);
  let current = 0;

  const isOn = (heart) => heart.getAttribute("aria-pressed") === "true";
  const paint = (heart, on) => {
    heart.setAttribute("aria-pressed", on);
    heart.value = `${heart.value.split(":")[0]}:${on ? 0 : 1}`;
    if (heart === $(".coeur", items[current])) viewHeart.setAttribute("aria-pressed", on);
  };
  const count = $("#compte");
  const showCount = () => {
    const n = items.filter((li) => isOn($(".coeur", li))).length;
    count.textContent = `${n} ${n > 1 ? "favoris" : "favori"}`;
  };

  // One request at a time per photo, always ending on the last thing the client asked for.
  const saving = new Map();
  async function toggle(heart) {
    const id = heart.value.split(":")[0];
    paint(heart, !isOn(heart));
    showCount();
    $("#envoye")?.remove();
    if (saving.has(id)) return;
    saving.set(id, true);
    let wanted;
    try {
      do {
        wanted = isOn(heart);
        const data = new FormData();
        data.set("csrf", favourites.elements.csrf.value);
        data.set("photo", `${id}:${wanted ? 1 : 0}`);
        await send(favourites.action, data);
      } while (wanted !== isOn(heart));
    } catch (error) {
      paint(heart, !wanted);
      showCount();
      count.textContent = error.status ? error.message : "Pas de connexion. Ce choix n’est pas enregistré.";
    }
    saving.delete(id);
  }
  // Asks before leaving while a choice is still on its way.
  addEventListener("beforeunload", (e) => saving.size && e.preventDefault());

  const stopVideo = () => {
    video.pause();
    video.removeAttribute("src");
    video.load();
  };
  // Before and after follow the filter.
  const beside = (step) => {
    const seen = items.filter((li) => !li.hidden);
    return items.indexOf(seen[(seen.indexOf(items[current]) + step + seen.length) % seen.length]);
  };
  function show(index) {
    current = index;
    const seen = items.filter((li) => !li.hidden);
    const link = $(".voir", items[current]);
    const small = $("img", link);
    const film = "video" in link.dataset;
    stopVideo();
    image.hidden = film;
    video.hidden = !film;
    if (film) {
      video.poster = small.src;
      video.src = link.href;
      video.setAttribute("aria-label", small.alt);
    } else {
      image.classList.add("charge");
      image.src = link.href;
      image.width = small.getAttribute("width");
      image.height = small.getAttribute("height");
      image.alt = small.alt;
    }
    $(".charger", view).href = $(".charger", items[current]).href;
    $("figcaption", view).textContent = `${small.alt.replace(/^(Photo|Vidéo) /, "")}, ${seen.indexOf(items[current]) + 1} sur ${seen.length}`;
    viewHeart.setAttribute("aria-pressed", isOn($(".coeur", items[current])));
    // The next one is ready before it is asked for.
    const next = $(".voir", items[beside(1)]);
    if (!("video" in next.dataset)) new Image().src = next.href;
  }
  image.addEventListener("load", () => image.classList.remove("charge"));
  image.addEventListener("error", () => ($("figcaption", view).textContent = "Cette photo ne s’affiche pas. Vérifiez votre connexion, puis rechargez la page."));

  video.addEventListener("error", () => video.hasAttribute("src") && ($("figcaption", view).textContent = "Votre navigateur ne lit pas cette vidéo. Téléchargez-la avec la flèche."));

  favourites.addEventListener("submit", (e) => e.preventDefault());
  favourites.addEventListener("click", (e) => {
    const heart = e.target.closest(".coeur");
    const link = e.target.closest(".voir");
    if (heart) toggle(heart);
    else if (link && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
      e.preventDefault();
      show(items.indexOf(link.closest("li")));
      view.showModal();
      document.documentElement.style.overflow = "hidden";
    }
  });
  viewHeart.addEventListener("click", () => toggle($(".coeur", items[current])));
  $(".avant", view).addEventListener("click", () => show(beside(-1)));
  $(".apres", view).addEventListener("click", () => show(beside(1)));
  $(".fermer", view).addEventListener("click", () => view.close());
  view.addEventListener("keydown", (e) => {
    // In a video the arrows move through the film.
    if (e.target === video) return;
    if (e.key === "ArrowLeft") show(beside(-1));
    if (e.key === "ArrowRight") show(beside(1));
  });
  view.addEventListener("close", () => {
    document.documentElement.style.overflow = "";
    stopVideo();
    $(".voir", items[current]).focus();
  });
}

/* Sending files one after the other: a failure never loses the others. */
const PIECE = 16 * 1024 * 1024;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** Tries again when the connection drops, not when the server refuses. */
async function insist(url, data) {
  for (const pause of [1000, 4000, 15000]) {
    try {
      return await send(url, data);
    } catch (error) {
      if (error.status) throw error;
      await wait(pause);
    }
  }
  return send(url, data);
}

/** A still from the video, made here because the hosting cannot open videos. Null when the browser cannot either. */
async function still(file) {
  const film = Object.assign(document.createElement("video"), { muted: true, playsInline: true, preload: "auto", src: URL.createObjectURL(file) });
  const event = (name) =>
    new Promise((done, fail) => {
      film.addEventListener(name, done, { once: true });
      film.addEventListener("error", fail, { once: true });
      setTimeout(fail, 10000);
    });
  try {
    await event("loadeddata");
    const there = event("seeked");
    film.currentTime = Math.min(1, film.duration / 2 || 0);
    await there;
    const scale = Math.min(1, 1600 / Math.max(film.videoWidth, film.videoHeight));
    const canvas = Object.assign(document.createElement("canvas"), { width: film.videoWidth * scale, height: film.videoHeight * scale });
    canvas.getContext("2d").drawImage(film, 0, 0, canvas.width, canvas.height);
    return await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.85));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(film.src);
  }
}

async function sendVideo(file, url, csrf, progress) {
  const id = [...crypto.getRandomValues(new Uint8Array(16))].map((n) => n.toString(16).padStart(2, "0")).join("");
  const picture = await still(file);
  // The server says how much it holds, so a piece that arrived without its answer is not sent twice.
  for (let at = 0; at < file.size; ) {
    const data = new FormData();
    for (const [name, value] of Object.entries({ csrf, envoi: id, nom: file.name, position: at, total: file.size })) data.set(name, value);
    data.set("morceau", file.slice(at, at + PIECE), "morceau");
    if (picture && at + PIECE >= file.size) data.set("apercu", picture, "apercu.jpg");
    at = (await insist(url, data)).recu;
    progress(at);
  }
}

const form = $("#envoi");
if (form) {
  // Choosing or dropping files is enough to start.
  const input = $("[type=file]", form);
  const zone = $(".depot", form);
  form.classList.add("direct");
  input.addEventListener("change", () => input.files.length && form.requestSubmit());
  for (const name of ["dragover", "dragleave", "drop"]) {
    zone.addEventListener(name, (e) => {
      e.preventDefault();
      zone.classList.toggle("dessus", name === "dragover" && !input.disabled);
      if (name !== "drop" || input.disabled || !e.dataTransfer.files.length) return;
      input.files = e.dataTransfer.files;
      form.requestSubmit();
    });
  }
}
form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = $("[type=file]", form);
  const files = [...input.files];
  const box = $("#avance");
  const bar = $("progress", box);
  const status = $("[role=status]", box);
  const errors = $("ul", box);
  const button = $("button", form);
  const csrf = form.elements.csrf.value;
  const stay = (event) => event.preventDefault();
  box.hidden = false;
  errors.replaceChildren();
  const total = files.reduce((sum, file) => sum + file.size, 0);
  let before = 0;
  bar.max = total;
  button.disabled = input.disabled = true;
  addEventListener("beforeunload", stay);
  let sent = 0;
  for (const [i, file] of files.entries()) {
    const film = file.type.startsWith("video/") || /\.(mp4|mov|m4v|webm)$/i.test(file.name);
    const progress = (done) => {
      bar.value = before + done;
      status.textContent = `Fichier ${i + 1} sur ${files.length} : ${file.name}${film ? `, ${Math.floor((100 * done) / file.size)} %` : ""}`;
    };
    progress(0);
    try {
      if (!film && file.size > Number(form.dataset.max)) throw Object.assign(new Error("Trop lourde : 60 Mo au maximum."), { status: 413 });
      if (film && file.size > Number(form.dataset.maxVideo)) throw Object.assign(new Error("Trop lourde : 4 Go au maximum par vidéo."), { status: 413 });
      if (film) await sendVideo(file, form.action.replace(/photo$/, "video"), csrf, progress);
      else {
        const data = new FormData();
        data.set("csrf", csrf);
        data.set("photo", file);
        await insist(form.action, data);
      }
      sent += 1;
    } catch (error) {
      errors.append(Object.assign(document.createElement("li"), { textContent: `${file.name} : ${error.status ? error.message : "la connexion a été coupée."}` }));
      if ([401, 403].includes(error.status)) break;
    }
    before += file.size;
  }
  removeEventListener("beforeunload", stay);
  bar.value = total;
  if (!errors.children.length) {
    location.reload();
    return;
  }
  status.textContent = `${sent} sur ${files.length} envoyés. Ceux-ci ne sont pas passés :`;
  button.disabled = input.disabled = false;
  // So that the same files can be chosen again.
  input.value = "";
  const link = $("a", box);
  link.href = location.pathname;
  link.hidden = !sent;
});
