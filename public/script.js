const API_URL = 'http://localhost:3000/api';

// Tab switching functionality
function openTab(tabName) {
    const tabContents = document.getElementsByClassName('tab-content');
    const tabButtons = document.getElementsByClassName('tab-button');
    
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].classList.remove('active');
    }
    
    for (let i = 0; i < tabButtons.length; i++) {
        tabButtons[i].classList.remove('active');
    }
    
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}

// Notification system
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    
    setTimeout(() => {
        notification.className = 'notification';
    }, 3000);
}

// Fetch and display statistics
async function loadStats() {
    try {
        const [statsResponse, prescriptionStatsResponse] = await Promise.all([
            fetch(`${API_URL}/stats`),
            fetch(`${API_URL}/prescription-statistics`)
        ]);
        
        const stats = await statsResponse.json();
        const prescriptionStats = await prescriptionStatsResponse.json();
        
        document.getElementById('statDepartments').textContent = stats.total_departments;
        document.getElementById('statDoctors').textContent = stats.total_doctors;
        document.getElementById('statPatients').textContent = stats.total_patients;
        document.getElementById('statAppointments').textContent = stats.total_appointments;
        document.getElementById('statPrescriptions').textContent = stats.total_prescriptions;
        document.getElementById('statDependents').textContent = stats.total_dependents;
        
        // Display total revenue from prescription statistics (calculated by trigger)
        const revenue = parseFloat(prescriptionStats.total_revenue || 0).toFixed(2);
        document.getElementById('statRevenue').textContent = `$${revenue}`;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// ==================== DEPARTMENT FUNCTIONS ====================

async function loadDepartments() {
    try {
        const response = await fetch(`${API_URL}/departments`);
        const departments = await response.json();
        
        const tbody = document.querySelector('#departmentTable tbody');
        tbody.innerHTML = '';
        
        departments.forEach(dept => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${dept.dept_id}</td>
                <td>${dept.dept_name}</td>
                <td>${new Date(dept.created_at).toLocaleDateString()}</td>
                <td><button class="btn-delete" onclick="deleteDepartment(${dept.dept_id})">Delete</button></td>
            `;
        });
        
        // Update department dropdowns
        updateDepartmentDropdowns(departments);
    } catch (error) {
        console.error('Error loading departments:', error);
        showNotification('Error loading departments', 'error');
    }
}

function updateDepartmentDropdowns(departments) {
    const doctorDeptSelect = document.getElementById('doctor_dept_id');
    
    doctorDeptSelect.innerHTML = '<option value="">Select Department</option>';
    
    departments.forEach(dept => {
        const option = new Option(dept.dept_name, dept.dept_id);
        doctorDeptSelect.add(option);
    });
}

document.getElementById('departmentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        dept_name: document.getElementById('DEPT_NAME').value
    };
    
    try {
        const response = await fetch(`${API_URL}/departments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            showNotification('Department added successfully!');
            e.target.reset();
            loadDepartments();
            loadStats();
        } else {
            const error = await response.json();
            showNotification('Error: ' + error.details, 'error');
        }
    } catch (error) {
        showNotification('Error adding department', 'error');
    }
});

// ==================== DOCTOR FUNCTIONS ====================

async function loadDoctors() {
    try {
        const response = await fetch(`${API_URL}/doctors`);
        const doctors = await response.json();
        
        const tbody = document.querySelector('#doctorTable tbody');
        tbody.innerHTML = '';
        
        doctors.forEach(doctor => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${doctor.doctor_id}</td>
                <td>${doctor.name}</td>
                <td>${doctor.specialization}</td>
                <td>${doctor.dept_name || 'N/A'}</td>
                <td><button class="btn-delete" onclick="deleteDoctor(${doctor.doctor_id})">Delete</button></td>
            `;
        });
        
        // Update doctor dropdown for appointments
        updateDoctorDropdown(doctors);
        
        // Update advanced features dropdowns
        updateAdvancedDoctorDropdowns(doctors);
    } catch (error) {
        console.error('Error loading doctors:', error);
        showNotification('Error loading doctors', 'error');
    }
}

function updateAdvancedDoctorDropdowns(doctors) {
    const workloadSelect = document.getElementById('workload_doctor_id');
    const transferFromSelect = document.getElementById('transfer_from_doctor');
    const transferToSelect = document.getElementById('transfer_to_doctor');
    
    [workloadSelect, transferFromSelect, transferToSelect].forEach(select => {
        if (select) {
            select.innerHTML = '<option value="">Select Doctor</option>';
            doctors.forEach(doctor => {
                const option = new Option(`${doctor.name} (${doctor.specialization})`, doctor.doctor_id);
                select.add(option);
            });
        }
    });
}

function updateDoctorDropdown(doctors) {
    const select = document.getElementById('appointment_doctor_id');
    select.innerHTML = '<option value="">Select Doctor</option>';
    
    doctors.forEach(doctor => {
        const option = new Option(
            `${doctor.name} (${doctor.specialization})`,
            doctor.doctor_id
        );
        select.add(option);
    });
}

document.getElementById('doctorForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        name: document.getElementById('doctor_name').value,
        specialization: document.getElementById('specialization').value,
        dept_id: document.getElementById('doctor_dept_id').value || null
    };
    
    try {
        const response = await fetch(`${API_URL}/doctors`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            showNotification('Doctor added successfully!');
            e.target.reset();
            loadDoctors();
            loadStats();
        } else {
            const error = await response.json();
            showNotification('Error: ' + error.details, 'error');
        }
    } catch (error) {
        showNotification('Error adding doctor', 'error');
    }
});

// ==================== PATIENT FUNCTIONS ====================

async function loadPatients() {
    try {
        const response = await fetch(`${API_URL}/patients`);
        const patients = await response.json();
        
        const tbody = document.querySelector('#patientTable tbody');
        tbody.innerHTML = '';
        
        patients.forEach(patient => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${patient.patient_id}</td>
                <td>${patient.name}</td>
                <td>${patient.age}</td>
                <td>${patient.gender}</td>
                <td>${patient.contact}</td>
                <td><button class="btn-delete" onclick="deletePatient(${patient.patient_id})">Delete</button></td>
            `;
        });
        
        // Update patient dropdown for dependents and appointments
        updatePatientDropdowns(patients);
        
        // Update advanced features dropdowns
        updateAdvancedPatientDropdowns(patients);
    } catch (error) {
        console.error('Error loading patients:', error);
        showNotification('Error loading patients', 'error');
    }
}

