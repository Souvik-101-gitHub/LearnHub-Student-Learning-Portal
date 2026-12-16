
const COURSES_KEY = "learnhub_courses_v1";
const GOALS_KEY = "learnhub_goals_v1";
const THEME_KEY = "learnhub_theme_v1";

const DEFAULT_COURSES = [
  {
    id: "crs-html",
    title: "HTML5 & Semantic Web Architecture",
    level: "Beginner",
    duration: "4h 30m",
    enrolled: true,
    description: "Master semantic landmarks, accessible forms, and clean document structure.",
    modules: [
      { title: "Document Landmarks & SEO", done: true },
      { title: "Accessible Forms & Validation", done: true },
      { title: "Media & Embedded Elements", done: false }
    ],
    quiz: {
      question: "Which HTML5 element represents self-contained content like a blog post or card?",
      options: ["<article>", "<div>", "<span>"],
      answer: 0
    }
  },
  {
    id: "crs-css",
    title: "Modern CSS: Box Model, Flexbox & Grid",
    level: "Beginner",
    duration: "6h 15m",
    enrolled: true,
    description: "Build responsive multi-column layouts using CSS Grid, Flexbox, and Media Queries.",
    modules: [
      { title: "Box Model & Custom Properties", done: true },
      { title: "Flexbox Alignment Patterns", done: false },
      { title: "CSS Grid & Responsive Breakpoints", done: false }
    ],
    quiz: {
      question: "Which CSS property defines the space between Grid or Flexbox items?",
      options: ["margin-collapse", "gap", "float"],
      answer: 1
    }
  },
  {
    id: "crs-js",
    title: "JavaScript ES6+, DOM & Event Handling",
    level: "Intermediate",
    duration: "8h 00m",
    enrolled: true,
    description: "Create dynamic web apps with arrays, objects, DOM manipulation, and events.",
    modules: [
      { title: "Functions, Arrays & Objects", done: false },
      { title: "DOM Selection & Dynamic Rendering", done: false },
      { title: "Event Delegation & Form Validation", done: false }
    ],
    quiz: {
      question: "Which method attaches an event handler without overwriting existing listeners?",
      options: ["addEventListener()", "setAttribute()", "querySelector()"],
      answer: 0
    }
  },
  {
    id: "crs-git",
    title: "Git Version Control & GitHub Pages",
    level: "Beginner",
    duration: "3h 20m",
    enrolled: false,
    description: "Track changes with commits, manage repositories, and deploy static sites live.",
    modules: [
      { title: "git init, status, add & commit", done: false },
      { title: "Remote Repositories & git push", done: false },
      { title: "Deploying with GitHub Pages", done: false }
    ],
    quiz: {
      question: "Which command stages all modified files for the next Git commit?",
      options: ["git log", "git add .", "git push"],
      answer: 1
    }
  },
  {
    id: "crs-ui",
    title: "Responsive UI/UX & Component Design",
    level: "Intermediate",
    duration: "5h 10m",
    enrolled: false,
    description: "Design accessible, mobile-first interfaces with clear visual hierarchy.",
    modules: [
      { title: "Mobile-First Breakpoints", done: false },
      { title: "Color Contrast & Typography", done: false },
      { title: "Interactive Modals & Feedback", done: false }
    ],
    quiz: {
      question: "What is the minimum recommended WCAG contrast ratio for normal body text?",
      options: ["2.0:1", "4.5:1", "1.5:1"],
      answer: 1
    }
  },
  {
    id: "crs-perf",
    title: "Web Testing & Deployment Checklist",
    level: "Advanced",
    duration: "4h 00m",
    enrolled: false,
    description: "Audit responsiveness, broken links, and JavaScript behavior before launch.",
    modules: [
      { title: "Cross-Device Viewport Testing", done: false },
      { title: "Console & Asset Verification", done: false },
      { title: "Documentation & README Craft", done: false }
    ],
    quiz: {
      question: "Why should you test your deployed GitHub Pages URL before submission?",
      options: [
        "To verify relative paths, assets, and JS work live",
        "To delete local commits",
        "To disable CSS media queries"
      ],
      answer: 0
    }
  }
];

