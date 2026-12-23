function storeLetters() {
  return new Promise((yes, no) => {
    if (!db) return no();
    let tx = db.transaction("letters", "readwrite");
    tx.objectStore("letters").put(gifts, key);
    tx.oncomplete = yes;
    tx.onerror = tx.onabort = no;
  });
}
function show(i) {
  current = i;
  const gift = gifts[i];
  $("serial").textContent = "Gift  0" + (i + 1);
  $("heading").textContent = gift.title;
  $("note").textContent = gift.note;
  $("files").replaceChildren();
  for (const file of gift.items) {
    const type = file.data.split(";")[0].slice(5),
      tag = /^image\/(png|jpg|jpeg|webp|gif|avif|bmp)$/.test(type)
        ? "img"
        : type.startsWith("video/")
          ? "video"
          : type.startsWith("audio/")
            ? "audio"
            : "";
    if (tag) {
      let el = document.createElement(tag);
      el.controls = true;
      el.preload = "metadata";
      el.playsInline = true;
      el.src = file.data;
      el.alt = file.name;
      $("files").append(el);
    }
    const a = document.createElement("a");
    a.textContent = file.name;
    a.href = file.data;
    a.download = file.name;
    $("files").append(a);
  }
  editor.hidden = true;
  read.hidden = false;
  if (!card.open) card.showModal();
  card.scrollTop = 0;
}
function drawList() {
  $("listing").replaceChildren();
  draft.forEach((file, i) => {
    const row = document.createElement("div"),
      b = document.createElement("button");
    row.textContent = file.name + " · " + (file.size / 1048576).toFixed(2) + " MB";
    b.type = "button";
    b.textContent = "移除";
    b.onclick = () => {
      draft.splice(i, 1);
      drawList();
    };
    if (/^data:image\/(png|jpeg|jpg|webp|gif|avif|bmp);/.test(file.data)) {
      let preview = document.createElement("img");
      preview.src = file.data;
      row.prepend(preview);
    }
    row.append(b);
    $("listing").append(row);
  });
}
$("close").onclick = () => card.close();
card.onclose = () => {
  if (card.open) return;
  $("files").replaceChildren();
  editor.hidden = true;
  draft = [];
};
card.onclick = (e) => {
  if (e.target === card && editor.hidden) {
    const r = card.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      card.close();
  }
};
$("next").onclick = () => show((current + 1) % 5);
$("cancel").onclick = () => show(current);
$("edit").onclick = () => {
  const g = gifts[current];
  $("files").replaceChildren();
  read.hidden = true;
  editor.hidden = false;
  $("heading").textContent = "装入礼物";
  $("name").value = g.title;
  $("words").value = g.note;
  $("err").textContent = "";
  draft = g.items.slice();
  drawList();
  card.scrollTop = 0;
};
function readFile(file) {
  return new Promise((yes, no) => {
    const r = new FileReader();
    r.onload = () => yes({ name: file.name, size: file.size, data: r.result });
    r.onerror = no;
    r.readAsDataURL(file);
  });
}
$("pick").onchange = async (e) => {
  const files = Array.from(e.target.files);
  e.target.value = "";
  if (!files.length || $("pick").disabled) return;
  let used = [
    ...draft,
    ...files,
    ...gifts.filter((_, i) => i !== current).flatMap((g) => g.items),
  ].reduce((a, x) => a + x.size, 0);
  if (used > 20971520) {
    $("err").textContent = "附件总计超过 20 MB，请选择小一点的文件。";
    return;
  }
  $("pick").disabled = $("keep").disabled = true;
  $("err").textContent = "正在装入…";
  const dest = draft;
  try {
    const chosen = await Promise.all(files.map(readFile));
    if (dest === draft) {
      draft.push(...chosen);
      drawList();
      $("err").textContent = "";
    }
  } catch {
    if (dest === draft) $("err").textContent = "文件未能读入，请重新选择。";
  } finally {
    $("pick").disabled = $("keep").disabled = false;
  }
};
editor.onsubmit = async (e) => {
  e.preventDefault();
  if ($("keep").disabled) return;
  const title = $("name").value.trim();
  if (!title) {
    $("err").textContent = "给礼物起个名字吧。";
    return;
  }
  gifts[current] = { title, note: $("words").value, items: draft.slice() };
  dirty = true;
  labels();
  card.close();
  try {
    await storeLetters();
    toast("已保存在此浏览器。点右上角下载，可带走全部礼物。");
  } catch {
    toast("浏览器未能持久保存，请立即点右上角下载备份。");
  }
};
$("save").onclick = () => {
  const id = Date.now() + "-" + Math.random().toString(36).slice(2);
  const bytes = new TextEncoder().encode(JSON.stringify({ id, gifts, hue, design, natural, greetingData }));
  let text = "";
  for (let j = 0; j < bytes.length; j += 24576)
    text += btoa(String.fromCharCode(...bytes.subarray(j, j + 24576)));
  const html = original.replace(
    /(<script type="application\/json" id="packed">)[^<]*/,
    (_, tag) => tag + text,
  );
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" })),
    a = document.createElement("a");
  a.href = url;
  a.download = "送给你的圣诞树.html";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  toast("已生成含全部留言和附件的网页，请只发给想送的人。");
};
