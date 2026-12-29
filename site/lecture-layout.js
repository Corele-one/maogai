// A topic can have several independent groups of cues. Rows are zero-based.
// "point" cues identify the distinguishing words of parallel answer clauses.
const studySignals = {
  11: {
    conclusion: [[9, "确立为党必须长期坚持的指导思想"]],
    point: [
      [0, "大革命时期"],
      [2, "土地革命战争时期"],
      [5, "遵义会议"],
      [9, "党的七大"],
      [10, "社会主义改造理论"],
    ],
  },
  12: {
    point: [
      [0, "新民主主义革命"],
      [0, "社会主义建设"],
      [1, "军事战略"],
      [1, "策略"],
      [2, "思想政治"],
      [2, "党的建设"],
    ],
  },
  14: {
    concept: [[1, "实践中检验和发展真理"]],
    recall: [
      [3, "客观规律"],
      [4, "基本国情"],
      [5, "理论创新"],
    ],
  },
  15: {
    conclusion: [[2, "生命线和根本工作路线"]],
    recall: [
      [3, "根本力量"],
      [4, "根本宗旨"],
      [5, "血肉联系"],
    ],
  },
  16: {
    logic: [[1, "同时"]],
    recall: [
      [3, "自己作主张"],
      [4, "和平发展道路"],
    ],
    point: [
      [1, "依靠自己力量"],
      [1, "争取外援"],
    ],
  },
  20: {
    concept: [[2, "帝国主义和中华民族"]],
    point: [
      [0, "半殖民地半封建社会"],
      [3, "三座大山"],
    ],
  },
  22: {
    contrast: [
      [0, "第一次提出"],
      [0, "完整总结概括"],
    ],
    point: [
      [0, "无产阶级领导"],
      [1, "首要对象"],
    ],
  },
  23: {
    contrast: [
      [0, "最基本的动力"],
      [0, "主力军"],
    ],
    point: [
      [0, "可靠同盟者"],
      [1, "两面性"],
    ],
  },
  24: {
    conclusion: [[0, "领导权掌握在无产阶级手中"]],
    point: [
      [1, "革命性最强"],
      [2, "工农联盟"],
    ],
  },
  25: {
    contrast: [
      [4, "必要准备"],
      [4, "必然趋势"],
    ],
    recall: [
      [0, "资产阶级民主主义革命"],
      [2, "五四运动"],
      [3, "走向社会主义"],
    ],
  },
  26: {
    contrast: [
      [0, "国体"],
      [0, "政体"],
    ],
  },
  29: {
    concept: [[0, "工农武装割据"]],
    recall: [
      [3, "基本内容"],
      [3, "主要形式"],
      [3, "战略阵地"],
    ],
    point: [
      [1, "农民占人口的绝大多数"],
      [2, "政治经济发展极不平衡"],
    ],
  },
  30: {
    point: [[1,"五种经济成分"],[1,"三种主要经济成分"],[1,"过渡性质"]],
    concept: [[1,"社会主义国营经济、农民和手工业者的个体经济、私人资本主义经济"]],
  },
  32: {
    concept: [[2, "一化三改"]],
    point: [
      [1, "正式提出"],
      [1, "完整表述"],
      [2, "逐步实现"],
    ],
    contrast: [
      [3, "主体"],
      [3, "两翼"],
    ],
  },
  34: {
    contrast: [
      [9, "供销合作"],
      [9, "生产合作"],
    ],
    recall: [
      [1, "互助合作"],
      [2, "自愿互利"],
      [3, "阶级政策"],
      [4, "循序渐进"],
    ],
    point: [
      [5, "互助组、初级社和高级社"],
      [7, "合作化"],
      [8, "稳步前进"],
    ],
  },
  35: {
    contrast: [
      [6, "个别企业"],
      [7, "全行业"],
    ],
    recall: [
      [1, "和平赎买"],
      [2, "国家资本主义"],
      [3, "劳动者"],
    ],
    point: [[5, "初级形式"]],
  },
  36: {
    point: [
      [1, "两面性"],
      [1, "统一战线关系"],
      [1, "经济命脉"],
    ],
  },
  37: {
    recall: [
      [0, "同时并举"],
      [1, "逐步过渡"],
      [2, "和平方法"],
    ],
  },
  39: { conclusion: [[0, "制度基础"]] },
  40: {
    conclusion: [[3, "全部调动起来"]],
    point: [
      [1, "党的领导"],
      [1, "民主政治"],
      [2, "以苏为鉴"],
      [2, "良好开端"],
    ],
  },
  42: {
    contrast: [
      [1, "又相适应"],
      [1, "又相矛盾"],
    ],
    point: [
      [2, "生产关系和生产力"],
      [2, "上层建筑"],
      [3, "社会主义制度本身"],
    ],
  },
  43: { conclusion: [[1, "保护和发展生产力"]] },
  44: {
    contrast: [
      [1, "根本利益对立"],
      [2, "根本利益一致"],
    ],
    point: [[3, "民主的方法"]],
  },
  45: {
    recall: [
      [0, "团结一批评一团结"],
      [1, "统筹兼顾、适当安排"],
      [2, "民主集中制"],
      [3, "百花齐放、百家争鸣"],
      [4, "长期共存、互相监督"],
      [5, "民族平等、团结互助"],
    ],
  },
  46: {
    concept: [[3, "农轻重为序"]],
    recall: [
      [5, "经济建设方针"],
      [6, "所有制结构"],
      [7, "经济体制和运行机制"],
    ],
    point: [[2, "综合平衡"]],
  },
  48: {
    logic: [[3, "又有重大区别"]],
    recall: [
      [1, "经验"],
      [1, "理论准备"],
      [1, "物质基础"],
    ],
    point: [
      [0, "制度"],
      [2, "科学社会主义"],
    ],
  },
  49: {
    recall: [
      [0, "中国实际"],
      [1, "发展生产力"],
      [2, "国力相适应"],
      [3, "民主"],
      [3, "法制"],
      [4, "民主集中制"],
      [5, "对外开放"],
    ],
  },
  50: {
    contrast: [
      [2, "东西问题"],
      [2, "南北问题是核心问题"],
    ],
  },
  52: {
    conclusion: [[2, "正式提出“邓小平理论”"]],
    point: [
      [0, "重新确立"],
      [0, "改革开放"],
      [1, "初级阶段理论"],
      [1, "一个中心、两个基本点"],
      [2, "写入党章"],
    ],
  },
  54: {
    contrast: [
      [0, "十八大"],
      [1, "十七大"],
    ],
  },
  56: { concept: [[1, "共同思想基础"]], point: [[0, "一脉相承又与时俱进"]] },
  62: {
    conclusion: [[1, "最终达到共同富裕"]],
    point: [
      [1, "解放"],
      [1, "发展"],
      [1, "消灭"],
      [1, "消除"],
    ],
  },
  63: {
    contrast: [
      [0, "已经"],
      [1, "还处在"],
    ],
  },
  64: {
    concept: [[1, "以经济建设为中心"]],
    point: [
      [0, "领导和团结"],
      [1, "四项基本原则"],
      [7, "自力更生"],
      [8, "富强"],
    ],
  },
  66: {
    point: [
      [0, "自我完善和发展"],
      [0, "直接动力"],
      [0, "三个有利于"],
      [1, "独立自主、自力更生"],
    ],
  },
  67: {
    conclusion: [[2, "不具有社会制度属性"]],
    point: [
      [1, "计划与市场"],
      [2, "经济手段"],
      [2, "社会主义基本制度同市场经济结合"],
    ],
  },
  69: {
    logic: [[8, "但不承诺"]],
    recall: [
      [5, "一个中国"],
      [6, "两制并存"],
      [7, "高度自治"],
      [8, "争取和平统一"],
      [9, "台湾人民"],
    ],
  },
  71: {
    recall: [
      [0, "发展要求"],
      [1, "前进方向"],
      [2, "根本利益"],
    ],
  },
  73: {
    contrast: [
      [2, "弘扬主旋律"],
      [2, "提倡多样化"],
    ],
    recall: [
      [4, "爱国主义"],
      [5, "改革开放"],
      [6, "民族团结"],
      [7, "诚实劳动"],
    ],
  },
  74: {
    contrast: [
      [1, "目标"],
      [2, "蓝图和基本框架"],
    ],
  },
  76: {
    conclusion: [[1, "有机统一"]],
    recall: [
      [2, "社会主义民主"],
      [3, "政治制度"],
      [4, "依法治国"],
    ],
  },
  77: {
    contrast: [
      [1, "先进性"],
      [2, "执政能力建设"],
      [12, "密切联系群众"],
      [13, "脱离群众"],
    ],
    recall: [
      [15, "立场不能变"],
      [16, "宗旨不能忘"],
      [17, "观点不能丢"],
    ],
    point: [
      [5, "民主集中制"],
      [7, "讲学习、讲政治、讲正气"],
      [9, "从严治党"],
      [18, "反对和防止腐败"],
    ],
  },
  82: {
    conclusion: [[3, "人的全面发展"]],
    recall: [
      [0, "为了人民"],
      [1, "依靠人民"],
      [2, "由人民共享"],
    ],
  },
  83: { point: [[1, "根本方法"]] },
  86: { conclusion: [[0, "本质属性"]] },
  88: {
    contrast: [
      [0, "根本建设"],
      [1, "根本任务"],
    ],
  },
  "00": {
    concept: [[0, "马克思主义基本原理"]],
    recall: [
      [2, "实际问题"],
      [3, "上升为理论"],
      [4, "民族语言"],
    ],
  },
  "01": {
    conclusion: [[2, "正式提出"]],
    point: [
      [2, "六届六中全会"],
      [3, "进一步的阐述"],
      [5, "历史责任"],
    ],
  },
  "02": {
    recall: [
      [1, "中国具体实际"],
      [2, "优秀传统文化"],
      [4, "解放思想"],
      [5, "历史自信、文化自信"],
    ],
  },
  "2a": {
    point: [
      [3, "绝对领导"],
      [3, "唯一宗旨"],
      [4, "思想建设"],
      [4, "民主集中制"],
    ],
  },
  "2b": {
    contrast: [
      [8, "其他劳动者"],
      [8, "非劳动人民"],
    ],
    recall: [
      [3, "工农联盟"],
      [4, "民族资产阶级"],
      [5, "区别对待"],
      [6, "独立自主"],
    ],
  },
};
const signalLabels = {
  point: "辅助关键词",
  recall: "分点背诵",
  concept: "核心概念",
  conclusion: "关键结论",
  logic: "逻辑转折或限定",
  contrast: "易混对比",
};
function emphasize(text, k, i) {
  const plan = studySignals[k];
  if (!plan) return esc(text);
  const hits = Object.entries(plan)
    .flatMap(([type, targets]) =>
      targets
        .filter(([row, term]) => row === i && text.includes(term))
        .map(([, term]) => ({ type, term, start: text.indexOf(term) })),
    )
    .sort((a, b) => a.start - b.start);
  let html = "",
    cursor = 0;
  for (const { type, term, start } of hits) {
    html +=
      esc(text.slice(cursor, start)) +
      '<mark class="cue-' +
      type +
      '" title="' +
      signalLabels[type] +
      '">' +
      esc(term) +
      "</mark>";
    cursor = start + term.length;
  }
  return html + esc(text.slice(cursor));
}
const standaloneTitles =
  /^(三层意思|两个结合|论述分析（两个坚持）|初步形成：|成熟：|关于统一战线：|两类不同性质的矛盾：|祖国统一：|加强和改进党的作风建设|.{3,28}[pP]\d+)$/;
