document.addEventListener("DOMContentLoaded", () => {
    const token = getToken();

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    loadTasks();

    const taskForm = document.getElementById("taskForm");

    taskForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const taskId = document.getElementById("taskId").value;

        if (taskId) {
            await updateTask(taskId);
        } else {
            await createTask();
        }
    });
});


async function loadTasks() {
    const status = document.getElementById("filterStatus").value;
    const priority = document.getElementById("filterPriority").value;

    let url = `${API_URL}/tasks/?`;

    if (status) {
        url += `status=${status}&`;
    }

    if (priority) {
        url += `priority=${priority}&`;
    }

    const response = await fetch(url, {
        method: "GET",
        headers: getAuthHeaders()
    });

    if (response.status === 401) {
        logout();
        return;
    }

    const tasks = await response.json();

    renderTasks(tasks);
}


function renderTasks(tasks) {
    const tasksList = document.getElementById("tasksList");
    tasksList.innerHTML = "";

    if (tasks.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <h5>No tasks found</h5>
                <p class="mb-0">Create your first task or change filters.</p>
            </div>
        `;
        return;
    }

    tasks.forEach(task => {
        const card = document.createElement("div");
        card.className = "card task-card";

        const statusClass = `status-${task.status}`;
        const priorityClass = `priority-${task.priority}`;

        card.innerHTML = `
            <div class="card-body">

                <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                    <h5 class="task-title mb-0">${task.title}</h5>

                    <div>
                        <span class="badge badge-status ${statusClass}">
                            ${task.status}
                        </span>

                        <span class="badge badge-priority ${priorityClass}">
                            ${task.priority}
                        </span>
                    </div>
                </div>

                <p class="task-description mb-3">
                    ${task.description || "No description"}
                </p>

                <p class="mb-3 text-muted">
                    <strong>Due date:</strong> ${task.due_date || "-"}
                </p>

                <div class="task-actions d-flex gap-2 flex-wrap">
                    <button class="btn btn-sm btn-warning" onclick="fillEditForm(${task.id})">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-success" onclick="changeStatus(${task.id}, 'done')">
                        Mark done
                    </button>

                    <button class="btn btn-sm btn-danger" onclick="deleteTask(${task.id})">
                        Delete
                    </button>
                </div>

            </div>
        `;

        tasksList.appendChild(card);
    });
}


async function createTask() {
    const taskData = getTaskFormData();

    const response = await fetch(`${API_URL}/tasks/`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(taskData)
    });

    if (response.ok) {
        clearForm();
        loadTasks();
    } else {
        alert("Failed to create task");
    }
}


async function fillEditForm(taskId) {
    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: "GET",
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        alert("Failed to load task");
        return;
    }

    const task = await response.json();

    document.getElementById("taskId").value = task.id;
    document.getElementById("title").value = task.title;
    document.getElementById("description").value = task.description || "";
    document.getElementById("status").value = task.status;
    document.getElementById("priority").value = task.priority;
    document.getElementById("dueDate").value = task.due_date || "";

    document.getElementById("saveBtn").textContent = "Update task";
    document.getElementById("cancelEditBtn").style.display = "inline-block";
}


async function updateTask(taskId) {
    const taskData = getTaskFormData();

    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(taskData)
    });

    if (response.ok) {
        clearForm();
        loadTasks();
    } else {
        alert("Failed to update task");
    }
}


async function changeStatus(taskId, newStatus) {
    const response = await fetch(`${API_URL}/tasks/${taskId}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({
            status: newStatus
        })
    });

    if (response.ok) {
        loadTasks();
    } else {
        alert("Failed to update status");
    }
}


async function deleteTask(taskId) {
    const confirmed = confirm("Delete this task?");

    if (!confirmed) {
        return;
    }

    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: "DELETE",
        headers: getAuthHeaders()
    });

    if (response.ok) {
        loadTasks();
    } else {
        alert("Failed to delete task");
    }
}


function getTaskFormData() {
    return {
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        status: document.getElementById("status").value,
        priority: document.getElementById("priority").value,
        due_date: document.getElementById("dueDate").value || null
    };
}


function clearForm() {
    document.getElementById("taskId").value = "";
    document.getElementById("title").value = "";
    document.getElementById("description").value = "";
    document.getElementById("status").value = "todo";
    document.getElementById("priority").value = "medium";
    document.getElementById("dueDate").value = "";

    document.getElementById("saveBtn").textContent = "Create task";
    document.getElementById("cancelEditBtn").style.display = "none";
}


function cancelEdit() {
    clearForm();
}


function logout() {
    localStorage.removeItem("token");
    window.location.href = "login.html";
}