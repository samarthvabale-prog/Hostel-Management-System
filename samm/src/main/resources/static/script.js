const API_URL = "/api/students";
let students = [];
const $ = (id) => document.getElementById(id);

function getId(student) { return student.studentID ?? student.id; }
function getName(student) { return student.studentName ?? student.name ?? ""; }

function money(value) {
  return "₹" + Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/* SINGLE-PAGE NAVIGATION */
function showSection(sectionId) {
  document.querySelectorAll(".page-section").forEach(section => {
    section.classList.remove("active");
  });

  const selectedSection = $(sectionId);
  if (selectedSection) selectedSection.classList.add("active");

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.target === sectionId);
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

function showMessage(message, isError = false) {
  $("message").textContent = message;
  $("message").style.color = isError ? "#d14343" : "#16845b";
}

function resetForm() {
  $("studentForm").reset();
  $("studentId").value = "";
  $("formTitle").textContent = "Register New Student";
  $("saveButton").textContent = "Save Student";
  showMessage("");
}

async function loadStudents() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Could not load student records.");

    students = await response.json();
    if (!Array.isArray(students)) students = [];

    renderDashboard();
    renderStudents();
    renderReports();
  } catch (error) {
    console.error(error);
    $("studentTable").innerHTML =
      `<tr><td colspan="7" class="empty">Unable to load students. Check your backend.</td></tr>`;
  }
}

function renderDashboard() {
  const rooms = new Set(students.map(s => s.roomNumber).filter(Boolean));
  const pending = students.reduce((sum, s) => sum + Number(s.pendingFees || 0), 0);
  const defaulters = students.filter(s => Number(s.pendingFees || 0) > 0);

  $("totalStudents").textContent = students.length;
  $("occupiedRooms").textContent = rooms.size;
  $("totalPendingFees").textContent = money(pending);
  $("totalDefaulters").textContent = defaulters.length;
}

function renderStudents() {
  const search = $("studentSearch").value.toLowerCase();
  const filtered = students.filter(s =>
    getName(s).toLowerCase().includes(search) ||
    String(s.roomNumber || "").toLowerCase().includes(search) ||
    String(getId(s) || "").toLowerCase().includes(search)
  );

  if (!filtered.length) {
    $("studentTable").innerHTML =
      `<tr><td colspan="7" class="empty">No students found.</td></tr>`;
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
        <button class="action-btn edit-btn" onclick="editStudent('${escapeHTML(getId(s))}')">Edit</button>
        <button class="action-btn delete-btn" onclick="deleteStudent('${escapeHTML(getId(s))}')">Delete</button>
      </td>
    </tr>
  `).join("");
}

function renderReports() {
  const defaulters = students.filter(s => Number(s.pendingFees || 0) > 0);

  $("defaulterTable").innerHTML = defaulters.length
    ? defaulters.map(s => `
      <tr>
        <td>${escapeHTML(getId(s))}</td>
        <td>${escapeHTML(getName(s))}</td>
        <td>${escapeHTML(s.roomNumber || "")}</td>
        <td>${money(s.pendingFees)}</td>
      </tr>
    `).join("")
    : `<tr><td colspan="4" class="empty">No pending fee defaulters.</td></tr>`;

  const occupants = [...students].sort((a, b) =>
    String(a.roomNumber || "").localeCompare(String(b.roomNumber || ""))
  );

  $("roomOccupantTable").innerHTML = occupants.length
    ? occupants.map(s => `
      <tr>
        <td>${escapeHTML(s.roomNumber || "")}</td>
        <td>${escapeHTML(getId(s))}</td>
        <td>${escapeHTML(getName(s))}</td>
      </tr>
    `).join("")
    : `<tr><td colspan="3" class="empty">No room occupants found.</td></tr>`;

  searchAdmissions();
}

function searchAdmissions() {
  const start = $("startDate").value;
  const end = $("endDate").value;

  if (start && end && start > end) {
    $("admissionTable").innerHTML =
      `<tr><td colspan="4" class="empty">Start date must be before end date.</td></tr>`;
    return;
  }

  const results = students.filter(s => {
    const date = s.admissionDate || "";
    return date && (!start || date >= start) && (!end || date <= end);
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
    : `<tr><td colspan="4" class="empty">No admissions found for this date range.</td></tr>`;
}

function editStudent(id) {
  const student = students.find(s => String(getId(s)) === String(id));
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

async function deleteStudent(id) {
  if (!confirm("Are you sure you want to delete this student?")) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!response.ok) throw new Error("Delete failed.");

    await loadStudents();
    showMessage("Student deleted successfully.");
  } catch (error) {
    showMessage(error.message, true);
  }
}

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
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student)
    });

    if (!response.ok) {
      throw new Error("Could not save student. Check the backend fields.");
    }

    resetForm();
    await loadStudents();
    showMessage(id ? "Student updated successfully!" : "Student registered successfully!");
    showSection("students");
  } catch (error) {
    showMessage(error.message, true);
  }
});

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

$("studentSearch").addEventListener("input", renderStudents);
$("searchAdmissions").addEventListener("click", searchAdmissions);

$("clearAdmissions").addEventListener("click", () => {
  $("startDate").value = "";
  $("endDate").value = "";
  searchAdmissions();
});

showSection("dashboard");
loadStudents();
