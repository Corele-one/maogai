// Shared reading views. Nodes carry stable card or scene anchors.
let hiddenPoints = new Set();
let currentScene = -1,
  saveScroll,
  pendingFrame = 0;
history.scrollRestoration = "manual";
function modeTabs() {
  return (
    '<div class="viewTabs">' +
    btn(
      "view:notes",
      "章节讲义",
      db.view === "notes" ? "selectedView" : "",
      "book",
    ) +
    btn(
      "view:cards",
      "背诵卡片",
      db.view === "cards" ? "selectedView" : "",
      "layers",
    ) +
    "</div>"
  );
}
function assess(k, i) {
  const delay = [10, 360, db.m[k] === 2 ? 4320 : 1440][i];
  db.due[k] = Date.now() + delay * 60000;
  db.m[k] = i;
  say(
    marks[i] +
      " · " +
      { 10: "10 分钟", 360: "6 小时", 1440: "1 天", 4320: "3 天" }[delay] +
      "后复习",
  );
}
function reviewTags(v){
 return tags({...v,cross:v.review.cross,must:v.review.outline}).replace("大纲掌握","大纲点名");
}
function outlineBlock(c,open=false){
 const [goals,items]=DATA.syllabus[c];
 return '<details class="chapterExtra" '+(open?'open':'')+'><summary>'+names[c]+' · 教学大纲第 '+pages[c]+' 页</summary>'+
 goals.map(t=>'<p>'+esc(t)+'</p>').join('')+'<h4>教学内容</h4>'+items.map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>';
}
function rowSource(v,i){
 const rows=v.review.rows,row=rows[i];
 if(i && row.label===rows[i-1].label)return '';
 return '<div class="rowSource '+(row.refs[0]?.startsWith('m')?'mapExtra':'')+'">'+
 (row.refs.length?row.refs.map(r=>btn('original:'+r,row.refs.length>1?'PDF 第 '+r.slice(1)+' 页':row.label,'quiet','book')).join(''):row.label)+'</div>';
}
function reviewMargin(v) {
  const [cue, logic] = v.review.hints;
  return '<details class="gloss reviewHint" '+(innerWidth>=960?'open':'')+
    '><summary>助记口诀</summary><b>'+esc(cue)+'</b><p><strong>背诵逻辑</strong>'+esc(logic)+'</p></details>';
}
function reviewList(v, count = v.review.rows.length) {
  return '<div class="manuscript sharedAnswer"><div class="lines">'+lectureBody(v.id,count)+'</div></div>';
}
function novelReview(k) {
  const v=C[k];
  return '<section class="whole novelReview" data-review="'+k+'"><small>'+names[v.c]+
    '</small><h3>'+esc(v.review.title)+'</h3>'+reviewTags(v)+reviewList(v)+
    '<div class="noteActions">'+btn("lesson:"+k,"查看章节讲义","","book")+
    btn("card:"+k,"背这张卡","","layers")+'</div></section>';
}
function note(k) {
  const v = C[k];
  return (
    '<section class="note proseNote '+(v.review.rows.some(r=>r.text.includes("　｜　"))||["04","20","53","54"].includes(k)?"wideNote":"")+'" id="n' +
    k +
    '" data-anchor="n' +
    k +
    '"><div class="row"><h3>' +
    '<span class="topicNo">'+pad(chapter(v.c).sort((a,b)=>a.review.order-b.review.order).indexOf(v)+1)+'</span>'+esc(v.review.title) +
    "</h3>" +
    reviewTags(v) +
    '</div><div class="noteGrid"><div class="lines">' +
    lectureBody(k) +
    "</div>" + reviewMargin(v) + "</div>" +
    noteControls(k) + "</section>"
  );
}
function noteControls(k){
  const s=storyFor(k);
  return (
    '<div class="noteActions">' +
    btn("reveal:" + k, "逐条背诵", "", "layers") +
    btn("card:" + k, "背这张卡") +
    btn("source:" + k, "来源") +
    btn("story:" + s.c, s.links.includes(k) ? "史文" : "背景史文") +
    btn("drill:" + k, "练习 " + related(k).length) +
    '<label>掌握度 <select data-grade="' +
    k +
    '"><option value="" disabled ' +
    (db.m[k] == null ? "selected" : "") +
    ">未评价</option>" +
    join(
      marks.map(
        (m, i) =>
          '<option value="' +
          i +
          '" ' +
          (db.m[k] === i ? "selected" : "") +
          ">" +
          m +
          "</option>",
      ),
    ) +
    "</select></label></div>"
  );
}
function groups(){
 const list=filterCards();
 return chapters.map((title,c)=>({title,c,keys:list.filter(v=>v.c===c).map(v=>v.id)})).filter(s=>s.keys.length);
}
function notes() {
  const c = db.c,
    all = c < 0 ? cards : chapter(c),
    sections = groups();
  const content =
    hero(
      Math.max(0, c),
      "M1801430　 /　 " + (c < 0 ? "全书讲义" : names[c]),
      c < 0 ? "毛概复习讲义" : chapters[c],
      '<div class="progress">' +
        track(master(all), all.length) +
        "已掌握 " +
        master(all) +
        " / " +
        all.length +
        "</div>",
    ) +
    '<div class="toolbar wrap"><div class="tabs wrap">' +
    join(
      filters.map((v, i) =>
        btn("filter:" + i, i ? v : "全部考点", i === db.filter ? "active" : ""),
      ),
    ) +
    "</div>" +
    '<div class="tabs">' +
    btn("index:0", "资料索引", "quiet", "book") +
    btn("compare", "易混辨析", "quiet", "swap") +
    "</div>" +
    "</div>" +
    '<details class="lectureKey"><summary>标注与来源说明</summary>'+
    '<div class="cueGuide"><span class="cue-recall">分点背诵</span><span class="cue-point">辅助关键词</span><span class="cue-concept">核心概念</span><span class="cue-conclusion">关键结论</span><span class="cue-logic">转折与限定</span><span class="cue-contrast">易混对比</span></div>'+
    '<p>★ 交叉重点表示 PDF 与导图同题。大纲点名表示教学大纲明确列出该主题。点击页码或图号查看原件。</p></details>' +
    '<div class="studybar">' +
    modeTabs() +
    "<div>" +
    btn("toc", "目录", "", "list") +
    btn("mask", "隐藏全部", "", "eye") +
    "</div></div>" +
    (sections.length
      ? '<article class="paper manuscript">' +
        join(
          sections.map(s=>
            (c<0?'<h2 class="newChapter">'+names[s.c]+'　'+s.title+'</h2>':'')+
            chapterNotes(s)
          )
        ) +
        "</article>"
      : empty(
          "当前范围没有符合条件的考点",
          btn("filter:0", "查看全部考点", "primary"),
        )) +
    '<div class="endbar">' +
    btn("top", "回到章首", "", "prev") +
    btn(
      "ch:" + ((c + 1) % 9),
      "下一章 · " + names[(c + 1) % 9],
      "primary",
      "next",
    ) +
    "</div>";
  return '<div class="notebook">' + layout(sidebar(), content) + "</div>";
}
function toc() {
  popup(
    "讲义目录",
    '<div class="tabs wrap">' +
      join(names.map((n, i) => btn("ch:" + i, n, i === db.c ? "active" : ""))) +
      "</div>" +
      join(
        groups().map(
          (s) =>
            "<h4>" +
            names[s.c] +
            "　" +
            s.title +
            "</h4>" +
            join(
              s.keys.map((k) =>
                btn("locate:" + k, C[k].review.title + reviewTags(C[k]), "entry"),
              ),
            ),
        ),
      ),
  );
}
function refreshLines() {
  const b = $('[data-action="mask"]');
  if (!b) return;
  const masked = !!$(".line.masked");
  b.innerHTML = icon("eye") + (masked ? "显示全部" : "隐藏全部");
  document.querySelectorAll(".note").forEach((el) => {
    const lines = el.querySelectorAll(".line.masked").length;
    el.classList.toggle("reciting", lines > 0);
    el.querySelector('[data-action^="reveal:"]').innerHTML =
      icon("layers") + (lines ? "揭示下一条 · " + lines : "逐条背诵");
  });
}
function toggleLines(a, x) {
  const el = a === "mask" ? main : $("#n" + x.slice(0, 2));
  const first = el.querySelector(".line.masked");
  const reveal =
    a === "line"
      ? !!el.querySelector('[data-action="line:' + x + '"].masked')
      : !!first;
  const buttons =
    a === "line"
      ? [el.querySelector('[data-action="line:' + x + '"]')]
      : a === "reveal" && first
        ? [first]
        : el.querySelectorAll(".line");
  const mark = a === "mask" ? atLine(".note", 120) : el;
  const before = mark?.getBoundingClientRect().top;
  for (const b of buttons) {
    const id = b.dataset.action.slice(5);
    if (reveal) hiddenPoints.delete(id);
    else hiddenPoints.add(id);
    if(!b.classList.contains('tablePoint')) b.outerHTML = notePoint(id.slice(0, 2), +id.slice(3));
    else {
      for(const cell of el.querySelectorAll('[data-action="line:'+id+'"]')){
        cell.classList.toggle('masked',!reveal);
        cell.title=reveal?'点击隐藏':'揭示第 '+(+id.slice(3)+1)+' 条';
      }
    }
  }
  db.lectureEdition = 5;
  db.lectureHidden = [...hiddenPoints];
  if (mark) scrollBy(0, mark.getBoundingClientRect().top - before);
  refreshLines();
  syncReading();
}
let pureSession = false;
const book = DATA.novel,
  volumes = book.chapters;
