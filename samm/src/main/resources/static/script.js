
const API_URL = "/api/students";

let students = [];
let editingStudentId = null;

const $ = (id) => document.getElementById(id);

async function loadStudents() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load students");
        }

        students = await response.json();

        $("totalStudents").textContent = students.length;

        const totalPending = students.reduce(
            (sum, student) => sum + Number(student.pendingFees || 0),
            0
        );

        $("totalPending").textContent =
            "₹" + totalPending.toFixed(2);

        displayStudents();

    } catch (error) {
        console.error(error);
        $("studentTable").innerHTML =
            '<tr><td colspan="7">Unable to load students.</td></tr>';
    }
}

function displayStudents() {
    const table = $("studentTable");

    if (students.length === 0) {
        table.innerHTML =
            '<tr><td colspan="7">No students found.</td></tr>';
        return;
    }

    table.innerHTML = students.map(student => `
        <tr>
            <td>${student.studentID ?? student.id}</td>
            <td>${student.studentName ?? student.name}</td>
            <td>${student.roomNumber}</td>
            <td>${student.admissionDate}</td>
            <td>₹${Number(student.feesPaid || 0).toFixed(2)}</td>
            <td>₹${Number(student.pendingFees || 0).toFixed(2)}</td>
            <td>
                <button onclick="editStudent(${student.studentID ?? student.id})">
                    Edit
                </button>
                <button onclick="deleteStudent(${student.studentID ?? student.id})">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

function editStudent(id) {
    const student = students.find(
        s => String(s.studentID ?? s.id) === String(id)
    );

    if (!student) return;

    editingStudentId = id;

    $("studentId").value = id;
    $("studentName").value = student.studentName ?? student.name ?? "";
    $("roomNumber").value = student.roomNumber ?? "";
    $("admissionDate").value = student.admissionDate ?? "";
    $("feesPaid").value = student.feesPaid ?? 0;
    $("pendingFees").value = student.pendingFees ?? 0;

    $("saveButton").textContent = "Update Student";
}

function resetForm() {
    $("studentForm").reset();
    $("studentId").value = "";
    editingStudentId = null;
    $("saveButton").textContent = "Save Student";
    $("message").textContent = "";
}

$("studentForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const student = {
        studentName: $("studentName").value,
        roomNumber: $("roomNumber").value,
        admissionDate: $("admissionDate").value,
        feesPaid: Number($("feesPaid").value),
        pendingFees: Number($("pendingFees").value)
    };

    if (student.feesPaid < 0 || student.pendingFees < 0) {
        $("message").textContent = "Fees cannot be negative.";
        return;
    }

    const url = editingStudentId
        ? `${API_URL}/${editingStudentId}`
        : API_URL;

    const method = editingStudentId ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(student)
        });

        if (!response.ok) {
            throw new Error("Unable to save student.");
        }

        resetForm();
        $("message").textContent = "Student saved successfully.";

        await loadStudents();

    } catch (error) {
        $("message").textContent = error.message;
    }
});

async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete student.");
        }

        $("message").textContent = "Student deleted successfully.";

        await loadStudents();

    } catch (error) {
        $("message").textContent = error.message;
    }
}

loadStudents();