function updateAdvancedPatientDropdowns(patients) {
    const expenseSelect = document.getElementById('expense_patient_id');
    if (expenseSelect) {
        expenseSelect.innerHTML = '<option value="">Select Patient</option>';
        patients.forEach(patient => {
            const option = new Option(`${patient.name} (ID: ${patient.patient_id})`, patient.patient_id);
            expenseSelect.add(option);
        });
    }
}

function updatePatientDropdowns(patients) {
    const dependentPatientSelect = document.getElementById('dependent_patient_id');
    const appointmentPatientSelect = document.getElementById('appointment_patient_id');
    
    dependentPatientSelect.innerHTML = '<option value="">Select Patient</option>';
    appointmentPatientSelect.innerHTML = '<option value="">Select Patient</option>';
    
    patients.forEach(patient => {
        const option1 = new Option(
            `${patient.name} (ID: ${patient.patient_id})`,
            patient.patient_id
        );
        const option2 = new Option(
            `${patient.name} (ID: ${patient.patient_id})`,
            patient.patient_id
        );
        dependentPatientSelect.add(option1);
        appointmentPatientSelect.add(option2);
    });
}

document.getElementById('patientForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        name: document.getElementById('patient_name').value,
        age: parseInt(document.getElementById('age').value),
        gender: document.getElementById('gender').value,
        contact: document.getElementById('contact').value
    };
    
    try {
        const response = await fetch(`${API_URL}/patients`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            showNotification('Patient added successfully!');
            e.target.reset();
            loadPatients();
            loadStats();
        } else {
            const error = await response.json();
            showNotification('Error: ' + error.details, 'error');
        }
    } catch (error) {
        showNotification('Error adding patient', 'error');
    }
});

// ==================== DEPENDENT FUNCTIONS ====================