function prose(v, i) {
  const { text, refs } = v.review.rows[i];
  const numbered = text.match(/^([a-z]|\d{1,2})\.\s*/);
  const clean = numbered ? text.slice(numbered[0].length) : text;
  const prefix = refs[0]?.startsWith("m") ? clean.match(/^(.+?)　(.+)$/) : clean.match(/^([^：:　。；，]{1,15})[：:　](.+)$/);
  const date = clean.match(/^(\d{4})：(.*)$/);
  const title =
    (standaloneTitles.test(clean) && !/：.+[pP]\d+$/.test(clean)) ||
    (!numbered &&
      (/[:：]$/.test(clean) ||
        [
          "对农业的社会主义改造",
          "对手工业的社会主义改造",
          "坚持四项基本原则",
        ].includes(clean)));
  const kind = title
    ? "minor"
    : date
      ? "dated"
      : refs[0]?.startsWith("m")
        ? "supplement"
        : clean.startsWith("简记") || clean.startsWith("⭐")
          ? "tip"
          : numbered
            ? "numbered"
            : "normal";
  let body;
  if (title)
    body = esc(numbered ? text : clean).replace(
      /([pP]\d+)$/,
      " <sup>$1</sup>",
    );
  else if (date)
    body =
      "<time>" +
      date[1] + "：" +
      "</time><span>" +
      emphasize(date[2], v.id, i) +
      "</span>";
  else if (kind === "supplement" && prefix)
    body =
      "<strong>" +
      esc(prefix[1]) +
      "</strong>" +
      prefix[2]
        .split("；")
        .map(
          (x) =>
            '<span class="branchPart">' + emphasize(x, v.id, i) + "</span>",
        )
        .join("");
  else
    body =
      (numbered ? "<i>" + numbered[0].trim() + "</i>" : "") +
      "<span>" +
      (prefix
        ? "<strong>" +
          esc(prefix[1]) +
          "</strong>" + esc(clean[prefix[1].length]) +
          emphasize(prefix[2], v.id, i)
        : emphasize(clean, v.id, i)) +
      "</span>";
  return { kind, body };
}
function studyButton(k, i, body, kind, copy = false) {
  const id = k + "-" + i;
  const masked = hiddenPoints.has(id);
  const table = kind === "tablePoint";
  const label = masked ? "揭示第 " + (i + 1) + " 条" : "点击隐藏";
  return (
    '<button type="button" data-action="line:' +
    id +
    '" class="' +
    (copy ? "cellCopy" : "line") +
    " " +
    kind +
    (masked ? " masked" : "") +
    '" title="' +
    label +
    '">' +
    (table
      ? '<span class="cellValue">' +
        body +
        '</span><span class="cellMask">揭示第 ' +
        (i + 1) +
        " 条</span>"
      : masked
        ? label
        : body) +
    "</button>"
  );
}
// Cards and story annotations render only the disclosed rows, independently of lecture masks.
function answerPoint(k, i, body, kind, copy = false) {
  return (
    '<div class="' +
    (copy ? "cellCopy" : "line") +
    " " +
    kind +
    '" data-point="' +
    i +
    '">' +
    body +
    "</div>"
  );
}
function notePoint(k, i, point = studyButton) {
  const p = prose(C[k], i);
  return point(k, i, p.body, p.kind);
}
const splitCells = (text) => text.split("　｜　");
const sourceCells = (n, i) => splitCells(DATA.revision[n].items[i][1]);
function gridTable(headers, body, kind, label) {
  return (
    '<div class="studyScroll" tabindex="0" role="region" aria-label="' +
    label +
    '"><table class="studyTable ' +
    kind +
    '"><thead><tr>' +
    headers.map((h) => '<th scope="col">' + esc(h) + "</th>").join("") +
    "</tr></thead>" +
    body +
    "</table></div>"
  );
}
function tableRow(k, i, cells, point) {
  return (
    "<tr>" +
    cells
      .map((t, j) => {
        const cell = j ? "td" : "th";
        // The preface transcription uses separators for lines in a single cell.
        const value = j ? emphasize(t,k,i) : esc(t);
        const body = cells.length===3 ? value.replace(/ · |；/g,"<br>") : value;
        return (
          "<" +
          cell +
          (j ? "" : ' scope="row"') +
          ">" +
          point(k, i, body, "tablePoint", j > 0) +
          "</" +
          cell +
          ">"
        );
      })
      .join("") +
    "</tr>"
  );
}
// Mixed-source cards keep their original row IDs for recitation and progress.
const mapTopics = {
  "01":["延安整风与马克思主义中国化的共识", "六届六中提命题", "延安整风成共识", "七大报告再阐述"],
  "02":["马克思主义中国化时代化的必要性与可能性", "理论要发展", "实践要解题", "文化能契合"],
  "13":["毛泽东思想活的灵魂的概括依据", "八一六中作决议", "立场观点和方法", "实事求是群众路线", "独立自主贯始终"],
  "22":["革命各阶段的主要对象", "大革命打北洋", "土地革命打新军阀", "抗战反日本帝国主义", "解放战争反国民党反动派"],
  "23":["农民问题与民族资产阶级的两面性", "农民是主力，工农结联盟", "民族资产阶级有两面", "受压迫要革命", "有联系易妥协"],
  "24":["无产阶级的特点与领导权的实现", "三重压迫，集中分布", "联系农民，革命彻底", "关键工农联盟", "策略独立自主", "武装是支柱，党建是保证"],
  "25":["民主革命的两个步骤与两种错误观点", "五四分新旧，革命分两步", "民主作准备，社会主义是趋势", "一次论混淆，二次论割裂"],
  "28":["新民主主义文化的指导思想", "共产主义思想指导", "民族反压迫，科学反迷信", "大众为人民"],
  "2a":["人民军队建设与党的建设经验", "党指挥枪，为人民服务", "战略战术要正确", "思想在先，组织集中", "理论联系实际，密切联系群众", "批评与自我批评", "党建紧扣政治路线"],
  "2b":["统一战线形成的条件与两个联盟", "两头小，中间大", "革命艰苦须联合", "矛盾多，联合有可能", "劳动者联盟以工农为基础", "非劳动者联盟重在民族资产阶级"],
  "30":["新民主主义社会的经济成分", "国营、合作、个体", "私人资本、国家资本", "五种里面两过渡", "个体经合作走向集体", "私资经国家资本走向国营"],
  "39":["制度确立对生产力、人民和世界的影响", "人民当家作主", "生产力得解放", "世界格局有变化", "科学社会主义添经验"],
  "48":["改革开放前后两个历史时期的关系", "前期积累打基础", "后期坚持、改革、发展", "前后有别又相连", "不能相互否定"],
  "50":["和平问题与发展问题", "东西讲和平", "南北讲发展", "南北问题是核心"],
  "61":["邓小平理论首要的基本的理论问题", "什么是社会主义", "认清本质", "怎样建设社会主义", "立足初级阶段"],
  "62":["社会主义的两条原则", "公有制为主体", "先富带动后富", "最终共同富裕"],
  "64":["党的基本路线奋斗目标的变化", "十三大富强民主文明", "十七大添和谐", "十九大添美丽", "现代化国家变强国"],
  "74":["社会主义市场经济的配套制度", "所有制两毫不动摇", "企业改革建制度", "分配按劳为主体", "保障养老医疗失业低保"],
  "76":["依法治国的内涵和意义", "党领导，人民管", "依宪依法治国事", "治国基本方略", "市场需要，文明标志", "长治久安有保障"],
  "83":["科学发展观的基本要求与根本方法", "全面看领域", "协调看关系", "持续看长远", "统筹城乡和区域", "经济社会、人与自然", "国内发展与对外开放"],
  "86":["社会主义和谐社会的六项总要求", "民主法治，公平正义", "诚信友爱，充满活力", "安定有序", "人与自然和谐相处"],
};
const mapRow = r => r.refs[0]?.startsWith("m");
const lectureRow = r => !r.label.includes("时间线");
function chapterMapKeys(c) {
  return chapter(c).filter(v=>mapTopics[v.id]).sort((a,b)=>a.review.order-b.review.order).map(v=>v.id);
}
function mapEntry(k) {
  const v=C[k], [title,...hints]=mapTopics[k];

  return `<section class="note proseNote" id="n${k}m" data-anchor="n${k}m">
    <div class="row"><h3>导图补充 · ${title}</h3></div>
    <div class="noteGrid"><div class="lines">${lectureBody(k,null,true)}</div>
    ${reviewMargin(v,hints)}</div><div class="noteActions">
    ${btn("reveal:"+k+"m","逐条背诵","","layers")}
    ${btn("relatedNote:"+k,"回到相关考点","","book")}</div></section>`;
}
function tableSources(refs) {
  return (
    '<div class="rowSource">' +
    [...new Set(refs)]
      .map((ref) =>
        btn(
          "original:" + ref,
          "PDF 第 " + ref.slice(1) + " 页",
          "quiet",
          "book",
        ),
      )
      .join("") +
    "</div>"
  );
}
// PDF pp. 4–5 use separate bullets in these two table cells.
function conditionCell(text, i) {
  const value = text.slice(text.indexOf("　")+1);
  if (i!==1 && i!==3) return emphasize(value,"20",i);
  const items = i===1 ? value.split("；") : value.split(/(?<=，)(?=从根本上|为建设富强)/);
  return items.map(item=>'<span class="conditionItem">'+emphasize(item,"20",i)+'</span>').join("");
}
// Numbers follow the six aspects listed in chapter 1. Row indices use review.rows.
const maoAspects = [
  "",
  "新民主主义革命理论",
  "社会主义革命和社会主义建设理论",
  "革命军队建设和军事战略的理论",
  "政策和策略的理论",
  "思想政治工作和文化工作理论",
  "党的建设理论",
];
const aspectRows = {
  11: {0:[1], 3:[1,3], 7:[1], 10:[2]},
  12: {0:[1,2], 1:[3,4], 2:[5,6]},
  "2a": {3:[3], 4:[6]},
  45: {0:[5], 3:[5]},
  47: {3:[5], 4:[3], 7:[4], 9:[6]},
  49: {4:[6]},
};
function aspectTags(ids) {
  if (!ids?.length) return "";
  return '<div class="tags maoAspects">' + ids.map(id =>
    '<b class="jade">' + id + ' · ' + maoAspects[id] + '</b>'
  ).join("") + '</div>';
}
function topicAspects(k) {
  const extra = {22:4, 27:4, 28:5, 29:3, "2b":4, 34:4, 35:4, 36:4, 45:4};
  const chapter = Number(C[k].c);
  const main = chapter === 2 ? 1 : [3,4].includes(chapter) ? 2 : null;
  return main ? aspectTags(extra[k] ? [main, extra[k]] : [main]) : "";
}

