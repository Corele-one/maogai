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
function reviewMargin(v, hints = v.review.hints) {
  if (!hints.length) return "";

  return '<details class="gloss reviewHint" '+(innerWidth>=960?'open':'')+
    '><summary>助记口诀</summary>' +
    hints.map(line => '<b>'+esc(line)+'</b>').join('') + '</details>';
}
function reviewList(v, count = v.review.rows.length) {
  return '<div class="manuscript sharedAnswer"><div class="lines">'+lectureBody(v.id,count)+'</div></div>';
}
function reviewPart(v) {
  const part = v.review.part || (v.review.rows.some(r=>r.refs[0]?.startsWith("p")) ? "" : "补充");
  return part ? '<small class="reviewPart">'+esc(part)+'</small>' : "";
}
function novelReview(k) {
  const v=C[k];
  return '<section class="whole novelReview" data-review="'+k+'"><small>'+names[v.c]+
    '</small>'+reviewPart(v)+'<h3>'+esc(v.review.title)+'</h3>'+reviewTags(v)+reviewList(v)+
    '<div class="noteActions">'+btn("lesson:"+k,"查看章节讲义","","book")+
    btn("card:"+k,"背这张卡","","layers")+'</div></section>';
}
// Use the same PDF sections for the reader and its contents, even under filters.
function lectureSections(keys) {
  const remaining = new Set(keys);
  const sections = [];
  for (const source of DATA.revision.slice(1,-1)) {
    const members = [...new Set(source.items.map(([key])=>key))].filter(k=>keys.includes(k));
    if (!members.length) continue;
    members.forEach(k=>remaining.delete(k));
    sections.push({source, members, title:source.title, anchor:"pdf"+source.no});
  }
  for (const k of remaining)
    sections.push({members:[k], title:"补充 · "+(C[k].review.supplementTitle || C[k].review.title), anchor:k});
  return sections;
}
function note(k, source, title) {
  const anchor = k==="40" && source?.no===18 ? "40b" : k;
  const v = C[k];
  return (
    '<section class="note proseNote '+(["04","20","53","54"].includes(k)?"wideNote":"")+'" id="n' +
    anchor + '" data-anchor="n' + anchor +
    '"><div class="row">' +
    (title ? '<h3>'+esc(title)+'</h3>' : '') +
    reviewTags(v) +
    '</div><div class="noteGrid"><div class="lines">' +
    lectureBody(k,null,false,source) +
    "</div>" + reviewMargin(v) + "</div>" +
    noteControls(k,anchor) + "</section>"
  );
}
function noteControls(k,anchor=k){
  const s=storyFor(k);
  return (
    '<div class="noteActions">' +
    btn("reveal:" + anchor, "逐条背诵", "", "layers") +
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
    btn("view:timeline", "09 时间线", "", "time") +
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
      c === 8 ? "view:timeline" : "ch:" + ((c + 1) % 9),
      c === 8 ? "09 时间线" : "下一章 · " + names[(c + 1) % 9],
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
      btn("view:timeline","09 时间线") + join(names.map((n, i) => btn("ch:" + i, n, i === db.c ? "active" : ""))) +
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
              lectureSections(s.keys).map(({anchor,title}) =>
                btn("locate:" + anchor, esc(title), "entry"),
              ).concat(chapterMapKeys(s.c).filter(k=>s.keys.includes(k)).map(k=>
                btn("locate:"+k+"m",mapTopics[k][0],"entry"))),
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
  const el = a === "mask" ? main : a === "line"
    ? main.querySelector('[data-action="line:'+x+'"]').closest(".note")
    : $("#n" + x);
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
function readingAid(a) {
  if (!a || pureSession) return "";
  return (a.image ? '<figure class="bookPlate"><img alt="' + esc(a.title) +
      '" src="data:image/png;base64,' + book.plates[a.image] +
      '"><figcaption><strong>' + esc(a.title) + '</strong>　' +
      esc(a.caption) + '</figcaption></figure>' : "");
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
            (c.aids?.[i]?.chunks || p).map((t) =>
              typeof t === "string"
                ? esc(t)
                : pureSession
                  ? esc(t.quote)
                  : t.meaning
                    ? '<span class="wordInk" role="button" tabindex="0" aria-haspopup="dialog" data-meaning="' +
                      esc(t.meaning) + '">' + esc(t.quote) + '</span>'
                  : '<span class="ripple" role="button" tabindex="0" aria-haspopup="dialog" id="ink-' +
                    t.id +
                    '">' +
                    esc(t.quote) +
                    "</span>",
            ),
          ) +
          "</p>" + readingAid(c.aids?.[i]),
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
  const meaning = el.dataset.meaning;
  const note = book.notes[el.id.slice(4)];
  el.focus({ preventScroll: true });
  popup(
    "随文注释",
    '<div class="inkSheet"><blockquote>' +
      esc(el.textContent) +
      "</blockquote>" + (meaning ? "<p>" + esc(meaning) + "</p>" : note.keys.map(novelReview).join("") +
      '<details class="storyContext"><summary>故事与理论</summary><p>' +
      esc(note.text) + "</p></details>") +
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
  if (e.target.matches(".ripple, .wordInk")) explainInk(e.target);
});
document.querySelector("main").addEventListener("keydown", (e) => {
  if (e.target.matches(".ripple, .wordInk") && ["Enter", " "].includes(e.key)) {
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
        "<p>点击正文波浪线查看知识点或词义。这里仅列知识点。选择下方原句可定位到正文。</p>" +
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
    if (el) db.k = el.id.slice(1,3);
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
    case "relatedNote":
    case "locate":
      modal.close();
      readingReady(x);
      break;
    case "reveal":
    case "mask":
    case "line":
      toggleLines(a, x);
      break;
    case "pdfLesson": {
      const key=DATA.revision[+x].items[0][0];
      push();
      db.page=0;
      db.c=C[key].c;
      db.filter=0;
      db.view="notes";
      db.k=key;
      resetCard();
      render(true,"pdf"+x);
      break;
    }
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
          (row,i) =>
            '<section class="refRow"><h4>' +
            (kind==="复习稿" && i ? btn("pdfLesson:"+i,esc(row.title),"quiet") : esc(row.title)) +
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

// Each event links to the same review rows as the chapter manuscript.
const openDates = new Set();
function courseTimeline() {
  const intro = DATA.revision[0].items.slice(4).map(([,text])=>splitCells(text));
  const original = (i, keys) => [...intro[i], keys, true];
  const periods = [
    ["从近代国情到革命道路", [
      ["1840","鸦片战争","中国逐步沦为半殖民地半封建社会。近代中国的社会性质怎样决定革命任务？","20 04"],
      ["1917","十月革命","马克思列宁主义传入中国，为中国革命提供了新的思想武器。","01 10"],
      ["1919","五四运动","工人阶级以独立的政治力量登上历史舞台，中国新民主主义革命由此开端。","21 23 24 25"],
      ["1921","中国共产党成立","中国革命有了新的领导力量。为什么要把马克思主义同中国实际结合起来？","00 02 24"],
      ["1927—1930","井冈山根据地与工农武装割据","从城市起义转向农村根据地建设，逐步形成农村包围城市、武装夺取政权的思想。","29 11 15"],
      ["1931—1935","从教条主义的挫折到遵义会议","遵义会议开始确立毛泽东同志在党中央和红军的领导地位。联系独立自主解决中国革命实际问题的经验。","01 13 16"],
      ["1937","《实践论》《矛盾论》","从实践与认识的关系、矛盾的特殊性理解实事求是。","14 13"],
      original(0,"01 00 29"),
      ["1939.10","《〈共产党人〉发刊词》","统一战线、武装斗争、党的建设怎样相互配合？","2a 2b 24"],
      original(1,"21 25"),
      ["1940","《新民主主义论》","从政治、经济、文化三个方面展开新民主主义的基本纲领。","26 27 28 11"],
      original(2,"11 17"),original(3,"11 12 13 17"),original(4,"22 23 24 25"),
    ]],
    ["从新中国成立到社会主义建设探索", [
      ["1949","中华人民共和国成立","新民主主义革命取得基本胜利，中国进入由新民主主义向社会主义过渡的时期。","2c 30"],
      ["1952年底","土地改革基本完成","随着地主阶级被消灭，国内主要矛盾发生了什么变化？","31 33"],
      ["1953","过渡时期总路线与第一个五年计划","把社会主义工业化同农业、手工业和资本主义工商业的社会主义改造结合起来。","32 33 34 35 36"],
      original(5,"40 41 46"),
      ["1956.09","党的八大","分析国内主要矛盾，把发展社会生产力摆到突出位置。","43 46"],
      ["1956年底","社会主义改造基本完成","社会主义基本制度在我国确立，我国进入社会主义初级阶段。","37 38 39 63"],
      ["1957","《关于正确处理人民内部矛盾的问题》","社会主义社会仍然存在矛盾。如何区分基本矛盾和两类不同性质的矛盾？","42 44 45"],
      ["1956—1976","社会主义建设道路的初步探索","回看工业化道路、经济体制等方面的探索，归纳成就与教训。","47 48 49 51"],
    ]],
    ["改革开放与邓小平理论", [
      ["1978.12","十一届三中全会","把工作重点转移到社会主义现代化建设上来，作出实行改革开放的重大决策。","50 51 52 60 61 66"],
      ["1979","《告台湾同胞书》与四项基本原则","元旦发表《告台湾同胞书》。3 月，邓小平提出坚持四项基本原则。分别联系祖国统一和基本路线。","69 64 68"],
      ["1981","十一届六中全会","通过《关于建国以来党的若干历史问题的决议》，科学评价毛泽东同志和毛泽东思想的历史地位。","17 49 63"],
      ["1982","党的十二大","提出走自己的道路，建设有中国特色的社会主义。","52 61 16"],
      original(6,"52 63 64 65"),
      ["1992年初","邓小平南方谈话","从社会主义本质、“三个有利于”和计划与市场的关系理解改革方向。","62 66 67"],
      original(7,"67 74"),
      ["1997","党的十五大","正式提出邓小平理论这一概念，确立为党的指导思想并写入党章，1999 年载入宪法。","52 6a 56"],
    ]],
    ["跨世纪发展与新时代", [
      ["2000","广东考察","江泽民首次提出“三个代表”重要思想，围绕建设什么样的党、怎样建设党展开。","53 70 71 72 73"],
      ["2002","党的十六大","把“三个代表”重要思想写入党章，确立为党的指导思想，提出全面建设小康社会的奋斗目标。","75 76 77 78 74"],
      ["2003","十六届三中全会","提出坚持以人为本，树立全面、协调、可持续的发展观。","54 80 81 82 83"],
      ["2007","党的十七大","全面阐述科学发展观的科学内涵和精神实质，并将其写入党章。联系经济、政治、文化和社会建设理解其要求。","81 84 85 86"],
      ["2012","党的十八大","科学发展观确立为党的指导思想。生态文明建设纳入“五位一体”总体布局。","54 87 88 89"],
      ["2017","党的十九大","习近平新时代中国特色社会主义思想确立为党的指导思想并写入党章。","55 56"],
      ["2021","庆祝建党百年大会与十九届六中全会","七一讲话明确提出“两个结合”，六中全会通过党的第三个历史决议。","02 03 55"],
      ["2022","党的二十大","从“两个结合”理解不断谱写马克思主义中国化时代化新篇章的要求，回顾各阶段回答的时代课题。","00 02 03 04 56"],
    ]],
  ];
  function eventRow([date,title,meaning,keys,source],id) {
    const points = keys.split(" ").map(k=>{
      const v=C[k];
      const rows = v.review.rows.map((row,i)=>{
        if (!lectureRow(row) || (k==="50" && i===1)) return "";
        if (row.text.includes("　｜　")) return gridTable(sourceCells(4,0),
          "<tbody>"+tableRow(k,i,splitCells(row.text),answerPoint)+"</tbody>","theories",DATA.revision[4].title);
        const {kind,body}=prose(v,i), heading=row.heading;
        return (heading ? `<h4>${heading}</h4>` : "") +
          `<div class="dateRow ${kind}">${body}</div>`;
      }).join("");
      return `<details class="datePoint" data-date="${id}-${k}">
        <summary><span>${names[v.c]}</span>${esc(v.title)}</summary>
        <div class="dateAnswer">${rows}
        ${btn("lesson:"+k,"查看章节讲义","quiet","book")}</div></details>`;
    }).join("");
    return `<details class="dateEvent" data-date="${id}"><summary><b>${date}</b><strong>${title}</strong>${source?"<small>前言</small>":""}</summary>
      <div><p>${meaning}</p>${points}${source?btn("original:p1","查看前言原页","quiet","book"):""}</div></details>`;
  }
  const body = periods.map(([name,events],i)=>`<section id="era${i}"><h3>${name}</h3>
    ${events.map((e,j)=>eventRow(e,i+"-"+j)).join("")}</section>`).join("");
  return '<div class="notebook">'+layout(sidebar(),hero(0,"09　 /　全课程","时间线","点击事件查看意义，再展开问题复习讲义原文。标有「前言」的节点沿用复习稿原表。")+
    '<div class="studybar">'+modeTabs()+'</div><article class="paper manuscript courseDates">'+
    periods.map(([,events],i)=>btn("era:"+i,events[0][0]+" 起","quiet")).join("")+body+'</article>')+'</div>';
}
