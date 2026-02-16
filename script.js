// Get DOM elements
const titleInput = document.getElementById('titleInput');
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const tasksContainer = document.getElementById('tasksContainer');
const todayView = document.getElementById('todayView');
const todayList = document.getElementById('todayList');
const upcomingView = document.getElementById('upcomingView');
const upcomingContent = document.getElementById('upcomingContent');
const completedContainer = document.getElementById('completedContainer');
const stickyView = document.getElementById('stickyView');
const completedView = document.getElementById('completedView');
const calendarView = document.getElementById('calendarView');
const calendarTitle = document.getElementById('calendarTitle');
const viewBtns = document.querySelectorAll('.view-btn');
const navBtns = document.querySelectorAll('.nav-btn');
const navItems = document.querySelectorAll('.nav-item');

// Modal elements
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editTitle = document.getElementById('editTitle');
const editContent = document.getElementById('editContent');
const closeBtn = document.querySelector('.close-btn');
const btnCancel = document.querySelector('.btn-cancel');

let currentEditId = null;

// Current calendar state
let currentDate = new Date(2022, 1, 16); // February 16, 2022
let currentView = 'week';

// Initialize tasks from localStorage
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Load tasks when page loads
window.addEventListener('DOMContentLoaded', () => {
    renderTasks();
    setupCalendarListeners();
    setupNavigationListeners();
    updateCalendarDisplay();
});

// ===== CALENDAR FUNCTIONALITY =====
function setupCalendarListeners() {
    viewBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            viewBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentView = e.target.dataset.view;
            updateCalendarDisplay();
        });
    });

    navBtns.forEach(btn => {
        if (btn.classList.contains('prev-btn')) {
            btn.addEventListener('click', () => {
                currentDate.setDate(currentDate.getDate() - 1);
                updateCalendarDisplay();
            });
        } else {
            btn.addEventListener('click', () => {
                currentDate.setDate(currentDate.getDate() + 1);
                updateCalendarDisplay();
            });
        }
    });
}

function updateCalendarDisplay() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateString = currentDate.toLocaleDateString('en-US', options);
    calendarTitle.textContent = dateString;
}

function setupNavigationListeners() {
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            const page = item.dataset.page;
            stickyView.classList.remove('active');
            todayView.classList.remove('active');
            upcomingView.classList.remove('active');
            completedView.classList.remove('active');
            calendarView.classList.remove('active');
            
            if (page === 'calendar') {
                calendarView.classList.add('active');
            } else if (page === 'completed') {
                completedView.classList.add('active');
                renderCompletedTasks();
            } else if (page === 'today') {
                todayView.classList.add('active');
                renderTodayView();
            } else if (page === 'upcoming') {
                upcomingView.classList.add('active');
                renderUpcomingView();
            } else {
                stickyView.classList.add('active');
            }
        });
    });
}

// ===== STICKY NOTES FUNCTIONALITY =====
// Add event listeners
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});
titleInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        taskInput.focus();
    }
});

// Modal event listeners
closeBtn.addEventListener('click', closeEditModal);
btnCancel.addEventListener('click', closeEditModal);
editForm.addEventListener('submit', saveEditedTask);
editModal.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});

// Add new task
function addTask() {
    const title = titleInput.value.trim();
    const taskText = taskInput.value.trim();

    if (title === '' || taskText === '') {
        alert('Please enter both title and content!');
        return;
    }

    const task = {
        id: Date.now(),
        title: title,
        text: taskText,
        completed: false,
        createdAt: new Date()
    };

    tasks.push(task);
    saveTasks();
    renderTasks();
    titleInput.value = '';
    taskInput.value = '';
    titleInput.focus();
}

// Mark task as complete
function toggleComplete(taskId) {
    // Add fade out animation for list items and sticky cards
    const listItem = document.querySelector(`[data-task-id="${taskId}"]`);
    if (listItem) {
        listItem.classList.add('fade-out');
    }
    
    // Also fade out sticky card if in that view
    const stickyCard = document.querySelector(`[data-card-id="${taskId}"]`);
    if (stickyCard) {
        stickyCard.classList.add('fade-out');
    }

    // Delay the actual state change to allow animation
    setTimeout(() => {
        tasks = tasks.map(task =>
            task.id === taskId ? { ...task, completed: !task.completed } : task
        );
        saveTasks();
        renderTasks();
        
        // If currently viewing completed tasks, update that view too
        if (completedView.classList.contains('active')) {
            renderCompletedTasks();
        }
        
        // If on today view, re-render it
        if (todayView.classList.contains('active')) {
            renderTodayView();
        }
    }, 300);
}

