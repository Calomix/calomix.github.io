(() => {
  const copy = {
    workTitle: ["Camilo Pardo — Résumé","Camilo Pardo — 个人简历"],
    mainNav: ["Main menu","主导航"],
    navHome: ["Back to start","返回首页"],
    language: ["Language","语言"],
    navProfile: ["Profile","简介"],
    navProjects: ["Projects","项目"],
    navSocials: ["Socials","社交"],
    navContact: ["Contact","联系"],
    start: ["Start","开始"],
    hello: ["Hello","你好"],
    explore: ["Explore","向下探索"],
    motionLabel: ["Background motion","背景随手机倾斜移动"],
    motionControl: ["Motion","动态背景"],
    motionDenied: ["The browser didn’t allow motion access.","浏览器未允许访问运动传感器。"],
    portrait: ["Portrait of Camilo Pardo","Camilo Pardo 的肖像"],
    profileLabel: ["Professional profile","职业简介"],
    profileSummary: ["I’m a full-stack developer and product engineer with over three years of production experience. I own the commercial management system at The Derby.","我是一名全栈开发工程师和产品工程师，拥有三年以上的生产环境开发经验，目前负责 The Derby 的商业管理系统。"],
    moreInfo: ["More Info","更多信息"],
    projectsTitle: ["Code and projects","代码与项目"],
    projectRail: ["Project previews","项目预览"],
    projectPrevious: ["Previous project","上一个项目"],
    projectNext: ["Next project","下一个项目"],
    projectPause: ["Pause rotation","暂停轮播"],
    projectResume: ["Resume rotation","继续轮播"],
    projectImageNext: ["Next image","下一张图片"],
    dateProject: ["An invitation app that helps you pick and share a plan.","一款邀请应用，帮你挑选并分享约会计划。"],
    dateInviteAlt: ["Invitation screen in ¿Salimos?","¿Salimos? 的邀请页面"],
    datePlanAlt: ["Food selection screen in ¿Salimos?","¿Salimos? 中选择餐饮的页面"],
    eclipseProject: ["This personal site has a mouse-responsive landing page and is available in three languages.","这个个人网站的首页会响应鼠标操作，并支持三种语言。"],
    eclipseProjectAlt: ["Calomix home screen with a red eclipse against a star field","Calomix 首页：星空中的红色日食"],
    eclipseProfileAlt: ["Professional profile section with Camilo’s portrait","含 Camilo 肖像的职业简介页面"],
    jmpyProject: ["A platform for publishing events, managing registrations, and booking rooms at Casa JM.","用于发布活动、管理报名和预订 Casa JM 场地的平台。"],
    jmpyCoverAlt: ["JM Paraguay homepage with an aerial view of Schoenstatt","JM Paraguay 首页，背景为 Schoenstatt 的航拍画面"],
    jmpyRegistrationAlt: ["First screen of the JM Paraguay account registration","JM Paraguay 账号注册的第一步"],
    zimaProject: ["A Windows voice assistant. Say “Zima” to open apps, search the web, or set reminders.","适用于 Windows 的语音助手。说出“Zima”即可唤醒它，打开应用、搜索网页或设置提醒。"],
    agentaProject: ["A WhatsApp customer support system in development that automates replies and hands conversations over to a person when needed.","一套正在开发的 WhatsApp 客服系统，可自动回复消息，并在需要时转接人工客服。"],
    misionerosProject: ["A web app for managing missionary registrations, teams, attendance, and scores, with filters and reports.","一款管理传教志愿者报名、分组、出勤和积分的网页应用，提供筛选与报表功能。"],
    misionerosDashboardAlt: ["Misioneros dashboard with sample figures and rankings","Misioneros 仪表盘，显示示例统计和排名"],
    misionerosListAlt: ["Misioneros roster with filters and fictional records","Misioneros 名单，显示筛选选项和虚构记录"],
    projectSite: ["Visit site","访问网站"],
    projectLandingRepo: ["Homepage GitHub","首页的 GitHub 仓库"],
    socialsTitle: ["Get to know me","认识我"],
    contactTitle: ["Get in touch","联系我"],
    contactIntro: ["Have a project in mind or just want to talk? Drop me a line and let’s see how we can work together.","有项目想法，或者只是想聊聊？欢迎联系我，一起看看有什么合作机会。"],
    footerRights: ["© 2026 Calomix. All rights reserved.","© 2026 Calomix。保留所有权利。"],
    email: ["Email","电子邮件"],
    back: ["Back to Calomix","返回 Calomix"],
    workRole: ["Full-stack developer and product engineer","全栈开发工程师与产品工程师"],
    workSummary: ["I have over three years of experience shipping production software. At The Derby S.R.L., I own a commercial management system that around 51 people use daily. I work across the frontend, backend, APIs, databases, and servers, and handle deployment, on-site implementation, and client support.","我拥有三年以上的软件生产环境开发经验。在 The Derby S.R.L.，我负责一套每天约有 51 人使用的商业管理系统。我的工作涵盖前端、后端、API、数据库和服务器，以及部署、客户现场实施与技术支持。"],
    workContact: ["Professional contact","工作联系"],
    experience: ["Professional experience","工作经历"],
    jobCurrent: ["Full-stack developer and product engineer · Research and Innovation","全栈开发工程师与产品工程师 · 研究与创新"],
    jobCurrentDates: ["July 2025 – present","2025 年 7 月至今"],
    jobCurrentA: ["Own the architecture, development, code review, and production deployments of the commercial management system.","负责商业管理系统的架构、开发、代码审查及生产部署。"],
    jobCurrentB: ["Implemented the system and provided support on site. Helped close more than 10 sales and built AI-assisted prototypes for Research and Innovation.","负责客户现场实施和技术支持，参与促成十余笔销售，并在研究与创新部门使用 AI 辅助开发原型。"],
    jobJunior: ["Junior developer and customer support","初级开发工程师与客户支持"],
    jobJuniorDates: ["February 2023 – June 2025","2023 年 2 月至 2025 年 6 月"],
    jobJuniorA: ["Shipped improvements to a system used by more than 50 companies and supported more than 300 users alongside Customer Service.","为 50 多家企业使用的系统发布功能改进，并与客户服务团队一起为 300 多位用户提供支持。"],
    jobJuniorB: ["Built Android apps and web services in Delphi and managed SQL databases.","开发 Android 应用，使用 Delphi 构建 Web 服务，并管理 SQL 数据库。"],
    jobSupport: ["Customer service and technical support","客户服务与技术支持"],
    jobSupportDates: ["March 2022 – July 2023","2022 年 3 月至 2023 年 7 月"],
    jobSupportA: ["Trained users on Aliado Móvil and provided technical support for networking, virtualization, CCBoot, and Windows and Linux systems.","为用户提供 Aliado Móvil 培训，以及网络、虚拟化、CCBoot、Windows 和 Linux 系统的技术支持。"],
    skills: ["Technical skills","技术能力"],
    skillsWeb: ["REST APIs, web services, SQL databases, Android, and full-stack web development","REST API、Web 服务、SQL 数据库、Android 和全栈 Web 开发"],
    skillsInfra: ["Production deployment, Linux, Windows, networking, virtualization, and Git","生产部署、Linux、Windows、网络、虚拟化和 Git"],
    skillsAI: ["AI-assisted development and prototyping","AI 辅助开发与原型设计"],
    education: ["Education","教育背景"],
    educationUcsa: ["Computer Engineering, Universidad del Cono Sur de las Américas (2024 – present)","计算机工程，Universidad del Cono Sur de las Américas（2024 年至今）"],
    educationUca: ["Computer Engineering, Universidad Católica (2021–2023)","计算机工程，Universidad Católica（2021–2023 年）"],
    educationSchool: ["High school diploma in Basic Sciences, Colegio Campoalto","基础科学方向高中毕业，Colegio Campoalto"],
    languages: ["Languages","语言能力"],
    languagesList: ["Native Spanish, C2 English (Oxford TCC), intermediate Portuguese, basic Guarani, and currently learning Mandarin Chinese.","西班牙语为母语，英语 C2（Oxford TCC），葡萄牙语中级，瓜拉尼语基础，正在学习普通话。"],
    achievements: ["Achievements and activities","成就与活动"],
    achievementRobotics: ["Paraguayan national robotics team. Competed at four VEX World Championships and earned the 2018 Judges Award.","巴拉圭机器人国家队成员，四次参加 VEX 世界锦标赛，2018 年获评审奖。"],
    achievementMath: ["Finalist in Paraguay’s National Mathematics Olympiad in 2018 and 2019.","2018 年和 2019 年入围巴拉圭全国数学奥林匹克竞赛决赛。"],
    achievementSwim: ["Federated swimmer on Paraguay’s national team from 2017 to 2021.","2017 至 2021 年为巴拉圭国家游泳队注册运动员。"]
  };

  const root = document.documentElement;
  const locales = { es: "ES", en: "EN", "zh-Hans": "中文" };
  const storageKey = "calomix-language";
  const isLocale = value => Object.hasOwn(locales, value);
  const currentUrl = new URL(window.location.href);
  const requested = currentUrl.searchParams.get("lang");
  let saved;

  try {
    saved = window.localStorage.getItem(storageKey);
  } catch {
    // The query parameter still carries the choice between local previews.
  }

  const targets = [
    ...Array.from(document.querySelectorAll("[data-i18n]"), el => ({
      key: el.dataset.i18n,
      original: el.textContent,
      set: text => { el.textContent = text; }
    })),
    ...["label", "alt"].flatMap(kind => {
      const attr = kind === "label" ? "aria-label" : "alt";
      return Array.from(document.querySelectorAll(`[data-i18n-${kind}]`), el => ({
        key: el.getAttribute(`data-i18n-${kind}`),
        original: el.getAttribute(attr),
        set: text => el.setAttribute(attr, text)
      }));
    }),
    { key: root.dataset.i18nTitle, original: document.title, set: text => { document.title = text; } }
  ];
  const choices = document.querySelectorAll("[data-lang]");
  const indicators = document.querySelectorAll("[data-language-code]");
  const links = Array.from(document.querySelectorAll("[data-carry-language]"), link => ({
    link,
    route: currentUrl.protocol === "file:" ? link.getAttribute("href") : link.dataset.route || link.getAttribute("href")
  }));

  function applyLanguage(lang) {
    root.lang = lang;
    const index = lang === "en" ? 0 : lang === "zh-Hans" ? 1 : -1;
    targets.forEach(({ key, original, set }) => set(copy[key]?.[index] ?? original));
    choices.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.lang === lang)));
    indicators.forEach(indicator => { indicator.textContent = locales[lang]; });
    links.forEach(({ link, route }) => {
      const url = new URL(route, currentUrl);
      if (lang !== "es") url.searchParams.set("lang", lang);
      link.href = url.href;
    });

    try {
      window.localStorage.setItem(storageKey, lang);
    } catch {
      // Some browsers restrict storage for file URLs.
    }
  }

  choices.forEach(button => {
    button.addEventListener("click", () => {
      const lang = button.dataset.lang;
      if (!isLocale(lang)) return;
      applyLanguage(lang);
      const picker = button.closest("[data-language-picker]");
      picker.open = false;
      picker.querySelector("summary").focus();

      if (currentUrl.protocol !== "file:") {
        const url = new URL(window.location.href);
        url.searchParams.set("lang", lang);
        window.history.replaceState(window.history.state, "", url);
      }
    });
  });

  document.querySelectorAll("[data-language-picker]").forEach(picker => {
    picker.addEventListener("keydown", event => {
      if (event.key !== "Escape" || !picker.open) return;
      event.stopPropagation();
      picker.open = false;
      picker.querySelector("summary").focus();
    });

    document.addEventListener("pointerdown", event => {
      if (!picker.contains(event.target)) picker.open = false;
    });
  });

  applyLanguage(isLocale(requested) ? requested : isLocale(saved) ? saved : "es");
})();
