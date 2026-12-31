"use strict";
const {
  cards: C,
  stories: S,
  chapters,
  names,
  Q: bank,
  legacyQ = {},
  types,
  papers,
  rules,
  minutes,
  maps,
  pages,
  outline,
} = DATA;
const cards = Object.values(C).sort((a, b) => a.id.localeCompare(b.id)),
  Q = { ...legacyQ, ...bank },
  qs = Object.values(bank);
const typeName = q => q.recall ? "简答题 · 默写 " + q.recall : types[q.t];
const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog");
const glyph = {
  book: "M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
  time: "M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l4 2",
  pen: "M15 5l4 4M4 20l5-1L21 7l-4-4L5 15zM13 20h8",
  sheet: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h4",
  box: "M3 4h18v5H3zM5 9v11h14V9M10 13h4",
  next: "M5 12h14m-6-6 6 6-6 6",
  prev: "M19 12H5m6-6-6 6 6 6",
  list: "M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1",
  hint: "M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4",
  eye: "M2 12Q12-3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  swap: "M3 8h17l-4-4M21 16H4l4 4",
  star: "M12 2l3 7 7 .6-5 5 1 7-6-3.5L6 22l1-7-5-5 7-1z",
  search: "M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  check: "M4 12l6 6L21 6",
  close: "M5 5l14 14M19 5L5 19",
  flag: "M5 21V4q4-3 8 0t8 0v10q-4 3-8 0t-8 0",
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  glyph[k] +
  '"/></svg>';
const btn = (a, label, cls = "", i = "") =>
  '<button type="button" data-action="' +
  a +
  '" class="' +
  cls +
  '">' +
  (i ? icon(i) : "") +
  label +
  "</button>";
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const pad = (i) => String(i).padStart(2, "0"),
  join = (a) => a.join("");
const labels = ["知识背诵", "章节题库", "模拟考试", "思维导图"],
  navPages = [0, 2, 3, 4],
  marks = ["未掌握", "模糊", "已掌握"];
const key = "maogai.study.v1";
const initial = {
  v: 1,
  view: "notes",
  positions: {},
  due: {},
  m: {},
  wrong: {},
  fav: {},
  done: {},
  draft: {},
  history: [],
  page: 0,
  k: "00",
  c: 0,
  story: 2,
  pc: 0,
  type: -1,
  mode: 0,
  qi: "",
  filter: 0,
  active: null,
  read: {},
};
let db = { ...initial },
  shown = 0,
  hint = false,
  review = -1,
  stamp = 0,
  back = [],
  activeList = null;
try {
  Object.assign(db, JSON.parse(localStorage.getItem(key) || "{}"));
} catch {
  alert("本地存储不可用，请及时导出进度。");
}
function removeRetiredQuestions(state) {
  const retired = new Set("17 18 56 57 114 115 172 173 174 175 222 223 258 259 322 323 324 325 384 385 440 441 442".split(" "));
  for (const field of ["wrong", "done", "fav", "draft"]) {
    for (const id of retired) delete state[field]?.[id];
  }
  if (Array.isArray(state.queue)) {
    state.queue = state.queue.filter(id => !retired.has(id));
    if (!state.queue.length) state.queue = null;
  }
  if (retired.has(state.qi)) state.qi = "";
  if (state.type === 4) state.type = -1;
}
removeRetiredQuestions(db);
activeList = db.queue || null;
hiddenPoints = new Set(db.lectureEdition===5 && Array.isArray(db.lectureHidden)?db.lectureHidden:[]);
function say(s) {
  $("#notice").textContent = s;
  clearTimeout(stamp);
  stamp = setTimeout(() => ($("#notice").textContent = ""), 2400);
}
function save() {
  db.queue = activeList;
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {
    say("存储失败，请导出进度");
  }
}
const artCache = {};
function paint() {
  document.querySelectorAll("canvas").forEach((el) => {
    const n = el.dataset.n;
    if (!artCache[n]) {
      landscape(el, +n);
      artCache[n] = el;
    } else {
      el.width = 1680;
      el.height = 440;
      el.getContext("2d").drawImage(artCache[n], 0, 0);
    }
  });
}
function render(reset = false, target) {
  if(db.view==="revision")db.view="notes";
  if (db.page === 1) db.page = 0;
  if (db.page !== 4) closeReadingMap();
  modal.close();
  $("header").innerHTML =
    '<div class="top"><div class="brand"><button class="switch-course" popovertarget="courses" aria-label="切换复习资料" title="切换复习资料"><b>' +
    icon("book") +
    "</b></button><button class=course-home data-action=nav:0>毛概研习录</button></div><nav>" +
    join(
      labels.map((l, i) =>
        btn(
          "nav:" + navPages[i],
          l,
          db.page == navPages[i] ? "on" : "",
          ["layers", "time", "pen", "sheet"][i],
        ),
      ),
    ) +
    '</nav><div class="tools">' +
    btn("search", "<span>搜索</span>", "", "search") +
    btn("archive", "学习档案", "", "box") +
    "</div></div>";
  main.innerHTML =
    (back.length ? btn("back", "返回上一步", "back", "prev") : "") +
    [db.view === "timeline" ? courseTimeline : db.view === "notes" ? notes : memory, historyPage, practice, examPage, diagram][
      db.page
    ]();
  for (const item of main.querySelectorAll("[data-date]")) {
    item.open = openDates.has(item.dataset.date);
    item.ontoggle = () => {
      if (item.isConnected) openDates[item.open ? "add" : "delete"](item.dataset.date);
    };
  }
  if (db.page === 2) placePracticeActions();
  if(db.page===4)showActiveChart();
  paint();
  updateProgress();
  save();
  tick();
  const sel = $("aside .selected");
  if (sel && sel.parentNode.scrollWidth > sel.parentNode.clientWidth) {
    sel.parentNode.scrollLeft = sel.offsetLeft - sel.parentNode.clientWidth / 2;
  }
  if (reset) window.scrollTo(0, 0);
  readingReady(target);
}
const master = (a) => a.filter((v) => db.m[v.id] === 2).length;
const count = (o) => Object.values(o).filter(Boolean).length;
const track = (a, b) =>
  '<div class="track"><i style="width:' +
  (100 * a) / (b || 1) +
  '%"></i></div>';
const hero = (n, meta, title, sub) =>
  '<section class="hero"><canvas data-n="' +
  n +
  '"></canvas><div><small>' +
  meta +
  "</small><h1>" +
  title +
  "</h1>" +
  sub +
  "</div></section>";
const chapter = (c) => cards.filter((v) => v.c == c);
const weak = (k) =>
  [0, 1].includes(db.m[k]) || qs.some((q) => q.k === k && db.wrong[q.id]);
function filterCards() {
  return (db.c < 0 ? cards : chapter(db.c)).filter(
    (v) =>
      [
        true,
        v.review.cross,
        v.review.outline,
        weak(v.id),
        db.m[v.id] == null,
        db.due[v.id] <= Date.now(),
      ][db.filter],
  ).sort((a,b)=>a.review.order-b.review.order);
}
function sidebar(pr = false) {
  const timeline = !pr && db.view === "timeline";
  return (
    '<aside><div class="asideTitle">' +
    icon("list") +
    "章节目录" +
    btn(
      pr ? "pc:-1" : "ch:-1",
      "全部",
      !timeline && (pr ? db.pc : db.c) < 0 ? "active" : "",
    ) +
    "</div>" +
    join(
      names.map((name, c) => {
        const arr = pr ? qs.filter((q) => q.c == c) : chapter(c),
          done = pr ? arr.filter((q) => db.done[q.id]).length : master(arr);
        return btn(
          (pr ? "pc:" : "ch:") + c,
          "<em>" +
            pad(c) +
            "</em><div><strong>" +
            name +
            "</strong><span>" +
            chapters[c] +
            "</span></div><small>" +
            done +
            "/" +
            arr.length +
            "</small>",
          !timeline && (pr ? db.pc : db.c) == c ? "chapter selected" : "chapter",
        );
      }),
    ) +
    (!pr && db.view !== "cards" ? btn("view:timeline", "<em>09</em><div><strong>时间线</strong><span>全课程重要节点</span></div>", timeline ? "chapter selected" : "chapter") : "") +
    "</aside>"
  );
}
const tags = (v) =>
  '<div class="tags">' +
  (v.cross ? "<b class='crossStar' title='思维导图与复习稿的共同主题'>★ 交叉重点</b>" : "") +
  (v.must ? '<b class="gold">大纲掌握</b>' : "") +
  (db.m[v.id] != null ? '<b class="jade">' + marks[db.m[v.id]] + "</b>" : "") +
  "</div>";
const related = (k) => Object.values(Q).filter((q) => q.k === k);
function storyFor(k) {
  return (
    S.find((s) => s.c == k[0] && s.links.includes(k)) ||
    S.find((s) => s.links.includes(k)) ||
    S[k[0]]
  );
}
function bridges(k) {
  const s = storyFor(k),
    r = related(k);
  return (
    '<div class="bridges">' +
    btn(
      "story:" + s.c,
      "<div><small>" +
        (s.links.includes(k) ? "史文" : "章节背景") +
        " · " +
        s.year +
        "</small>" +
        s.title +
        "</div>" +
        icon("next"),
      "",
      "time",
    ) +
    btn(
      "drill:" + k,
      "<div><small>关联练习 · " +
        r.length +
        " 题</small>" +
        [...new Set(r.map((q) => types[q.t]))].join(" / ") +
        "</div>" +
        icon("next"),
      "",
      "pen",
    ) +
    "</div>"
  );
}
const filters = [
  "全部卡片",
  "★ 交叉重点",
  "大纲点名",
  "薄弱项",
  "未复习",
  "到期",
];
function memory() {
  const list = filterCards();
  let v = C[db.k],
    c = db.c;
  if (!list.includes(v)) {
    v = list[0];
    db.k = v?.id || "";
    resetCard();
  }
  const a = c < 0 ? cards : chapter(c);
  let content =
    modeTabs() +
    hero(
      c < 0 ? 0 : c,
      "M1801430　 /　 " + (c < 0 ? "全书复习" : names[c]),
      c < 0 ? "全课程背诵" : chapters[c],
      '<div class="progress">' +
        track(master(a), a.length) +
        "已掌握 " +
        master(a) +
        " / " +
        a.length +
        "</div>",
    );
  content +=
    '<div class="toolbar"><div class="tabs">' +
    join(
      filters.map((f, i) =>
        btn("filter:" + i, f, db.filter === i ? "active" : ""),
      ),
    ) +
    "</div>" +
    btn("compare", "易混辨析", "quiet", "swap") +
    "</div>";
  if (!v)
    return layout(
      sidebar(),
      content +
        empty(
          "当前范围没有符合条件的卡片",
          btn("filter:0", "查看全部卡片", "primary"),
        ),
    );
  const p = v.review.rows,
    k = v.id;
  content +=
    '<section class="paper recall"><div class="row">' +
    btn(
      "catalog",
      names[v.c] + "　" + pad(list.indexOf(v) + 1) + " / " + pad(list.length),
      "quiet",
      "list",
    ) +
    reviewTags(v) +
    '</div><div class="face"><div class="orn">◆</div>' + reviewPart(v) + '<h2>' +
    esc(v.review.title) +
    "</h2>";
  if (hint)
    content +=
      '<div class="keywords">' +
      join(v.keys.split("·").map((x) => "<span>" + x + "</span>")) +
      "</div>";
  if (!shown)
    content +=
      '<p class="dim">先试着回忆，再翻看 ' + p.length + " 个答题要点</p>";
  else
    content +=
      reviewList(v, shown);
  if (shown >= p.length)
    content +=
      '<div class="rating">' +
      join(
        marks.map((x, i) =>
          btn("rate:" + i, i + 1 + "　" + x, db.m[k] === i ? "primary" : ""),
        ),
      ) +
      "</div>";
  else
    content +=
      '<div class="reveal">' +
      btn("hint", hint ? "收起提示" : "关键词提示", "", "hint") +
      btn("all", "显示答案 <kbd>Space</kbd>", "primary", "eye") +
      btn(
        "point",
        "逐条揭示" + (shown ? " " + shown + "/" + p.length : ""),
        "",
        "layers",
      ) +
      "</div>";
  
  content +=
    '</div><div class="foot">' +
    btn("step:-1", "上一张", "", "prev") +
    btn("lesson:" + k, "回到讲义", "quiet", "book") + btn("source:" + k, "来源") +
    btn("step:1", "下一张 " + icon("next")) +
    "</div></section>";
  return layout(sidebar(), content);
}
function layout(a, b) {
  return '<div class="layout">' + a + '<div class="body">' + b + "</div></div>";
}
const empty = (s, act = "") => '<div class="paper empty">' + s + act + "</div>";
function popup(title, html) {
  modal.innerHTML =
    '<div class="row"><h3>' +
    title +
    "</h3>" +
    btn("close", "关闭", "quiet", "close") +
    "</div>" +
    html;
  modal.showModal();
  modal.scrollTop = 0;
}
function cardLinks(a) {
  return join(
    a.map((v) =>
      btn(
        "card:" + v.id,
        "<small>" +
          names[v.c] +
          "</small><span>" +
          (db.page===0?esc(v.review.title)+reviewPart(v):v.title) +
          "</span>" +
          (db.page===0?reviewTags(v):tags(v)),
        "entry",
      ),
    ),
  );
}
function source(k) {
  if(db.page===0){
    const v=C[k], r=v.review;
    return popup("资料来源 · "+names[v.c],"<h4>"+esc(r.title)+"</h4>"+reviewPart(v)+reviewTags(v)+
      refLinks([...r.rows.flatMap(row=>row.refs),...r.maps.map(m=>"m"+m)])+outlineBlock(v.c,true));
  }
  const v = C[k];
  popup(
    "资料来源 · " + names[v.c],
    "<h4>" +
      v.title +
      "</h4>" +
      tags(v) +
      refLinks([
        ...v.maps.map((m) => "m" + m),
        ...(v.pdf ? v.pdf.split(",").map((p) => "p" + p) : []),
        ...v.more.flatMap((item) => item.refs),
      ]) +
      join(
        sourceRows(k)
          .filter((r) => r.kind === "附录")
          .map((r) => '<p class="dim">复习稿附录 · ' + r.title + "</p>"),
      ) +
      "<p>教学大纲 M1801430.pdf · 第 " +
      pages[v.c] +
      ' 页</p><p class="dim">' +
      outline[v.c].replace(/(\d、)/g, "<br>$1") +
      "</p><hr>复习稿《毛概2026-26.1.6修订》" +
      (v.pdf ? " · PDF 第 " + v.pdf + " 页" : " · 未标直接对应页") +
      "<p>导图分支索引 · " +
      v.keys +
      "</p>" +
      join(v.maps.map((m) => "<p>" + maps[m].join("<br>") + "</p>")) +
      (v.maps.length ? "" : "本主题未标直接对应导图") +
      (v.c === 5 ? "<p>第五章没有独立导图，列出其他章节对应分支。</p>" : "") +
      '<p class="dim">交叉按主题标注。卡片含综合讲解，部分细节来自题目与编辑补充。</p>' +
      related(k)
        .map((q) => btn("question:" + q.id, q.src + "　" + types[q.t], "entry"))
        .join(""),
  );
}
const comparisons = [
  ["理论成果与会议", "03 52 53 54 55"],
  ["活的灵魂与三大法宝", "13 2a"],
  ["首要、基本、中心问题", "22 23 24"],
  ["革命性质与社会性质", "25 30"],
  ["三大改造路径", "34 35 36"],
  ["基本、主要与两类矛盾", "42 43 44"],
  ["两条总路线", "22 32"],
  ["本质、阶段与路线", "62 63 64"],
  ["三组发展表述", "62 72 81"],
  ["核心观点与核心立场", "71 82"],
];
function compare(i) {
  let [title, ids] = comparisons[i];
  popup(
    "易混辨析",
    '<div class="tabs wrap">' +
      join(
        comparisons.map(([t], j) =>
          btn("compare:" + j, t, i === j ? "active" : ""),
        ),
      ) +
      "</div><h3>" +
      title +
      '</h3><div class="compare">' +
      join(
        ids
          .split(" ")
          .map(
            (k) =>
              "<article><small>" +
              names[k[0]] +
              "</small><h4>" +
              C[k].title +
              "</h4><b>" +
              C[k].keys +
              "</b><p>" +
              C[k].points.join("</p><p>") +
              "</p>" +
              btn("card:" + k, "去背诵", "", "next") +
              "</article>",
          ),
      ) +
      "</div>",
  );
}
function timeline(s) {
  return (
    '<div class="timeline" aria-label="事件时间线">' +
    join(
      s.timeline.map(
        ([date, t, body]) =>
          "<details><summary><small>" +
          date +
          "</small>" +
          t +
          "</summary><p>" +
          body +
          "</p></details>",
      ),
    ) +
    "</div>"
  );
}
const recallFilter = types.length;
const modes = ["全部练习", "错题本", "收藏夹", "未做题"];
function pool() {
  if (activeList) return activeList.map((id) => Q[id]);
  return (db.mode === 1 || db.mode === 2 ? Object.values(Q) : qs).filter(
    (q) =>
      (db.pc < 0 || q.c === db.pc) &&
      (db.type < 0 || (db.type === recallFilter ? q.recall : q.t === db.type)) &&
      [true, db.wrong[q.id], db.fav[q.id], !db.done[q.id]][db.mode],
  );
}
const phonePractice = matchMedia("(max-width: 760px)");
function placePracticeActions() {
  const quiz = $(".practiceQuiz");
  const submit = quiz?.querySelector('[data-action="submit"]');
  if (!submit) return;
  const foot = quiz.querySelector(".foot");
  foot.lastElementChild.classList.toggle("primary", !phonePractice.matches);
  if (phonePractice.matches) foot.insertBefore(submit, foot.lastElementChild);
  else foot.before(submit);
}
phonePractice.addEventListener("change", placePracticeActions);

// Resolve the action once, on release. A single swipe must never submit and advance.
let practiceSwipe = null;
function cancelPracticeSwipe() {
  practiceSwipe?.quiz.classList.remove("swipeReady");
  practiceSwipe = null;
}
document.addEventListener("touchstart", (event) => {
  cancelPracticeSwipe();
  if (!phonePractice.matches || event.touches.length !== 1 || modal.open) return;
  const quiz = event.target.closest(".practiceQuiz");
  if (!quiz || event.target.closest("textarea, input, select, label, a, summary, .foot, button:not(.options button)")) return;
  const {clientX: x, clientY: y} = event.touches[0];
  if (x < 28 || x > innerWidth - 28 || !window.getSelection().isCollapsed) return;
  practiceSwipe = {quiz, x, y, start: event.timeStamp, distance: Math.min(100, innerWidth * 0.19)};
}, {passive: true});

function swipeReached(touch) {
  const {x, y, distance} = practiceSwipe;
  const dx = touch.clientX - x;
  return dx >= distance && dx > 1.8 * Math.abs(touch.clientY - y);
}
document.addEventListener("touchmove", (event) => {
  if (!practiceSwipe) return;
  const {quiz, x, y} = practiceSwipe;
  const touch = event.touches[0];
  const dx = touch.clientX - x;
  const dy = Math.abs(touch.clientY - y);
  if (dx < -12 || (dy > 12 && dy > dx)) return cancelPracticeSwipe();
  quiz.classList.toggle("swipeReady", swipeReached(touch));
}, {passive: true});
document.addEventListener("touchcancel", cancelPracticeSwipe);
document.addEventListener("touchend", (event) => {
  if (!practiceSwipe) return;
  const {quiz, start} = practiceSwipe;
  const ready = swipeReached(event.changedTouches[0]);
  cancelPracticeSwipe();
  if (!ready || !quiz.isConnected || modal.open || event.timeStamp - start > 900 ||
      !window.getSelection().isCollapsed) return;
  if (event.cancelable) event.preventDefault();
  run(db.draft[db.qi]?.lock ? "move:1" : "submit");
}, {passive: false});

function practice() {
  const list = pool(),
    q = list.find((q) => q.id === db.qi) || list[0];
  db.qi = q?.id || "";
  const head =
    '<div class="row"><h2>' +
    (activeList
      ? db.mode
        ? modes[db.mode] + " · 本轮"
        : "关联练习"
      : db.pc < 0
        ? "全书题库"
        : names[db.pc] + "练习") +
    '</h2><div class="tabs wrap">' +
    join(
      modes.map((v, i) =>
        btn(
          "mode:" + i,
          v +
            (i === 1
              ? " " + count(db.wrong)
              : i === 2
                ? " " + count(db.fav)
                : ""),
          !activeList && db.mode === i ? "active" : "",
        ),
      ),
    ) +
    "</div></div>";
  const tabs =
    '<div class="toolbar wrap">' +
    join(
      [[-1, "全部题型"], ...types.slice(0, 4).map((v, i) => [i, v]), [recallFilter, "默写自测"]].map(([i, v]) =>
        btn(
          "type:" + i,
          v,
          !activeList && i === db.type ? "active" : "",
        ),
      ),
    ) +
    "</div>";
  return layout(
    '<button class="practiceFilters" data-action="practiceFilters" aria-expanded="false">' +
      '<span>' + (db.pc < 0 ? "全书" : names[db.pc]) + " · " +
      (db.type === recallFilter ? "默写自测" : types[db.type] || "全部题型") +
      (db.mode ? " · " + modes[db.mode] : "") + '</span><b>筛选</b></button>' +
      sidebar(true),
    head +
      tabs +
      (q
        ? '<section class="paper quiz practiceQuiz"><div class="row">' +
          btn(
            "qList",
            pad(list.indexOf(q) + 1) + " / " + list.length + "　选题",
            "quiet",
            "list",
          ) +
          btn(
            "fav:" + q.id,
            db.fav[q.id] ? "已收藏" : "收藏",
            db.fav[q.id] ? "active" : "",
            "star",
          ) +
          "</div>" +
          question(q, db.draft[q.id] || {}, false) +
          '<div class="foot">' +
          btn("move:-1", "上一题", "", "prev") +
          btn("retry", "重新练习", "quiet") +
          btn("move:1", "下一题", "primary", "next") +
          "</div></section>"
        : empty("这里暂时没有题目", btn("mode:0", "回到题库", "primary"))),
  );
}
const alpha = (i) => String.fromCharCode(65 + i);
const max = (q) => rules[q.t][1];
const answered = (d) => Boolean(d?.val?.trim());
function conceptReview(q, guide, extra = false) {
  if (!guide) return "";
  const { title, comparison, points } = guide;
  const letters = extra ? "" : guide.letters;
  const rows = points.map(([name, body], i) => {
    const letter = letters[i];
    const badge = letter && letter !== "-"
      ? '<span class="pointOption">对应 ' + letter + ' 项</span>' : "";
    return '<li><strong>' + esc(name) + '</strong>' + badge +
      '<div>' + esc(body) + '</div></li>';
  });
  if (extra) return '<details class="optionMore"><summary>展开对照 · ' +
    esc(title) + '</summary><div class="conceptList"><ol>' + join(rows) +
    '</ol></div><div>' + esc(comparison) + '</div></details>';
  const source = {
    "201": ["中华人民共和国大事记", "https://www.ccdi.gov.cn/yaowen/201909/t20190927_201391.html"],
    "271": ["党的十五大报告", "https://fuwu.12371.cn/2012/09/27/ARTI1348726215537612.shtml"],
  }[q.id];
  return '<div class="distinction"><b>易混辨析</b> ' + esc(comparison) + '</div>' +
    '<details class="conceptList" open><summary>' + esc(title) + '</summary>' +
    '<ol>' + join(rows) + '</ol>' +
    (source ? '<a href="' + source[1] + '" target="_blank" rel="noopener">' +
      '查阅原文 · ' + source[0] + ' ↗</a>' : '') + '</details>';
}
function optionReview(q, d) {
  if (q.t > 1 || typeof optionNotes === "undefined") return "";
  const notes = optionNotes[q.id];
  if (!notes) return "";
  const rows = q.opts.map((text, index) => {
    const letter = alpha(index);
    if (q.ans.includes(letter) || !notes[letter]) return "";
    const picked = d.val?.includes(letter);
    const ref = typeof relatedConcepts === "undefined" ? undefined
      : relatedConcepts.get(text.trim().replace(/^(党的|中共)/, ""));
    const other = ref && conceptReviews.get(ref);
    const more = other && other.title !== conceptReviews.get(q.id)?.title
      ? conceptReview(q, other, true) : "";
    return '<div class="optionReviewRow' + (picked ? ' picked' : '') +
      '" data-letter="' + letter + '"><dt><b>' + letter + '</b><span>' +
      esc(text) + '</span><small>' + (picked ? "你误选了" : "本题不选") +
      '</small></dt><dd>' + esc(notes[letter]) + more + '</dd></div>';
  });
  return '<section class="optionReview"><strong>选项辨析</strong><dl>' +
    join(rows) + '</dl></section>';
}
function writtenAnswer(q) {
  let html = "", offset = 0;
  for (const [start, end] of q.highlights || []) {
    html += esc(q.ans.slice(offset, start)) +
      '<mark class="answerKey">' + esc(q.ans.slice(start, end)) + '</mark>';
    offset = end;
  }
  return html + esc(q.ans.slice(offset));
}
function question(q, d, isExam) {
  const locked = isExam ? !!current().end : !!d.lock;
  const background = locked && typeof questionBackground !== "undefined"
    ? questionBackground.get(q.id) : "";
  const guide = locked && q.t < 2 && typeof conceptReviews !== "undefined"
    ? conceptReviews.get(q.id) : null;
  const reverse = guide && /不属于|不正确|不准确|不符|未单列|没有列入|并非/.test(q.q);
  const [topic, example] = (background || "").split("\n");
  const annotate = background ? reviewMarkup(q, background) : esc;
  const subj = q.t >= 3,
    ok = q.ans === d.val;
  let html =
    "<small>" +
    names[q.c] +
    "　/　" +
    typeName(q) +
    "　·　" +
    ["", "基础", "进阶", "综合"][q.level] +
    (isExam ? "　·　" + max(q) + " 分" : "") +
    "</small>";
  if (q.material) html += '<div class="material">' + annotate(q.material) + "</div>";
  const prompt = guide
    ? esc(q.q).replace(esc(guide.cue), '<mark class="cue">$&</mark>')
    : annotate(q.q);
  html += '<h3 class="prompt">' + prompt + "</h3>";
  if (subj)
    html +=
      '<textarea data-q="' +
      q.id +
      '" ' +
      (locked ? "readonly" : "") +
      ' placeholder="先独立作答，再对照得分点自评…">' +
      esc(d.val) +
      "</textarea>";
  else
    html +=
      '<div class="options">' +
      join(
        q.opts.map((o, i) => {
          const a = alpha(i),
            chosen = d.val?.includes(a);
          return btn(
            locked ? "locked" : "opt:" + a,
            "<b>" +
              a +
              "</b><span>" +
              esc(o) +
              "</span>" +
              (locked && q.ans.includes(a) ? icon("check") : ""),
            locked
              ? q.ans.includes(a)
                ? "correct"
                : chosen
                  ? "incorrect"
                  : ""
              : chosen
                ? "chosen"
                : "",
          );
        }),
      ) +
      "</div>";
  if (!locked)
    return (
      html +
      (isExam
        ? ""
        : btn("submit", subj ? "查看参考答案" : "提交答案", "primary"))
    );
  const card = C[q.k], lesson = C[q.lesson || q.k];
  html +=
    '<div class="solution"><h4>' +
    (subj
      ? "参考答案与自评标准"
      : (ok ? "回答正确" : "需要复习") +
        "　·　正确答案 " +
        q.ans +
        "　你的答案 " +
        (esc(d.val) || "未答")) +
    "</h4>";
  if (subj) {
    if (!Array.isArray(q.ans)) html += '<p class="prompt">' + writtenAnswer(q) + '</p>';
    const points = Array.isArray(q.ans) ? q.ans : [],
      n = points.length,
      score = max(q);
    html +=
      join(
        points.map(
          (v, i) =>
            "<p><b>" +
            (i + 1) +
            "　〔" +
            (Math.floor(score / n) + (i < score % n ? 1 : 0)) +
            " 分〕</b>" +
            v +
            "</p>",
        ),
      ) +
      '<p class="dim">' + (card ? "按各点完整性自行给分，可给部分分。材料题每问可按观点、材料和推理各 2 分。" : "请对照参考答案自行评分。") + '</p><label>我的自评分　<select id="score"><option value="">待评</option>' +
      join(
        Array.from(
          { length: score + 1 },
          (_, i) =>
            "<option " +
            (d.score === i ? "selected" : "") +
            ">" +
            i +
            "</option>",
        ),
      ) +
      "</select> / " +
      score +
      "</label>";
  }
  html +=
    '<div class="explanation"><b>参考解析</b>' +
    (guide ? '<div class="reviewCue">题眼 · <mark>' + esc(guide.cue) + '</mark>' +
      (reverse ? '<span class="pointOption">反向选择</span>' : '') + '</div>' : '') +
    '<p>' + annotate(q.note) + '</p>' +
    conceptReview(q, guide) + optionReview(q, d) +
    (background ? (guide
      ? '<details class="context"><summary>延伸理解 · ' + annotate(topic) +
        '</summary><p>' + annotate(example) + '</p></details>'
      : '<div class="context"><strong>' + annotate(topic) +
        '</strong><p>' + annotate(example) + '</p></div>') : "") +
    btn("lesson:" + lesson.id, "相关讲义 · " + names[lesson.c] + " " + esc(lesson.title), "quiet", "book") +
    "</div>";
  if (card && !subj)
    html += "<details><summary>展开考点回顾</summary><p>" +
      card.points.join("</p><p>") + "</p></details>";
  html +=
    '<p class="dim">' +
    q.src +
    (q.url
      ? '　<a href="' + q.url + '" target="_blank" rel="noopener">依据 ↗</a>'
      : "") +
    "</p>";
  if (q.raw)
    html +=
      '<details><summary>校订前原题</summary><div class="prompt">' +
      esc(q.raw) +
      "</div></details>";
  return (
    html +
    '</div><div class="toolbar wrap">' +
    (card ? btn("story:" + storyFor(q.k).c, "背景史文", "quiet", "time") +
    btn("source:" + q.k, "资料来源", "quiet") : "") +
    btn("wrong:" + q.id, db.wrong[q.id] ? "移出错题" : "加入错题", "quiet") +
    "</div>"
  );
}
const titles = ["基础巩固", "综合提高", "考前模拟"];
const current = () => (review < 0 ? db.active : db.history[review]);
const timeFmt = (s) =>
  [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(pad).join(":");
function record(q, d) {
  db.done[q.id] = true;
  if (q.t < 3) db.wrong[q.id] = q.ans !== d.val;
  else if (Number.isInteger(d.score)) db.wrong[q.id] = d.score < max(q) * 0.75;
}
function finish() {
  const e = db.active;
  if (!e) return;
  e.end = Math.min(Date.now(), e.start + minutes * 60000);
  for (const id of papers[e.p]) record(Q[id], e.a[id] || {});
  db.history.unshift(e);
  db.active = null;
  review = 0;
  db.page = 3;
  back = [];
  e.i = 0;
  save();
  render(true);
}
function tick() {
  if (!db.active) return;
  const s = Math.max(
    0,
    Math.ceil((db.active.start + minutes * 60000 - Date.now()) / 1000),
  );
  if (!s) return finish();
  if ($("#timer")) $("#timer").textContent = timeFmt(s);
}
setInterval(tick, 1000);
function result(e) {
  let auto = 0,
    self = 0,
    pending = 0,
    bad = new Set();
  for (const id of papers[e.p]) {
    const q = Q[id],
      d = e.a[id] || {};
    if (q.t < 3) {
      if (d.val === q.ans) auto += max(q);
      else bad.add(q.k);
    } else if (d.score == null) pending++;
    else {
      self += d.score;
      if (d.score < max(q) * 0.75) bad.add(q.k);
    }
  }
  return {
    auto,
    self,
    pending,
    bad: [...bad],
    text:
      "客观 " +
      auto +
      " 分　自评 " +
      self +
      " 分　" +
      (pending ? "待评 " + pending + " 题" : "合计 " + (auto + self) + " 分"),
  };
}
function examPage() {
  let e = current();
  if (!e)
    return (
      hero(
        0,
        "MOCK EXAM　/　闭卷练习",
        "期末模拟考试",
        "每卷 " +
          papers[0].length +
          " 题　·　" +
          minutes +
          " 分钟　·　" +
          rules.reduce((s, [n, p]) => s + n * p, 0) +
          " 分",
      ) +
      '<div class="papers">' +
      join(
        titles.map(
          (t, i) =>
            '<section class="paper"><small>试卷　0' +
            (i + 1) +
            "</small><h2>" +
            t +
            "</h2>" +
            join(
              rules.map(
                ([n, s], t) =>
                  '<p class="row">' +
                  types[t] +
                  "<span>" +
                  n +
                  " × " +
                  s +
                  " 分</span></p>",
              ),
            ) +
            btn("start:" + i, "开始考试", "primary", "next") +
            "</section>",
        ),
      ) +
      '</div><p class="dim">开始后持续计时，离开页面仍计时。多选全对得分，漏选、错选均为零分。主观题交卷后自评。</p><h3>考试记录</h3>' +
      (db.history.length
        ? join(
            db.history.map((e, i) =>
              btn(
                "review:" + i,
                titles[e.p] +
                  "　" +
                  new Date(e.end).toLocaleString() +
                  "　" +
                  result(e).text,
                "entry",
              ),
            ),
          )
        : empty("交卷后在这里查看复盘"))
    );
  const ids = papers[e.p],
    id = ids[e.i],
    q = Q[id],
    d = e.a[id] || {},
    r = result(e);
  const aside =
    '<aside class="examNav"><div class="row"><b>' +
    titles[e.p] +
    "</b>" +
    (e.end
      ? btn("leave", "返回试卷", "quiet")
      : '<strong id="timer"></strong>') +
    '</div><p id="progress"></p><div class="numbers">' +
    join(
      ids.map((id, i) =>
        btn(
          "jump:" + i,
          i + 1,
          (e.i === i ? "current " : "") +
            (e.end
              ? Q[id].t < 3
                ? e.a[id]?.val === Q[id].ans
                  ? "correct"
                  : "incorrect"
                : e.a[id]?.score != null
                  ? "correct"
                  : "pending"
              : answered(e.a[id])
                ? "chosen"
                : ""),
        ),
      ),
    ) +
    "</div>" +
    (e.end
      ? '<p class="dim">绿色为正确或已自评，红色为错答，金色待自评。</p>'
      : btn("finish", "交卷", "primary")) +
    "</aside>";
  const recap = e.end
    ? '<section class="paper summary"><small>考后复盘 · 用时 ' +
      timeFmt(Math.floor((e.end - e.start) / 1000)) +
      "</small><h3>" +
      r.text +
      "</h3>" +
      btn(
        "jump:" + ids.findIndex((id) => Q[id].t >= 3 && e.a[id]?.score == null),
        "主观题自评",
        "active",
      ) +
      btn("weakExam", "复习建议 " + r.bad.length, "quiet") +
      btn("leave", "回到试卷", "quiet") +
      "</section>"
    : "";
  return layout(
    aside,
    recap +
      '<section class="paper quiz"><div class="row"><b>第 ' +
      (e.i + 1) +
      " 题</b>" +
      (e.end
        ? btn("fav:" + id, db.fav[id] ? "已收藏" : "收藏", "", "star")
        : "") +
      "</div>" +
      question(q, d, true) +
      '<div class="foot">' +
      btn("jump:" + Math.max(0, e.i - 1), "上一题", "", "prev") +
      (e.i + 1 < ids.length
        ? btn("jump:" + (e.i + 1), "下一题", "primary", "next")
        : e.end
          ? btn("leave", "完成复盘")
          : btn("finish", "交卷", "primary")) +
      "</div></section>",
  );
}
function updateProgress() {
  const e = current();
  if (!$("#progress") || !e) return;
  const ids = papers[e.p];
  $("#progress").textContent =
    "已答 " + ids.filter((i) => answered(e.a[i])).length + " / " + ids.length;
  if (!e.end)
    document
      .querySelectorAll(".numbers button")
      .forEach((b, i) => b.classList.toggle("chosen", answered(e.a[ids[i]])));
}
function archive() {
  popup(
    "学习档案",
    '<div class="stats">掌握 ' +
      master(cards) +
      " / " +
      cards.length +
      "　·　练习 " +
      qs.filter(q => db.done[q.id]).length +
      " / " +
      qs.length +
      "　·　错题 " +
      count(db.wrong) +
      "</div>" +
      track(master(cards), cards.length) +
      "<p>史文已读 " +
      count(db.read) +
      " / 9　·　薄弱知识 " +
      cards.filter((v) => weak(v.id)).length +
      "</p>" +
      btn(
        "due",
        "到期复习 · " +
          cards.filter((v) => db.due[v.id] <= Date.now()).length +
          " 张",
        "active",
        "time",
      ) +
      '<p class="dim">未掌握 10 分钟后重看，模糊 6 小时，已掌握 1 天，连续掌握 3 天。</p><p>数据只保存在本浏览器。导入会替换本地记录。</p>' +
      btn("export", "导出进度", "primary") +
      btn("import", "恢复备份") +
      '<input id="upload" hidden type="file" accept=".json"><h4>资料校订</h4><p>大纲第 8 页为客观 40、主观 60。模拟卷按指定结构采用 50 / 50。第五章借用其他章导图。第八章测试标题已按目录更正。交叉重点不表示历年高频。</p>' +
      join(
        ["0-5", "0-6", "2-9", "2-14", "4-1", "6-1"].map((id) =>
          btn(
            "question:" + id,
            names[Q[id].c] +
              " 第 " +
              id.split("-")[1] +
              " 题　" +
              (Q[id].url ? "补答" : "校订") +
              " · " +
              Q[id].ans,
            "entry",
          ),
        ),
      ) +
      "<h4>键盘</h4><p>← → 翻页　H 提示　Enter 逐条　空格显示答案　1 / 2 / 3 自评　A–F 选项　/ 搜索</p>",
  );
}
function search(term = "") {
  const t = term.trim().toLowerCase(),
    match = (s) => s.toLowerCase().includes(t);
  $("#hits").innerHTML =
    join(
      lectureSections(cards
        .filter((v) =>
          match(
            v.title +
              v.keys +
              v.lecture + v.mnemonic +
              v.review.title + (v.review.supplementTitle||"") + v.review.rows.map(r=>(r.heading||"")+r.text).join(" ") + v.points +
              v.more.map((d) => d.label + d.body) +
              sourceRows(v.id).map((r) => r.title),
          ),
        )
        .map(v=>v.id)).map(({source,title,members})=>
          btn(source ? "pdfLesson:"+source.no : "lesson:"+members[0],
            names[C[members[0]].c]+" · "+esc(title), "entry"),
        ),
    ) +
    join(
      volumes.filter(c=>match(c.title+JSON.stringify(c.body))).map(c=>btn("folio:"+c.id,"双幅 · "+c.title,"entry")),
    ) + join(
      S.filter((s) =>
        match(s.title + s.who + s.year + JSON.stringify(s.scenes)),
      ).map((s) => btn("story:" + s.c, "史文 · " + s.title, "entry")),
    ) +
    join(
      qs
        .filter((q) => match(q.q + q.opts))
        .map((q) =>
          btn("question:" + q.id, names[q.c] + " · " + esc(q.q), "entry"),
        ),
    );
}
function context() {
  if (db.page === 3 && current()) {
    const e = current(),
      id = papers[e.p][e.i];
    return [Q[id], (e.a[id] ??= {})];
  }
  return [Q[db.qi], (db.draft[db.qi] ??= {})];
}
function resetCard() {
  shown = 0;
  hint = false;
}
function step(n) {
  const list = filterCards();
  if (list.length)
    db.k =
      list[
        (list.findIndex((v) => v.id === db.k) + n + list.length) % list.length
      ].id;
  resetCard();
}
function push() {
  const { view, page, c, k, filter, story, pc, type, mode, qi } = db;
  back.push({
    route: { view, page, c, k, filter, story, pc, type, mode, qi },

    shown,
    hint,
    activeList,
    review,
    y: scrollY,
  });
}
function run(action) {
  if (readingKey()) syncReading();
  const [a, x] = action.split(":"),
    i = Number(x);
  if (readingAction(a, x)) return;
  if (["story", "card", "drill", "question"].includes(a)) push();
  switch (a) {
    case "era":
      document.getElementById("era"+i).scrollIntoView();
      return;
    case "close":
      modal.close();
      return;
    case "back": {
      const b = back.pop();
      if (!b) return;
      Object.assign(db, b.route);
      ({ shown, hint, activeList, review } = b);
      render();
      scrollTo(0, b.y);
      return;
    }
    case "nav":
      db.page = i;
      back = [];
      review = -1;
      activeList = null;
      break;
    case "archive":
      return archive();
    case "due":
      if (db.view === "timeline") db.view = "notes";
      if(db.view==="revision")db.view="notes";
      db.page = 0;
      db.filter = 5;
      db.c = -1;
      db.k = "";
      resetCard();
      break;
    case "search":
      popup(
        "全站搜索",
        '<input type="search" id="term" placeholder="搜索考点、人物、年代、题干"><div id="hits"></div>',
      );
      search();
      $("#term").focus();
      return;
    case "export": {
      const el = document.createElement("a");
      el.href = URL.createObjectURL(
        new Blob([JSON.stringify(db)], { type: "application/json" }),
      );
      el.download = "毛概研习录-" + Date.now() + ".json";
      el.click();
      setTimeout(() => URL.revokeObjectURL(el.href), 1000);
      return;
    }
    case "import":
      $("#upload").click();
      return;
    case "source":
      return source(x);
    case "catalog":
      return popup("卡片目录", cardLinks(filterCards()));
    case "compare":
      return compare(i || 0);
    case "card":
      db.view = "cards";
      db.page = 0;
      db.filter = 0;
      db.c = C[x].c;
      db.k = x;
      resetCard();
      break;
    case "ch":
      if (db.view === "timeline") db.view = "notes";
      db.c = i;
      db.k = "";
      resetCard();
      break;
    case "filter":
      db.filter = i;
      db.k = "";
      resetCard();
      break;
    case "hint":
      hint = !hint;
      break;
    case "all":
      shown = C[db.k].review.rows.length;
      hint = true;
      break;
    case "point":
      shown = Math.min(C[db.k].review.rows.length, shown + 1);
      break;
    case "rate": {
      const list = filterCards(),
        p = list.indexOf(C[db.k]);
      assess(db.k, i);
      db.k = list[(p + 1) % list.length]?.id || db.k;
      resetCard();
      break;
    }
    case "step":
      step(i);
      break;
    case "practiceFilters": {
      const toggle = $(".practiceFilters");
      toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
      const selected = $("aside .selected");
      if (selected) selected.scrollIntoView({block:"nearest", inline:"center"});
      return;
    }
    case "pc":
    case "mode":
    case "type":
      db[a] = i;
      if (a === "type" && i === recallFilter) db.pc = -1;
      db.qi = "";
      activeList = null;
      if (a === "mode") {
        db.pc = -1;
        db.type = -1;
      }
      break;
    case "question":
    case "drill":
      db.page = 2;
      activeList = (a === "drill" ? related(x) : [Q[x]]).map((q) => q.id);
      db.qi = activeList[0];
      db.pc = Q[db.qi].c;
      db.type = -1;
      db.mode = 0;
      break;
    case "qList":
      return popup(
        "选择练习题",
        join(
          pool().map((q, j) =>
            btn(
              "pick:" + q.id,
              j + 1 + " · " + typeName(q) + "　" + esc(q.q),
              "entry",
            ),
          ),
        ),
      );
    case "pick":
      db.qi = x;
      break;
    case "move": {
      const arr = pool();
      db.qi =
        arr[
          (arr.findIndex((q) => q.id === db.qi) + i + arr.length) % arr.length
        ]?.id;
      break;
    }
    case "fav":
    case "wrong":
      db[a][x] = !db[a][x];
      break;
    case "retry":
      delete db.draft[db.qi];
      break;
    case "opt": {
      const [q, d] = context();
      if (
        !q ||
        d.lock ||
        q.t > 2 ||
        !q.opts[alphaIndex(x)] ||
        (db.page === 3 && current().end)
      )
        return;
      const v = d.val || "";
      d.val =
        q.t === 1
          ? v.includes(x)
            ? v.replace(x, "")
            : (v + x).split("").sort().join("")
          : x;
      main.querySelectorAll(".options button").forEach((button, index) => {
        const selected = d.val.includes(alpha(index));
        button.classList.toggle("chosen", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      save();
      updateProgress();
      return;
    }
    case "submit": {
      const [q, d] = context();
      if (!q || d.lock) return;
      if (q.t < 3 && !answered(d)) return say("请先选择选项");
      if (!activeList && db.mode) activeList = pool().map((q) => q.id);
      d.lock = true;
      record(q, d);
      break;
    }
    case "start":
      if (db.active) return;
      back = [];
      db.active = { start: Date.now(), i: 0, p: i, a: {} };
      review = -1;
      break;
    case "jump":
      current().i =
        i < 0 ? papers[current().p].findIndex((id) => Q[id].t >= 3) : i;
      break;
    case "finish":
      return popup(
        "确认交卷？",
        "<p>还有 " +
          papers[current().p].filter((id) => !answered(current().a[id]))
            .length +
          " 题未作答。交卷后不能更改答案。</p>" +
          btn("hand", "确认交卷", "primary") +
          btn("close", "继续答题"),
      );
    case "hand":
      return finish();
    case "review":
      review = i;
      break;
    case "leave":
      review = -1;
      back = [];
      break;
    case "weakExam":
      return popup(
        "建议优先复习",
        cardLinks(result(current()).bad.map((k) => C[k])) ||
          "暂无错答或低于 75% 的自评题，请确认主观题已评完。",
      );
    default:
      return;
  }
  const mobileQuiz = db.page === 2 && phonePractice.matches;
  const changingQuestion = ["move", "pick", "retry"].includes(a);
  render(
    !(mobileQuiz && changingQuestion) && ![
      "hint",
      "all",
      "point",

      "opt",
      "submit",
      "fav",
      "wrong",
      "filter",
    ].includes(a),
  );
  if (a === "submit") {
    const solution = $(".solution");
    if (mobileQuiz && solution) {
      // Keep the selected options in view when there is room for the result.
      const top = solution.getBoundingClientRect().top;
      const limit = $(".practiceQuiz textarea") ? innerHeight * 0.25
        : innerHeight - $(".practiceQuiz .foot").offsetHeight - 132;
      if (top > limit || top < 0) window.scrollBy(0, top - Math.max(12, limit));
    } else $(".solution h4")?.scrollIntoView({ block: "nearest" });
  }
  if (changingQuestion) {
    const target = mobileQuiz ? $(".practiceFilters") : $(".quiz");
    target?.scrollIntoView({block:"start"});
  }
  if (a === "all") $(".recall .sharedAnswer")?.scrollIntoView({block:"start"});
  if (a === "point") {
    const item = $('.recall .line[data-point="'+(shown-1)+'"]');
    item?.scrollIntoView({ block: "nearest", inline:"nearest" });
    const scroll=item?.closest(".studyScroll");
    if(scroll && !item.closest("th")){
      const first=scroll.querySelector("th");
      const width=getComputedStyle(first).position==="sticky"?first.offsetWidth:0;
      scroll.scrollLeft=Math.max(0,item.closest("td").offsetLeft-scroll.querySelector("table").offsetLeft-width);
    }
    const actions=$(".recall .reveal,.recall .rating");
    if(actions && item && actions.getBoundingClientRect().bottom-item.getBoundingClientRect().top < innerHeight-80)
      actions.scrollIntoView({block:"nearest"});
  }
}
const alphaIndex = (x) => x.charCodeAt(0) - 65;
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-action]");
  if (b) {
    b.blur();
    run(b.dataset.action);
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "term") search(e.target.value);
  if (e.target.matches("textarea")) {
    context()[1].val = e.target.value;
    save();
    updateProgress();
  }
});
function valid(d) {
  if (
    d?.positions !== undefined &&
    (!d.positions ||
      typeof d.positions !== "object" ||
      Array.isArray(d.positions))
  )
    return false;
  if (d?.view !== undefined && !["notes", "cards","revision"].includes(d.view))
    return false;
  if (
    d?.hidden !== undefined &&
    (!Array.isArray(d.hidden) || !d.hidden.every((k) => typeof k === "string"))
  )
    return false;
  if (
    !d ||
    !Number.isInteger(d.story) ||
    !Number.isInteger(d.pc) ||
    !Number.isInteger(d.filter) ||
    !Number.isInteger(d.mode) ||
    !Number.isInteger(d.type) ||
    typeof d.k !== "string" ||
    d.v !== 1 ||
    !Array.isArray(d.history) ||
    !Number.isInteger(d.page) ||
    d.page < 0 ||
    d.page > 4 ||
    !S[d.story] ||
    (!Object.hasOwn(C, d.k) && d.k !== "") ||
    !Number.isInteger(d.c) ||
    d.c < -1 ||
    d.c > 8
  )
    return false;
  const obj = (x) => x && typeof x === "object" && !Array.isArray(x);
  const draft = (a) =>
    obj(a) &&
    Object.entries(a).every(
      ([k, v]) =>
        Object.hasOwn(Q, k) &&
        obj(v) &&
        (v.val == null || typeof v.val === "string") &&
        (v.score == null ||
          (Number.isInteger(v.score) && v.score >= 0 && v.score <= max(Q[k]))),
    );
  if (
    d.queue &&
    (!Array.isArray(d.queue) || !d.queue.every((id) => Object.hasOwn(Q, id)))
  )
    return false;
  return (
    ["due", "m", "wrong", "fav", "done", "read"].every((k) => obj(d[k])) &&
    Object.values(d.m).every((x) => [0, 1, 2].includes(x)) &&
    draft(d.draft) &&
    [...d.history, ...(d.active ? [d.active] : [])].every(
      (e) =>
        Number.isInteger(e.p) &&
        Number.isInteger(e.i) &&
        papers[e.p]?.[e.i] &&
        Number.isFinite(e.start) &&
        draft(e.a),
    )
  );
}
document.addEventListener("change", async (e) => {
  if (e.target.id === "score") {
    const [q, d] = context();
    d.score = e.target.value === "" ? null : Number(e.target.value);
    record(q, d);
    render();
    say("自评已保存");
  }
  if (e.target.id === "upload" && e.target.files.length) {
    try {
      const d = JSON.parse(await e.target.files[0].text());
      removeRetiredQuestions(d);
      if (!valid(d)) throw Error();
      if (confirm("用备份替换当前学习记录？")) {
        db = { view: "notes", positions: {}, ...d };
        hiddenPoints = new Set(d.lectureEdition===5 && Array.isArray(d.lectureHidden)?d.lectureHidden:[]);
        back = [];
        review = -1;
        activeList = d.queue || null;
        resetCard();
        render(true);
        say("进度已恢复");
      }
    } catch {
      say("无法读取，请选择本站导出的有效备份");
    }
  }
});
document.addEventListener("keydown", (e) => {
  if (db.page === 4 && !modal.open && !e.metaKey && !e.ctrlKey && !e.altKey &&
      !e.shiftKey && !e.target.closest("input,textarea,select,[contenteditable]")) {
    const immersive = document.body.classList.contains("mapReading");
    const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (step) {
      e.preventDefault();
      const next = chartCodes[chartCodes.indexOf(activeChart()) + step];
      if (next && !e.repeat) run("map:" + next);
      return;
    }
    if (immersive && e.key === "Escape") {
      e.preventDefault();
      closeReadingMap();
      return;
    }
    if (immersive) return;
  }
  if (
    modal.open ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    e.target.closest("textarea,input,select,button,summary,a")
  )
    return;
  const k = e.key.toLowerCase();
  let a = k === "/" ? "search" : "";
  const n = k === "arrowleft" ? -1 : k === "arrowright" ? 1 : 0;
  if (db.page === 0 && db.view === "cards" && C[db.k] && filterCards().length) {
    if (n) a = "step:" + n;
    if (k === "h") a = "hint";
    if (k === " ") a = "all";
    if (k === "enter") a = "point";
    if (/^[123]$/.test(k) && shown >= C[db.k].review.rows.length)
      a = "rate:" + (+k - 1);
  }
  if ((db.page === 2 && db.qi) || (db.page === 3 && current())) {
    if (n)
      a =
        db.page === 2
          ? "move:" + n
          : "jump:" +
            Math.max(
              0,
              Math.min(papers[current().p].length - 1, current().i + n),
            );
    if (/^[a-f]$/.test(k)) a = "opt:" + k.toUpperCase();
    if (k === "enter" && db.page === 2) a = "submit";
  }
  if (a) {
    e.preventDefault();
    if (!e.repeat) run(a);
  }
});
function openReviewLink(){
  const match=location.hash.match(/^#(notes|cards)\/([0-9a-c]{2})$/);
  if(!match||!C[match[2]])return render();
  const [,view,k]=match;
  Object.assign(db,{page:0,view,k,c:C[k].c,filter:0});
  history.replaceState(null,"",location.href.split("#")[0]);
  resetCard();
  render(true,k);
}
window.addEventListener("hashchange",openReviewLink);
openReviewLink();
