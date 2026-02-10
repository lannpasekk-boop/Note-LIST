document.addEventListener("DOMContentLoaded", function(){

function getNotes(){
    return JSON.parse(localStorage.getItem("notes_pro")) || [];
}

function saveNotes(notes){
    localStorage.setItem("notes_pro", JSON.stringify(notes));
}

const sound = {
    add: new Audio("add.mp3"),
    delete: new Audio("add.mp3"),
    done: new Audio("done.mp3"),
    drag: new Audio("add.mp3")
};

function playSound(type){
    if(!sound[type]) return;
    sound[type].currentTime = 0;
    sound[type].play().catch(()=>{});
}

function addNote(){
    const input = document.getElementById("noteInput");
    const text = input.value.trim();
    if(!text) return;

    let notes = getNotes();

    notes.push({
        id: Date.now(),
        text: text,
        done: false,
        date: new Date().toLocaleString()
    });

    saveNotes(notes);
    playSound("add");
    renderNotes();
    input.value = "";
}

function renderNotes(){

    const list = document.getElementById("noteList");
    list.innerHTML = "";

    let notes = getNotes();

    const searchText = document.getElementById("searchInput")?.value.toLowerCase() || "";
    const filter = document.getElementById("filterSelect")?.value || "all";

    notes = notes.filter(n=>{
        if(searchText && !n.text.toLowerCase().includes(searchText)) return false;
        if(filter === "done" && !n.done) return false;
        if(filter === "active" && n.done) return false;
        return true;
    });

    notes.forEach(note => {

        const li = document.createElement("li");
        li.className = "note-item";
        li.draggable = true;
        li.dataset.id = note.id;

        const left = document.createElement("div");
        left.className = "note-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = note.done;

        checkbox.addEventListener("change", ()=>{
            updateNote(note.id, { done: checkbox.checked });
            playSound("done");
        });

        const text = document.createElement("span");
        text.textContent = note.text;
        text.className = "note-text";

        if(note.done) text.classList.add("done");

        text.addEventListener("click", ()=>{

            if(li.querySelector(".edit-input")) return;

            const input = document.createElement("input");
            input.type = "text";
            input.value = note.text;
            input.className = "edit-input";

            text.replaceWith(input);
            input.focus();
            input.select();

            function cancelEdit(){
                renderNotes();
            }

            function saveEdit(){
                const newText = input.value.trim();
                if(newText){
                    updateNote(note.id,{ text:newText });
                }else{
                    renderNotes();
                }
            }

            input.addEventListener("keydown", e=>{
                if(e.key === "Enter"){
                    e.preventDefault();
                    saveEdit();
                }
                if(e.key === "Escape"){
                    cancelEdit();
                }
            });

            input.addEventListener("blur", cancelEdit);

        });

        const date = document.createElement("small");
        date.textContent = note.date;
        date.className = "note-date";

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "✕";
        deleteBtn.className = "delete";

        deleteBtn.addEventListener("click", ()=>{
            deleteNote(note.id);
            playSound("delete");
        });

        const right = document.createElement("div");
        right.className = "note-right";
        right.appendChild(date);
        right.appendChild(deleteBtn);

        left.appendChild(checkbox);
        left.appendChild(text);

        li.appendChild(left);
        li.appendChild(right);

        addDragEvents(li);

        list.appendChild(li);
    });
}

function updateNote(id, newData){
    let notes = getNotes();
    notes = notes.map(n => n.id === id ? {...n, ...newData} : n);
    saveNotes(notes);
    renderNotes();
}

function deleteNote(id){
    let notes = getNotes();
    notes = notes.filter(n => n.id !== id);
    saveNotes(notes);
    renderNotes();
}

function addDragEvents(item){
    item.addEventListener("dragstart", ()=>{
        item.classList.add("dragging");
        playSound("drag");
    });

    item.addEventListener("dragend", ()=>{
        item.classList.remove("dragging");
        saveOrderFromDOM();
    });
}

const list = document.getElementById("noteList");

list.addEventListener("dragover", e=>{
    e.preventDefault();

    const dragging = document.querySelector(".dragging");
    const after = getAfterElement(list, e.clientY);

    if(after == null) list.appendChild(dragging);
    else list.insertBefore(dragging, after);
});

function getAfterElement(container, y){

    const els = [...container.querySelectorAll(".note-item:not(.dragging)")];

    return els.reduce((closest, child)=>{

        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height/2;

        if(offset < 0 && offset > closest.offset){
            return {offset, element: child};
        } else return closest;

    }, {offset: Number.NEGATIVE_INFINITY}).element;
}

function saveOrderFromDOM(){

    const ids = [...document.querySelectorAll(".note-item")]
        .map(el => Number(el.dataset.id));

    let notes = getNotes();

    notes.sort((a,b)=> ids.indexOf(a.id) - ids.indexOf(b.id));

    saveNotes(notes);
}

document.getElementById("noteInput").addEventListener("keydown", e=>{
    if(e.key === "Enter"){
        e.preventDefault();
        addNote();
    }
});

document.getElementById("searchInput")?.addEventListener("input", renderNotes);
document.getElementById("filterSelect")?.addEventListener("change", renderNotes);

const darkToggle = document.getElementById("darkToggle");

if(localStorage.getItem("dark_mode_notes") === "true"){
    document.body.classList.add("dark");
}

darkToggle?.addEventListener("click", ()=>{
    document.body.classList.toggle("dark");

    localStorage.setItem(
        "dark_mode_notes",
        document.body.classList.contains("dark")
    );
});

window.addNote = addNote;

renderNotes();

});