// Delete task
function deleteTask(taskId) {
    // Add fade out animation for list items
    const listItem = document.querySelector(`[data-task-id="${taskId}"]`);
    if (listItem) {
        listItem.classList.add('fade-out-left');
    }
    
    // Also fade out sticky card if in that view
    const stickyCard = document.querySelector(`[data-card-id="${taskId}"]`);
    if (stickyCard) {
        stickyCard.classList.add('fade-out');
    }

    // Delay the actual deletion to allow animation
    setTimeout(() => {
        tasks = tasks.filter(task => task.id !== taskId);
        saveTasks();
        renderTasks();
        
        // If on today view, re-render it
        if (todayView.classList.contains('active')) {
            renderTodayView();
        }
        
        // If on upcoming view, re-render it
        if (upcomingView.classList.contains('active')) {
            renderUpcomingView();
        }
    }, 400);
}

// Render all tasks (only incomplete)
function renderTasks() {
    tasksContainer.innerHTML = '';

    const incompleteTasks = tasks.filter(task => !task.completed);

    if (incompleteTasks.length === 0) {
        tasksContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: rgba(0,0,0,0.3); font-size: 18px; padding: 40px;">No tasks yet. Add one to get started! ✨</p>';
        updateCompletedCount();
        updateTodayCount();
        updateUpcomingCount();
        return;
    }

    incompleteTasks.forEach(task => {
        const taskCard = createTaskCard(task);
        tasksContainer.appendChild(taskCard);
    });

    updateCompletedCount();
    updateTodayCount();
    updateUpcomingCount();
}

// Render completed tasks
function renderCompletedTasks() {
    completedContainer.innerHTML = '';

    const completedTasks = tasks.filter(task => task.completed);

    if (completedTasks.length === 0) {
        completedContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: rgba(0,0,0,0.3); font-size: 18px; padding: 40px;">No completed notes yet. Complete some notes to see them here! 🎉</p>';
        return;
    }

    completedTasks.forEach(task => {
        const taskCard = createCompletedTaskCard(task);
        completedContainer.appendChild(taskCard);
    });
}

// Update completed count in sidebar
function updateCompletedCount() {
    const completedCount = tasks.filter(task => task.completed).length;
    const countElement = document.querySelector('.completed-count');
    if (countElement) {
        countElement.textContent = completedCount;
    }
}

