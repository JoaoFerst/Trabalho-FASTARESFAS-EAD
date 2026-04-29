let currentFilter = 'all';
let currentEditId = null;

// Carregar tarefas com animação
async function loadTasks() {
    showLoading();
    try {
        const response = await fetch('/api/tasks');
        let tasks = await response.json();
        
        if (currentFilter === 'pending') {
            tasks = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            tasks = tasks.filter(t => t.completed);
        }
        
        updateStats(tasks);
        renderTasks(tasks);
        updateActiveFilterButton();
    } catch (error) {
        showNotification('Erro ao carregar tarefas', 'error');
    }
    hideLoading();
}

function showLoading() {
    const list = document.getElementById('taskList');
    list.innerHTML = '<div class="loading" style="height: 200px; border-radius: var(--border-radius-lg);"></div>';
}

function hideLoading() {
    // Loading será substituído pelo renderTasks
}

function updateStats(tasks) {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    animateNumber('totalTasks', total);
    animateNumber('completedTasks', completed);
    animateNumber('pendingTasks', pending);
}

function animateNumber(elementId, newValue) {
    const element = document.getElementById(elementId);
    const oldValue = parseInt(element.textContent);
    const duration = 500;
    const step = (newValue - oldValue) / (duration / 16);
    let current = oldValue;
    
    const timer = setInterval(() => {
        current += step;
        if ((step > 0 && current >= newValue) || (step < 0 && current <= newValue)) {
            element.textContent = newValue;
            clearInterval(timer);
        } else {
            element.textContent = Math.round(current);
        }
    }, 16);
}

