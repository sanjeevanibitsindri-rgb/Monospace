const STORAGE_KEYS = {
  view: "edulearn-view",
  theme: "edulearn-theme",
  progress: "edulearn-progress",
  enrolled: "edulearn-enrolled",
  search: "edulearn-search",
  userName: "edulearn-user-name"
};

const state = {
  view: localStorage.getItem(STORAGE_KEYS.view) || "dashboard",
  theme: localStorage.getItem(STORAGE_KEYS.theme) || "light",
  search: localStorage.getItem(STORAGE_KEYS.search) || "",
  showAllCourses: false,
  notificationsUnread: true,
  progressPercent: Number(localStorage.getItem(STORAGE_KEYS.progress) || "65"),
  enrolled: new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.enrolled) || "[]")),
  userName: localStorage.getItem(STORAGE_KEYS.userName) || "Alex",
  nextPath: "Advanced UX Research Methods",
  lessonChapter: "Chapter 4: Qualitative Data Synthesis",
  courses: [],
  achievements: [],
  practiceTests: []
};

function byId(id) {
  return document.getElementById(id);
}

function saveState() {
  localStorage.setItem(STORAGE_KEYS.view, state.view);
  localStorage.setItem(STORAGE_KEYS.theme, state.theme);
  localStorage.setItem(STORAGE_KEYS.progress, String(state.progressPercent));
  localStorage.setItem(STORAGE_KEYS.enrolled, JSON.stringify([...state.enrolled]));
  localStorage.setItem(STORAGE_KEYS.search, state.search);
  localStorage.setItem(STORAGE_KEYS.userName, state.userName);
}

function toast(message) {
  const el = byId("toast");
  el.textContent = message;
  el.classList.remove("opacity-0", "translate-y-3", "pointer-events-none");
  el.classList.add("opacity-100", "translate-y-0");
  clearTimeout(toast.tid);
  toast.tid = setTimeout(() => {
    el.classList.add("opacity-0", "translate-y-3", "pointer-events-none");
    el.classList.remove("opacity-100", "translate-y-0");
  }, 1800);
}

function openModal(title, text) {
  byId("modalTitle").textContent = title;
  byId("modalText").textContent = text;
  byId("modal").classList.remove("hidden");
  byId("modal").classList.add("flex");
}

function closeModal() {
  byId("modal").classList.add("hidden");
  byId("modal").classList.remove("flex");
}

function setTheme(theme) {
  state.theme = theme;
  const dark = theme === "dark";
  document.documentElement.classList.toggle("dark", dark);
  byId("themeIcon").textContent = dark ? "light_mode" : "dark_mode";
}

function syncSearchInputs(value) {
  byId("searchInput").value = value;
  const mobileInput = byId("mobileSearchInput");
  if (mobileInput) mobileInput.value = value;
}

function getFilteredCourses(limitForDashboard = true) {
  const query = state.search.trim().toLowerCase();
  const filtered = state.courses.filter((course) => {
    const text = `${course.title} ${course.instructor} ${course.tag}`.toLowerCase();
    return text.includes(query);
  });
  if (!limitForDashboard) return filtered;
  return state.showAllCourses ? filtered : filtered.slice(0, 3);
}

function progressColor(progress) {
  if (progress >= 75) return "bg-tertiary-container";
  if (progress >= 50) return "bg-secondary";
  return "bg-primary";
}

function courseCard(course, enrolledView = false) {
  const isEnrolled = state.enrolled.has(course.id);
  const enrollText = isEnrolled ? (enrolledView ? "Remove" : "Enrolled") : "Enroll";
  return `
    <article class="group flex flex-col overflow-hidden rounded-xl border border-surface-variant bg-surface-container-lowest shadow-1 transition hover:-translate-y-1 hover:shadow-2">
      <div class="relative h-44 overflow-hidden">
        <img src="${course.image}" alt="${course.title}" class="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span class="absolute right-3 top-3 rounded-full bg-surface px-2 py-1 text-xs font-semibold text-primary">${course.tag}</span>
      </div>
      <div class="flex flex-1 flex-col gap-3 p-5">
        <h4 class="line-clamp-2 text-xl font-display font-semibold">${course.title}</h4>
        <p class="text-sm text-on-surface-variant">Instructor: ${course.instructor}</p>
        <div class="mt-auto space-y-1">
          <div class="flex justify-between text-xs">
            <span>Module ${course.module}</span>
            <span class="font-semibold">${course.progress}%</span>
          </div>
          <div class="h-2.5 overflow-hidden rounded-full bg-surface-container-high">
            <div class="h-full ${progressColor(course.progress)}" style="width:${course.progress}%"></div>
          </div>
        </div>
        <div class="flex gap-2 pt-1">
          <button data-resume="${course.id}" class="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary hover:opacity-90">Resume</button>
          <button data-enroll="${course.id}" class="rounded-lg border border-surface-variant px-3 py-2 text-xs font-semibold ${isEnrolled ? "text-secondary" : ""}">
            ${enrollText}
          </button>
        </div>
      </div>
    </article>
  `;
}

