const API = "http://localhost:8000";
let TOKEN = "";

// Display output
function show(data) {
    document.getElementById("output").innerText = JSON.stringify(data, null, 2);
}

// Create user
async function createUser() {
    let res = await fetch(`${API}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        })
    });

    show(await res.json());
}

// Login
async function login() {
    let res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: document.getElementById("loginEmail").value,
            password: document.getElementById("loginPassword").value
        })
    });

    let data = await res.json();
    TOKEN = data.access_token;
    alert("login suceesfully")
    show(data);
}

// Get all users
async function getUsers() {
    let res = await fetch(`${API}/users`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${TOKEN}`
        }
    });

    show(await res.json());
}
// ---------------------------
//   CREATE ROLE
// ---------------------------
function createRole() {
    const name = document.getElementById("roleName").value;
    const version = parseInt(document.getElementById("roleVersion").value);
    const is_active = document.getElementById("roleActive").checked;

    fetch("http://localhost:8000/roles", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `${TOKEN}` // <--- Must be admin token
        },
        body: JSON.stringify({
            name: name,
            version: version,
            is_active: is_active
        })
    })
        .then(res => {
            if (!res.ok) throw new Error("Forbidden: User is not admin");
            return res.json();
        })
        .then(data => {
            alert("Role Created!");
            console.log(data);
        })
        .catch(err => console.error(err));
}



function assignRole() {
    const user_id = document.getElementById("assignUserId").value;
    const role_id = document.getElementById("assignRoleId").value;

    fetch("http://localhost:8000/assign-role", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${TOKEN}` // must be admin
        },
        body: JSON.stringify({ user_id, role_id })
    })
        .then(res => {
            if (!res.ok) throw new Error("Failed to assign role");
            return res.json();
        })
        .then(data => alert("Role assigned successfully!"))
        .catch(err => console.error(err));
}