function renderTasks(tasks) {
    const list = document.getElementById('taskList');
    
    if (tasks.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🎯</div>
                <p>Nenhuma tarefa encontrada</p>
                <small>Adicione sua primeira tarefa acima!</small>
            </div>
        `;
        return;
    }
    
    list.innerHTML = tasks.map((task, index) => `
        <div class="task-item ${task.completed ? 'completed' : ''}" 
             data-id="${task.id}"
             style="animation-delay: ${index * 0.05}s">
            <div class="task-content">
                <div class="task-checkbox">
                    <input type="checkbox" 
                           ${task.completed ? 'checked' : ''} 
                           onchange="toggleTaskStatus(${task.id})">
                </div>
                <div class="task-details">
                    <div class="task-title">${escapeHtml(task.title)}</div>
                    ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
                    <div class="task-meta">
                        <span>🆔 ID: #${task.id}</span>
                        <span>•</span>
                        <span>${task.completed ? '✅ Concluída' : '⏳ Pendente'}</span>
                        <span>•</span>
                        <span>📅 ${new Date().toLocaleDateString('pt-BR')}</span>
                    </div>
                </div>
                <div class="task-actions">
                    ${!task.completed ? 
                        `<button class="btn-icon btn-pending" onclick="markAsPending(${task.id})" title="Marcar como pendente">⏰</button>` : 
                        `<button class="btn-icon btn-pending" onclick="toggleTaskStatus(${task.id})" title="Reabrir tarefa">🔄</button>`
                    }
                    <button class="btn-icon btn-edit" onclick="openEditModal(${task.id})" title="Editar">✏️</button>
                    <button class="btn-icon btn-delete" onclick="deleteTask(${task.id})" title="Excluir">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Funções de notificação e feedback melhoradas
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
            <span>${type === 'success' ? '✅' : '❌'}</span>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Efeito de confete ao completar tarefa
function celebrate() {
    // Simples efeito de confete com emojis
    for (let i = 0; i < 20; i++) {
        const emoji = document.createElement('div');
        emoji.textContent = ['🎉', '✨', '⭐', '🎊', '🏆'][Math.floor(Math.random() * 5)];
        emoji.style.position = 'fixed';
        emoji.style.left = Math.random() * window.innerWidth + 'px';
        emoji.style.top = '-20px';
        emoji.style.fontSize = '20px';
        emoji.style.animation = `fall ${Math.random() * 2 + 1}s linear forwards`;
        emoji.style.pointerEvents = 'none';
        emoji.style.zIndex = '9999';
        document.body.appendChild(emoji);
        
        setTimeout(() => emoji.remove(), 3000);
    }
}

// Adicionar estilo de animação de queda
const style = document.createElement('style');
style.textContent = `
    @keyframes fall {
        to {
            transform: translateY(100vh);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Atualizar status com confete
async function toggleTaskStatus(id) {
    try {
        const response = await fetch('/api/tasks');
        const tasks = await response.json();
        const task = tasks.find(t => t.id === id);
        
        if (task) {
            const newStatus = !task.completed;
            await updateTaskStatus(id, newStatus);
            
            if (newStatus) {
                showNotification('🎉 Parabéns! Tarefa concluída!', 'success');
                celebrate();
            } else {
                showNotification('Tarefa reaberta com sucesso', 'success');
            }
            
            loadTasks();
        }
    } catch (error) {
        showNotification('Erro ao alterar status', 'error');
    }
}

// Resto das funções (addTask, deleteTask, etc.) permanecem iguais à versão anterior
async function addTask() {
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDesc').value;
    
    if (!title.trim()) {
        showNotification('Por favor, digite um título para a tarefa', 'error');
        document.getElementById('taskTitle').focus();
        return;
    }
    
    try {
        const response = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: title.trim(), description: description.trim() })
        });
        
        if (response.ok) {
            document.getElementById('taskTitle').value = '';
            document.getElementById('taskDesc').value = '';
            showNotification('✨ Tarefa adicionada com sucesso!', 'success');
            loadTasks();
            
            // Efeito de vibração no botão
            const btn = document.querySelector('.btn-primary');
            btn.style.transform = 'scale(0.95)';
            setTimeout(() => btn.style.transform = '', 200);
        } else {
            const error = await response.json();
            showNotification(error.error, 'error');
        }
    } catch (error) {
        showNotification('Erro ao adicionar tarefa', 'error');
    }
}

async function updateTaskStatus(id, completed) {
    await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: completed })
    });
}

async function markAsPending(id) {
    await updateTaskStatus(id, false);
    showNotification('Tarefa marcada como pendente', 'success');
    loadTasks();
}

async function deleteTask(id) {
    if (confirm('⚠️ Tem certeza que deseja excluir esta tarefa? Esta ação não pode ser desfeita.')) {
        try {
            await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
            showNotification('🗑️ Tarefa excluída com sucesso!', 'success');
            loadTasks();
        } catch (error) {
            showNotification('Erro ao excluir tarefa', 'error');
        }
    }
}

async function openEditModal(id) {
    currentEditId = id;
    try {
        const response = await fetch('/api/tasks');
        const tasks = await response.json();
        const task = tasks.find(t => t.id === id);
        
        if (task) {
            document.getElementById('editTitle').value = task.title;
            document.getElementById('editDescription').value = task.description || '';
            document.getElementById('editModal').style.display = 'block';
            document.getElementById('editModal').style.animation = 'fadeIn 0.3s ease';
        }
    } catch (error) {
        showNotification('Erro ao carregar tarefa para edição', 'error');
    }
}

function closeModal() {
    const modal = document.getElementById('editModal');
    modal.style.animation = 'fadeOut 0.3s ease';
    setTimeout(() => {
        modal.style.display = 'none';
        modal.style.animation = '';
    }, 300);
    currentEditId = null;
}

async function saveEdit() {
    const title = document.getElementById('editTitle').value;
    const description = document.getElementById('editDescription').value;
    
    if (!title.trim()) {
        showNotification('O título não pode estar vazio', 'error');
        return;
    }
    
    try {
        await fetch(`/api/tasks/${currentEditId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: title.trim(), description: description.trim() })
        });
        
        showNotification('✏️ Tarefa atualizada com sucesso!', 'success');
        closeModal();
        loadTasks();
    } catch (error) {
        showNotification('Erro ao atualizar tarefa', 'error');
    }
}

function filterTasks(filter) {
    currentFilter = filter;
    loadTasks();
}

function updateActiveFilterButton() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        const btnFilter = btn.textContent.includes('Todas') ? 'all' :
                          btn.textContent.includes('Pendentes') ? 'pending' : 'completed';
        if (btnFilter === currentFilter) {
            btn.classList.add('active');
        }
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    
    // Permitir Enter para adicionar tarefa
    document.getElementById('taskTitle').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    
    // Efeito de vidro ao rolar
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.header');
        if (window.scrollY > 50) {
            header.style.backdropFilter = 'blur(10px)';
        } else {
            header.style.backdropFilter = 'none';
        }
    });
});

window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        closeModal();
    }
}