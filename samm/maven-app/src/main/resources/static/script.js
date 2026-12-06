
const API_URL = "/api/students";

let students = [];
let selectedStudentId = null;

const $ = (id) => document.getElementById(id);

/* STUDENT HELPERS */

function getId(student) {
    return student.studentID ?? student.id;
}

function getName(student) {
    return student.studentName ?? student.name ?? "";
}

function money(value) {
    return "₹" + Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

/* STUDENT NAME VALIDATION */

const studentNameInput = $("studentName");

studentNameInput.addEventListener("keydown", function(event) {

    if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
    }

    const allowedKeys = [
        "Backspace",
        "Delete",
        "Tab",
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
        "Enter"
    ];

    if (allowedKeys.includes(event.key)) {
        return;
    }

    if (!/^[A-Za-z ]$/.test(event.key)) {
        event.preventDefault();
        return;
    }

    if (
        event.key === " " &&
        (
            this.selectionStart === 0 ||
            this.value[this.selectionStart - 1] === " "
        )
    ) {
        event.preventDefault();
    }

});

studentNameInput.addEventListener("input", function() {

    const cursorPosition = this.selectionStart;

    const originalValue = this.value;

    const cleanedValue = originalValue
        .replace(/[^A-Za-z ]/g, "")
        .replace(/\s+/g, " ")
        .replace(/^ /, "");

    if (originalValue !== cleanedValue) {

        this.value = cleanedValue;

        const newPosition = Math.min(
            cursorPosition,
            cleanedValue.length
        );

        this.setSelectionRange(newPosition, newPosition);
    }

});

/* SINGLE-PAGE NAVIGATION */

function showSection(sectionId) {

    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.remove("active");
    });

    const selectedSection = $(sectionId);

    if (selectedSection) {
        selectedSection.classList.add("active");
    }

    document.querySelectorAll(".nav-link").forEach(link => {

        link.classList.toggle(
            "active",
            link.dataset.target === sectionId
        );

    });

}

document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", function() {
        showSection(this.dataset.target);
    });

});

function showRegistration() {
    showSection("registration");
    $("studentName").focus();
}

/* MESSAGES */

function showMessage(message, isError = false) {

    $("message").textContent = message;

    $("message").style.color = isError
        ? "#d14343"
        : "#16845b";

}

function resetForm() {

    $("studentForm").reset();

    $("studentId").value = "";

    $("formTitle").textContent = "Register New Student";

    $("saveButton").textContent = "Save Student";

    showMessage("");

}

/* LOAD STUDENTS */

async function loadStudents() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load student records.");
        }

        students = await response.json();

        if (!Array.isArray(students)) {
            students = [];
        }

        renderDashboard();

        renderStudents();

        renderReports();

    } catch (error) {

        console.error("Load students error:", error);

        $("studentTable").innerHTML =
            `<tr><td colspan="7" class="empty">
                Unable to load students. Check your backend.
            </td></tr>`;

    }

}

/* DASHBOARD */

function renderDashboard() {

    const rooms = new Set(
        students.map(s => s.roomNumber).filter(Boolean)
    );

    const pending = students.reduce(
        (sum, s) => sum + Number(s.pendingFees || 0),
        0
    );

    const defaulters = students.filter(
        s => Number(s.pendingFees || 0) > 0
    );

    $("totalStudents").textContent = students.length;

    $("occupiedRooms").textContent = rooms.size;

    $("totalPendingFees").textContent = money(pending);

    $("totalDefaulters").textContent = defaulters.length;

}

/* STUDENT RECORDS */