const chapterNow = () => volumes.find((c) => c.id === db.folio);
const volumeNames = [...new Set(volumes.map((c) => c.volume))];
function contents() {
  const current = chapterNow()?.id || db.bookmark;
  return volumeNames
    .map((volume, i) => {
      const entries = volumes.filter((c) => c.volume === volume);
      const open =
        entries.some((c) => c.id === current) ||
        (!volumes.some((c) => c.id === current) && !i);
      return (
        '<details class="part" ' +
        (open ? "open" : "") +
        "><summary>" +
        esc(volume) +
        "</summary>" +
        join(
          entries.map(
            (c) =>
              '<button class="leafLink" data-action="folio:' +
              c.id +
              '"' +
              (current === c.id ? ' aria-current="true"' : "") +
              "><span>" +
              esc(c.title) +
              "</span><small>" +
              esc(c.date) +
              "</small></button>",
          ),
        ) +
        "</details>"
      );
    })
    .join("");
}
function bookNotes() {
  return (
    '<div class="endpaper"><p>本书跨越一九二五至二〇二四年。人物、私下谈话、书信、录音及永顺织布厂、塘桥湾均属虚构。历史文献只用于核对背景，人物的回忆有时彼此冲突。</p>' +
    "<details><summary>人物与亲缘　·　含后文情节</summary>" +
    "<p>沈月娥与许春和的女儿许小满，嫁给陆冬生。女儿陆雁与徐放育有陆禾。许贵是月娥的弟弟沈连生和陶秀枝所生，由月娥抚养。</p>" +
    "<p>裴鹤年与罗美珍之子是裴家骏。美珍的姐姐罗美兰是冬生的继母。何颂恩是冬生的亲舅舅。</p><p>朱宝庆教小满修织机。荷花是小满的干娘。俞静秋记工时，徐巧云和钱三妹在车间同班。孟虹从塘桥湾一路做到上海。</p></details>" +
    "<h4>按卷查阅史料</h4><p>下列资料供核对时代与制度。打开外部原文需要联网。</p>" +
    volumeNames
      .map(
        (v) =>
          "<details><summary>" +
          esc(v) +
          "</summary>" +
          book.sources
            .filter(([label]) => v.endsWith(label))
            .map(
              ([, name, detail, url]) =>
                '<p><a href="' +
                esc(url) +
                '" target="_blank" rel="noopener">' +
                esc(name) +
                " ↗</a><br>" +
                esc(detail) +
                "</p>",
            )
            .join("") +
          "</details>",
      )
      .join("") +
    "</div>"
  );
}
function historyPage() {
  const c = chapterNow();
  const mark = volumes.find((v) => v.id === db.bookmark);
  if (!c)
    return (
      '<section class="binding"><div class="coverColumn"><div class="cover"><small>长篇历史小说　／　全五卷 · 尾声</small><h1>双幅</h1><p>上海，一九五五年冬。许小满的母亲走进她上班的织布厂，要把一架十九年前的织机认回去。</p>' +
      btn("resume", mark ? "继续阅读" : "开始阅读", "primary", "book") +
      (mark ? '<div class="savedLeaf">' + esc(mark.title) + "</div>" : "") +
      '</div><p class="editorNote"><strong>编者注</strong>　《双幅》是作者用小说学毛概的一次尝试。跟着虚构人物的命运，在时代变迁中感受课本里的理论如何走进日常生活。</p></div><div class="catalog">' +
      '<div class="bookHead"><h2>目录</h2>' +
      btn("afterword", "人物与史料", "quiet", "list") +
      "</div>" +
      contents() +
      "</div></section>"
    );
  const i = volumes.indexOf(c),
    next = volumes[i + 1],
    prev = volumes[i - 1];
  return (
    '<div class="folio"><div class="folioBar">' +
    btn("cover", "双幅", "", "prev") +
    btn("shelf", "目录") +
    (pureSession
      ? ""
      : btn(
          "marks",
          "知识点 " + c.body.flat().filter((t) => t.id).length,
          "markList",
        )) +
    btn("pure", pureSession ? "显示标注" : "纯小说") +
    '<small id="percent"></small></div>' +
    "<article><small>" +
    esc(c.volume) +
    "　／　" +
    esc(c.date) +
    "</small><h1>" +
    esc(c.title) +
    "</h1>" +
    join(
      c.body.map(
        (p, i) =>
          '<p data-anchor="' +
          c.id +
          i +
          '"' +
          (p[0] === "＊" ? ' class="break"' : "") +
          ">" +
          join(
            p.map((t) =>
              typeof t === "string"
                ? esc(t)
                : pureSession
                  ? esc(t.quote)
                  : '<span class="ripple" role="button" tabindex="0" aria-haspopup="dialog" id="ink-' +
                    t.id +
                    '">' +
                    esc(t.quote) +
                    "</span>",
            ),
          ) +
          "</p>",
      ),
    ) +
    (next ? "" : '<div class="fin">全书完</div>') +
    '</article><div class="turn">' +
    (prev
      ? btn("folio:" + prev.id, "上一章", "", "prev")
      : btn("shelf", "目录")) +
    (next
      ? btn("folio:" + next.id, esc(next.title), "quiet", "next")
      : btn("cover", "返回扉页")) +
    "</div></div>"
  );
}
function explainInk(el) {
  const note = book.notes[el.id.slice(4)];
  el.focus({ preventScroll: true });
  popup(
    "随文注释",
    '<div class="inkSheet"><blockquote>' +
      esc(el.textContent) +
      "</blockquote>" + note.keys.map(novelReview).join("") +
      '<details class="storyContext"><summary>故事与理论</summary><p>' +
      esc(note.text) + "</p></details>" +
      "</div>",
  );
  modal.setAttribute("aria-label", "随文注释");
  modal.addEventListener(
    "close",
    () => {
      modal.removeAttribute("aria-label");
      el.focus({ preventScroll: true });
    },
    { once: true },
  );
}
document.querySelector("main").addEventListener("click", (e) => {
  if (e.target.matches(".ripple")) explainInk(e.target);
});
document.querySelector("main").addEventListener("keydown", (e) => {
  if (e.target.matches(".ripple") && ["Enter", " "].includes(e.key)) {
    e.preventDefault();
    e.stopPropagation();
    explainInk(e.target);
  }
});
function novelAction(a, x) {
  switch (a) {
    case "afterword":
      popup("人物与史料", bookNotes());
      return true;
    case "shelf":
      popup("双幅", contents() + btn("afterword", "人物与史料"));
      return true;
    case "cover":
      db.folio = null;
      break;
    case "marks":
      popup(
        "本章知识点",
        "<p>点击红色波浪线查看知识解释。选择下方原句可定位到正文。</p>" +
          [...main.querySelectorAll(".ripple")]
            .map((el) => btn("jumpInk:" + el.id, esc(el.textContent), "entry"))
            .join(""),
      );
      return true;
    case "jumpInk": {
      modal.close();
      const target = document.getElementById(x);
      target.scrollIntoView({ block: "center" });
      target.focus({ preventScroll: true });
      return true;
    }
    case "pure":
      pureSession = !pureSession;
      render();
      $(".folioBar [data-action=pure]").focus({ preventScroll: true });
      return true;
    case "resume":
      x = volumes.find((c) => c.id === db.bookmark)?.id || volumes[0].id;
      break;
    case "folio":
      if (!volumes.some((c) => c.id === x)) return true;
      delete db.positions["book-" + x];
      break;
    case "story": {
      const s = S[+x];
      popup(
        "史文 · " + s.title,
        join(
          s.scenes.map(
            (v) =>
              "<h4>" +
              v.title +
              "</h4>" +
              join(v.paragraphs.map((p) => "<p>" + p + "</p>")),
          ),
        ),
      );
      return true;
    }
    default:
      return false;
  }
  if (a !== "cover") db.folio = db.bookmark = x;
  db.page = 1;
  render(true);
  return true;
}
function readingKey() {

  if (db.page === 1) return chapterNow() ? "book-" + db.folio : null;
  if (db.page === 0 && db.view === "notes")
    return "notes" + db.c + "-" + db.filter;
}
function atLine(selector, y) {
  let found;
  for (const el of main.querySelectorAll(selector)) {
    if (el.getBoundingClientRect().top > y) break;
    found = el;
  }
  return found;
}
function syncReading() {
  const id = readingKey();
  if (!id) return;
  const anchor = atLine("[data-anchor]", 112);
  db.positions[id] = anchor
    ? {
        a: anchor.dataset.anchor,
        offset: Math.round(anchor.getBoundingClientRect().top),
      }
    : { y: scrollY };
  if (db.page === 0) {
    const el = atLine(".note", innerHeight * 0.32) || $(".note");
    if (el) db.k = el.id.slice(1);
  } else {
    const end = document.documentElement.scrollHeight - innerHeight;
    $("#percent").textContent =
      Math.min(100, Math.round((100 * scrollY) / Math.max(1, end))) + "%";
  }
  clearTimeout(saveScroll);
  saveScroll = setTimeout(save, 220);
}
function readingReady(target) {
  const sticky = $(".studybar,.readerbar");
  if (back.length && sticky && $(".back")) {
    const b = document.createElement("button");
    b.className = "readingReturn";
    b.dataset.action = "back";
    b.innerHTML = icon("prev") + "返回";
    sticky.prepend(b);
    $(".back").remove();
  }
  if (!readingKey()) return;
  currentScene = -1;
  if (db.page === 0 && db.view === "notes") refreshLines();
  const pos = db.positions[readingKey()];
  const anchor = target
    ? document.getElementById("n" + target)
    : pos?.a &&
      [...main.querySelectorAll("[data-anchor]")].find(
        (el) => el.dataset.anchor === pos.a,
      );
  if (anchor)
    scrollBy(
      0,
      anchor.getBoundingClientRect().top - (target ? 90 : pos.offset),
    );
  else scrollTo(0, pos?.y || 0);
  syncReading();
}
function scheduleReading() {
  if (!pendingFrame)
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = 0;
      syncReading();
    });
}
window.addEventListener("scroll", scheduleReading, { passive: true });
window.addEventListener("resize", scheduleReading);
window.addEventListener("pagehide", () => {
  syncReading();
  save();
});
document.addEventListener("change", (e) => {
  const k = e.target.dataset.grade;
  if (!k) return;
  const y = scrollY;
  assess(k, +e.target.value);
  render();
  scrollTo(0, y);
  syncReading();
});
function readingAction(a, x) {
  if (studyAction(a, x)) return true;
  if (novelAction(a, x)) return true;
  switch (a) {
    case "index":
      sourceIndex(["导图", "复习稿", "附录"][+x]);
      break;
    case "original": {
      const [code, n] = x.split("-");
      sourceSheet(code, +n || 0);
      break;
    }
    case "zoom": {
      const big = modal.querySelector(".facsimile").classList.toggle("zoomed");
      modal.querySelector('[data-action="zoom"]').textContent = big
        ? "适应宽度"
        : "放大";
      break;
    }
    case "toc":
      toc();
      break;
    case "top":
      scrollTo(0, 0);
      break;
    case "locate":
      modal.close();
      readingReady(x);
      break;
    case "reveal":
    case "mask":
    case "line":
      toggleLines(a, x);
      break;
    case "lesson":
    case "view": {
      const target = a === "lesson" ? x : db.k;
      if (a === "lesson") {
        push();
        db.page = 0;
        db.c = C[x].c;
        db.filter = 0;
      }
      db.view = a === "lesson" ? "notes" : x;
      db.k = target;
      resetCard();
      render(true, target);
      break;
    }
    default:
      return false;
  }
  return true;
}

