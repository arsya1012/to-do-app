document.addEventListener('DOMContentLoaded', () => {
    const taskForm = document.getElementById('taskForm');
    const taskTitleInput = document.getElementById('taskTitle');
    const taskDescriptionInput = document.getElementById('taskDescription');
    const taskCategorySelect = document.getElementById('taskCategory');
    const taskPrioritySelect = document.getElementById('taskPriority');
    const taskDeadlineInput = document.getElementById('taskDeadline');
    const taskStatusSelect = document.getElementById('taskStatus');
    const taskList = document.getElementById('taskList');
    const backupBtn = document.getElementById('backupBtn');
    const uploadFile = document.getElementById('uploadFile');
    const darkModeToggle = document.getElementById('darkModeToggle');
    const saveBtn = document.getElementById('saveBtn');
    const loadBtn = document.getElementById('loadBtn');
    const showAllBtn = document.getElementById('showAllBtn');
    const showTodayBtn = document.getElementById('showTodayBtn');
    const showImportantBtn = document.getElementById('showImportantBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const taskSearch = document.getElementById('taskSearch');
    const filterPriority = document.getElementById('filterPriority');
    const filterStatus = document.getElementById('filterStatus');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    function renderTasks() {
        taskList.innerHTML = '';
        tasks.sort((a, b) => {
            return new Date(a.deadline) - new Date(b.deadline) || a.priority - b.priority;
        });

        tasks.forEach((task, index) => {
            const taskDiv = document.createElement('div');
            taskDiv.className = `task ${task.priority} ${task.completed ? 'completed' : ''}`;
            taskDiv.innerHTML = `
                <h3>${task.title}</h3>
                <p>${task.description}</p>
                <p>Deadline: ${new Date(task.deadline).toLocaleString()}</p>
                <button onclick="toggleComplete(${index})">${task.completed ? 'Belum Selesai' : 'Selesai'}</button>
                <button onclick="editTask(${index})">Edit</button>
                <button onclick="deleteTask(${index})">Hapus</button>
            `;
            taskList.appendChild(taskDiv);

            // Highlight if deadline is approaching
            const deadlineDate = new Date(task.deadline);
            const now = new Date();
            if (deadlineDate - now < 24 * 60 * 60 * 1000 && !task.completed) {
                taskDiv.style.border = '2px solid red';
            }

            // Set notification for the task
            setNotification(deadlineDate, task.title);
        });
    }

    function setNotification(deadline, title) {
        const now = new Date();
        const timeToDeadline = deadline - now;

        // Set a notification 1 minute before the deadline
        if (timeToDeadline > 0 && timeToDeadline <= 60 * 1000) {
            setTimeout(() => {
                alert(`Reminder: Tugas "${title}" akan segera berakhir!`);
            }, timeToDeadline);
        }
    }

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    }

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newTask = {
            title: taskTitleInput.value,
            description: taskDescriptionInput.value,
            category: taskCategorySelect.value,
            priority: taskPrioritySelect.value,
            deadline: taskDeadlineInput.value,
            status: taskStatusSelect.value,
            completed: false
        };
        tasks.push(newTask);
        saveTasks();
        taskForm.reset();
    });

    window.toggleComplete = (index) => {
        tasks[index].completed = !tasks[index].completed;
        saveTasks();
    };

    window.editTask = (index) => {
        const task = tasks[index];
        taskTitleInput.value = task.title;
        taskDescriptionInput.value = task.description;
        taskCategorySelect.value = task.category;
        taskPrioritySelect.value = task.priority;
        taskDeadlineInput.value = task.deadline;
        taskStatusSelect.value = task.status;
        deleteTask(index);
    };

    window.deleteTask = (index) => {
        tasks.splice(index, 1);
        saveTasks();
    };

    backupBtn.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(tasks)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tasks.json';
        a.click();
        URL.revokeObjectURL(url);
    });

    uploadFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
            tasks = JSON.parse(event.target.result);
            saveTasks();
        };
        reader.readAsText(file);
    });

    darkModeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
    });

    saveBtn.addEventListener('click', () => {
        saveTasks();
    });

    loadBtn.addEventListener('click', () => {
        renderTasks();
    });

    showAllBtn.addEventListener('click', () => {
        renderTasks();
    });

    showTodayBtn.addEventListener('click', () => {
        const today = new Date().toISOString().split('T')[0];
        tasks = tasks.filter(task => new Date(task.deadline).toISOString().split('T')[0] === today);
        renderTasks();
    });

    showImportantBtn.addEventListener('click', () => {
        tasks = tasks.filter(task => task.priority === 'high');
        renderTasks();
    });

    clearAllBtn.addEventListener('click', () => {
        tasks = [];
        saveTasks();
    });

    taskSearch.addEventListener('input', () => {
        const searchTerm = taskSearch.value.toLowerCase();
        const filteredTasks = tasks.filter(task => task.title.toLowerCase().includes(searchTerm));
        renderFilteredTasks(filteredTasks);
    });

    filterPriority.addEventListener('change', () => {
        const selectedPriority = filterPriority.value;
        const filteredTasks = selectedPriority === 'all' ? tasks : tasks.filter(task => task.priority === selectedPriority);
        renderFilteredTasks(filteredTasks);
    });

    filterStatus.addEventListener('change', () => {
        const selectedStatus = filterStatus.value;
        const filteredTasks = selectedStatus === 'all' ? tasks : tasks.filter(task => task.status === selectedStatus);
        renderFilteredTasks(filteredTasks);
    });

    function renderFilteredTasks(filteredTasks) {
        taskList.innerHTML = '';
        filteredTasks.forEach((task, index) => {
            const taskDiv = document.createElement('div');
            taskDiv.className = `task ${task.priority} ${task.completed ? 'completed' : ''}`;
            taskDiv.innerHTML = `
                <h3>${task.title}</h3>
                <p>${task.description}</p>
                <p>Deadline: ${new Date(task.deadline).toLocaleString()}</p>
                <button onclick="toggleComplete(${index})">${task.completed ? 'Belum Selesai' : 'Selesai'}</button>
                <button onclick="editTask(${index})">Edit</button>
                <button onclick="deleteTask(${index})">Hapus</button>
            `;
            taskList.appendChild(taskDiv);
        });
    }

    renderTasks();
});