function renderStudents() {

    const search = $("studentSearch").value.toLowerCase();

    const filtered = students.filter(s =>

        getName(s).toLowerCase().includes(search) ||

        String(s.roomNumber || "").toLowerCase().includes(search) ||

        String(getId(s) || "").toLowerCase().includes(search)

    );

    if (!filtered.length) {

        $("studentTable").innerHTML =
            `<tr><td colspan="7" class="empty">
                No students found.
            </td></tr>`;

        return;
    }

    $("studentTable").innerHTML = filtered.map(s => `

        <tr>

            <td>${escapeHTML(getId(s))}</td>

            <td>${escapeHTML(getName(s))}</td>

            <td>${escapeHTML(s.roomNumber || "")}</td>

            <td>${escapeHTML(s.admissionDate || "")}</td>

            <td>${money(s.feesPaid)}</td>

            <td>${money(s.pendingFees)}</td>

            <td>

                <button
                    class="action-btn edit-btn"
                    onclick="editStudent('${escapeHTML(getId(s))}')">
                    Edit
                </button>

                <button
                    class="action-btn delete-btn"
                    onclick="deleteStudent('${escapeHTML(getId(s))}')">
                    Delete
                </button>

            </td>

        </tr>

    `).join("");

}

/* REPORTS */

function renderReports() {

    const defaulters = students.filter(
        s => Number(s.pendingFees || 0) > 0
    );

    $("defaulterTable").innerHTML = defaulters.length

        ? defaulters.map(s => `

            <tr>

                <td>${escapeHTML(getId(s))}</td>

                <td>${escapeHTML(getName(s))}</td>

                <td>${escapeHTML(s.roomNumber || "")}</td>

                <td>${money(s.pendingFees)}</td>

            </tr>

        `).join("")

        : `<tr><td colspan="4" class="empty">
            No pending fee defaulters.
        </td></tr>`;

    const occupants = [...students].sort((a, b) =>

        String(a.roomNumber || "").localeCompare(
            String(b.roomNumber || "")
        )

    );

    $("roomOccupantTable").innerHTML = occupants.length

        ? occupants.map(s => `

            <tr>

                <td>${escapeHTML(s.roomNumber || "")}</td>

                <td>${escapeHTML(getId(s))}</td>

                <td>${escapeHTML(getName(s))}</td>

            </tr>

        `).join("")

        : `<tr><td colspan="3" class="empty">
            No room occupants found.
        </td></tr>`;

    searchAdmissions();

}

/* ADMISSIONS SEARCH */

function searchAdmissions() {

    const start = $("startDate").value;

    const end = $("endDate").value;

    if (start && end && start > end) {

        $("admissionTable").innerHTML =
            `<tr><td colspan="4" class="empty">
                Start date must be before end date.
            </td></tr>`;

        return;
    }

    const results = students.filter(s => {

        const date = s.admissionDate || "";

        return date &&
            (!start || date >= start) &&
            (!end || date <= end);

    });

    $("admissionTable").innerHTML = results.length

        ? results.map(s => `

            <tr>

                <td>${escapeHTML(getId(s))}</td>

                <td>${escapeHTML(getName(s))}</td>

                <td>${escapeHTML(s.roomNumber || "")}</td>

                <td>${escapeHTML(s.admissionDate || "")}</td>

            </tr>

        `).join("")

        : `<tr><td colspan="4" class="empty">
            No admissions found for this date range.
        </td></tr>`;

}

/* EDIT STUDENT */

function editStudent(id) {

    const student = students.find(
        s => String(getId(s)) === String(id)
    );

    if (!student) return;

    $("studentId").value = getId(student);

    $("studentName").value = getName(student);

    $("roomNumber").value = student.roomNumber || "";

    $("admissionDate").value = student.admissionDate || "";

    $("feesPaid").value = student.feesPaid ?? 0;

    $("pendingFees").value = student.pendingFees ?? 0;

    $("formTitle").textContent = "Update Student Details";

    $("saveButton").textContent = "Update Student";

    showRegistration();

}

/* CUSTOM DELETE MODAL - OPEN */

