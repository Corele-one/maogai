// Original order, chapter lectures and the map all use DATA, including offline.
function marginHint(v, open = true) {
  return (
    '<details class="gloss" ' +
    (open ? "open" : "") +
    "><summary>助记批注</summary><b>" +
    esc(v.mnemonic[0]) +
    "</b>" +
    v.mnemonic.slice(1).map(t => "<p>" + esc(t) + "</p>").join("") +
    "</details>"
  );
}
function wholeAnswer(k) {
  const v = C[k];
  return (
    '<section class="whole"><small>' +
    names[v.c] +
    " · 完整知识点</small><h3>" +
    esc(v.title) +
    "</h3><ol>" +
    v.lecture.map((t) => "<li>" + esc(t) + "</li>").join("") +
    "</ol>" +
    marginHint(v, false) +
    "<h4>背诵与来源</h4>" +
    tags(v) +
    "<p>" +
    esc(v.keys) +
    "</p>教学大纲 M1801430.pdf · 第 " +
    pages[v.c] +
    " 页" +
    refLinks([
      ...v.maps.map((m) => "m" + m),
      ...(v.pdf ? v.pdf.split(",").map((p) => "p" + p) : []),
      ...v.more.flatMap((r) => r.refs),
    ]) +
    "</section>"
  );
}
const chartCodes = Object.keys(DATA.mindtree).sort();
const chartTitle = (code) => names[+code[0]] + " · 图 " + code[1];
function activeChart() {
  return chartCodes.includes(db.chart) ? db.chart : chartCodes[0];
}
// Half-open lecture ranges for topics sharing a card, in map order.
const chartRanges = {
  11: [[0,2],[2],[0,3],[3,9],[9]],
  21: [[0,5],[5],[4,6],null,[0,1]],
  22: [[1,3],[3],[0,1],[1,2],[0,2]],
  23: [[2,3],[3],[0,4],[4,5]],
  24: [[5],null,null,null,[0,1]],
  25: [[1,2],[2,3],[3],[0,4],[2],[0,2]],
  26: [[2,4],[4],[4,6],[6]],
  31: [null,null,null,null,[0,7],[7],[0,2]],
  32: [[0,3],[3],[1]],
  41: [null,null,null,[0,1]],
  42: [[1,6],null,[6]],
  43: [[0,3],null,[3]],
  61: [null,null,null,[3]],
  62: [[0,1],null,[0,2],[1]],
  63: [[0,7],[7],[2]],
  64: [[0,3],[3],[0,1],[1,3],[3]],
  65: [[0,1],null,[1],[0,3]],
  71: [[0,1],[1],null,null,null,[0,1]],
  72: [[1]],
  81: [[0,3],[3]],
};
function teacherMap(code, rows) {
  const files = DATA.originals["m" + code];
  return '<div class="chartTools"><strong>老师原图</strong>' +
    (files.length > 1 ? btn("variant:0","思维导图","active") + btn("variant:1","知识结构图") : "") +
    btn("magnify:out","缩小") + btn("magnify:reset","适宽") + btn("magnify:in","放大") +
    '</div><div class="sourceBoard" tabindex="0" aria-label="老师原图，可拖动">' +
    files.map((file,i) => {
      const src = window.offlinePages ? "data:image/png;base64," + window.offlinePages[file] : "originals/" + file + ".png";
      return '<img draggable="false" alt="' + esc(maps[code][i]) + '" src="' + src + '"' + (i ? " hidden" : "") + ">";
    }).join("") +
    '</div><div class="chartTools"><strong>分支精读</strong>' +
    rows.map((row,i) => btn("locate:"+i,esc(row[2]))).join("") + "</div>";
}
function chartTopic(code, i) {
  const [group, key, label, leaves] = DATA.mindtree[code][i];
  const details = C[key].lecture.slice(...(chartRanges[code]?.[i] || []));
  return (
    '<div class="twig"><button type="button" class="joint topic" data-action="bloom:' +
    i +
    '" aria-expanded="false">' +
    esc(label) +
    "</button>" +
    '<div class="tips" hidden>' +
    leaves.map((t) => '<div class="tip">' + esc(t) + "</div>").join("") +
    details.filter(t => !leaves.includes(t)).map((t,n) =>
      '<div class="tip expandedNote">' + (n ? "" : "<small>讲义补充</small>") + esc(t) + "</div>").join("") +
    btn("leaf:" + i, "完整知识点", "leafGo", "book") +
    "</div></div>"
  );
}
function diagram() {
  const code = activeChart(),
    ch = +code[0],
    i = chartCodes.indexOf(code),
    rows = DATA.mindtree[code];
  const groups = Array.from(new Set(rows.map((row) => row[0])));
  const same = chartCodes.filter((x) => +x[0] === ch);
  const head =
    '<div class="mapTabs">' +
    Array.from(new Set(chartCodes.map((x) => x[0])))
      .map((c) =>
        btn(
          "map:" + chartCodes.find((x) => x[0] === c),
          names[+c],
          ch === +c ? "active" : "",
        ),
      )
      .join("") +
    "</div>";
  const graph = groups
    .map(
      (g, j) =>
        '<div class="limb"><button type="button" class="joint" aria-expanded="true" data-action="limb:' +
        j +
        '">' +
        esc(g) +
        '</button><div class="twigs">' +
        rows
          .map(([name], n) => (g === name ? chartTopic(code, n) : ""))
          .join("") +
        "</div></div>",
    )
    .join("");
  return (
    '<section class="atlas paper">' +
    head +
    '<div class="mapCaption"><div><small>思维导图　／　' +
    chartTitle(code) +
    "</small><h1>" +
    chapters[ch] +
    "</h1></div>" +
    btn(
      "original:m" + code,
      "查看原图" + (maps[code].length > 1 ? " ×2" : ""),
      "quiet",
      "search",
    ) +
    "</div>" +
    '<div class="chartSteps">' +
    same
      .map((x) =>
        btn(
          "map:" + x,
          "图 " + x[1] + "　" + esc(DATA.mindtree[x][0][2]),
          code === x ? "active" : "",
        ),
      )
      .join("") +
    "</div>" +
    teacherMap(code, rows) +
    '<div class="chartTools">' +
    btn("unfold", "全部展开") +
    btn("fold", "收起细节") +
    btn("scale:out", "−", "mag") +
    "<output>100%</output>" +
    btn("scale:in", "＋", "mag") +
    btn("scale:reset", "复位") +
    "</div>" +
    '<div class="panes" tabindex="0" aria-label="导图画布，可滑动或拖动"><div class="arbor"><div class="stem">' +
    esc(
      [
        "马克思主义中国化时代化",
        "毛泽东思想",
        "新民主主义革命理论",
        "社会主义改造理论",
        "初步探索的理论",
        "",
        "邓小平理论",
        "“三个代表”重要思想",
        "科学发展观",
      ][ch],
    ) +
    '</div><div class="limbs">' +
    graph +
    "</div></div></div>" +
    '<div class="mapFoot">' +
    (i
      ? btn("map:" + chartCodes[i - 1], "上一图", "", "prev")
      : "<span></span>") +
    "<span>" +
    (i + 1) +
    " / " +
    chartCodes.length +
    "</span>" +
    (i < chartCodes.length - 1
      ? btn("map:" + chartCodes[i + 1], "下一图", "", "next")
      : "<span></span>") +
    "</div>" +
    '<p class="dim">点击分支展开或收起，末端可查完整讲义。按老师原图重排，第四章可切换两版原图，第五章未提供专图。</p></section>'
  );
}
function showActiveChart() {
  for (const el of document.querySelectorAll(
    ".mapTabs .active,.chartSteps .active",
  )) {
    el.parentNode.scrollLeft = el.offsetLeft - el.parentNode.offsetLeft - 12;
  }
}
function setBranch(b, open) {
  b.setAttribute("aria-expanded", String(open));
  b.nextElementSibling.hidden = !open;
}
function studyAction(a, x) {
  switch (a) {
    case "map":
      db.chart = x;
      db.page = 4;
      render(true);
      return true;
    case "variant": {
      const board = $(".sourceBoard");
      [...board.children].forEach((img,i) => img.hidden = i !== +x);
      document.querySelectorAll('[data-action^="variant:"]').forEach((b,i) =>
        b.classList.toggle("active",i === +x));
      board.scrollTo(0,0);
      return true;
    }
    case "magnify": {
      const board = $(".sourceBoard");
      const old = Number(board.dataset.zoom || 1);
      const z = x === "reset" ? 1 : Math.min(6, Math.max(1, old + (x === "in" ? .5 : -.5)));
      board.dataset.zoom = z;
      const left = board.scrollLeft + board.clientWidth / 2;
      const top = board.scrollTop + board.clientHeight / 2;
      board.style.setProperty("--imageWidth", z * 100 + "%");
      if (z === 1) board.scrollTo(0,0);
      else board.scrollTo(left*z/old-board.clientWidth/2,top*z/old-board.clientHeight/2);
      return true;
    }
    case "locate": {
      const b = document.querySelector('[data-action="bloom:' + x + '"]');
      setBranch(b.closest(".limb").querySelector(".joint"),true);
      setBranch(b,true);
      const panel = $(".panes"), box = panel.getBoundingClientRect();
      const rect = b.nextElementSibling.getBoundingClientRect();
      panel.scrollBy(rect.right-box.right+14,rect.top-box.top-12);
      panel.scrollIntoView({block:"center"});
      b.focus({preventScroll:true});
      return true;
    }
    case "limb":
    case "bloom": {
      const b = document.querySelector('[data-action="' + a + ":" + x + '"]');
      const start = b.getBoundingClientRect().top;
      setBranch(b, b.nextElementSibling.hidden);
      const panel = $(".panes");
      panel.scrollTop += b.getBoundingClientRect().top - start;
      if (a === "bloom" && !b.nextElementSibling.hidden) {
        const detail = b.nextElementSibling.getBoundingClientRect(),
          box = panel.getBoundingClientRect();
        panel.scrollLeft += Math.max(0, detail.right - box.right + 14);
        if (detail.top < box.top || detail.bottom > box.bottom)
          panel.scrollTop += detail.top - box.top - 12;
      }
      b.focus({ preventScroll: true });
      return true;
    }
    case "unfold":
    case "fold":
      document
        .querySelectorAll(".joint")
        .forEach((b) =>
          setBranch(b, a === "unfold" || !b.classList.contains("topic")),
        );
      $(".panes").scrollTo(0, 0);
      return true;
    case "scale": {
      const board = $(".arbor"),
        f = Number(board.dataset.level || 100);
      const z =
        x === "reset"
          ? 100
          : Math.max(50, Math.min(180, f + (x === "in" ? 10 : -10)));
      board.dataset.level = z;
      board.style.zoom = z / 100;
      $(".chartTools output").textContent = z + "%";
      if (x === "reset") $(".panes").scrollTo(0, 0);
      return true;
    }
    case "leaf": {
      const [, k, name] = DATA.mindtree[activeChart()][+x];
      popup(
        esc(name),
        '<div class="inkSheet">' +
          wholeAnswer(k) +
          btn("lesson:" + k, "打开章节讲义", "primary") +
          "</div>",
      );
      return true;
    }
    default:
      return false;
  }
}
let dragging = null;
document.addEventListener("pointerdown", (e) => {
  const node = e.target.closest(".panes,.sourceBoard");
  if (
    !node ||
    e.pointerType !== "mouse" ||
    e.button !== 0 ||
    e.target.closest("button,.expandedNote")
  )
    return;
  dragging = {
    x: e.clientX + node.scrollLeft,
    y: e.clientY + node.scrollTop,
    node,
  };
  node.setPointerCapture(e.pointerId);
});
document.addEventListener("pointermove", (e) => {
  if (dragging)
    dragging.node.scrollTo(dragging.x - e.clientX, dragging.y - e.clientY);
});
for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
  document.addEventListener(event, () => (dragging = null));