async function loadDependents() {
    try {
        const response = await fetch(`${API_URL}/dependents`);
        const dependents = await response.json();
        
        const tbody = document.querySelector('#dependentTable tbody');
        tbody.innerHTML = '';
        
        dependents.forEach(dependent => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${dependent.dependent_name}</td>
                <td>${dependent.patient_name || 'N/A'}</td>
                <td>${dependent.relationship}</td>
                <td>${dependent.age}</td>
                <td><button class="btn-delete" onclick="deleteDependent(${dependent.patient_id}, '${dependent.dependent_name.replace(/'/g, "\\'")}')">Delete</button></td>
            `;
        });
    } catch (error) {
        console.error('Error loading dependents:', error);
        showNotification('Error loading dependents', 'error');
    }
}

document.getElementById('dependentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        dependent_name: document.getElementById('dependent_name').value,
        patient_id: parseInt(document.getElementById('dependent_patient_id').value),
        relationship: document.getElementById('relationship').value,
        age: parseInt(document.getElementById('dependent_age').value)
    };
    
    try {
        const response = await fetch(`${API_URL}/dependents`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            showNotification('Dependent added successfully!');
            e.target.reset();
            loadDependents();
            loadStats();
        } else {
            const error = await response.json();
            showNotification('Error: ' + error.details, 'error');
        }
    } catch (error) {
        showNotification('Error adding dependent', 'error');
    }
});

// ==================== APPOINTMENT FUNCTIONS ====================

async function loadAppointments() {
    try {
        const response = await fetch(`${API_URL}/appointments`);
        const appointments = await response.json();
        
        const tbody = document.querySelector('#appointmentTable tbody');
        tbody.innerHTML = '';
        
        appointments.forEach(appointment => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${appointment.appointment_id}</td>
                <td>${appointment.doctor_name || 'N/A'}</td>
                <td>${appointment.patient_name || 'N/A'}</td>
                <td>${new Date(appointment.appointment_date).toLocaleDateString()}</td>
                <td>${appointment.appointment_time}</td>
                <td><span class="status-${appointment.status.toLowerCase()}">${appointment.status}</span></td>
                <td><button class="btn-delete" onclick="deleteAppointment(${appointment.appointment_id})">Delete</button></td>
            `;
        });
        
        // Update appointment dropdown for prescriptions
        updateAppointmentDropdown(appointments);
        
        // Update advanced features dropdowns
        updateAdvancedAppointmentDropdowns(appointments);
    } catch (error) {
        console.error('Error loading appointments:', error);
        showNotification('Error loading appointments', 'error');
    }
}

function updateAdvancedAppointmentDropdowns(appointments) {
    const costSelect = document.getElementById('cost_appointment_id');
    const statusSelect = document.getElementById('status_appointment_id');
    const logSelect = document.getElementById('log_appointment_id');
    
    [costSelect, statusSelect, logSelect].forEach(select => {
        if (select) {
            select.innerHTML = '<option value="">Select Appointment</option>';
            appointments.forEach(appointment => {
                const option = new Option(
                    `ID ${appointment.appointment_id}: ${appointment.patient_name} with ${appointment.doctor_name}`,
                    appointment.appointment_id
                );
                select.add(option);
            });
        }
    });
}

function updateAppointmentDropdown(appointments) {
    const select = document.getElementById('prescription_appointment_id');
    select.innerHTML = '<option value="">Select Appointment</option>';
    
    appointments.forEach(appointment => {
        const option = new Option(
            `ID ${appointment.appointment_id}: ${appointment.patient_name} with ${appointment.doctor_name} on ${new Date(appointment.appointment_date).toLocaleDateString()}`,
            appointment.appointment_id
        );
        select.add(option);
    });
}

