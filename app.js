/* JW AIR - interactions */
(function () {
  "use strict";

  /* ---------- clouds ---------- */
  var CLOUD_SHAPES = [
    { w: 180, h: 62 }, { w: 260, h: 84 }, { w: 120, h: 44 },
    { w: 320, h: 100 }, { w: 200, h: 66 }, { w: 150, h: 52 }, { w: 240, h: 78 }
  ];
  document.querySelectorAll(".clouds").forEach(function (field) {
    var n = parseInt(field.dataset.clouds || "5", 10);
    for (var i = 0; i < n; i++) {
      var s = CLOUD_SHAPES[i % CLOUD_SHAPES.length];
      var c = document.createElement("i");
      var scale = 0.7 + Math.random() * 0.9;
      c.style.width = s.w * scale + "px";
      c.style.height = s.h * scale + "px";
      c.style.top = 4 + Math.random() * 82 + "%";
      c.style.opacity = (0.55 + Math.random() * 0.4).toFixed(2);
      c.style.animationDuration = 38 + Math.random() * 42 + "s";
      c.style.animationDelay = -Math.random() * 60 + "s";
      field.appendChild(c);
    }
  });

  /* ---------- helpers ---------- */
  var overlay = document.getElementById("sky-overlay");
  var nav = document.getElementById("nav");

  function instantJump(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var y = id === "journey" ? el.offsetTop : el.offsetTop - 40;
    window.scrollTo({ top: Math.max(y, 0), behavior: "auto" });
  }

  var flying = false;
  function flyTo(id) {
    if (flying) return;
    flying = true;
    overlay.classList.add("show");
    setTimeout(function () {
      instantJump(id);
      overlay.classList.remove("show");
      setTimeout(function () { flying = false; }, 500);
    }, 470);
  }

  /* ---------- boarding (hero window) ---------- */
  var windowEl = document.getElementById("window");
  var boarding = false;
  function board() {
    if (boarding) return;
    boarding = true;
    document.body.classList.add("boarding");
    setTimeout(function () { overlay.classList.add("show"); }, 620);
    setTimeout(function () {
      instantJump("journey");
      overlay.classList.remove("show");
    }, 1120);
    setTimeout(function () {
      document.body.classList.remove("boarding");
      boarding = false;
    }, 1650);
  }
  windowEl.addEventListener("click", board);
  windowEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); board(); }
  });

  /* ---------- carousel ---------- */
  var carousel = document.getElementById("carousel");
  var cards = Array.prototype.slice.call(carousel.querySelectorAll(".jcard"));
  var dotsBox = document.getElementById("ldots");
  var N = cards.length;
  var active = 0;

  cards.forEach(function (_, i) {
    var d = document.createElement("b");
    d.addEventListener("click", function () { goTo(i); });
    dotsBox.appendChild(d);
  });
  var dots = Array.prototype.slice.call(dotsBox.children);

  function spacing() {
    return Math.min(310, Math.max(150, window.innerWidth * 0.24));
  }

  function layout() {
    var half = Math.floor(N / 2);
    cards.forEach(function (card, i) {
      var raw = i - active;
      var off = ((raw % N) + N + half) % N - half; // -2..2 for N=5
      var abs = Math.abs(off);
      card.style.transform =
        "translateX(" + off * spacing() + "px)" +
        " translateZ(" + -abs * 190 + "px)" +
        " rotateY(" + off * -13 + "deg)";
      card.style.zIndex = String(20 - abs);
      card.style.opacity = abs > 2 ? "0" : String(1 - abs * 0.28);
      card.classList.toggle("off", abs > 2);
      card.setAttribute("aria-hidden", abs > 0 ? "true" : "false");
    });
    dots.forEach(function (d, i) { d.classList.toggle("on", i === active); });
  }
  function goTo(i) { active = ((i % N) + N) % N; layout(); }

  document.getElementById("cprev").addEventListener("click", function () { goTo(active - 1); });
  document.getElementById("cnext").addEventListener("click", function () { goTo(active + 1); });
  window.addEventListener("resize", layout);

  cards.forEach(function (card, i) {
    card.addEventListener("click", function () {
      var half = Math.floor(N / 2);
      var raw = i - active;
      var off = ((raw % N) + N + half) % N - half;
      if (off !== 0) { goTo(i); return; }
      card.classList.add("visited");
      flyTo(card.dataset.target);
    });
  });

  // swipe
  var sx = null;
  carousel.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 42) goTo(active + (dx < 0 ? 1 : -1));
    sx = null;
  }, { passive: true });

  // keyboard arrows when journey in view
  document.addEventListener("keydown", function (e) {
    if (modal.classList.contains("open") || lightbox.classList.contains("open")) return;
    var r = carousel.getBoundingClientRect();
    var inView = r.top < window.innerHeight && r.bottom > 0;
    if (!inView) return;
    if (e.key === "ArrowLeft") goTo(active - 1);
    if (e.key === "ArrowRight") goTo(active + 1);
  });

  layout();

  /* ---------- one-line link ---------- */
  document.getElementById("to-contact").addEventListener("click", function () {
    flyTo("contact");
  });

  /* ---------- fly-back buttons ---------- */
  document.querySelectorAll("[data-fly]").forEach(function (btn) {
    btn.addEventListener("click", function () { flyTo(btn.dataset.fly); });
  });

  /* ---------- nav ---------- */
  document.querySelectorAll("[data-nav]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var id = a.getAttribute("href").slice(1);
      if (id === "hero") { flyTo("hero"); return; }
      document.getElementById(id).scrollIntoView({ behavior: "smooth" });
    });
  });

  var spySections = Array.prototype.slice.call(document.querySelectorAll("[data-spy]"));
  var navLinks = {};
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    navLinks[a.dataset.nav] = a;
  });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var id = en.target.dataset.spy;
      nav.classList.toggle("nav-show", id !== "hero");
      Object.keys(navLinks).forEach(function (k) {
        var on = k === id;
        navLinks[k].classList.toggle("active", on);
        if (on) navLinks[k].setAttribute("aria-current", "true");
        else navLinks[k].removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-42% 0px -52% 0px" });
  spySections.forEach(function (s) { spy.observe(s); });

  /* ---------- rise-on-scroll ---------- */
  var riseIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in-view"); riseIO.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".rise").forEach(function (el) { riseIO.observe(el); });

  /* ---------- reduced motion: SMIL 航线飞机不受影响于 CSS 媒体查询，需单独处理 ---------- */
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var routeSvg = document.querySelector(".routemap svg");
    if (routeSvg) {
      var am = routeSvg.querySelector("animateMotion");
      if (am) am.remove();
      var planeG = routeSvg.querySelector(".rm-plane");
      if (planeG) planeG.setAttribute("transform", "translate(392,50)");
    }
  }

  /* ---------- starfield ---------- */
  var starfield = document.getElementById("starfield");
  for (var si = 0; si < 90; si++) {
    var st = document.createElement("i");
    var size = Math.random() < 0.82 ? 1 : 2;
    st.style.width = st.style.height = size + "px";
    st.style.left = Math.random() * 100 + "%";
    st.style.top = Math.random() * 100 + "%";
    st.style.animationDuration = 2.2 + Math.random() * 3.6 + "s";
    st.style.animationDelay = -Math.random() * 5 + "s";
    starfield.appendChild(st);
  }

  /* ---------- modal system ---------- */
  var modal = document.getElementById("modal");
  var mTag = document.getElementById("modal-tag");
  var mTitle = document.getElementById("modal-title");
  var mSub = document.getElementById("modal-sub");
  var mBody = document.getElementById("modal-body");
  var mGallery = document.getElementById("modal-gallery");

  var MODALS = {
    /* ----- internships ----- */
    ruderfinn: {
      tag: "EXPERIENCE · STOP 02-A",
      title: "罗德传播有限公司",
      sub: "PR Intern 公关实习生 · 2026.03 - 2026.06 · 上海",
      body:
        "<h4>品牌营销</h4><p>深度参与<b>酩悦香槟、KFC、百事可乐</b>等国际品牌的本土化整合传播项目，围绕 F1 中国大奖赛、酩悦夏日 Campaign 等营销节点，参与前期策划、内容落地及项目复盘，协助推进 Campaign 全流程执行。</p>" +
        "<h4>社媒洞察</h4><p>持续监测小红书等平台的用户反馈、优质 UGC 作品及竞品传播动态；参与周报、月报及季度报表制作，负责整理 KOL 素材并与设计组对接内容需求。</p>" +
        "<h4>核心成果</h4><ul><li>参与创作的小红书单篇笔记获赞 <b>2.3w+</b>，评论互动千余条</li><li>笔记点击率（CTR）<b>64.27%</b></li></ul>",
      imgs: ["assets/img/moet-f1.jpg", "assets/img/moet-xhs.jpg", "assets/img/moet-gzh-1.jpg", "assets/img/kfc-xhs-1.jpg"]
    },
    netease: {
      tag: "EXPERIENCE · STOP 02-B",
      title: "网易（杭州）网络有限公司 · 智能邮件事业部",
      sub: "市场推广（直销）· 2025.11 - 2026.01 · 杭州",
      body:
        "<h4>产品洞察</h4><p>深度研习网易 <b>163 邮箱、外贸通</b>等产品功能、目标客群及市场定位，通过线上线下轮岗识别不同业务场景下的核心需求与使用痛点，深化对 B 端用户需求与产品价值的理解。</p>" +
        "<h4>用户分析</h4><p>梳理不同客户类型、核心诉求及常见堵点，沉淀<b>场景化营销话术与客户画像</b>，支撑团队提升产品差异化表达。</p>" +
        "<h4>核心成果</h4><ul><li>将用户需求与产品功能进行匹配，独立开发多个潜在商机</li><li>凭借轮岗期间综合表现获得<b>管培生 offer</b></li></ul>",
      imgs: ["assets/img/netease-1.jpg", "assets/img/netease-2.jpg"]
    },
    "jiangsu-culture": {
      tag: "EXPERIENCE · STOP 02-C",
      title: "江苏省文化和旅游厅 · 省数字文化和智慧旅游发展中心",
      sub: "新媒体运营 · 2025.07 - 2025.10 · 南京",
      body:
        "<h4>内容运营</h4><p>负责<b>&ldquo;水韵江苏&rdquo;公众号及小红书</b>内容编辑与运营，累计创作 <b>80+ 篇</b>原创内容。</p>" +
        "<h4>专题策划</h4><p>参与第七届大运河文化旅游博览会的活动传播与内容策划，展览当日独立完成公众号宣传稿的策划、撰写与发布，围绕展览路线、打卡机位及福利点位提供参观指引，单篇浏览量 <b>9000+</b>。</p>" +
        "<h4>视觉设计</h4><p>结合数字文旅中心 AI 形象，使用<b>即梦</b>等 AI 工具生成公众号创意图片素材；并将 H5 交互式信息网页融入公众号设计，增强内容趣味性和可读性。</p>" +
        "<h4>核心成果</h4><ul><li>参与策划的&ldquo;水韵江苏 风雅德比&rdquo;苏超系列推文总阅读量超 <b>10 万+</b></li></ul>",
      imgs: ["assets/img/jiangsu-culture-1.jpg", "assets/img/jiangsu-culture-2.jpg", "assets/img/jiangsu-culture-3.jpg", "assets/img/jiangsu-culture-4.jpg"]
    },
    jsbc: {
      tag: "EXPERIENCE · STOP 02-D",
      title: "江苏广播电视总台",
      sub: "生活类访谈节目 · 实习编导 · 2024.01 - 2024.02 · 南京",
      body:
       "<h4>前期策划</h4><p>参与选题提案的汇总、研讨与筛选，协助完成<b>台本撰写、修改校对及流程编排串联</b>。</p>" +
       "<h4>现场执行</h4><p>参与协助外景拍摄、跟进现场录制进程，独立开展节目嘉宾采访。</p>" +
       "<h4>核心成果</h4><ul><li>所在节目于&ldquo;TV 地标（2024）&rdquo;荣获<b>省级地面频道年度优秀节目</b></li></ul>",
      imgs: ["assets/img/jsbc-show.jpg"]
   },

   /* ----- competencies ----- */
    /* ----- competencies ----- */
    "comp-insight": {
      tag: "COMPETENCY · INSIGHT",
      title: "数据洞察与复盘",
      sub: "Python / SPSS · 计算传播 + 项目复盘",
      body:
        "<h3>一、计算传播与研究洞察</h3>" +
        "<h4>《书籍中的女性主义：女性主义指南》</h4>" +
        "<p><b>切入点：</b>以主流女性主义读本为入口，运用计算传播方法。</p>" +
        "<p><b>研究目的：</b>系统梳理女性主义的定义、分期与特点，让公众了解真正的女性主义，纠偏目前社交媒体网络污名化女性主义的行为。</p>" +
        "<h4>《旅游类短视频的叙事策略与受众反馈研究》（毕业论文）</h4>" +
        "<p><b>切入点：</b>以《只有红楼梦·戏剧幻城》相关 <b>25 个热门短视频</b>为样本，结合案例分析与内容分析。</p>" +
        "<p><b>核心结论：</b></p>" +
        "<ul><li>短视频通过&ldquo;故事化引入&rdquo;&ldquo;情感化表达&rdquo;&ldquo;角色转换&rdquo;构建线上&ldquo;在场&rdquo;体验</li><li>受众反馈整体积极，并表现出不同程度的潜在旅游意愿</li><li>针对&ldquo;过度造梦&rdquo;&ldquo;内容同质化&rdquo;等问题，提出坚持真实性、围绕文化 IP 在地化表达、以参与式传播提升意愿</li></ul>" +
        "<h4>研究方法</h4>" +
        "<ul><li><b>文本挖掘：</b>Python 词频与情感分析</li><li><b>统计分析：</b>SPSS 统计与交叉验证</li><li><b>可视化呈现：</b>信息图与研究报告</li></ul>" +
        "<h3>二、社媒 Campaign 与项目复盘</h3>" +
        "<p>罗德公关实习期间，围绕<b>酩悦香槟、KFC 等品牌 Campaign</b>，建立<b>&ldquo;数据对比—结构拆解—策略沉淀&rdquo;</b>的复盘闭环。</p>" +
        "<h4>复盘动作</h4>" +
        "<ul><li>横向对比 Campaign 各阶段传播数据，定位关键波动节点</li><li>拆解爆款笔记的选题、封面与互动结构，提炼可复制要素</li><li>沉淀内容策略，形成后续选题与投放参考</li></ul>" +
        "<h4>核心交付</h4>" +
        "<ul><li>竞品传播动态监测与 UGC 优质作品归档</li><li>KOL 素材整理，与设计组高效对接内容需求</li><li>周/月/季度报表稳定交付</li></ul>" +
        "<h3>三、佐证图表与素材展示</h3>" +
        "<p>以下图片为上述研究与复盘中使用的信息图、分析图表及过程素材，点击可放大查看。</p>",
      imgs: [
        { src: "assets/img/data-feminism-1.jpg", caption: "女性主义指南研究信息图" },
        { src: "assets/img/data-feminism-2.jpg", caption: "文本挖掘与词频分析" },
        { src: "assets/img/data-feminism-3.jpg", caption: "情感分析与统计可视化" },
        { src: "assets/img/thesis-1.jpg", caption: "毕业论文研究结果与分析" },
        { src: "assets/img/thesis-2.jpg", caption: "短视频叙事策略分析" },
        { src: "assets/img/kfc-review-1.jpg", caption: "罗德项目数据复盘总览" },
        { src: "assets/img/kfc-review-2.jpg", caption: "窗口数据统计分析" },
        { src: "assets/img/kfc-review-3.jpg", caption: "周/月报数据追踪" }
      ]
    },
    "comp-content": {
      tag: "COMPETENCY · CONTENT",
      title: "内容与视觉策划",
      sub: "专题策划 · 信息长图 · 公众号视觉",
      body:
        "<h3>一、核心实战与策划能力</h3>" +
        "<p><b>背景与产出：</b>2025.07 - 2025.10 任职于江苏省数字文化和智慧旅游发展中心，担任新媒体运营实习生，参与微信公众号内容的策划、撰写、排版与图文发布，累计编辑内容 <b>80+ 篇</b>。</p>" +
        "<h4>代表性案例：苏超半决赛一周三赛，一篇推文串联六座城市</h4>" +
        "<p>面对一周内三场半决赛、需在极短时间内用一篇推文呈现六座城市的高密度传播任务，核心约束包括：</p>" +
        "<ul><li><b>时间紧、审核链路长：</b>内容需经过多层审核，任何一环节延误都会影响上线</li><li><b>无既有模板可复用：</b>过往选题已消耗大量常见创意，缺少可直接参照的案例</li><li><b>信息密度高且准确性要求高：</b>六城文旅信息量大，但文章篇幅不能过长，且图文必须准确</li></ul>" +
        "<h4>策划与执行动作</h4>" +
        "<ul><li><b>审核与排期压力 → 节点倒排：</b>倒推内容审核、设计排期与上线时间，优先推进耗时最长的正文，为后续修改预留缓冲</li><li><b>资料搜集与协作效率 → AI 辅助 + 前置沟通：</b>借助 AI 工具辅助资料搜集，提前与设计老师锁定排期，减少返工</li><li><b>长文信息过载 → 意象串联 + H5 减负：</b>以传统文化意象串联六座城市，降低阅读门槛；引入 H5 互动，将部分信息以可视化方式呈现，减少长篇文字负担</li></ul>" +
        "<h4>能力沉淀</h4>" +
        "<p>这一案例集中体现了在<strong>强时间约束、长审核链路和高信息密度</strong>下的内容项目管理能力：从需求拆解、节点把控到跨角色协作，始终围绕<strong>传播效率与阅读体验</strong>优化内容结构。也让我确认，自己更擅长面向明确用户目标与商业传播场景的内容策划，而非单纯的稿件撰写与排版。</p>" +
        "<h3>二、视觉与信息转译案例</h3>" +
        "<h4>《中国彩礼》信息长图</h4>" +
        "<p>以文字 + 数字可视化的信息长图形式，呈现&ldquo;中国彩礼&rdquo;的发展演变、社会争议与多元思考。重点在于<strong>将复杂议题与数据转译为清晰的视觉语言</strong>，降低受众理解门槛，并引发对现象背后社会意义的讨论。</p>" +
        "<h3>三、作品图片展示</h3>" +
        "<p>以下图片对应上述苏超策划内容与《中国彩礼》信息长图，点击可放大查看。</p>",
      imgs: [
        { src: "assets/img/suchao-1.jpg", caption: "苏超多城联动推文" },
        { src: "assets/img/suchao-3.jpg", caption: "苏超系列 H5 互动页面" },
        { src: "assets/img/suchao-4.jpg", caption: "苏超系列 H5 互动页面" },
        { src: "assets/img/design-brideprice.jpg", caption: "《中国彩礼》信息长图" }
      ]
    },
    "comp-media": {
      tag: "COMPETENCY · MEDIA",
      title: "交互与视频制作",
      sub: "H5 交互 · 短视频 · 微短剧",
      body:
        "<div class='project-block'>" +
        "<div class='project-header'><h4>H5 交互设计</h4><span class='badge'>蓝桥杯视觉艺术设计赛 江苏省二等奖</span></div>" +
        "<h5>《大河之变·堤坝上的安澜誓言》</h5>" +
        "<p>从<b>「长河纪年、智驭黄龙、精神奔涌」</b>三个篇章、时空两个维度，展开黄河治理的演变、方法与精神。</p>" +
        "<div class='project-gallery'>" +
        "<figure class='modal-figure'><img src='assets/img/h5-yellowriver-1.jpg' alt='H5《大河之变》页面' loading='lazy'><figcaption>H5《大河之变》页面</figcaption></figure>" +
        "<figure class='modal-figure'><img src='assets/img/h5-yellowriver-2.jpg' alt='H5《大河之变》交互结构' loading='lazy'><figcaption>H5《大河之变》交互结构</figcaption></figure>" +
        "</div>" +
        "</div>" +
        "<div class='project-block'>" +
        "<div class='project-header'><h4>微短剧</h4><span class='badge'>2025 首届上海国际大学生微短剧大赛 省级金奖</span></div>" +
        "<h5>《见信如晤》</h5>" +
        "<p>担任组长，统筹并兼任<b>编剧、导演、摄像与剪辑</b>，跟进纪念抗日战争胜利 80 周年主题微短剧的全流程制作。</p>" +
        "<div class='project-gallery'>" +
        "<figure class='modal-figure'><img src='assets/img/drama-cover.jpg' alt='《见信如晤》海报' loading='lazy'><figcaption>《见信如晤》海报</figcaption></figure>" +
        "<figure class='modal-figure'><img src='assets/img/drama-award.jpg' alt='《见信如晤》获奖证书' loading='lazy'><figcaption>《见信如晤》获奖证书</figcaption></figure>" +
        "<figure class='modal-figure'><img src='assets/img/drama-ceremony.jpg' alt='《见信如晤》活动现场' loading='lazy'><figcaption>《见信如晤》活动现场</figcaption></figure>" +
        "<figure class='modal-figure'><img src='assets/img/drama-channel.jpg' alt='《见信如晤》宣传物料' loading='lazy'><figcaption>《见信如晤》宣传物料</figcaption></figure>" +
        "</div>" +
        "</div>" +
        "<div class='project-block'>" +
        "<div class='project-header'><h4>更多实践</h4></div>" +
        "<p>校级抖音账号发布运营，以及个人小红书账号（影视综二创居多）的内容运营。通过封面设计、标题节奏与选题策略提升点击与互动。</p>" +
        "<div class='project-gallery'>" +
        "<figure class='modal-figure'><img src='assets/img/xhs-home.jpg' alt='个人小红书主页' loading='lazy'><figcaption>个人小红书主页</figcaption></figure>" +
        "<figure class='modal-figure'><img src='assets/img/小红书作品_20260918223724_216_108.jpg' alt='小红书影视综二创封面' loading='lazy'><figcaption>小红书影视综二创封面</figcaption></figure>" +
        "<figure class='modal-figure'><img src='assets/img/小红书作品_20260918223503_213_108.jpg' alt='小红书影视综二创封面' loading='lazy'><figcaption>小红书影视综二创封面</figcaption></figure>" +
        "<figure class='modal-figure'><img src='assets/img/xhs-work-3.jpg' alt='小红书影视综二创封面' loading='lazy'><figcaption>小红书影视综二创封面</figcaption></figure>" +
        "</div>" +
        "</div>",
      imgs: []
    },
    "comp-execution": {
      tag: "COMPETENCY · EXECUTION",
      title: "传播与活动落地",
      sub: "活动策划 · 采访写作 · 项目落地",
      body:
        "<h3>一、活动统筹与宣发落地</h3>" +
        "<div class='role-line'><span class='role-period'>2022.09–2024.09</span><span class='role-title'>院学生会团总支志愿项目部副部长 / 院红十字会负责人</span></div>" +
        "<ul>" +
        "<li><b>线下活动与团队统筹：</b>累计策划组织同伴知识、常规急救培训等<b>志愿服务及各类比赛 50+ 场</b>，覆盖从需求策划、人员分工、跨部门与志愿者团队管理到现场落地执行的<b>全流程统筹</b>。</li>" +
        "<li><b>线上宣发与数据反馈：</b>负责<b>校级抖音账号内容发布与活动宣发</b>，并统计分析比赛数据，以数据反馈优化后续活动传播与运营动作。</li>" +
        "</ul>" +
        "<h3>二、采编调研与内容产出</h3>" +
        "<p>多次独立完成采访，并负责新闻报道与街采账号运营报告的撰写，能将调研发现转译为清晰、可传播的内容。</p>" +
        "<ul>" +
        "<li>《平台化视域下新黄色新闻的生成逻辑与调适策略研究》（大创项目），荣获<b>校级结项</b></li>" +
        "<li>《&ldquo;以商养善&rdquo;：一次自救式的创新》（新闻报道）</li>" +
        "<li>《街头巷尾 采声拾影：街采账号运营报告》</li>" +
        "</ul>",
      imgs: [
        { src: "assets/img/reporting-1.jpg", caption: "《“以商养善”》图文展示 · 1" },
        { src: "assets/img/reporting-2.jpg", caption: "《“以商养善”》图文展示 · 2" },
        { src: "assets/img/reporting-3.jpg", caption: "《“以商养善”》图文展示 · 3" }
      ]
    },

    /* ----- skills ----- */
    "skill-visual": {
      tag: "SKILL · VISUAL & VIDEO",
      title: "图像与视频处理",
      sub: "Photoshop / Premiere Pro / 秀米 / 剪映 / Canva",
      body:
        "<p>从拍摄到剪辑，从策划到平面，都能上手。覆盖<b>海报与信息图设计、公众号排版、短视频剪辑、宣传片后期</b>等完整链路。</p>" +
        "<h4>应用场景</h4><ul><li>品牌 Campaign 视觉素材与社媒封面</li><li>公众号推文排版（秀米）与信息长图</li><li>微短剧与抖音/小红书视频的剪辑包装</li></ul>",
      imgs: ["assets/img/xhs-work-1.jpg", "assets/img/xhs-work-2.jpg", "assets/img/xhs-work-3.jpg", "assets/img/moet-gzh-2.jpg"]
    },
    "skill-data": {
      tag: "SKILL · DATA",
      title: "数据挖掘与分析",
      sub: "Python / SPSS / Gephi / Excel",
      body:
        "<p>以计算传播方法做文本挖掘与统计分析：词频与情感分析、共现网络可视化、舆情数据整理，让内容策略<b>有据可依</b>。</p>" +
        "<h4>应用场景</h4><ul><li>女性主义读本的计算传播研究</li><li>社媒监测报表与传播数据复盘</li><li>Gephi 社会网络关系可视化</li></ul>",
      imgs: ["assets/img/data-feminism-2.jpg", "assets/img/data-feminism-3.jpg", "assets/img/thesis-2.jpg"]
    },
    "skill-ai": {
      tag: "SKILL · AI",
      title: "AI 应用与 Vibe Coding 实践",
      sub: "LLM / AI 创作工具 / Vibe Coding / RedKown",
      body:
        "<h3>LLM 与 AI 工具</h3>" +
        "<p>熟练使用 <b>Kimi、ChatGPT、DeepSeek</b> 等 LLM，以及 <b>即梦</b> 等 AI 创作工具，开展内容策划、素材生成、信息梳理与效率提效；<br>并尝试通过 <b>Vibe Coding</b> 将想法快速开发为可用的网页工具。</p>" +
        "<h3>核心项目：RedKown</h3>" +
        "<p><b>面向品牌小红书 UGC 运营的前端内测工具。</b></p>" +
        "<h4>解决痛点</h4>" +
        "<p>品牌在小红书做 UGC 运营时，优质用户自发内容难以及时搜集，也难以快速判断哪些帖子值得回应、如何回应。</p>" +
        "<h4>核心流程</h4>" +
        "<ul>" +
        "<li><b>监测筛选：</b>设置监测条件，由 Agent 筛选相关笔记、区分来源、提取核心观点与情感倾向，并推荐优先回应帖子。</li>" +
        "<li><b>回复打磨：</b>结合内容分析与推荐依据，使用接入千问 API 的 AI 回复助手打磨官号话术。</li>" +
        "<li><b>审核互动：</b>运营人员审核后一键跳转原帖互动。</li>" +
        "</ul>" +
        "<h4>产品亮点与现状</h4>" +
        "<p>优势在于把<b>“内容筛选—观点分析—优先级判断—官号回复”</b>串成闭环，并保留可查看的判断依据。Demo 以肯德基场景演示，因属内测网址以录屏操作呈现；目前仍为前端内测版本，UI 层级与移动端体验有待进一步优化。</p>" +
        "<p>核心收获是将 AI 融入具体工作流，以辅助决策与行动。</p>" +
        "<p><a class='project-link' href='https://pan.quark.cn/s/5a6d381d1019' target='_blank' rel='noopener noreferrer'>查看 RedKown 录屏演示 &rarr;</a></p>",
      imgs: []
    }
  };

  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lastOpener = null;

  function openModal(key, opener) {
    var d = MODALS[key];
    if (!d) return;
    lastOpener = opener || null;
    mTag.textContent = d.tag;
    mTitle.textContent = d.title;
    mSub.textContent = d.sub;
    mBody.innerHTML = d.body;
    mBody.querySelectorAll("img").forEach(function (im) {
      im.addEventListener("click", function () {
        lightboxImg.src = im.src;
        lightbox.classList.add("open");
      });
    });
    mGallery.innerHTML = "";
    d.imgs.forEach(function (item) {
      var src = typeof item === "string" ? item : item.src;
      var caption = typeof item === "object" && item.caption ? item.caption : "";
      var figure = document.createElement("figure");
      figure.className = "modal-figure";
      var im = document.createElement("img");
      im.src = src;
      im.alt = caption || d.title;
      im.loading = "lazy";
      im.addEventListener("click", function () {
        lightboxImg.src = src;
        lightbox.classList.add("open");
      });
      figure.appendChild(im);
      if (caption) {
        var figcaption = document.createElement("figcaption");
        figcaption.textContent = caption;
        figure.appendChild(figcaption);
      }
      mGallery.appendChild(figure);
    });
    mGallery.style.display = d.imgs.length ? "" : "none";
    document.getElementById("modal-box").scrollTop = 0;
    modal.classList.add("open");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { modal.classList.add("show"); });
    });
    document.body.style.overflow = "hidden";
    document.getElementById("modal-close").focus();
  }
  function closeModal() {
    modal.classList.remove("show");
    setTimeout(function () {
      modal.classList.remove("open");
      document.body.style.overflow = "";
      if (lastOpener) { lastOpener.focus(); lastOpener = null; }
    }, 320);
  }

  document.querySelectorAll("[data-modal]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.stopPropagation();
      openModal(el.dataset.modal, el);
    });
  });
  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("modal-mask").addEventListener("click", closeModal);
  lightbox.addEventListener("click", function () { lightbox.classList.remove("open"); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (lightbox.classList.contains("open")) { lightbox.classList.remove("open"); return; }
    if (modal.classList.contains("open")) closeModal();
  });

  /* ---------- copy email + toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }
  document.getElementById("copy-email").addEventListener("click", function () {
    var email = "1578104077@qq.com";
    function done() { showToast("邮箱已复制 · Email copied"); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(done, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = email;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); }
      catch (e) { showToast(email); }
      document.body.removeChild(ta);
    }
  });
})();