function lectureBody(k, limit = null, mapOnly = false, source = null) {
  const v = C[k],
    interactive = limit === null,
    point = interactive ? studyButton : answerPoint,
    rows = interactive ? v.review.rows : v.review.rows.slice(0, limit);
  if (!rows.length) return "";
  if (soulKeys.includes(k)) return soulTable([k], limit);
  const topic = interactive ? topicAspects(k) : "";
  if (k === "20") {
    return (topic +
      tableSources(rows.flatMap((r) => r.refs)) +
      gridTable(
        v.review.rows.map((r, i) =>
          i < rows.length ? r.text.split("　")[0] : "…",
        ),
        "<tbody><tr>" +
          rows
            .map(
              (r, i) =>
                "<td>" +
                point(
                  k,
                  i,
                  conditionCell(r.text, i),
                  "tablePoint",
                ) +
                "</td>",
            )
            .join("") +
          "<td></td>".repeat(v.review.rows.length - rows.length) +
          "</tr></tbody>",
        "conditions",
        "近代中国国情",
      )
    );
  }
  let html = topic;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (interactive) {
      // Card 40 spans two separate PDF headings. Keep the original study indices.
      if (source && k==="40" && !source.items.some(([key,text])=>key===k && text===r.text)) continue;
      if (!lectureRow(r)) continue;
      const mixed = rows.some(x=>lectureRow(x) && !mapRow(x));
      if (mapOnly !== (mixed && !!mapRow(r))) continue;
      // These points are already taught in 70, 80 and the PDF row of 50.
      if (mapRow(r) && (["53","54"].includes(k) || (k==="50" && i===1))) continue;
    }
    if (interactive) html += aspectTags(aspectRows[k]?.[i]);
    if (!interactive && r.heading) html += '<h4 class="sourceHeading">'+esc(r.heading)+'</h4>';
    if (i === 0 && ["04", "53", "54"].includes(k)) {
      const count = k === "04" ? Math.min(rows.length, 5) : 1;
      html +=
        tableSources(rows.slice(0, count).flatMap((x) => x.refs)) +
        gridTable(
          sourceCells(4, 0),
          "<tbody>" +
            rows
              .slice(0, count)
              .map((_, j) => tableRow(k, j, splitCells(rows[j].text), point))
              .join("") +
            "</tbody>",
          "theories",
          "理论成果与时代课题",
        );
      i += count - 1;
      continue;
    }
    if (r.text.includes("　｜　")) {
      const dates = rows.slice(i).filter((x) => x.text.includes("　｜　"));
      html +=
        rowSource(v, i) +
        gridTable(
          sourceCells(0, 3),
          "<tbody>" +
            dates
              .map((x, j) => tableRow(k, i + j, splitCells(x.text), point))
              .join("") +
            "</tbody>",
          "dates",
          "相关时间线",
        );
      i += dates.length - 1;
      continue;
    }
    html += rowSource(v, i) + notePoint(k, i, point);
  }
  return html;
}
const soulKeys = ["14", "15", "16"];
function soulTable(keys, limit = null) {
  const interactive = limit === null,
    point = interactive ? studyButton : answerPoint;
  const body = keys
    .map((k) => {
      const v = C[k],
        rows = interactive ? v.review.rows : v.review.rows.slice(0, limit);
      const cell = (i) =>
        rows[i] ? point(k, i, emphasize(rows[i].text, k, i), "tablePoint") : "";
      const start = interactive
        ? '<tbody class="note" id="n' + k + '" data-anchor="n' + k + '">'
        : "<tbody>";
      const tools = interactive
        ? '<tr><td colspan="4" class="tableTools"><div class="tableInner">' +
          reviewMargin(v) +
          noteControls(k) +
          "</div></td></tr>"
        : "";
      return (
        start +
        '<tr><th scope="row">' +
        cell(0) +
        (interactive ? reviewTags(v) : "") +
        "</th><td>" +
        cell(1) +
        "</td><td>" +
        cell(2) +
        "</td><td>" +
        rows
          .slice(3)
          .map((_, i) => cell(i + 3))
          .join("") +
        "</td></tr>" +
        tools +
        "</tbody>"
      );
    })
    .join("");
  const table =
    tableSources(["p4"]) +
    gridTable(sourceCells(6, 1), body, "soul", "活的灵魂三个方面");
  return interactive
    ? '<section class="soulBlock">' +
        table +
        "</section>"
    : table;
}
function chapterNotes(s) {
  return outlineBlock(s.c) + lectureSections(s.keys).map(({source,members,title,anchor})=>{
    if (!source) return note(anchor,null,title);
    const soul = members.filter(k=>soulKeys.includes(k));
    const body = members.map(k=>soul.includes(k)
      ? (k===soul[0] ? soulTable(soul) : "")
      : note(k,source,"")).join("");
    return '<section id="n'+anchor+'" class="pdfSection"><h3>'+esc(title)+'</h3>'+body+'</section>';
  }).join("") + chapterMapKeys(s.c).filter(k=>s.keys.includes(k)).map(mapEntry).join("");
}
