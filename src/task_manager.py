class Task:
    def __init__(self, id, title, description="", completed=False):
        self.id = id
        self.title = title
        self.description = description
        self.completed = completed
        self.created_at = None  # Poderia adicionar timestamp

    def to_dict(self):
        return {
            "id": self.id, 
            "title": self.title, 
            "description": self.description, 
            "completed": self.completed
        }

class TaskManager:
    def __init__(self):
        self.tasks = []
        self.next_id = 1

    def add_task(self, title, description=""):
        if not title or not title.strip():
            raise ValueError("Título da tarefa é obrigatório")
        if len(title) > 100:
            raise ValueError("Título muito longo (máximo 100 caracteres)")
        
        task = Task(self.next_id, title.strip(), description.strip() if description else "")
        self.tasks.append(task)
        self.next_id += 1
        return task

    def get_all_tasks(self):
        return self.tasks

    def get_task(self, task_id):
        for task in self.tasks:
            if task.id == task_id:
                return task
        return None

    def update_task(self, task_id, title=None, description=None, completed=None):
        task = self.get_task(task_id)
        if not task:
            raise ValueError(f"Tarefa com id {task_id} não encontrada")
        
        if title is not None:
            if not title.strip():
                raise ValueError("Título não pode ser vazio")
            if len(title) > 100:
                raise ValueError("Título muito longo (máximo 100 caracteres)")
            task.title = title.strip()
        
        if description is not None:
            task.description = description.strip() if description else ""
            
        if completed is not None:
            task.completed = completed
            
        return task

    def delete_task(self, task_id):
        task = self.get_task(task_id)
        if task:
            self.tasks.remove(task)
            return True
        return False

    # Feature adicional: filtrar tarefas por status
    def filter_by_status(self, completed=None):
        if completed is None:
            return self.tasks
        return [t for t in self.tasks if t.completed == completed]
    
    # Feature adicional: buscar tarefas por texto
    def search_tasks(self, query):
        query = query.lower()
        return [t for t in self.tasks if query in t.title.lower() or query in t.description.lower()]