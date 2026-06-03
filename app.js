import { initializeApp } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    deleteDoc,
    updateDoc,
    doc,
    onSnapshot
}
from "https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js";

import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged
}
from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyAAW86dKijO_LfmpHksNQMM97ZxbMckU4k",
    authDomain: "taskflow-bd-c5c5d.firebaseapp.com",
    projectId: "taskflow-bd-c5c5d",
    storageBucket: "taskflow-bd-c5c5d.firebasestorage.app",
    messagingSenderId: "37617366729",
    appId: "1:37617366729:web:981ed09541973453f1ff18",
    measurementId: "G-XSME5XLRGG"
  };


const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

const auth = getAuth(app);

const provider = new GoogleAuthProvider();

const loginScreen = document.getElementById("loginScreen");
const appScreen = document.getElementById("appScreen");

const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskList = document.getElementById("taskList");

const userEmail = document.getElementById("userEmail");

let tasks = [];

loginBtn.addEventListener("click", async () => {

    await signInWithPopup(auth, provider);

});

logoutBtn.addEventListener("click", async () => {

    await signOut(auth);

});

onAuthStateChanged(auth, (user) => {

    if(user){

        loginScreen.style.display = "none";
        appScreen.style.display = "block";

        userEmail.textContent = user.email;

        loadTasks();

    }
    else{

        loginScreen.style.display = "block";
        appScreen.style.display = "none";

    }

});

function loadTasks(){

    const user = auth.currentUser;

    onSnapshot(collection(db,"tasks"), snapshot => {

        tasks = [];

        snapshot.forEach(docu => {

            const data = docu.data();

            if(data.uid === user.uid){

                tasks.push({
                    id: docu.id,
                    ...data
                });

            }

        });

        renderTasks();

    });

}

document.getElementById("addTaskBtn").addEventListener("click", addTask);

async function addTask(){

    const text = taskInput.value.trim();

    if(!text) return;

    const user = auth.currentUser;

    await addDoc(collection(db,"tasks"),{

        text,
        completed:false,
        dueDate:taskDate.value || null,
        uid:user.uid,
        createdAt:Date.now()

    });

    taskInput.value = "";
    taskDate.value = "";

}

window.deleteTask = async(id)=>{

    await deleteDoc(doc(db,"tasks",id));

};

window.toggleTask = async(id,current)=>{

    await updateDoc(doc(db,"tasks",id),{

        completed:!current

    });

};

window.addToCalendar = (title,date)=>{

    if(!date) return;

    const start = new Date(date)
        .toISOString()
        .replace(/[-:]/g,"")
        .split(".")[0] + "Z";

    const url =
        `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${start}/${start}`;

    window.open(url,"_blank");

};

function renderTasks(){

    taskList.innerHTML = "";

    tasks.forEach(task=>{

        const div = document.createElement("div");

        div.className = "task";

        div.innerHTML = `

        <div class="task-left">

            <input
                type="checkbox"
                ${task.completed ? "checked" : ""}
                onchange="toggleTask('${task.id}',${task.completed})">

            <div>

                <div class="${task.completed ? 'completed' : ''}">
                    ${task.text}
                </div>

                ${
                    task.dueDate
                    ?
                    `<div class="task-date">
                        📅 ${new Date(task.dueDate).toLocaleString()}
                    </div>`
                    : ""
                }

            </div>

        </div>

        <div class="actions">

            <button
                class="calendar-btn"
                onclick="addToCalendar('${task.text}','${task.dueDate}')">
                📅
            </button>

            <button
                class="delete-btn"
                onclick="deleteTask('${task.id}')">
                🗑
            </button>

        </div>

        `;

        taskList.appendChild(div);

    });

}