// Create task card element
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card ${task.completed ? 'completed' : ''}`;
    card.dataset.cardId = task.id;

    // Task header with title and date
    const header = document.createElement('div');
    header.className = 'task-header';

    const titleEl = document.createElement('div');
    titleEl.className = 'task-title';
    titleEl.textContent = task.title;

    const dateEl = document.createElement('div');
    dateEl.className = 'task-date';
    dateEl.textContent = formatDate(task.createdAt);

    header.appendChild(titleEl);
    header.appendChild(dateEl);

    // Task content
    const taskText = document.createElement('div');
    taskText.className = 'task-text';
    taskText.textContent = task.text;

    // Task actions
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'task-btn edit-btn';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => openEditModal(task.id));

    const completeBtn = document.createElement('button');
    completeBtn.className = `task-btn complete-btn ${task.completed ? 'completed' : ''}`;
    completeBtn.textContent = task.completed ? '✓ Done' : 'Complete';
    completeBtn.addEventListener('click', () => toggleComplete(task.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-btn delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(editBtn);
    actions.appendChild(completeBtn);
    actions.appendChild(deleteBtn);

    card.appendChild(header);
    card.appendChild(taskText);
    card.appendChild(actions);

    return card;
}

// Create completed task card element (different styling)
function createCompletedTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card completed-card';

    // Task header with title and date
    const header = document.createElement('div');
    header.className = 'task-header';

    const titleEl = document.createElement('div');
    titleEl.className = 'task-title';
    titleEl.textContent = task.title;

    const dateEl = document.createElement('div');
    dateEl.className = 'task-date';
    dateEl.textContent = formatDate(task.createdAt);

    header.appendChild(titleEl);
    header.appendChild(dateEl);

    // Task content
    const taskText = document.createElement('div');
    taskText.className = 'task-text';
    taskText.textContent = task.text;

    // Task actions
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const undoBtn = document.createElement('button');
    undoBtn.className = 'task-btn undo-btn';
    undoBtn.textContent = '↶ Undo';
    undoBtn.addEventListener('click', () => toggleComplete(task.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-btn delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(undoBtn);
    actions.appendChild(deleteBtn);

    card.appendChild(header);
    card.appendChild(taskText);
    card.appendChild(actions);

    return card;
}

// Format date for display
function formatDate(dateInput) {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const yesterdayOnly = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());

    if (dateOnly.getTime() === todayOnly.getTime()) {
        return 'Today';
    } else if (dateOnly.getTime() === yesterdayOnly.getTime()) {
        return 'Yesterday';
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
}

// Open edit modal
function openEditModal(taskId) {
    currentEditId = taskId;
    const task = tasks.find(t => t.id === taskId);
    
    if (task) {
        editTitle.value = task.title;
        editContent.value = task.text;
        editModal.classList.add('active');
        editTitle.focus();
    }
}

// Close edit modal
function closeEditModal() {
    editModal.classList.remove('active');
    currentEditId = null;
    editForm.reset();
}

// Save edited task
function saveEditedTask(e) {
    e.preventDefault();
    
    if (currentEditId === null) return;

    tasks = tasks.map(task => {
        if (task.id === currentEditId) {
            return {
                ...task,
                title: editTitle.value.trim(),
                text: editContent.value.trim()
            };
        }
        return task;
    });

    saveTasks();
    renderTasks();
    closeEditModal();
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Render Today view
function renderTodayView() {
    todayList.innerHTML = '';

    const incompleteTasks = tasks.filter(task => !task.completed);

    if (incompleteTasks.length === 0) {
        todayList.innerHTML = '<div style="text-align: center; color: rgba(0,0,0,0.3); font-size: 16px; padding: 60px 40px;">No tasks for today. You\'re all set! 🎉</div>';
        return;
    }

    incompleteTasks.forEach(task => {
        const taskItem = createTodayTaskItem(task);
        todayList.appendChild(taskItem);
    });

    updateTodayCount();
}

// Create Today task item
function createTodayTaskItem(task) {
    const item = document.createElement('div');
    item.className = 'task-list-item';
    item.dataset.taskId = task.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = false;
    checkbox.addEventListener('change', () => toggleComplete(task.id));

    const content = document.createElement('div');
    content.className = 'task-list-content';

    const title = document.createElement('div');
    title.className = 'task-list-title';
    title.textContent = task.title;

    const meta = document.createElement('div');
    meta.className = 'task-list-meta';

    // Add date
    const dateEl = document.createElement('span');
    dateEl.className = 'meta-item meta-date';
    dateEl.innerHTML = `📅 ${formatDate(task.createdAt)}`;
    meta.appendChild(dateEl);

    // Add subtasks count (just as placeholder for now)
    if (task.text.length > 0) {
        const subtasksEl = document.createElement('span');
        subtasksEl.className = 'meta-item';
        subtasksEl.innerHTML = `<span style="color: #4caf50;">✓</span> Subtasks`;
        meta.appendChild(subtasksEl);
    }

    // Add personal tag
    const tagEl = document.createElement('span');
    tagEl.className = 'meta-badge personal';
    tagEl.innerHTML = '🏷️ Personal';
    meta.appendChild(tagEl);

    content.appendChild(title);
    content.appendChild(meta);

    const chevron = document.createElement('div');
    chevron.className = 'task-list-chevron';
    chevron.textContent = '›';

    item.appendChild(checkbox);
    item.appendChild(content);
    item.appendChild(chevron);

    return item;
}

// Update today count in sidebar
function updateTodayCount() {
    const todayTaskCount = tasks.filter(task => !task.completed).length;
    const countElement = document.querySelector('.nav-item[data-page="today"] .count');
    if (countElement) {
        countElement.textContent = todayTaskCount;
    }
    
    const todayCountHeader = document.querySelector('.today-count');
    if (todayCountHeader) {
        todayCountHeader.textContent = todayTaskCount;
    }
}

// Render Upcoming view
function renderUpcomingView() {
    upcomingContent.innerHTML = '';

    const incompleteTasks = tasks.filter(task => !task.completed);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const weekEnd = new Date(today);
    weekEnd.setDate(weekEnd.getDate() + 7);

    // Categorize tasks
    const todayTasks = incompleteTasks.filter(task => {
        const taskDate = new Date(task.createdAt);
        taskDate.setHours(0, 0, 0, 0);
        return taskDate.getTime() === today.getTime();
    });

    const tomorrowTasks = incompleteTasks.filter(task => {
        const taskDate = new Date(task.createdAt);
        taskDate.setHours(0, 0, 0, 0);
        return taskDate.getTime() === tomorrow.getTime();
    });

    const thisWeekTasks = incompleteTasks.filter(task => {
        const taskDate = new Date(task.createdAt);
        taskDate.setHours(0, 0, 0, 0);
        return taskDate.getTime() > tomorrow.getTime() && taskDate.getTime() <= weekEnd.getTime();
    });

    // Render Today section
    if (todayTasks.length > 0 || incompleteTasks.length > 0) {
        const todaySection = createUpcomingSection('Today', todayTasks);
        upcomingContent.appendChild(todaySection);
    }

    // Render Tomorrow section
    if (tomorrowTasks.length > 0) {
        const tomorrowSection = createUpcomingSection('Tomorrow', tomorrowTasks);
        upcomingContent.appendChild(tomorrowSection);
    }

    // Render This Week section
    if (thisWeekTasks.length > 0) {
        const weekSection = createUpcomingSection('This Week', thisWeekTasks);
        upcomingContent.appendChild(weekSection);
    }

    updateUpcomingCount();
}

// Create upcoming section
function createUpcomingSection(title, taskList) {
    const section = document.createElement('div');
    section.className = 'upcoming-section';

    const sectionHeader = document.createElement('h2');
    sectionHeader.className = 'upcoming-section-title';
    sectionHeader.textContent = title;

    const addBtn = document.createElement('button');
    addBtn.className = 'add-task-btn small';
    addBtn.innerHTML = '+ Add New Task';
    addBtn.addEventListener('click', () => {
        // Focus on the title input in sticky wall
        document.querySelector('[data-page="sticky"]').click();
        titleInput.focus();
    });

    const header = document.createElement('div');
    header.className = 'section-header-row';
    header.appendChild(sectionHeader);
    header.appendChild(addBtn);

    const itemsList = document.createElement('div');
    itemsList.className = 'upcoming-items';

    taskList.forEach(task => {
        const item = createUpcomingTaskItem(task);
        itemsList.appendChild(item);
    });

    section.appendChild(header);
    section.appendChild(itemsList);

    return section;
}

// Create upcoming task item
function createUpcomingTaskItem(task) {
    const item = document.createElement('div');
    item.className = 'task-list-item upcoming-item';
    item.dataset.taskId = task.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = false;
    checkbox.addEventListener('change', () => toggleComplete(task.id));

    const content = document.createElement('div');
    content.className = 'task-list-content';

    const title = document.createElement('div');
    title.className = 'task-list-title';
    title.textContent = task.title;

    const meta = document.createElement('div');
    meta.className = 'task-list-meta';

    // Add date
    const dateEl = document.createElement('span');
    dateEl.className = 'meta-item meta-date';
    dateEl.innerHTML = `📅 ${formatDate(task.createdAt)}`;
    meta.appendChild(dateEl);

    // Add subtasks count
    if (task.text.length > 0) {
        const subtasksEl = document.createElement('span');
        subtasksEl.className = 'meta-item';
        subtasksEl.innerHTML = `<span style="color: #4caf50;">✓</span> Subtasks`;
        meta.appendChild(subtasksEl);
    }

    // Add personal tag
    const tagEl = document.createElement('span');
    tagEl.className = 'meta-badge personal';
    tagEl.innerHTML = '🏷️ Personal';
    meta.appendChild(tagEl);

    content.appendChild(title);
    content.appendChild(meta);

    const chevron = document.createElement('div');
    chevron.className = 'task-list-chevron';
    chevron.textContent = '›';

    item.appendChild(checkbox);
    item.appendChild(content);
    item.appendChild(chevron);

    return item;
}

// Update upcoming count in sidebar
function updateUpcomingCount() {
    const upcomingTaskCount = tasks.filter(task => !task.completed).length;
    const countElement = document.querySelector('.nav-item[data-page="upcoming"] .count');
    if (countElement) {
        countElement.textContent = upcomingTaskCount;
    }
    
    const upcomingCountHeader = document.querySelector('.upcoming-count');
    if (upcomingCountHeader) {
        upcomingCountHeader.textContent = upcomingTaskCount;
    }
}
