
const API_URL = "/api/students";
let editingStudentId = null;

async function loadStudents() {
    const table = document.getElementById("studentTable");

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load students");
        }

        const students = await response.json();

        document.getElementById("totalStudents").textContent =
            students.length;

        const pending = students.reduce(
            (sum, student) => sum + Number(student.pendingFees || 0), 0
        );

        document.getElementById("totalPending").textContent =
            "₹" + pending.toFixed(2);

        table.innerHTML = "";

        if (students.length === 0) {
            table.innerHTML =
                '<tr><td colspan="7">No students found.</td></tr>';
            return;
        }

        students.forEach(student => {
            const row = document.createElement("tr");

            const values = [
                student.studentID,
                student.studentName,
                student.roomNumber,
                student.admissionDate,
                student.feesPaid,
                student.pendingFees
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");

            // Edit button
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = () => editStudent(student);

            // Delete button
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.onclick = () =>
                deleteStudent(student.studentID);

            actionCell.appendChild(editButton);
            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);

            table.appendChild(row);
        });

    } catch (error) {
        table.innerHTML =
            '<tr><td colspan="7">Unable to load students. Check backend.</td></tr>';
        console.error(error);
    }
}

// Edit student
function editStudent(student) {
    editingStudentId = student.studentID;

    document.getElementById("studentName").value =
        student.studentName || "";

    document.getElementById("roomNumber").value =
        student.roomNumber || "";

    document.getElementById("admissionDate").value =
        student.admissionDate || "";

    document.getElementById("feesPaid").value =
        student.feesPaid ?? 0;

    document.getElementById("pendingFees").value =
        student.pendingFees ?? 0;

    document.querySelector("#studentForm button[type='submit']")
        .textContent = "Update Student";

    document.getElementById("message").textContent =
        "Editing student ID: " + student.studentID;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Add or update student
document.getElementById("studentForm").addEventListener(
    "submit", async function(event) {
        event.preventDefault();

        const student = {
            studentName: document.getElementById("studentName").value,
            roomNumber: document.getElementById("roomNumber").value,
            admissionDate: document.getElementById("admissionDate").value,
            feesPaid: Number(document.getElementById("feesPaid").value),
            pendingFees: Number(document.getElementById("pendingFees").value)
        };

        const message = document.getElementById("message");

        try {
            const isEditing = editingStudentId !== null;

            const response = await fetch(
                isEditing ? API_URL + "/" + editingStudentId : API_URL,
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(student)
                }
            );

            if (!response.ok) {
                throw new Error("Could not save student details");
            }

            message.textContent = isEditing
                ? "Student updated successfully!"
                : "Student added successfully!";

            message.style.color = "green";

            editingStudentId = null;
            this.reset();

            document.querySelector("#studentForm button[type='submit']")
                .textContent = "Add Student";

            await loadStudents();

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "red";
        }
    }
);

// Delete student
async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(API_URL + "/" + id, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Could not delete student");
        }

        await loadStudents();

    } catch (error) {
        alert(error.message);
    }
}

loadStudents();
