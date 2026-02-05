// Todo List Application
class TodoApp {
    constructor() {
        this.todos = this.loadTodos();
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.cacheDOMElements();
        this.bindEvents();
        this.renderTodos();
    }

    cacheDOMElements() {
        this.form = document.getElementById('todoForm');
        this.taskInput = document.getElementById('taskInput');
        this.dateInput = document.getElementById('dateInput');
        this.todoList = document.getElementById('todoList');
        this.errorMessage = document.getElementById('errorMessage');
        this.filterBtn = document.getElementById('filterBtn');
        this.filterDropdown = document.getElementById('filterDropdown');
        this.deleteAllBtn = document.getElementById('deleteAllBtn');
    }

    bindEvents() {
        // Form submission
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });

        // Filter button
        this.filterBtn.addEventListener('click', () => {
            this.toggleFilterDropdown();
        });

        // Filter options
        const filterOptions = document.querySelectorAll('.filter-option');
        filterOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // Delete all button
        this.deleteAllBtn.addEventListener('click', () => {
            this.deleteAll();
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.filter-container')) {
                this.filterDropdown.classList.remove('active');
            }
        });
    }

    // Validation
    validateInput(task, date) {
        // Clear previous error
        this.errorMessage.textContent = '';

        // Check if task is empty
        if (!task.trim()) {
            this.showError('Please enter a task');
            return false;
        }

        // Check if task is too short
        if (task.trim().length < 3) {
            this.showError('Task must be at least 3 characters long');
            return false;
        }

        // Check if date is empty
        if (!date) {
            this.showError('Please select a due date');
            return false;
        }

        // Check if date is in the past
        const selectedDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            this.showError('Due date cannot be in the past');
            return false;
        }

        return true;
    }

    showError(message) {
        this.errorMessage.textContent = message;
        setTimeout(() => {
            this.errorMessage.textContent = '';
        }, 3000);
    }

    // Add Todo
    addTodo() {
        const task = this.taskInput.value;
        const date = this.dateInput.value;

        if (!this.validateInput(task, date)) {
            return;
        }

        const todo = {
            id: Date.now(),
            task: task.trim(),
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.renderTodos();
        this.clearForm();
    }

    // Toggle Todo Complete
    toggleComplete(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderTodos();
        }
    }

    // Delete Todo
    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.saveTodos();
        this.renderTodos();
    }

    // Delete All Todos
    deleteAll() {
        if (this.todos.length === 0) {
            return;
        }

        if (confirm('Are you sure you want to delete all tasks?')) {
            this.todos = [];
            this.saveTodos();
            this.renderTodos();
        }
    }

    // Filter Methods
    toggleFilterDropdown() {
        this.filterDropdown.classList.toggle('active');
    }

    setFilter(filter) {
        this.currentFilter = filter;
        this.filterDropdown.classList.remove('active');
        this.renderTodos();
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            case 'pending':
                return this.todos.filter(todo => !todo.completed);
            default:
                return this.todos;
        }
    }

    // Render Todos
    renderTodos() {
        const filteredTodos = this.getFilteredTodos();

        if (filteredTodos.length === 0) {
            this.todoList.innerHTML = '<div class="no-task">No task found</div>';
            return;
        }

        this.todoList.innerHTML = filteredTodos
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .map(todo => this.createTodoHTML(todo))
            .join('');

        // Bind events to newly created elements
        this.bindTodoEvents();
    }

    createTodoHTML(todo) {
        const formattedDate = this.formatDate(todo.date);
        const statusClass = todo.completed ? 'completed' : 'pending';
        const statusText = todo.completed ? 'Completed' : 'Pending';
        const taskClass = todo.completed ? 'completed' : '';

        return `
            <div class="todo-item" data-id="${todo.id}">
                <div class="task-text ${taskClass}">${this.escapeHTML(todo.task)}</div>
                <div class="task-date">${formattedDate}</div>
                <div class="task-status">
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </div>
                <div class="task-actions">
                    <button class="action-btn complete-btn" data-id="${todo.id}" title="${todo.completed ? 'Mark as pending' : 'Mark as complete'}">
                        ${todo.completed ? '↶' : '✓'}
                    </button>
                    <button class="action-btn delete-btn" data-id="${todo.id}" title="Delete task">
                        🗑
                    </button>
                </div>
            </div>
        `;
    }

    bindTodoEvents() {
        // Complete buttons
        const completeButtons = document.querySelectorAll('.complete-btn');
        completeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                this.toggleComplete(id);
            });
        });

        // Delete buttons
        const deleteButtons = document.querySelectorAll('.delete-btn');
        deleteButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                if (confirm('Are you sure you want to delete this task?')) {
                    this.deleteTodo(id);
                }
            });
        });
    }

    // Utility Methods
    formatDate(dateString) {
        const date = new Date(dateString);
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }

    escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    clearForm() {
        this.taskInput.value = '';
        this.dateInput.value = '';
        this.taskInput.focus();
    }

    // Local Storage Methods
    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    loadTodos() {
        const todos = localStorage.getItem('todos');
        return todos ? JSON.parse(todos) : [];
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});