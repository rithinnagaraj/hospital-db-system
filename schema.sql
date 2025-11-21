-- Hospital Database Management System Schema
-- Drop existing tables if they exist (in reverse order of dependencies)
DROP TABLE IF EXISTS prescriptions CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS dependents CASCADE;
DROP TABLE IF EXISTS patients CASCADE;
DROP TABLE IF EXISTS doctors CASCADE;
DROP TABLE IF EXISTS departments CASCADE;

-- Create departments table
CREATE TABLE departments (
    dept_id SERIAL PRIMARY KEY,
    dept_name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create doctors table
CREATE TABLE doctors (
    doctor_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    specialization VARCHAR(100) NOT NULL,
    dept_id INTEGER REFERENCES departments(dept_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create patients table
CREATE TABLE patients (
    patient_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INTEGER NOT NULL,
    gender VARCHAR(10) NOT NULL,
    contact VARCHAR(15) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create dependents table (Weak Entity)
CREATE TABLE dependents (
    dependent_name VARCHAR(100) NOT NULL,
    patient_id INTEGER REFERENCES patients(patient_id) ON DELETE CASCADE,
    relationship VARCHAR(50) NOT NULL,
    age INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (dependent_name, patient_id)
);

-- Create appointments table
CREATE TABLE appointments (
    appointment_id SERIAL PRIMARY KEY,
    doctor_id INTEGER REFERENCES doctors(doctor_id) ON DELETE CASCADE,
    patient_id INTEGER REFERENCES patients(patient_id) ON DELETE CASCADE,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    status VARCHAR(20) DEFAULT 'Scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create prescriptions table
CREATE TABLE prescriptions (
    prescription_no SERIAL PRIMARY KEY,
    appointment_id INTEGER REFERENCES appointments(appointment_id) ON DELETE CASCADE,
    medicine VARCHAR(100) NOT NULL,
    dosage VARCHAR(50) NOT NULL,
    cost DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_doctors_dept ON doctors(dept_id);
CREATE INDEX idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_prescriptions_appointment ON prescriptions(appointment_id);
CREATE INDEX idx_dependents_patient ON dependents(patient_id);

-- ==================== FUNCTIONS ====================

-- Function to calculate total prescription cost for an appointment
CREATE OR REPLACE FUNCTION get_appointment_prescription_cost(appt_id INTEGER)
RETURNS DECIMAL(10, 2) AS $$
DECLARE
    total_cost DECIMAL(10, 2);
BEGIN
    SELECT COALESCE(SUM(cost), 0) INTO total_cost
    FROM prescriptions
    WHERE appointment_id = appt_id;
    
    RETURN total_cost;
END;
$$ LANGUAGE plpgsql;

-- Function to get patient's total medical expenses
CREATE OR REPLACE FUNCTION get_patient_total_expenses(pat_id INTEGER)
RETURNS DECIMAL(10, 2) AS $$
DECLARE
    total_expenses DECIMAL(10, 2);
BEGIN
    SELECT COALESCE(SUM(p.cost), 0) INTO total_expenses
    FROM prescriptions p
    JOIN appointments a ON p.appointment_id = a.appointment_id
    WHERE a.patient_id = pat_id;
    
    RETURN total_expenses;
END;
$$ LANGUAGE plpgsql;

-- Function to count appointments for a doctor
CREATE OR REPLACE FUNCTION count_doctor_appointments(doc_id INTEGER)
RETURNS INTEGER AS $$
DECLARE
    appointment_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO appointment_count
    FROM appointments
    WHERE doctor_id = doc_id;
    
    RETURN appointment_count;
END;
$$ LANGUAGE plpgsql;

-- Function to get doctor's specialty by ID
CREATE OR REPLACE FUNCTION get_doctor_specialty(doc_id INTEGER)
RETURNS VARCHAR(100) AS $$
DECLARE
    specialty VARCHAR(100);
BEGIN
    SELECT specialization INTO specialty
    FROM doctors
    WHERE doctor_id = doc_id;
    
    RETURN specialty;
END;
$$ LANGUAGE plpgsql;

-- ==================== STORED PROCEDURES ====================

-- Procedure to update appointment status
CREATE OR REPLACE PROCEDURE update_appointment_status(
    appt_id INTEGER,
    new_status VARCHAR(20)
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE appointments
    SET status = new_status
    WHERE appointment_id = appt_id;
    
    RAISE NOTICE 'Appointment % status updated to %', appt_id, new_status;
END;
$$;

-- Procedure to schedule a new appointment with validation
CREATE OR REPLACE PROCEDURE schedule_appointment(
    doc_id INTEGER,
    pat_id INTEGER,
    appt_date DATE,
    appt_time TIME,
    appt_status VARCHAR(20) DEFAULT 'Scheduled'
)
LANGUAGE plpgsql
AS $$
DECLARE
    doctor_exists BOOLEAN;
    patient_exists BOOLEAN;
BEGIN
    -- Check if doctor exists
    SELECT EXISTS(SELECT 1 FROM doctors WHERE doctor_id = doc_id) INTO doctor_exists;
    IF NOT doctor_exists THEN
        RAISE EXCEPTION 'Doctor with ID % does not exist', doc_id;
    END IF;
    
    -- Check if patient exists
    SELECT EXISTS(SELECT 1 FROM patients WHERE patient_id = pat_id) INTO patient_exists;
    IF NOT patient_exists THEN
        RAISE EXCEPTION 'Patient with ID % does not exist', pat_id;
    END IF;
    
    -- Insert the appointment
    INSERT INTO appointments (doctor_id, patient_id, appointment_date, appointment_time, status)
    VALUES (doc_id, pat_id, appt_date, appt_time, appt_status);
    
    RAISE NOTICE 'Appointment scheduled successfully for patient % with doctor %', pat_id, doc_id;
END;
$$;

-- Procedure to transfer patients from one doctor to another
CREATE OR REPLACE PROCEDURE transfer_patients_to_doctor(
    old_doctor_id INTEGER,
    new_doctor_id INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    affected_rows INTEGER;
BEGIN
    -- Update all scheduled appointments
    UPDATE appointments
    SET doctor_id = new_doctor_id
    WHERE doctor_id = old_doctor_id
    AND status = 'Scheduled';
    
    GET DIAGNOSTICS affected_rows = ROW_COUNT;
    
    RAISE NOTICE 'Transferred % appointments from doctor % to doctor %', 
                 affected_rows, old_doctor_id, new_doctor_id;
END;
$$;

-- ==================== TRIGGERS ====================

-- Trigger function to validate appointment date
CREATE OR REPLACE FUNCTION validate_appointment_date()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.appointment_date < CURRENT_DATE THEN
        RAISE EXCEPTION 'Appointment date cannot be in the past';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_appointment_date
    BEFORE INSERT OR UPDATE ON appointments
    FOR EACH ROW
    EXECUTE FUNCTION validate_appointment_date();

-- Trigger function to log appointment status changes
CREATE TABLE IF NOT EXISTS appointment_status_log (
    log_id SERIAL PRIMARY KEY,
    appointment_id INTEGER,
    old_status VARCHAR(20),
    new_status VARCHAR(20),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE FUNCTION log_appointment_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO appointment_status_log (appointment_id, old_status, new_status)
        VALUES (NEW.appointment_id, OLD.status, NEW.status);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER appointment_status_change_trigger
    AFTER UPDATE ON appointments
    FOR EACH ROW
    EXECUTE FUNCTION log_appointment_status_change();

-- Trigger function to validate patient age
CREATE OR REPLACE FUNCTION validate_patient_age()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.age < 0 OR NEW.age > 150 THEN
        RAISE EXCEPTION 'Invalid age: %. Age must be between 0 and 150', NEW.age;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_patient_age
    BEFORE INSERT OR UPDATE ON patients
    FOR EACH ROW
    EXECUTE FUNCTION validate_patient_age();

-- Trigger function to validate dependent age against patient age
CREATE OR REPLACE FUNCTION validate_dependent_age()
RETURNS TRIGGER AS $$
DECLARE
    patient_age INTEGER;
BEGIN
    SELECT age INTO patient_age FROM patients WHERE patient_id = NEW.patient_id;
    
    IF NEW.age >= patient_age AND NEW.relationship IN ('Child', 'Son', 'Daughter') THEN
        RAISE EXCEPTION 'Dependent (child) age cannot be greater than or equal to patient age';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_dependent_age
    BEFORE INSERT OR UPDATE ON dependents
    FOR EACH ROW
    EXECUTE FUNCTION validate_dependent_age();

-- Trigger to automatically update prescription count statistics
CREATE TABLE IF NOT EXISTS prescription_statistics (
    stat_id INTEGER PRIMARY KEY DEFAULT 1,
    total_prescriptions INTEGER DEFAULT 0,
    total_revenue DECIMAL(10, 2) DEFAULT 0.00,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT single_row CHECK (stat_id = 1)
);

-- Initialize statistics table
INSERT INTO prescription_statistics (stat_id, total_prescriptions, total_revenue)
VALUES (1, 0, 0.00)
ON CONFLICT (stat_id) DO NOTHING;

CREATE OR REPLACE FUNCTION update_prescription_statistics()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE prescription_statistics
        SET total_prescriptions = total_prescriptions + 1,
            total_revenue = total_revenue + NEW.cost,
            last_updated = CURRENT_TIMESTAMP
        WHERE stat_id = 1;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE prescription_statistics
        SET total_prescriptions = total_prescriptions - 1,
            total_revenue = total_revenue - OLD.cost,
            last_updated = CURRENT_TIMESTAMP
        WHERE stat_id = 1;
    ELSIF TG_OP = 'UPDATE' THEN
        UPDATE prescription_statistics
        SET total_revenue = total_revenue - OLD.cost + NEW.cost,
            last_updated = CURRENT_TIMESTAMP
        WHERE stat_id = 1;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER prescription_statistics_trigger
    AFTER INSERT OR UPDATE OR DELETE ON prescriptions
    FOR EACH ROW
    EXECUTE FUNCTION update_prescription_statistics();

-- Insert sample data
INSERT INTO departments (dept_name) VALUES
    ('Cardiology'),
    ('Neurology'),
    ('Orthopedics'),
    ('Pediatrics'),
    ('General Medicine');

INSERT INTO doctors (name, specialization, dept_id) VALUES
    ('Dr. Sarah Johnson', 'Cardiologist', 1),
    ('Dr. Michael Chen', 'Neurologist', 2),
    ('Dr. Emily Davis', 'Orthopedic Surgeon', 3),
    ('Dr. Robert Williams', 'Pediatrician', 4),
    ('Dr. Lisa Anderson', 'General Physician', 5);

INSERT INTO patients (name, age, gender, contact) VALUES
    ('John Smith', 45, 'Male', '555-0101'),
    ('Mary Johnson', 32, 'Female', '555-0102'),
    ('David Brown', 28, 'Male', '555-0103'),
    ('Sarah Wilson', 55, 'Female', '555-0104');

INSERT INTO dependents (dependent_name, patient_id, relationship, age) VALUES
    ('Emma Smith', 1, 'Daughter', 12),
    ('James Smith', 1, 'Son', 8),
    ('Tom Johnson', 2, 'Spouse', 35);

INSERT INTO appointments (doctor_id, patient_id, appointment_date, appointment_time, status) VALUES
    (1, 1, '2025-10-28', '10:00:00', 'Scheduled'),
    (2, 2, '2025-10-29', '14:30:00', 'Scheduled'),
    (3, 3, '2025-10-27', '09:00:00', 'Scheduled'),
    (5, 4, '2025-10-30', '11:00:00', 'Scheduled');

INSERT INTO prescriptions (appointment_id, medicine, dosage, cost) VALUES
    (3, 'Ibuprofen', '400mg twice daily', 15.50),
    (3, 'Calcium Supplement', 'Once daily', 22.00),
    (4, 'Vitamin D', 'Once daily', 18.75),
    (4, 'Blood Pressure Medicine', '10mg once daily', 45.00);