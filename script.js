let tasks = {
    todo: [],
    inprogress: [],
    done: []
};

document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderTasks();
});

function saveToLocalStorage() {
    localStorage.setItem('taskBoardData', JSON.stringify(tasks));
}

function loadTasks() {
    const stored = localStorage.getItem('taskBoardData');
    if (stored) {
        tasks = JSON.parse(stored);
    }
}

function renderTasks() {
    document.getElementById('todo').innerHTML = '';
    document.getElementById('inprogress').innerHTML = '';
    document.getElementById('done').innerHTML = '';
    tasks.todo.forEach((task, index) => createTaskElement(task, index, 'todo'));
    tasks.inprogress.forEach((task, index) => createTaskElement(task, index, 'inprogress'));
    tasks.done.forEach((task, index) => createTaskElement(task, index, 'done'));
}

function createTaskElement(taskText, index, status) {
    const taskDiv = document.createElement('div');
    taskDiv.className = 'task-card';
    taskDiv.draggable = true;
    taskDiv.id = `${status}-${index}`;
    taskDiv.addEventListener('dragstart', (e) => drag(e, index, status));

    taskDiv.innerHTML = `
        <span>${taskText}</span>
        <div class="task-actions">
            <i class="fas fa-edit" onclick="openEditModal(${index}, '${status}')"></i>
            <i class="fas fa-trash" onclick="deleteTask(${index}, '${status}')"></i>
        </div>
    `;

    document.getElementById(status).appendChild(taskDiv);
}


function openAddTaskModal(columnId) {
    document.getElementById('modalTitle').innerText = 'Add New Task';
    document.getElementById('taskInput').value = '';
    document.getElementById('columnIdInput').value = columnId;
    document.getElementById('taskIdInput').value = '';
    document.getElementById('taskModal').style.display = 'block';
}

function saveTask() {
    const text = document.getElementById('taskInput').value;
    const column = document.getElementById('columnIdInput').value;
    const editIndex = document.getElementById('taskIdInput').value;

    if (text.trim() === '') return alert("Task cannot be empty!");

    if (editIndex === '') {
        tasks[column].push(text);
    } else {
        tasks[column][editIndex] = text;
    }

    saveToLocalStorage();
    renderTasks();
    closeModal();
}

function deleteTask(index, column) {
    if (confirm("Are you sure you want to delete this task?")) {
        tasks[column].splice(index, 1);
        saveToLocalStorage();
        renderTasks();
    }
}

function openEditModal(index, column) {
    document.getElementById('modalTitle').innerText = 'Edit Task';
    document.getElementById('taskInput').value = tasks[column][index];
    document.getElementById('columnIdInput').value = column;
    document.getElementById('taskIdInput').value = index; 
    document.getElementById('taskModal').style.display = 'block';
}

function closeModal() {
    document.getElementById('taskModal').style.display = 'none';
}


let draggedItem = null;

function drag(ev, index, sourceColumn) {
    draggedItem = { index, sourceColumn };
    ev.dataTransfer.setData("text", ev.target.id);
    ev.target.style.opacity = '0.5';
}

function allowDrop(ev) {
    ev.preventDefault();
}

function drop(ev) {
    ev.preventDefault();
    const columnDiv = ev.target.closest('.column');
    const targetColumnId = columnDiv.querySelector('.task-list').id;

    if (draggedItem) {
        const taskText = tasks[draggedItem.sourceColumn].splice(draggedItem.index, 1)[0];
        tasks[targetColumnId].push(taskText);

        saveToLocalStorage();
        renderTasks();
    }
    draggedItem = null;
}