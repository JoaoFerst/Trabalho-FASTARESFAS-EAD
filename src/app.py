from flask import Flask, render_template, request, jsonify, redirect, url_for
from task_manager import TaskManager

app = Flask(__name__, template_folder="../templates", static_folder="static")
manager = TaskManager()

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/tasks", methods=["GET"])
def get_tasks():
    return jsonify([t.to_dict() for t in manager.get_all_tasks()])

@app.route("/api/tasks", methods=["POST"])
def create_task():
    data = request.get_json()
    try:
        task = manager.add_task(data.get("title", ""), data.get("description", ""))
        return jsonify(task.to_dict()), 201
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

@app.route("/api/tasks/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    data = request.get_json()
    try:
        task = manager.update_task(task_id, 
                                   title=data.get("title"),
                                   description=data.get("description"),
                                   completed=data.get("completed"))
        return jsonify(task.to_dict())
    except ValueError as e:
        return jsonify({"error": str(e)}), 404

@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    if manager.delete_task(task_id):
        return "", 204
    return jsonify({"error": "Tarefa não encontrada"}), 404

if __name__ == "__main__":
    app.run(debug=True)