document.getElementById('appointmentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        doctor_id: parseInt(document.getElementById('appointment_doctor_id').value),
        patient_id: parseInt(document.getElementById('appointment_patient_id').value),
        appointment_date: document.getElementById('appointment_date').value,
        appointment_time: document.getElementById('appointment_time').value,
        status: document.getElementById('appointment_status').value
    };
    
    try {
        const response = await fetch(`${API_URL}/appointments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            showNotification('Appointment added successfully!');
            e.target.reset();
            loadAppointments();
            loadStats();
        } else {
            const error = await response.json();
            showNotification('Error: ' + error.details, 'error');
        }
    } catch (error) {
        showNotification('Error adding appointment', 'error');
    }
});

// ==================== PRESCRIPTION FUNCTIONS ====================

async function loadPrescriptions() {
    try {
        const response = await fetch(`${API_URL}/prescriptions`);
        const prescriptions = await response.json();
        
        const tbody = document.querySelector('#prescriptionTable tbody');
        tbody.innerHTML = '';
        
        prescriptions.forEach(prescription => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${prescription.prescription_no}</td>
                <td>${prescription.appointment_id}</td>
                <td>${prescription.patient_name || 'N/A'}</td>
                <td>${prescription.medicine}</td>
                <td>${prescription.dosage}</td>
                <td>$${parseFloat(prescription.cost).toFixed(2)}</td>
                <td><button class="btn-delete" onclick="deletePrescription(${prescription.prescription_no})">Delete</button></td>
            `;
        });
    } catch (error) {
        console.error('Error loading prescriptions:', error);
        showNotification('Error loading prescriptions', 'error');
    }
}

document.getElementById('prescriptionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        appointment_id: parseInt(document.getElementById('prescription_appointment_id').value),
        medicine: document.getElementById('medicine').value,
        dosage: document.getElementById('dosage').value,
        cost: parseFloat(document.getElementById('cost').value)
    };
    
    try {
        const response = await fetch(`${API_URL}/prescriptions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            showNotification('Prescription added successfully!');
            e.target.reset();
            loadPrescriptions();
            loadStats();
        } else {
            const error = await response.json();
            showNotification('Error: ' + error.details, 'error');
        }
    } catch (error) {
        showNotification('Error adding prescription', 'error');
    }
});

// ==================== DELETE FUNCTIONS ====================

async function deleteDepartment(id) {
    if (!confirm('Are you sure you want to delete this department? This may affect related doctors.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/departments/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Department deleted successfully!');
            loadDepartments();
            loadDoctors(); // Refresh doctors as they may be affected
            loadStats();
        } else {
            const error = await response.json();
            showNotification('Error: ' + error.details, 'error');
        }
    } catch (error) {
        showNotification('Error deleting department', 'error');
    }
}

async function deleteDoctor(id) {
    if (!confirm('Are you sure you want to delete this doctor? This will also delete related appointments and prescriptions.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/doctors/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Doctor deleted successfully!');
            loadDoctors();
            loadAppointments(); // Refresh appointments as they may be affected
            loadStats();
        } else {
            const error = await response.json();
            showNotification('Error: ' + error.details, 'error');
        }
    } catch (error) {
        showNotification('Error deleting doctor', 'error');
    }
}

async function deletePatient(id) {
    if (!confirm('Are you sure you want to delete this patient? This will also delete all dependents, appointments, and prescriptions related to this patient.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/patients/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Patient deleted successfully!');
            loadPatients();
            loadDependents(); // Refresh dependents as they may be affected
            loadAppointments(); // Refresh appointments as they may be affected
            loadStats();
        } else {
            const error = await response.json();
            showNotification('Error: ' + error.details, 'error');
        }
    } catch (error) {
        showNotification('Error deleting patient', 'error');
    }
}

async function deleteDependent(patientId, dependentName) {
    if (!confirm(`Are you sure you want to delete dependent "${dependentName}"?`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/dependents/${patientId}/${encodeURIComponent(dependentName)}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Dependent deleted successfully!');
            loadDependents();
            loadStats();
        } else {
            const error = await response.json();
            showNotification('Error: ' + error.details, 'error');
        }
    } catch (error) {
        showNotification('Error deleting dependent', 'error');
    }
}

async function deleteAppointment(id) {
    if (!confirm('Are you sure you want to delete this appointment? This will also delete related prescriptions.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/appointments/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Appointment deleted successfully!');
            loadAppointments();
            loadPrescriptions(); // Refresh prescriptions as they may be affected
            loadStats();
        } else {
            const error = await response.json();
            showNotification('Error: ' + error.details, 'error');
        }
    } catch (error) {
        showNotification('Error deleting appointment', 'error');
    }
}

async function deletePrescription(id) {
    if (!confirm('Are you sure you want to delete this prescription?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/prescriptions/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Prescription deleted successfully!');
            loadPrescriptions();
            loadStats();
        } else {
            const error = await response.json();
            showNotification('Error: ' + error.details, 'error');
        }
    } catch (error) {
        showNotification('Error deleting prescription', 'error');
    }
}

// ==================== ADVANCED FEATURES FUNCTIONS ====================

// Calculate patient's total medical expenses using SQL function
async function calculatePatientExpenses() {
    const patientId = document.getElementById('expense_patient_id').value;
    const resultBox = document.getElementById('expenseResult');
    
    if (!patientId) {
        showNotification('Please select a patient', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/patients/${patientId}/total-expenses`);
        const data = await response.json();
        
        if (response.ok) {
            const patientSelect = document.getElementById('expense_patient_id');
            const patientName = patientSelect.options[patientSelect.selectedIndex].text;
            
            resultBox.innerHTML = `
                <h4>📊 Medical Expense Report</h4>
                <p><strong>Patient:</strong> ${patientName}</p>
                <p><strong>Total Medical Expenses:</strong> <span class="highlight">$${parseFloat(data.total_expenses).toFixed(2)}</span></p>
                <p style="font-size: 0.9em; color: #666; margin-top: 10px;">
                    <em>Calculated using SQL function: get_patient_total_expenses()</em>
                </p>
            `;
            resultBox.classList.add('show');
        } else {
            showNotification('Error: ' + data.details, 'error');
        }
    } catch (error) {
        showNotification('Error calculating expenses', 'error');
    }
}

