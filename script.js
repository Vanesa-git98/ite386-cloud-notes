let notes = ["This is my first note!",
"Remember to submit the assignment on time", "Finish the project by Friday"];

function displayNotes() {
    const notesList = document.getElementById("notesList");
    notesList.innerHTML = '';

    notes.forEach(function (note) {
        const noteItem = document.createElement('div');
        noteItem.classList.add("note");
        noteItem.textContent = note;
        notesList.appendChild(noteItem);
    });
}

document.getElementById("noteForm").addEventListener('submit', function (e) {
    e.preventDefault(); // Prevent form submission from reloading the page
    const noteInput = document.getElementById('noteInput');
    const newNote = noteInput.value.trim();

    if (newNote !== '') {
        notes.push(newNote);
        noteInput.value = ''; // Clear the input field
        displayNotes(); // Update the displayed notes
    }
});

// Initial display of notes
displayNotes();