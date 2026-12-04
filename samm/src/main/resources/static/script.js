
const API_URL = "/api/students";

let students = [];

const $ = id => document.getElementById(id);

function getId(student) {
    return student.studentID ?? student.id;
}

function getName(student) {
    return student.studentName ?? student.name ?? "";
}

function money(value) {
    return "₹" + Number(value || 0).toFixed(2);
}

// LOAD STUDENTS
async function loadStudents() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load students");
        }

        students = await response.json();

        if (!Array.isArray(students)) {
            students = [];
        }

        displayStudents();
        updateDashboard();

    } catch (error) {
        console.error(error);

        $("studentTable").innerHTML =
            `<tr><td colspan="7">Unable to load students. Check backend.</td></tr>`;
    }
}

// DISPLAY STUDENTS
function displayStudents() {
    const table = $("studentTable");

    if (students.length === 0) {
        table.innerHTML =
            `<tr><td colspan="7">No student records found.</td></tr>`;
        return;
    }

    table.innerHTML = students.map(student => `
        <tr>
            <td>${getId(student)}</td>
            <td>${escapeHTML(getName(student))}</td>
            <td>${escapeHTML(student.roomNumber || "")}</td>
            <td>${escapeHTML(student.admissionDate || "")}</td>
            <td>${money(student.feesPaid)}</td>
            <td>${money(student.pendingFees)}</td>
            <td>
                <button class="edit"
                    onclick="editStudent('${getId(student)}')">
                    Edit
                </button>

                <button class="delete"
                    onclick="deleteStudent('${getId(student)}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

// UPDATE DASHBOARD
function updateDashboard() {
    const total = students.length;

    const pending = students.reduce(
        (sum, student) =>
            sum + Number(student.pendingFees || 0),
        0
    );

    $("totalStudents").textContent = total;
    $("totalPendingFees").textContent = money(pending);
}

// ADD OR UPDATE STUDENT
$("studentForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const id = $("studentId").value;

    const student = {
        studentName: $("studentName").value.trim(),
        roomNumber: $("roomNumber").value.trim(),
        admissionDate: $("admissionDate").value,
        feesPaid: Number($("feesPaid").value),
        pendingFees: Number($("pendingFees").value)
    };

    if (student.feesPaid < 0 || student.pendingFees < 0) {
        showMessage("Fees cannot be negative.", true);
        return;
    }

    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(student)
        });

        if (!response.ok) {
            throw new Error("Unable to save student");
        }

        resetForm();
        await loadStudents();

        showMessage(
            id ? "Student updated successfully!" :
                 "Student added successfully!"
        );

    } catch (error) {
        showMessage(error.message, true);
    }
});

// EDIT STUDENT
function editStudent(id) {
    const student = students.find(
        item => String(getId(item)) === String(id)
    );

    if (!student) return;

    $("studentId").value = getId(student);
    $("studentName").value = getName(student);
    $("roomNumber").value = student.roomNumber || "";
    $("admissionDate").value = student.admissionDate || "";
    $("feesPaid").value = student.feesPaid ?? 0;
    $("pendingFees").value = student.pendingFees ?? 0;

    $("formTitle").textContent = "Update Student";
    $("saveButton").textContent = "Update Student";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// DELETE STUDENT
async function deleteStudent(id) {
    if (!confirm("Do you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete student");
        }

        await loadStudents();
        showMessage("Student deleted successfully!");

    } catch (error) {
        showMessage(error.message, true);
    }
}

// CLEAR FORM
function resetForm() {
    $("studentForm").reset();
    $("studentId").value = "";
    $("formTitle").textContent = "Add Student";
    $("saveButton").textContent = "Save Student";
    showMessage("");
}

// DISPLAY MESSAGE
function showMessage(message, isError = false) {
    $("message").textContent = message;
    $("message").style.color =
        isError ? "red" : "green";
}

// SAFE TEXT DISPLAY
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// START APPLICATION
loadStudents();