// Calculate appointment prescription cost using SQL function
async function calculateAppointmentCost() {
    const appointmentId = document.getElementById('cost_appointment_id').value;
    const resultBox = document.getElementById('costResult');
    
    if (!appointmentId) {
        showNotification('Please select an appointment', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/appointments/${appointmentId}/prescription-cost`);
        const data = await response.json();
        
        if (response.ok) {
            const apptSelect = document.getElementById('cost_appointment_id');
            const apptInfo = apptSelect.options[apptSelect.selectedIndex].text;
            
            resultBox.innerHTML = `
                <h4>💊 Prescription Cost Report</h4>
                <p><strong>Appointment:</strong> ${apptInfo}</p>
                <p><strong>Total Prescription Cost:</strong> <span class="highlight">$${parseFloat(data.total_cost).toFixed(2)}</span></p>
                <p style="font-size: 0.9em; color: #666; margin-top: 10px;">
                    <em>Calculated using SQL function: get_appointment_prescription_cost()</em>
                </p>
            `;
            resultBox.classList.add('show');
        } else {
            showNotification('Error: ' + data.details, 'error');
        }
    } catch (error) {
        showNotification('Error calculating cost', 'error');
    }
}

// Get doctor's appointment count using SQL function
async function getDoctorWorkload() {
    const doctorId = document.getElementById('workload_doctor_id').value;
    const resultBox = document.getElementById('workloadResult');
    
    if (!doctorId) {
        showNotification('Please select a doctor', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/doctors/${doctorId}/appointment-count`);
        const data = await response.json();
        
        if (response.ok) {
            const doctorSelect = document.getElementById('workload_doctor_id');
            const doctorName = doctorSelect.options[doctorSelect.selectedIndex].text;
            
            resultBox.innerHTML = `
                <h4>👨‍⚕️ Doctor Workload Report</h4>
                <p><strong>Doctor:</strong> ${doctorName}</p>
                <p><strong>Total Appointments:</strong> <span class="highlight">${data.appointment_count}</span></p>
                <p style="font-size: 0.9em; color: #666; margin-top: 10px;">
                    <em>Calculated using SQL function: count_doctor_appointments()</em>
                </p>
            `;
            resultBox.classList.add('show');
        } else {
            showNotification('Error: ' + data.details, 'error');
        }
    } catch (error) {
        showNotification('Error getting workload', 'error');
    }
}

