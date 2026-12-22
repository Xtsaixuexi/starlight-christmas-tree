const defaults = [
  ["初雪", "想和你一起看今年的初雪。\n如果雪来得太晚，\n就先把这一场送给你。"],
  ["口袋里的暖冬", "天冷的时候，\n我的左边口袋留给你的右手。"],
  [
    "写给你",
    "我把想说的话藏进了这棵树。\n每一颗星星亮起来的时候，\n都是我又想了你一次。\n\n圣诞快乐，我喜欢你。",
  ],
  ["下一站", "下次见面，去散散步吧。\n走到路灯亮起，\n再绕一点远路回家。"],
  ["许个愿", "希望很多年以后的圣诞夜，\n我还可以凑到你耳边，\n问你今年想要什么礼物。"],
].map(([title, note]) => ({ title, note, items: [] }));
const pack = $("packed").textContent;
const unpacked =
  pack === "EMPTY"
    ? { id: "snow-v1", gifts: defaults }
    : JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(pack), (c) => c.charCodeAt(0))));
let gifts = unpacked.gifts,
  current = 0,
  draft = [],
  db,
  toastTimer,
  dirty = false;
const card = $("card"),
  editor = $("editor"),
  read = $("read");
function toast(text) {
  clearTimeout(toastTimer);
  $("msg").textContent = text;
  $("msg").hidden = false;
  toastTimer = setTimeout(() => ($("msg").hidden = true), 3800);
}
function labels() {
  boxes.forEach((el, i) => {
    el.querySelector("span").textContent = el.title = gifts[i].title;
    el.ariaLabel = "打开礼物 · " + gifts[i].title;
  });
}
labels();
const key = location.pathname + ":" + unpacked.id;
async function recover() {
  const locked = [$("edit"), $("save")];
  locked.forEach((el) => (el.disabled = true));
  try {
    db = await new Promise((yes, no) => {
      let req = indexedDB.open("StarlitSnow", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("letters");
      req.onsuccess = () => yes(req.result);
      req.onerror = no;
    });
    const restored = await new Promise((yes, no) => {
      let req = db.transaction("letters").objectStore("letters").get(key);
      req.onsuccess = () => yes(req.result);
      req.onerror = no;
    });
    if (restored && !dirty) {
      gifts = restored;
      labels();
      if (card.open) show(current);
    }
  } catch {
    db = null;
  } finally {
    locked.forEach((el) => (el.disabled = false));
  }
}
