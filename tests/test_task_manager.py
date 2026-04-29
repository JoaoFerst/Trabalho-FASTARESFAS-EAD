import pytest
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../src')))
from task_manager import TaskManager

def test_add_task():
    manager = TaskManager()
    task = manager.add_task("Estudar pytest", "Revisar testes")
    assert task.title == "Estudar pytest"
    assert len(manager.get_all_tasks()) == 1

def test_add_task_empty_title():
    manager = TaskManager()
    with pytest.raises(ValueError, match="Título da tarefa é obrigatório"):
        manager.add_task("")

def test_update_task():
    manager = TaskManager()
    task = manager.add_task("Original")
    manager.update_task(task.id, title="Atualizado")
    assert manager.get_task(task.id).title == "Atualizado"

def test_delete_task():
    manager = TaskManager()
    task = manager.add_task("Deletar")
    assert manager.delete_task(task.id) == True
    assert manager.get_task(task.id) is None

def test_filter_by_status():
    manager = TaskManager()
    t1 = manager.add_task("Tarefa 1")
    t2 = manager.add_task("Tarefa 2")
    manager.update_task(t2.id, completed=True)
    
    pending = manager.filter_by_status(completed=False)
    completed = manager.filter_by_status(completed=True)
    
    assert len(pending) == 1
    assert len(completed) == 1