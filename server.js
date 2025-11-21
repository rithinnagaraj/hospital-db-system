const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Supabase client initialization
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Error: SUPABASE_URL and SUPABASE_ANON_KEY must be set in .env file');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Test database connection
async function testConnection() {
    try {
        const { data, error } = await supabase.from('departments').select('count');
        if (error) throw error;
        console.log('Successfully connected to Supabase database - Hospital Management System');
    } catch (error) {
        console.error('Error connecting to Supabase:', error.message);
    }
}

testConnection();

// ==================== DEPARTMENTS ROUTES ====================

// Get all departments
app.get('/api/departments', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('departments')
            .select('*')
            .order('dept_id');
        
        if (error) throw error;
        res.json(data);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Add new department
app.post('/api/departments', async (req, res) => {
    const { dept_name } = req.body;
    try {
        const { data, error } = await supabase
            .from('departments')
            .insert([{ dept_name }])
            .select();
        
        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Delete department
app.delete('/api/departments/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase
            .from('departments')
            .delete()
            .eq('dept_id', id);
        
        if (error) throw error;
        res.json({ message: 'Department deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// ==================== DOCTORS ROUTES ====================

// Get all doctors with department info
app.get('/api/doctors', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('doctors')
            .select(`
                *,
                departments (dept_name)
            `)
            .order('doctor_id');
        
        if (error) throw error;
        
        // Flatten the department data
        const doctors = data.map(doctor => ({
            ...doctor,
            dept_name: doctor.departments?.dept_name || null,
            departments: undefined
        }));
        
        res.json(doctors);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Add new doctor
app.post('/api/doctors', async (req, res) => {
    const { name, specialization, dept_id } = req.body;
    try {
        const { data, error } = await supabase
            .from('doctors')
            .insert([{ name, specialization, dept_id }])
            .select();
        
        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Delete doctor
app.delete('/api/doctors/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase
            .from('doctors')
            .delete()
            .eq('doctor_id', id);
        
        if (error) throw error;
        res.json({ message: 'Doctor deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// ==================== PATIENTS ROUTES ====================

// Get all patients
app.get('/api/patients', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('patients')
            .select('*')
            .order('patient_id');
        
        if (error) throw error;
        res.json(data);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Add new patient
app.post('/api/patients', async (req, res) => {
    const { name, age, gender, contact } = req.body;
    try {
        const { data, error } = await supabase
            .from('patients')
            .insert([{ name, age, gender, contact }])
            .select();
        
        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Delete patient
app.delete('/api/patients/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase
            .from('patients')
            .delete()
            .eq('patient_id', id);
        
        if (error) throw error;
        res.json({ message: 'Patient deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// ==================== DEPENDENTS ROUTES ====================

// Get all dependents with patient info
app.get('/api/dependents', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('dependents')
            .select(`
                *,
                patients (name)
            `)
            .order('patient_id');
        
        if (error) throw error;
        
        // Flatten the patient data
        const dependents = data.map(dependent => ({
            ...dependent,
            patient_name: dependent.patients?.name || null,
            patients: undefined
        }));
        
        res.json(dependents);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Add new dependent
app.post('/api/dependents', async (req, res) => {
    const { dependent_name, patient_id, relationship, age } = req.body;
    try {
        const { data, error } = await supabase
            .from('dependents')
            .insert([{ dependent_name, patient_id, relationship, age }])
            .select();
        
        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Delete dependent (requires both dependent_name and patient_id for composite key)
app.delete('/api/dependents/:patient_id/:dependent_name', async (req, res) => {
    const { patient_id, dependent_name } = req.params;
    try {
        const { error } = await supabase
            .from('dependents')
            .delete()
            .eq('patient_id', patient_id)
            .eq('dependent_name', dependent_name);
        
        if (error) throw error;
        res.json({ message: 'Dependent deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// ==================== APPOINTMENTS ROUTES ====================

// Get all appointments with doctor and patient info
app.get('/api/appointments', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('appointments')
            .select(`
                *,
                doctors (name, specialization),
                patients (name)
            `)
            .order('appointment_id');
        
        if (error) throw error;
        
        // Flatten the nested data
        const appointments = data.map(appointment => ({
            ...appointment,
            doctor_name: appointment.doctors?.name || null,
            doctor_specialization: appointment.doctors?.specialization || null,
            patient_name: appointment.patients?.name || null,
            doctors: undefined,
            patients: undefined
        }));
        
        res.json(appointments);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Add new appointment
app.post('/api/appointments', async (req, res) => {
    const { doctor_id, patient_id, appointment_date, appointment_time, status } = req.body;
    try {
        const { data, error } = await supabase
            .from('appointments')
            .insert([{ doctor_id, patient_id, appointment_date, appointment_time, status }])
            .select();
        
        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Delete appointment
app.delete('/api/appointments/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase
            .from('appointments')
            .delete()
            .eq('appointment_id', id);
        
        if (error) throw error;
        res.json({ message: 'Appointment deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// ==================== PRESCRIPTIONS ROUTES ====================

// Get all prescriptions with appointment info
app.get('/api/prescriptions', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('prescriptions')
            .select(`
                *,
                appointments (appointment_date, patients (name), doctors (name))
            `)
            .order('prescription_no');
        
        if (error) throw error;
        
        // Flatten the nested data
        const prescriptions = data.map(prescription => ({
            ...prescription,
            appointment_date: prescription.appointments?.appointment_date || null,
            patient_name: prescription.appointments?.patients?.name || null,
            doctor_name: prescription.appointments?.doctors?.name || null,
            appointments: undefined
        }));
        
        res.json(prescriptions);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Add new prescription
app.post('/api/prescriptions', async (req, res) => {
    const { appointment_id, medicine, dosage, cost } = req.body;
    try {
        const { data, error } = await supabase
            .from('prescriptions')
            .insert([{ appointment_id, medicine, dosage, cost }])
            .select();
        
        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Delete prescription
app.delete('/api/prescriptions/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { error } = await supabase
            .from('prescriptions')
            .delete()
            .eq('prescription_no', id);
        
        if (error) throw error;
        res.json({ message: 'Prescription deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// ==================== STATISTICS ROUTE ====================

// Get database statistics
app.get('/api/stats', async (req, res) => {
    try {
        const [depts, doctors, patients, appointments, prescriptions, dependents] = await Promise.all([
            supabase.from('departments').select('*', { count: 'exact', head: true }),
            supabase.from('doctors').select('*', { count: 'exact', head: true }),
            supabase.from('patients').select('*', { count: 'exact', head: true }),
            supabase.from('appointments').select('*', { count: 'exact', head: true }),
            supabase.from('prescriptions').select('*', { count: 'exact', head: true }),
            supabase.from('dependents').select('*', { count: 'exact', head: true })
        ]);
        
        res.json({
            total_departments: depts.count || 0,
            total_doctors: doctors.count || 0,
            total_patients: patients.count || 0,
            total_appointments: appointments.count || 0,
            total_prescriptions: prescriptions.count || 0,
            total_dependents: dependents.count || 0
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// ==================== FUNCTIONS & PROCEDURES ROUTES ====================

// Get appointment prescription cost using function
app.get('/api/appointments/:id/prescription-cost', async (req, res) => {
    const { id } = req.params;
    try {
        const { data, error } = await supabase
            .rpc('get_appointment_prescription_cost', { appt_id: parseInt(id) });
        
        if (error) throw error;
        res.json({ appointment_id: id, total_cost: data });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Get patient's total medical expenses using function
app.get('/api/patients/:id/total-expenses', async (req, res) => {
    const { id } = req.params;
    try {
        const { data, error } = await supabase
            .rpc('get_patient_total_expenses', { pat_id: parseInt(id) });
        
        if (error) throw error;
        res.json({ patient_id: id, total_expenses: data });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Get doctor's appointment count using function
app.get('/api/doctors/:id/appointment-count', async (req, res) => {
    const { id } = req.params;
    try {
        const { data, error } = await supabase
            .rpc('count_doctor_appointments', { doc_id: parseInt(id) });
        
        if (error) throw error;
        res.json({ doctor_id: id, appointment_count: data });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Update appointment status using procedure
app.put('/api/appointments/:id/status', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        const { error } = await supabase
            .rpc('update_appointment_status', { 
                appt_id: parseInt(id), 
                new_status: status 
            });
        
        if (error) throw error;
        res.json({ message: 'Appointment status updated successfully', appointment_id: id, new_status: status });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Transfer patients from one doctor to another using procedure
app.post('/api/doctors/transfer-patients', async (req, res) => {
    const { old_doctor_id, new_doctor_id } = req.body;
    try {
        const { error } = await supabase
            .rpc('transfer_patients_to_doctor', { 
                old_doctor_id: parseInt(old_doctor_id), 
                new_doctor_id: parseInt(new_doctor_id) 
            });
        
        if (error) throw error;
        res.json({ 
            message: 'Patients transferred successfully', 
            from_doctor: old_doctor_id, 
            to_doctor: new_doctor_id 
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Get prescription statistics
app.get('/api/prescription-statistics', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('prescription_statistics')
            .select('*')
            .eq('stat_id', 1)
            .single();
        
        if (error) throw error;
        res.json(data);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Get appointment status change log
app.get('/api/appointments/:id/status-log', async (req, res) => {
    const { id } = req.params;
    try {
        const { data, error } = await supabase
            .from('appointment_status_log')
            .select('*')
            .eq('appointment_id', id)
            .order('changed_at', { ascending: false });
        
        if (error) throw error;
        res.json(data);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error', details: err.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