function practiceCard(test) {
  return `
    <article class="rounded-xl border border-surface-variant bg-surface-container-lowest p-5 shadow-1">
      <div class="inline-flex items-center gap-2 rounded-full bg-primary-fixed-dim/20 px-3 py-1 text-primary">
        <span class="material-symbols-outlined text-base">${test.icon || "timer"}</span>
        <span class="text-xs font-semibold">${test.track}</span>
      </div>
      <h4 class="mt-3 text-lg font-display font-semibold">${test.title}</h4>
      <p class="mt-2 text-sm text-on-surface-variant">${test.duration} mins • <span class="${test.difficultyColor || "text-secondary"}">${test.difficulty}</span></p>
      <button data-practice="${test.id}" class="mt-4 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary">Start Test</button>
    </article>
  `;
}

function renderStats() {
  const hoursSpent = Math.round((state.progressPercent * 0.62 + 5) * 10) / 10;
  const enrolledCount = [...state.enrolled].length;
  byId("statsGrid").innerHTML = `
    <button data-stat-action="achievements" class="col-span-2 rounded-lg bg-secondary/10 p-3 text-center transition hover:bg-secondary/20">
      <div class="text-3xl font-bold text-secondary">5 Day Streak</div>
      <div class="text-xs text-on-surface-variant">Consistency unlocked</div>
    </button>
    <button data-stat-action="courses" class="rounded-lg bg-surface-container-low p-3 text-center transition hover:bg-surface-container">
      <div class="text-2xl font-bold text-primary">${hoursSpent}h</div>
      <div class="text-xs text-on-surface-variant">Time Spent</div>
    </button>
    <button data-stat-action="courses" class="rounded-lg bg-surface-container-low p-3 text-center transition hover:bg-surface-container">
      <div class="text-2xl font-bold text-primary">${enrolledCount}</div>
      <div class="text-xs text-on-surface-variant">Enrolled</div>
    </button>
    <button data-stat-action="practice" class="col-span-2 rounded-lg bg-surface-container-low p-3 text-center transition hover:bg-surface-container">
      <div class="text-2xl font-bold text-secondary">${state.progressPercent}%</div>
      <div class="text-xs text-on-surface-variant">Weekly Goal</div>
    </button>
  `;
}

function renderCourses() {
  const data = getFilteredCourses(true);
  const grid = byId("courseGrid");
  if (!data.length) {
    grid.innerHTML = `<div class="rounded-lg border border-outline-variant bg-surface-container-low p-5 text-sm text-on-surface-variant">No courses match "${state.search}".</div>`;
    return;
  }
  grid.innerHTML = data.map((course) => courseCard(course)).join("");
}

