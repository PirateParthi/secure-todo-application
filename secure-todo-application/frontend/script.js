// Shared script for login, register, and todos pages
const SERVER_URL = "http://localhost:8080";
const token = localStorage.getItem("token");

// Login page logic
function login() {
    const email = document.getElementById("email").value; 
    const password = document.getElementById("password").value; 

fetch(`${SERVER_URL}/auth/login`, {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({ email: email, password: password})
})
    .then(response =>{
        if (!response.ok) {
                   return rseponse.json().then(data => {
              throw new Error(data.message);
        })
        }
        else{
            return response.json();
        }
})
        .then(data => {
            localStorage.setItem("token", data.token);
            window.location.href = "todos.html";
        })

    .catch(error => {
    alert(`Login failed: ${error.message}`);
})

}

// Register page logic
function register() {
    console.log("Register button clicked");
    const email = document.getElementById("email").value; 
    const password = document.getElementById("password").value; 

fetch(`${SERVER_URL}/auth/Register`,
     {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({ email: email,
            password: password})})
    .then(response =>{
        if (response.ok) {
            alert("Registration successful! Please log in.");
            window.location.href = "login.html";
        }
        else {
            return response.text().then(data => {
              throw new Error(data.message);
        })}
})
.catch(error => {
    alert(`Registration failed: ${error.message}`);
})
}

// Todos page logic
function createTodoCard(todo) {

    console.log("TODO FROM BACKEND:", todo);
    console.log("TODO COMPLETE:", todo.complete);

    const card = document.createElement("div");
    card.className = "todo-card";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";

    checkbox.checked = todo.complete ?? false;

    checkbox.addEventListener("change", function () {

        const updatedTodo = {
            id: todo.id,
            title: todo.title,
            description: todo.description || "",
            email: todo.email,
            complete: checkbox.checked
        };

        console.log("FINAL UPDATE OBJECT:", updatedTodo);
        console.log(
            "FINAL JSON:",
            JSON.stringify(updatedTodo)
        );

        updateTodoStatus(updatedTodo);
    });

    const span = document.createElement("span");
    span.textContent = todo.title;

    if (todo.complete) {
        span.style.textDecoration = "line-through";
        span.style.color = "gray";
    }

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";

    deleteButton.onclick = function () {
        deleteTodo(todo.id);
    };

    card.appendChild(checkbox);
    card.appendChild(span);
    card.appendChild(deleteButton);

    return card;
}
function loadTodos() {

    if (!token) {
        alert("You must be logged in to view todos.");
        window.location.href = "login.html";
        return;
    }

    const todoList = document.getElementById("todo-list");

    fetch(`${SERVER_URL}/todo/getTodo`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    })
    .then(async response => {

        if (!response.ok) {
            const text = await response.text();
            throw new Error(
                `HTTP ${response.status}: ${text || "Failed to load todos"}`
            );
        }

        return response.json();
    })
    .then(todos => {

        console.log("Todos:", todos);

        todoList.innerHTML = "";

        if (!todos || todos.length === 0) {
            todoList.innerHTML =
                "<p>No todos found. Add a new todo!</p>";
            return;
        }

        todos.forEach(todo => {
            todoList.appendChild(createTodoCard(todo));
        });

    })
    .catch(error => {

        console.error("Load Todos Error:", error);

        todoList.innerHTML =
            `<p style="color:red;">Failed to load todos: ${error.message}</p>`;
    });
}
function addTodo() {

    const input = document.getElementById("new-todo");
    const todoText = input.value.trim();

    console.log("Token:", token);

    fetch(`${SERVER_URL}/todo/create`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            title: todoText,
            description: "",
            isComplete: false,
            email: "pirateparthi9@gmail.com"
        })
    })
    .then(async response => {
    console.log("STATUS:", response.status);

    const responseText = await response.text();

    console.log("RESPONSE:", responseText);

    if (!response.ok) {
        throw new Error(
            `HTTP ${response.status}: ${responseText || "Empty response"}`
        );
    }

    return responseText ? JSON.parse(responseText) : null;
})
    .then(newTodo => {

        console.log("Created Todo:", newTodo);

        input.value = "";
        loadTodos();

    })
    .catch(error => {

        console.error("ADD TODO ERROR:", error);

        alert(`Add failed: ${error.message}`);
    });
}

function updateTodoStatus(todo) {

    const updatedTodo = {
        id: todo.id,
        title: todo.title,
        description: todo.description || "",
        email: todo.email,
        complete: Boolean(todo.complete)
    };

    console.log("Sending update:", updatedTodo);
    console.log("Sending JSON:", JSON.stringify(updatedTodo));

    fetch(`${SERVER_URL}/todo/add`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(updatedTodo)
    })
    .then(async response => {

        console.log("Update status:", response.status);

        const responseText = await response.text();

        console.log("Update response:", responseText);

        if (!response.ok) {
            throw new Error(
                //`Failed to update todo (${response.status}): ${responseText}`
            );
        }

        return responseText ? JSON.parse(responseText) : null;
    })
    .then(data => {

        console.log("Updated successfully:", data);

        loadTodos();

    })
    .catch(error => {

        console.error("Update error:", error);

        //alert(`Update failed: ${error.message}`);
    });
}
function deleteTodo(id) {

    fetch(`${SERVER_URL}/todo/delete?id=${id}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    })
    .then(async response => {

        console.log("Delete status:", response.status);

        if (!response.ok) {
            const text = await response.text();
            throw new Error(
                text || `Failed to delete todo (${response.status})`
            );
        }

        // DELETE API returns empty response, so DON'T use response.json()
        return;
    })
    .then(() => {

        console.log("Todo deleted successfully");

        loadTodos();

    })
    .catch(error => {

        console.error("Delete error:", error);

        alert(`Delete failed: ${error.message}`);
    });
}

// Page-specific initializations
document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("todo-list")) {
        loadTodos();
    }
});