const DEFAULT_GOALS = [
  {
    id: "goal-1",
    title: "Complete CSS Grid Practice Lab",
    course: "Modern CSS: Box Model, Flexbox & Grid",
    dueDate: "2026-12-18",
    notes: "Build a 3-column responsive card grid with mobile breakpoints.",
    done: true
  },
  {
    id: "goal-2",
    title: "Implement Form Validation Script",
    course: "JavaScript ES6+, DOM & Event Handling",
    dueDate: "2026-12-20",
    notes: "Add email regex check and inline error messages.",
    done: false
  }
];

let courses = [];
let goals = [];
let activeCourseId = null;
let editingGoalId = null;
let pendingDeleteGoalId = null;

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(fallback));
}

function saveState(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function getCourseProgress(course) {
  if (!course.modules.length) return 0;
  const completed = course.modules.filter((m) => m.done).length;
  return Math.round((completed / course.modules.length) * 100);
}

function updateDashboardStats() {
  const enrolled = courses.filter((c) => c.enrolled);
  const totalModules = enrolled.reduce((sum, c) => sum + c.modules.length, 0);
  const doneModules = enrolled.reduce(
    (sum, c) => sum + c.modules.filter((m) => m.done).length,
    0
  );
  const overall = totalModules === 0 ? 0 : Math.round((doneModules / totalModules) * 100);

  document.getElementById("statEnrolled").textContent = enrolled.length;
  document.getElementById("statLessons").textContent = `${doneModules}/${totalModules}`;
  document.getElementById("statProgress").textContent = `${overall}%`;
  document.getElementById("statGoals").textContent = goals.filter((g) => !g.done).length;
}

function renderCourses() {
  const grid = document.getElementById("courseGrid");
  const query = document.getElementById("courseSearch").value.trim().toLowerCase();
  const level = document.getElementById("levelFilter").value;
  const status = document.getElementById("enrollFilter").value;

  const filtered = courses.filter((c) => {
    const matchesQ =
      c.title.toLowerCase().includes(query) || c.description.toLowerCase().includes(query);
    const matchesL = level === "All" || c.level === level;
    const matchesS =
      status === "All" ||
      (status === "Enrolled" && c.enrolled) ||
      (status === "Available" && !c.enrolled);
    return matchesQ && matchesL && matchesS;
  });

  updateDashboardStats();

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state">No courses match your filters. Try clearing your search.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((course) => {
      const pct = getCourseProgress(course);
      return `
        <article class="course-card">
          <div>
            <div class="course-top">
              <span class="badge badge-level">${escapeHtml(course.level)} &bull; ${escapeHtml(course.duration)}</span>
              ${course.enrolled ? '<span class="badge badge-enrolled">Enrolled</span>' : ""}
            </div>
            <h3 class="course-title">${escapeHtml(course.title)}</h3>
            <p class="course-desc">${escapeHtml(course.description)}</p>
            <div class="progress-wrap">
              <div class="progress-label">
                <span>Progress</span>
                <span>${pct}%</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${pct}%;"></div>
              </div>
            </div>
          </div>
          <div class="course-actions">
            <button type="button" class="btn btn-primary btn-sm" data-course-action="open" data-id="${escapeHtml(course.id)}">
              Open Lesson
            </button>
            <button type="button" class="btn btn-secondary btn-sm" data-course-action="enroll" data-id="${escapeHtml(course.id)}">
              ${course.enrolled ? "Unenroll" : "Enroll"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function openCourseModal(courseId) {
  const course = courses.find((c) => c.id === courseId);
  if (!course) return;
  activeCourseId = courseId;

  document.getElementById("lessonTitle").textContent = course.title;
  document.getElementById("lessonDesc").textContent = course.description;
  renderLessonModules(course);

  document.getElementById("quizQuestion").textContent = course.quiz.question;
  document.getElementById("quizFeedback").textContent = "";
  document.getElementById("quizOptions").innerHTML = course.quiz.options
    .map(
      (opt, idx) =>
        `<button type="button" class="quiz-opt" data-quiz-idx="${idx}">${escapeHtml(opt)}</button>`
    )
    .join("");

  document.getElementById("lessonModal").classList.add("is-open");
}

function renderLessonModules(course) {
  const list = document.getElementById("moduleList");
  list.innerHTML = course.modules
    .map(
      (mod, idx) => `
      <li class="module-item">
        <span>${mod.done ? "&#10003; " : ""}${escapeHtml(mod.title)}</span>
        <button type="button" class="btn btn-secondary btn-sm" data-mod-idx="${idx}">
          ${mod.done ? "Completed" : "Mark Done"}
        </button>
      </li>
    `
    )
    .join("");
}

function renderGoals() {
  const list = document.getElementById("goalList");
  updateDashboardStats();

  if (goals.length === 0) {
    list.innerHTML = `<div class="empty-state">No study goals yet. Add a goal using the form!</div>`;
    return;
  }

  list.innerHTML = goals
    .map(
      (goal) => `
      <article class="goal-card ${goal.done ? "is-done" : ""}">
        <div>
          <span class="badge badge-level">${escapeHtml(goal.course)}</span>
          <h4 class="goal-title" style="margin-top: 8px;">${escapeHtml(goal.title)}</h4>
          <p class="course-desc" style="margin-top: 4px;">${escapeHtml(goal.notes)}</p>
        </div>
        <div>
          <div class="goal-meta">
            <span>Status: <strong>${goal.done ? "Completed" : "Active"}</strong></span>
            <span>Target: ${escapeHtml(goal.dueDate)}</span>
          </div>
          <div class="course-actions" style="margin-top: 10px;">
            <button type="button" class="btn btn-secondary btn-sm" data-goal-action="toggle" data-id="${escapeHtml(goal.id)}">
              ${goal.done ? "Reopen" : "Complete"}
            </button>
            <button type="button" class="btn btn-secondary btn-sm" data-goal-action="edit" data-id="${escapeHtml(goal.id)}">
              Edit
            </button>
            <button type="button" class="btn btn-danger btn-sm" data-goal-action="delete" data-id="${escapeHtml(goal.id)}">
              Delete
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function validateGoalForm() {
  const titleEl = document.getElementById("goalTitle");
  const dateEl = document.getElementById("goalDate");
  const notesEl = document.getElementById("goalNotes");

  const titleErr = document.getElementById("goalTitleError");
  const dateErr = document.getElementById("goalDateError");
  const notesErr = document.getElementById("goalNotesError");

  let valid = true;
  [titleEl, dateEl, notesEl].forEach((el) => el.classList.remove("is-invalid"));
  [titleErr, dateErr, notesErr].forEach((el) => (el.textContent = ""));

  if (titleEl.value.trim().length < 3) {
    titleEl.classList.add("is-invalid");
    titleErr.textContent = "Goal title must be at least 3 characters.";
    valid = false;
  }
  if (!dateEl.value) {
    dateEl.classList.add("is-invalid");
    dateErr.textContent = "Please choose a target date.";
    valid = false;
  }
  if (notesEl.value.trim().length < 6) {
    notesEl.classList.add("is-invalid");
    notesErr.textContent = "Notes must be at least 6 characters.";
    valid = false;
  }
  return valid;
}

function resetGoalForm() {
  editingGoalId = null;
  document.getElementById("goalForm").reset();
  document.getElementById("goalFormHeading").textContent = "Add Study Goal";
  document.getElementById("submitGoalBtn").textContent = "Save Goal";
  document.getElementById("cancelGoalEditBtn").style.display = "none";
  ["goalTitle", "goalDate", "goalNotes"].forEach((id) =>
    document.getElementById(id).classList.remove("is-invalid")
  );
  ["goalTitleError", "goalDateError", "goalNotesError"].forEach(
    (id) => (document.getElementById(id).textContent = "")
  );
}

function handleGoalSubmit(event) {
  event.preventDefault();
  if (!validateGoalForm()) return;

  const title = document.getElementById("goalTitle").value.trim();
  const course = document.getElementById("goalCourse").value;
  const dueDate = document.getElementById("goalDate").value;
  const notes = document.getElementById("goalNotes").value.trim();

  if (editingGoalId) {
    goals = goals.map((g) =>
      g.id === editingGoalId ? { ...g, title, course, dueDate, notes } : g
    );
    showToast("Study goal updated.");
  } else {
    goals.unshift({
      id: "goal-" + Date.now(),
      title,
      course,
      dueDate,
      notes,
      done: false
    });
    showToast("Study goal added.");
  }

  saveState(GOALS_KEY, goals);
  resetGoalForm();
  renderGoals();
}

function handleSupportSubmit(event) {
  event.preventDefault();
  const nameEl = document.getElementById("studentName");
  const emailEl = document.getElementById("studentEmail");
  const msgEl = document.getElementById("supportMessage");

  const nameErr = document.getElementById("studentNameError");
  const emailErr = document.getElementById("studentEmailError");
  const msgErr = document.getElementById("supportMsgError");

  let valid = true;
  [nameEl, emailEl, msgEl].forEach((el) => el.classList.remove("is-invalid"));
  [nameErr, emailErr, msgErr].forEach((el) => (el.textContent = ""));

  if (nameEl.value.trim().length < 2) {
    nameEl.classList.add("is-invalid");
    nameErr.textContent = "Enter your full name (min 2 characters).";
    valid = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) {
    emailEl.classList.add("is-invalid");
    emailErr.textContent = "Enter a valid student email address.";
    valid = false;
  }
  if (msgEl.value.trim().length < 15) {
    msgEl.classList.add("is-invalid");
    msgErr.textContent = "Question must be at least 15 characters.";
    valid = false;
  }
  if (!valid) return;

  document.getElementById("supportForm").reset();
  document.getElementById("supportCharCount").textContent = "0 / 300 characters";
  showToast("Mentor request sent! You'll receive a reply soon.");
}

function initTheme() {
  let saved = "light";
  try {
    saved = localStorage.getItem(THEME_KEY) || "light";
  } catch (e) {}
  document.documentElement.setAttribute("data-theme", saved);
  document.getElementById("themeToggle").textContent = saved === "dark" ? "Light Mode" : "Dark Mode";
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  document.getElementById("themeToggle").textContent = next === "dark" ? "Light Mode" : "Dark Mode";
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (e) {}
}

document.addEventListener("DOMContentLoaded", () => {
  courses = loadState(COURSES_KEY, DEFAULT_COURSES);
  goals = loadState(GOALS_KEY, DEFAULT_GOALS);
  initTheme();
  renderCourses();
  renderGoals();

  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
  document.getElementById("menuToggle").addEventListener("click", () => {
    document.getElementById("navLinks").classList.toggle("is-open");
  });
  document.querySelectorAll(".nav-links a").forEach((a) => {
    a.addEventListener("click", () => document.getElementById("navLinks").classList.remove("is-open"));
  });

  ["courseSearch", "levelFilter", "enrollFilter"].forEach((id) => {
    const evt = id === "courseSearch" ? "input" : "change";
    document.getElementById(id).addEventListener(evt, renderCourses);
  });

  document.getElementById("courseGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-course-action]");
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.courseAction;
    const course = courses.find((c) => c.id === id);
    if (!course) return;

    if (action === "open") {
      openCourseModal(id);
    } else if (action === "enroll") {
      course.enrolled = !course.enrolled;
      saveState(COURSES_KEY, courses);
      renderCourses();
      showToast(course.enrolled ? `Enrolled in ${course.title}` : `Unenrolled from ${course.title}`);
    }
  });

  document.getElementById("moduleList").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-mod-idx]");
    if (!btn || !activeCourseId) return;
    const course = courses.find((c) => c.id === activeCourseId);
    if (!course) return;
    const idx = Number(btn.dataset.modIdx);
    course.modules[idx].done = !course.modules[idx].done;
    if (!course.enrolled) course.enrolled = true;
    saveState(COURSES_KEY, courses);
    renderLessonModules(course);
    renderCourses();
  });

  document.getElementById("quizOptions").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-quiz-idx]");
    if (!btn || !activeCourseId) return;
    const course = courses.find((c) => c.id === activeCourseId);
    if (!course) return;
    const idx = Number(btn.dataset.quizIdx);
    const fb = document.getElementById("quizFeedback");
    if (idx === course.quiz.answer) {
      fb.style.color = "var(--accent)";
      fb.textContent = "Correct! Great job.";
    } else {
      fb.style.color = "var(--danger)";
      fb.textContent = "Not quite — try another option.";
    }
  });

  document.getElementById("closeLessonBtn").addEventListener("click", () => {
    document.getElementById("lessonModal").classList.remove("is-open");
    activeCourseId = null;
  });

  document.getElementById("goalForm").addEventListener("submit", handleGoalSubmit);
  document.getElementById("cancelGoalEditBtn").addEventListener("click", resetGoalForm);

  document.getElementById("goalList").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-goal-action]");
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.goalAction;
    const goal = goals.find((g) => g.id === id);
    if (!goal) return;

    if (action === "toggle") {
      goal.done = !goal.done;
      saveState(GOALS_KEY, goals);
      renderGoals();
      showToast(goal.done ? "Goal marked complete!" : "Goal reopened.");
    } else if (action === "edit") {
      editingGoalId = id;
      document.getElementById("goalTitle").value = goal.title;
      document.getElementById("goalCourse").value = goal.course;
      document.getElementById("goalDate").value = goal.dueDate;
      document.getElementById("goalNotes").value = goal.notes;
      document.getElementById("goalFormHeading").textContent = "Edit Study Goal";
      document.getElementById("submitGoalBtn").textContent = "Update Goal";
      document.getElementById("cancelGoalEditBtn").style.display = "inline-flex";
      document.getElementById("planner").scrollIntoView({ behavior: "smooth" });
    } else if (action === "delete") {
      pendingDeleteGoalId = id;
      document.getElementById("deleteGoalText").textContent = `Delete study goal "${goal.title}"?`;
      document.getElementById("confirmModal").classList.add("is-open");
    }
  });

  document.getElementById("confirmDeleteBtn").addEventListener("click", () => {
    if (pendingDeleteGoalId) {
      goals = goals.filter((g) => g.id !== pendingDeleteGoalId);
      if (editingGoalId === pendingDeleteGoalId) resetGoalForm();
      pendingDeleteGoalId = null;
      saveState(GOALS_KEY, goals);
      renderGoals();
      showToast("Study goal deleted.");
    }
    document.getElementById("confirmModal").classList.remove("is-open");
  });

  document.getElementById("cancelDeleteBtn").addEventListener("click", () => {
    pendingDeleteGoalId = null;
    document.getElementById("confirmModal").classList.remove("is-open");
  });

  document.getElementById("supportForm").addEventListener("submit", handleSupportSubmit);
  document.getElementById("supportMessage").addEventListener("input", (e) => {
    document.getElementById("supportCharCount").textContent = `${e.target.value.length} / 300 characters`;
  });

  document.getElementById("resetPortalBtn").addEventListener("click", () => {
    courses = JSON.parse(JSON.stringify(DEFAULT_COURSES));
    goals = JSON.parse(JSON.stringify(DEFAULT_GOALS));
    saveState(COURSES_KEY, courses);
    saveState(GOALS_KEY, goals);
    renderCourses();
    renderGoals();
    showToast("Portal demo data restored.");
  });
});