function renderEnrolled() {
  const list = state.courses.filter((course) => state.enrolled.has(course.id));
  const grid = byId("enrolledGrid");
  const empty = byId("enrolledEmpty");
  if (!list.length) {
    grid.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");
  grid.innerHTML = list.map((course) => courseCard(course, true)).join("");
}

function renderAchievements() {
  byId("achievementGrid").innerHTML = state.achievements
    .map((item) => {
      const badge = item.badgeClass || "bg-secondary/10";
      const color = item.iconClass || "text-secondary";
      return `
        <article class="rounded-xl border border-surface-variant bg-surface-container-lowest p-5">
          <div class="inline-flex items-center gap-2 rounded-full px-3 py-1 ${badge}">
            <span class="material-symbols-outlined ${color}">${item.icon}</span>
            <span class="text-sm font-semibold">${item.title}</span>
          </div>
          <p class="mt-3 text-sm text-on-surface-variant">${item.description || item.note || ""}</p>
        </article>
      `;
    })
    .join("");
}

function renderPractice() {
  const grid = byId("practiceGrid");
  if (!state.practiceTests.length) {
    grid.innerHTML = `<div class="rounded-lg border border-outline-variant bg-surface-container-low p-5 text-sm text-on-surface-variant">No practice tests available yet.</div>`;
    return;
  }
  grid.innerHTML = state.practiceTests.map((test) => practiceCard(test)).join("");
}

function setView(view) {
  state.view = view;
  const map = {
    dashboard: "dashboardView",
    courses: "coursesView",
    achievements: "achievementsView",
    profile: "profileView",
    practice: "practiceView"
  };
  const safeView = map[view] ? view : "dashboard";
  Object.values(map).forEach((id) => byId(id).classList.add("hidden"));
  byId(map[safeView]).classList.remove("hidden");
  state.view = safeView;

  document.querySelectorAll(".side-link,.mobile-link,.bottom-link").forEach((el) => {
    const active = el.dataset.view === safeView;
    el.classList.toggle("bg-primary-container", active);
    el.classList.toggle("text-on-primary-container", active);
    el.classList.toggle("text-on-surface-variant", !active);
  });
  byId("mobileDrawer").classList.add("hidden");
}

function updateLearningHeader() {
  byId("lessonTitle").textContent = state.nextPath;
  byId("lessonSub").textContent = state.lessonChapter;
  byId("lessonPercent").textContent = `${state.progressPercent}% Completed`;
  byId("lessonBar").style.width = `${state.progressPercent}%`;
  byId("lessonTime").textContent = `${Math.max(1, 30 - Math.floor(state.progressPercent / 3))} mins left`;
  byId("welcomeSub").textContent = `Ready to continue your journey? You're ${state.progressPercent}% through your weekly goal.`;
}

function updateUserHeader() {
  byId("userName").textContent = state.userName;
}

function applySearch(value) {
  state.search = value.trimStart();
  syncSearchInputs(state.search);
  renderCourses();
  if (state.view !== "dashboard") setView("dashboard");
  saveState();
}

function syncAllSections() {
  updateUserHeader();
  updateLearningHeader();
  renderStats();
  renderCourses();
  renderEnrolled();
  renderAchievements();
  renderPractice();
}

function resetSession() {
  state.progressPercent = 0;
  state.search = "";
  state.showAllCourses = false;
  state.notificationsUnread = false;
  state.enrolled.clear();
  state.view = "dashboard";
  state.courses = state.courses.map((course) => ({ ...course, progress: 0 }));
  byId("notifyDot").classList.add("hidden");
  byId("viewAllBtn").textContent = "View All";
  syncAllSections();
  setView("dashboard");
  saveState();
}

function bindEvents() {
  byId("searchInput").addEventListener("input", (event) => applySearch(event.target.value));
  byId("mobileSearchInput").addEventListener("input", (event) => applySearch(event.target.value));

  byId("viewAllBtn").addEventListener("click", () => {
    state.showAllCourses = !state.showAllCourses;
    byId("viewAllBtn").textContent = state.showAllCourses ? "Show Less" : "View All";
    renderCourses();
  });

  byId("resumeBtn").addEventListener("click", () => {
    state.progressPercent = Math.min(100, state.progressPercent + 5);
    updateLearningHeader();
    renderStats();
    saveState();
    toast("Lesson resumed. Progress updated.");
  });

  byId("themeBtn").addEventListener("click", () => {
    setTheme(state.theme === "dark" ? "light" : "dark");
    saveState();
  });

  byId("mobileMenuBtn").addEventListener("click", () => byId("mobileDrawer").classList.toggle("hidden"));
  byId("mobileSearchBtn").addEventListener("click", () => {
    byId("mobileSearchWrap").classList.toggle("hidden");
    byId("mobileSearchInput").focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  byId("notifyBtn").addEventListener("click", () => {
    state.notificationsUnread = false;
    byId("notifyDot").classList.add("hidden");
    openModal("Notifications", "You're all caught up. New updates will appear here.");
  });

  byId("editProfileBtn").addEventListener("click", () => {
    const updatedName = window.prompt("Update your display name:", state.userName);
    if (!updatedName) return;
    state.userName = updatedName.trim() || state.userName;
    updateUserHeader();
    saveState();
    toast("Profile updated.");
  });
  byId("logoutBtn").addEventListener("click", () => {
    resetSession();
    openModal("Log Out", "Session reset completed for demo mode.");
  });
  byId("closeModalBtn").addEventListener("click", closeModal);
  byId("modal").addEventListener("click", (event) => event.target.id === "modal" && closeModal());

  document.addEventListener("click", (event) => {
    const nav = event.target.closest("[data-view]");
    if (nav) {
      setView(nav.dataset.view);
      saveState();
      return;
    }

    const statAction = event.target.closest("[data-stat-action]");
    if (statAction) {
      setView(statAction.dataset.statAction);
      saveState();
      return;
    }

    const enrollBtn = event.target.closest("[data-enroll]");
    if (enrollBtn) {
      const { enroll: id } = enrollBtn.dataset;
      if (state.enrolled.has(id)) {
        state.enrolled.delete(id);
        toast("Course removed.");
      } else {
        state.enrolled.add(id);
        toast("Course enrolled.");
      }
      syncAllSections();
      saveState();
      return;
    }

    const resumeBtn = event.target.closest("[data-resume]");
    if (resumeBtn) {
      const course = state.courses.find((item) => item.id === resumeBtn.dataset.resume);
      if (!course) return;
      course.progress = Math.min(100, course.progress + 10);
      state.progressPercent = Math.min(100, state.progressPercent + 3);
      state.nextPath = course.title;
      state.lessonChapter = `Instructor: ${course.instructor}`;
      syncAllSections();
      saveState();
      toast(`Continuing: ${course.title}`);
      return;
    }

    const practiceBtn = event.target.closest("[data-practice]");
    if (practiceBtn) {
      const test = state.practiceTests.find((item) => item.id === practiceBtn.dataset.practice);
      if (!test) return;
      openModal("Practice Test Started", `${test.title} has started. Duration: ${test.duration} mins.`);
      return;
    }

    const footBtn = event.target.closest(".foot-btn");
    if (footBtn) {
      const label = footBtn.textContent.trim();
      if (label === "Courses") {
        setView("courses");
      } else if (label === "Support") {
        openModal("Support", "Contact support@edulearn.demo for assistance.");
      } else {
        openModal(label, `${label} page is under construction.`);
      }
    }
  });
}

function normalizeCourse(course, index) {
  return {
    id: course.id || `c${index + 1}`,
    title: course.title || `Course ${index + 1}`,
    instructor: course.instructor || "Staff Instructor",
    progress: Number.isFinite(course.progress) ? course.progress : Math.min(90, 20 + index * 15),
    module: course.module || `${Math.min(9, index + 1)}/${Math.max(3, index + 4)}`,
    tag: course.tag || course.track || "General",
    image:
      course.image ||
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80"
  };
}

async function loadData() {
  try {
    const response = await fetch("./courses.json");
    if (!response.ok) throw new Error("Could not load dashboard data");
    const payload = await response.json();

    state.userName = state.userName || payload.user?.name || "Alex";
    state.nextPath = payload.user?.nextPath || state.nextPath;
    state.achievements = payload.achievements || [];
    state.practiceTests = payload.practiceTests || [];

    const sourceCourses = [
      ...(payload.flashcards || []).map((item) => ({
        id: item.id,
        title: item.title,
        instructor: item.subtitle || "Self-paced",
        progress: Math.min(95, Math.round((item.cards || 20) / 1.5)),
        module: `${Math.max(1, Math.floor((item.cards || 20) / 25))}/${Math.max(4, Math.ceil((item.cards || 20) / 15))}`,
        tag: "Flashcards"
      })),
      ...(payload.quizzes || []).map((item, index) => ({
        id: item.id,
        title: item.title,
        instructor: item.meta || "Timed Quiz",
        progress: 15 + index * 20,
        module: `${index + 1}/${payload.quizzes.length}`,
        tag: "Quiz"
      })),
      ...(payload.practiceTests || []).map((item, index) => ({
        id: item.id,
        title: item.title,
        instructor: item.track,
        progress: 10 + index * 18,
        module: `${index + 1}/${payload.practiceTests.length}`,
        tag: "Practice",
        image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80"
      }))
    ];

    state.courses = sourceCourses.map(normalizeCourse);
  } catch (error) {
    state.courses = [
      normalizeCourse({ id: "fallback-1", title: "Principles of Design Thinking", instructor: "Dr. Sarah Chen", progress: 40, module: "2/5", tag: "Design" }, 0),
      normalizeCourse({ id: "fallback-2", title: "Frontend Architecture Fundamentals", instructor: "Marcus Webb", progress: 85, module: "8/10", tag: "Engineering" }, 1),
      normalizeCourse({ id: "fallback-3", title: "Data Storytelling for Product Teams", instructor: "Helena Cruz", progress: 25, module: "1/4", tag: "Analytics" }, 2)
    ];
    state.achievements = [
      { icon: "local_fire_department", title: "5 Day Streak", description: "You're on fire!" },
      { icon: "workspace_premium", title: "Quiz Master", description: "Top performer this week." },
      { icon: "task_alt", title: "18 Tasks Done", description: "This month" }
    ];
    state.practiceTests = [];
  }
}

async function init() {
  setTheme(state.theme);
  byId("yearValue").textContent = String(new Date().getFullYear());
  await loadData();
  syncSearchInputs(state.search);
  syncAllSections();
  setView(state.view);
  bindEvents();
}

init();