function deleteStudent(id) {

    const student = students.find(
        s => String(getId(s)) === String(id)
    );

    if (!student) {
        showMessage("Student record not found.", true);
        return;
    }

    selectedStudentId = id;

    $("deleteModalMessage").textContent =
        `Are you sure you want to delete ${getName(student)}? This action cannot be undone.`;

    $("deleteModal").classList.add("show");

    $("deleteModal").setAttribute("aria-hidden", "false");

    $("confirmDeleteButton").disabled = false;

    $("confirmDeleteButton").textContent = "Delete";

    $("confirmDeleteButton").focus();

}

/* CUSTOM DELETE MODAL - CLOSE */

function closeDeleteModal() {

    $("deleteModal").classList.remove("show");

    $("deleteModal").setAttribute("aria-hidden", "true");

    selectedStudentId = null;

}

/* CONFIRM DELETE - CALL BACKEND */

async function confirmDelete() {

    if (selectedStudentId === null) {
        return;
    }

    const id = selectedStudentId;

    const deleteButton = $("confirmDeleteButton");

    deleteButton.disabled = true;

    deleteButton.textContent = "Deleting...";

    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {

            const errorText = await response.text();

            throw new Error(
                errorText || "Unable to delete student. Check your backend."
            );

        }

        // Close modal after successful deletion.
        closeDeleteModal();

        // Refresh dashboard and student records.
        await loadStudents();

        showMessage("Student deleted successfully.");

    } catch (error) {

        console.error("Delete error:", error);

        $("deleteModalMessage").textContent = error.message;

        $("confirmDeleteButton").disabled = false;

        $("confirmDeleteButton").textContent = "Try Again";

    }

}

/* CLOSE MODAL BY CLICKING OUTSIDE */

$("deleteModal").addEventListener("click", function(event) {

    if (event.target === this) {
        closeDeleteModal();
    }

});

/* CLOSE MODAL USING ESCAPE KEY */

document.addEventListener("keydown", function(event) {

    if (
        event.key === "Escape" &&
        $("deleteModal").classList.contains("show")
    ) {
        closeDeleteModal();
    }

});

/* ADD / UPDATE STUDENT */

$("studentForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const id = $("studentId").value;

    const studentName = $("studentName").value.trim();

    if (!/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(studentName)) {

        showMessage(
            "Student name must contain only English letters and spaces.",
            true
        );

        $("studentName").focus();

        return;
    }

    const student = {

        studentName: studentName,

        roomNumber: $("roomNumber").value,

        admissionDate: $("admissionDate").value,

        feesPaid: Number($("feesPaid").value),

        pendingFees: Number($("pendingFees").value)

    };

    if (student.feesPaid < 0 || student.pendingFees < 0) {

        showMessage("Fees cannot be negative.", true);

        return;
    }

    const url = id
        ? `${API_URL}/${encodeURIComponent(id)}`
        : API_URL;

    const method = id
        ? "PUT"
        : "POST";

    try {

        const response = await fetch(url, {

            method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(student)

        });

        if (!response.ok) {

            throw new Error(
                "Could not save student. Check the backend fields."
            );

        }

        resetForm();

        await loadStudents();

        showMessage(
            id
                ? "Student updated successfully!"
                : "Student registered successfully!"
        );

        showSection("students");

    } catch (error) {

        console.error("Save error:", error);

        showMessage(error.message, true);

    }

});

/* HTML SECURITY */

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({

        "&": "&amp;",

        "<": "&lt;",

        ">": "&gt;",

        '"': "&quot;",

        "'": "&#39;"

    })[char]);

}

/* EVENT LISTENERS */

$("studentSearch").addEventListener("input", renderStudents);

$("searchAdmissions").addEventListener(
    "click",
    searchAdmissions
);

$("clearAdmissions").addEventListener("click", () => {

    $("startDate").value = "";

    $("endDate").value = "";

    searchAdmissions();

});

/* INITIALIZE APPLICATION */

showSection("dashboard");

loadStudents();
