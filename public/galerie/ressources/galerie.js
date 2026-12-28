// Everything works without this file, one page at a time. It adds: instant hearts, the enlarged view, sending many photos, copying.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

async function send(url, data) {
  const reply = await fetch(url, { method: "POST", body: data, headers: { Accept: "application/json" }, credentials: "same-origin" });
  const json = await reply.json().catch(() => ({}));
  if (!reply.ok) throw Object.assign(new Error(json.message || "Le serveur ne répond pas. Réessayez."), { status: reply.status });
  return json;
}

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

/* Favourites and enlarged view */
const favourites = $("#favoris");
if (favourites) {
  const items = $$(".photos li", favourites);
  const view = $("#vue");
  const image = $("img", view);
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

  function show(index) {
    current = (index + items.length) % items.length;
    const link = $("a", items[current]);
    const small = $("img", link);
    image.classList.add("charge");
    image.src = link.href;
    image.width = small.getAttribute("width");
    image.height = small.getAttribute("height");
    image.alt = small.alt;
    $("figcaption", view).textContent = `${small.alt.replace(/^Photo /, "")}, ${current + 1} sur ${items.length}`;
    viewHeart.setAttribute("aria-pressed", isOn($(".coeur", items[current])));
    // The next one is ready before it is asked for.
    new Image().src = $("a", items[(current + 1) % items.length]).href;
  }
  image.addEventListener("load", () => image.classList.remove("charge"));
  image.addEventListener("error", () => ($("figcaption", view).textContent = "Cette photo ne s’affiche pas. Vérifiez votre connexion, puis rechargez la page."));

  favourites.addEventListener("submit", (e) => e.preventDefault());
  favourites.addEventListener("click", (e) => {
    const heart = e.target.closest(".coeur");
    const link = e.target.closest("a");
    if (heart) toggle(heart);
    else if (link && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
      e.preventDefault();
      show(items.indexOf(link.closest("li")));
      view.showModal();
      document.documentElement.style.overflow = "hidden";
    }
  });
  viewHeart.addEventListener("click", () => toggle($(".coeur", items[current])));
  $(".avant", view).addEventListener("click", () => show(current - 1));
  $(".apres", view).addEventListener("click", () => show(current + 1));
  $(".fermer", view).addEventListener("click", () => view.close());
  view.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  view.addEventListener("close", () => {
    document.documentElement.style.overflow = "";
    $("a", items[current]).focus();
  });
}

/* Sending photos, one request each: a failure never loses the others. */
const form = $("#envoi");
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
  bar.max = files.length;
  button.disabled = input.disabled = true;
  addEventListener("beforeunload", stay);
  let sent = 0;
  for (const [i, file] of files.entries()) {
    bar.value = i;
    status.textContent = `Photo ${i + 1} sur ${files.length} : ${file.name}`;
    try {
      if (file.size > Number(form.dataset.max)) throw Object.assign(new Error("Trop lourde : 60 Mo au maximum."), { status: 413 });
      const data = new FormData();
      data.set("csrf", csrf);
      data.set("photo", file);
      // A second try when the connection drops.
      await send(form.action, data).catch((error) => (error.status ? Promise.reject(error) : send(form.action, data)));
      sent += 1;
    } catch (error) {
      errors.append(Object.assign(document.createElement("li"), { textContent: `${file.name} : ${error.status ? error.message : "la connexion a été coupée."}` }));
      if ([401, 403].includes(error.status)) break;
    }
  }
  removeEventListener("beforeunload", stay);
  bar.value = files.length;
  if (!errors.children.length) {
    location.reload();
    return;
  }
  status.textContent = `${sent} sur ${files.length} envoyées. Celles-ci ne sont pas passées :`;
  button.disabled = input.disabled = false;
  const link = $("a", box);
  link.href = location.pathname;
  link.hidden = !sent;
});