// Update appointment status using SQL stored procedure
async function updateAppointmentStatus() {
    const appointmentId = document.getElementById('status_appointment_id').value;
    const newStatus = document.getElementById('new_status').value;
    const resultBox = document.getElementById('statusResult');
    
    if (!appointmentId) {
        showNotification('Please select an appointment', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/appointments/${appointmentId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Appointment status updated successfully!');
            loadAppointments(); // Refresh the appointments table
            
            resultBox.innerHTML = `
                <h4>✅ Status Updated Successfully</h4>
                <p><strong>Appointment ID:</strong> ${appointmentId}</p>
                <p><strong>New Status:</strong> <span class="highlight">${newStatus}</span></p>
                <p style="font-size: 0.9em; color: #666; margin-top: 10px;">
                    <em>Updated using SQL procedure: update_appointment_status()</em><br>
                    <em>Change logged automatically by trigger: appointment_status_change_trigger</em>
                </p>
            `;
            resultBox.classList.add('show');
        } else {
            showNotification('Error: ' + data.details, 'error');
        }
    } catch (error) {
        showNotification('Error updating status', 'error');
    }
}

// Transfer patients between doctors using SQL stored procedure
async function transferPatients() {
    const fromDoctorId = document.getElementById('transfer_from_doctor').value;
    const toDoctorId = document.getElementById('transfer_to_doctor').value;
    const resultBox = document.getElementById('transferResult');
    
    if (!fromDoctorId || !toDoctorId) {
        showNotification('Please select both doctors', 'error');
        return;
    }
    
    if (fromDoctorId === toDoctorId) {
        showNotification('Please select different doctors', 'error');
        return;
    }
    
    if (!confirm('Are you sure you want to transfer all scheduled appointments?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/doctors/transfer-patients`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                old_doctor_id: fromDoctorId, 
                new_doctor_id: toDoctorId 
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Patients transferred successfully!');
            loadAppointments(); // Refresh the appointments table
            
            const fromSelect = document.getElementById('transfer_from_doctor');
            const toSelect = document.getElementById('transfer_to_doctor');
            const fromName = fromSelect.options[fromSelect.selectedIndex].text;
            const toName = toSelect.options[toSelect.selectedIndex].text;
            
            resultBox.innerHTML = `
                <h4>🔄 Transfer Completed</h4>
                <p><strong>From:</strong> ${fromName}</p>
                <p><strong>To:</strong> ${toName}</p>
                <p style="font-size: 0.9em; color: #666; margin-top: 10px;">
                    <em>Transferred using SQL procedure: transfer_patients_to_doctor()</em><br>
                    <em>Only scheduled appointments were transferred</em>
                </p>
            `;
            resultBox.classList.add('show');
        } else {
            showNotification('Error: ' + data.details, 'error');
        }
    } catch (error) {
        showNotification('Error transferring patients', 'error');
    }
}

// View appointment status change log (created by trigger)
async function viewStatusLog() {
    const appointmentId = document.getElementById('log_appointment_id').value;
    const resultBox = document.getElementById('logResult');
    
    if (!appointmentId) {
        showNotification('Please select an appointment', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/appointments/${appointmentId}/status-log`);
        const logs = await response.json();
        
        if (response.ok) {
            if (logs.length === 0) {
                resultBox.innerHTML = `
                    <h4>📋 Status Change History</h4>
                    <p>No status changes recorded for this appointment.</p>
                `;
            } else {
                let tableHTML = `
                    <h4>📋 Status Change History</h4>
                    <p style="font-size: 0.9em; color: #666; margin-bottom: 15px;">
                        <em>Logged automatically by trigger: appointment_status_change_trigger</em>
                    </p>
                    <table>
                        <thead>
                            <tr>
                                <th>Date & Time</th>
                                <th>Old Status</th>
                                <th>New Status</th>
                            </tr>
                        </thead>
                        <tbody>
                `;
                
                logs.forEach(log => {
                    tableHTML += `
                        <tr>
                            <td>${new Date(log.changed_at).toLocaleString()}</td>
                            <td><span class="status-${log.old_status.toLowerCase()}">${log.old_status}</span></td>
                            <td><span class="status-${log.new_status.toLowerCase()}">${log.new_status}</span></td>
                        </tr>
                    `;
                });
                
                tableHTML += `
                        </tbody>
                    </table>
                `;
                
                resultBox.innerHTML = tableHTML;
            }
            resultBox.classList.add('show');
        } else {
            showNotification('Error: ' + logs.details, 'error');
        }
    } catch (error) {
        showNotification('Error loading status log', 'error');
    }
}

// ==================== INITIALIZATION ====================

window.addEventListener('DOMContentLoaded', () => {
    loadStats();
    loadDepartments();
    loadDoctors();
    loadPatients();
    loadDependents();
    loadAppointments();
    loadPrescriptions();
    
    // Set default date to today for appointments
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('appointment_date').value = today;
});