function refName(code) {
  return code[0] === "p"
    ? "复习稿第 " + code.slice(1) + " 页"
    : names[+code[1]] + "图 " + code[2];
}
function refLinks(refs) {
  return (
    '<div class="referenceLinks">' +
    join(
      [...new Set(refs)].map((r) =>
        btn("original:" + r, refName(r), "quiet", "book"),
      ),
    ) +
    "</div>"
  );
}
function sourceRows(k) {
  return DATA.coverage.filter((row) => row.keys.includes(k));
}
function sourceIndex(kind = "导图") {
  const categories = ["导图", "复习稿", "附录"];
  const rows = DATA.coverage.filter((r) => r.kind === kind);
  popup(
    "按原资料查讲义",
    '<div class="tabs wrap">' +
      join(
        categories.map((t, i) =>
          btn("index:" + i, t, t === kind ? "active" : ""),
        ),
      ) +
      '</div><p class="dim">' +
      {
        导图: "25 张图片按 22 个图号归并。第四章两套同序图均可查看。第五章未提供独立导图。",
        复习稿:
          "页码为复习稿 PDF 物理页。前言时间线和正文 38 项按原顺序排列。点击原页可查看表格和标注。",
        附录: "2025 年 6 月 24 日回忆题，以及 1 月 9 日、2 月 22 日附图中的 16 项。题型按原图图例标注，未标记的条目不推定题型。讲义中的答题思路为整理补充。",
      }[kind] +
      "</p>" +
      join(
        rows.map(
          (row) =>
            '<section class="refRow"><h4>' +
            row.title +
            "</h4>" +
            refLinks(row.refs) +
            join(
              row.keys.map((k) =>
                btn("lesson:" + k, names[C[k].c] + " · " + C[k].title, "entry"),
              ),
            ) +
            "</section>",
        ),
      ),
  );
}
function sourceSheet(code, variant = 0) {
  const ids = DATA.originals[code],
    file = ids[variant],
    isMap = code.startsWith("m");
  const path = window.offlinePages
    ? "data:image/png;base64," + window.offlinePages[file]
    : "originals/" + file + ".png";
  const codes = isMap
      ? chartCodes.map((v) => "m" + v)
      : Object.keys(DATA.originals).filter((r) => r[0] === code[0]),
    at = codes.indexOf(code);
  const name = isMap ? maps[code.slice(1)][variant] : refName(code);
  const keys = [
    ...new Set(
      DATA.coverage.filter((r) => r.refs.includes(code)).flatMap((r) => r.keys),
    ),
  ];
  popup(
    name,
    '<div class="sheetTools">' +
      (isMap ? btn("map:" + code.slice(1), "交互导图", "quiet", "list") : "") +
      btn("index:" + (isMap ? 0 : 1), "资料索引", "", "list") +
      (at ? btn("original:" + codes[at - 1], "上一页") : "") +
      (at < codes.length - 1
        ? btn("original:" + codes[at + 1], "下一页")
        : "") +
      (ids.length > 1
        ? btn("original:" + code + "-" + (1 - variant), "切换同序图")
        : "") +
      btn("zoom", "放大", "active", "search") +
      '</div><div class="facsimile"><img alt="' +
      name +
      '"></div><p class="dim">原件对照 · 若表述有差异，参看讲义校注。' +
      (isMap ? "" : "不含评论栏。") +
      "</p>" +
      join(
        keys.map((k) =>
          btn("lesson:" + k, names[C[k].c] + " · " + C[k].title, "entry"),
        ),
      ),
  );
  modal.querySelector("img").src = path;
}
