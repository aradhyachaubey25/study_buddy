// Simple Study Planner with localStorage

const taskForm = document.getElementById("taskForm");
const subjectInput = document.getElementById("subject");
const topicInput = document.getElementById("topic");
const dueDateInput = document.getElementById("dueDate");
const prioritySelect = document.getElementById("priority");

const taskList = document.getElementById("taskList");
const clearAllBtn = document.getElementById("clearAllBtn");
const startPlanningBtn = document.getElementById("startPlanningBtn");

const totalTasksEl = document.getElementById("totalTasks");
const pendingTasksEl = document.getElementById("pendingTasks");
const completedTasksEl = document.getElementById("completedTasks");
const progressFill = document.getElementById("progressFill");
const progressPercentEl = document.getElementById("progressPercent");

const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = [];
let currentFilter = "all";

// -------- Local Storage Helpers --------
function saveTasks() {
  localStorage.setItem("studyBuddyTasks", JSON.stringify(tasks));
}

function loadTasks() {
  const stored = localStorage.getItem("studyBuddyTasks");
  tasks = stored ? JSON.parse(stored) : [];
}

// -------- Rendering & Stats --------
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;

  totalTasksEl.textContent = total;
  pendingTasksEl.textContent = pending;
  completedTasksEl.textContent = completed;

  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  progressPercentEl.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
}

function createTaskItem(task) {
  const li = document.createElement("li");
  li.className = "task-item";
  if (task.completed) li.classList.add("completed");
  li.dataset.id = task.id;

  li.innerHTML = `
    <div class="task-left">
      <input type="checkbox" class="task-checkbox" ${
        task.completed ? "checked" : ""
      } />
    </div>
    <div class="task-main">
      <span class="task-title">${task.subject} – ${task.topic}</span>
      <span class="task-meta">Due: ${task.dueDate}</span>
    </div>
    <div class="task-right">
      <span class="badge ${getPriorityClass(task.priority)}">
        ${task.priority} priority
      </span>
      <button class="delete-btn">Delete</button>
    </div>
  `;

  return li;
}

function getPriorityClass(priority) {
  if (priority === "High") return "badge-high";
  if (priority === "Low") return "badge-low";
  return "badge-medium";
}

function renderTasks() {
  taskList.innerHTML = "";

  let filtered = tasks;
  if (currentFilter === "pending") {
    filtered = tasks.filter((t) => !t.completed);
  } else if (currentFilter === "completed") {
    filtered = tasks.filter((t) => t.completed);
  }

  if (filtered.length === 0) {
    const emptyMsg = document.createElement("li");
    emptyMsg.className = "task-item";
    emptyMsg.innerHTML = `<div class="task-main"><span class="task-title">No tasks found.</span>
      <span class="task-meta">Add a new task using the form.</span></div>`;
    taskList.appendChild(emptyMsg);
  } else {
    filtered.forEach((task) => {
      const li = createTaskItem(task);
      taskList.appendChild(li);
    });
  }

  updateStats();
}

// -------- Event Handlers --------
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const subject = subjectInput.value.trim();
  const topic = topicInput.value.trim();
  const dueDate = dueDateInput.value;
  const priority = prioritySelect.value;

  if (!subject || !topic || !dueDate || !priority) return;

  const newTask = {
    id: Date.now().toString(),
    subject,
    topic,
    dueDate,
    priority,
    completed: false,
  };

  tasks.unshift(newTask); // add on top
  saveTasks();
  renderTasks();

  taskForm.reset();
});

// Clicks on tasks (checkbox + delete)
taskList.addEventListener("click", (e) => {
  const li = e.target.closest(".task-item");
  if (!li) return;

  const id = li.dataset.id;
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  // Toggle completed
  if (e.target.classList.contains("task-checkbox")) {
    task.completed = e.target.checked;
    saveTasks();
    renderTasks();
  }

  // Delete
  if (e.target.classList.contains("delete-btn")) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderTasks();
  }
});

// Filters
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// Clear all
clearAllBtn.addEventListener("click", () => {
  if (tasks.length === 0) return;
  const ok = confirm("Are you sure you want to clear all tasks?");
  if (!ok) return;
  tasks = [];
  saveTasks();
  renderTasks();
});

// Scroll to planner when "Start Planning" clicked
startPlanningBtn.addEventListener("click", () => {
  const plannerSection = document.getElementById("planner");
  plannerSection.scrollIntoView({ behavior: "smooth" });
});

// -------- Init --------
loadTasks();
renderTasks();
