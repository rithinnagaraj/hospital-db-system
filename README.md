# Hospital Database Management System

A full-stack web application for managing hospital data including departments, doctors, patients, appointments, prescriptions, and dependents using **Supabase** (PostgreSQL cloud database).

## 🚀 Features

- **Department Management**: Add and view hospital departments (Cardiology, Neurology, etc.)
- **Doctor Management**: Manage doctor records with specializations and department associations
- **Patient Management**: Track patient information including age, gender, and contact details
- **Dependent Management**: Manage patient dependents (weak entity - requires patient association)
- **Appointment Management**: Schedule and track doctor-patient appointments with status
- **Prescription Management**: Record medicines, dosages, and costs for appointments
- **Real-time Statistics**: Dashboard showing total counts of all entities
- **Responsive Design**: Modern, gradient-based UI that works on all devices
- **Cloud Database**: Powered by Supabase for reliable, scalable database hosting

## 📋 Prerequisites

Before you begin, ensure you have the following:
- [Node.js](https://nodejs.org/) (v14 or higher)
- [Supabase Account](https://supabase.com) (Free tier available)
- npm (comes with Node.js)

## 🛠️ Installation

### 1. Clone or navigate to the project directory

```powershell
cd "d:\UNI Prep\sem 5\DBMS\Mini-Project"
```

### 2. Install dependencies

```powershell
npm install
```

### 3. Set up Supabase Database

Follow the detailed guide in **[SUPABASE_SETUP.md](SUPABASE_SETUP.md)** for complete instructions.

**Quick steps:**
1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Copy your Project URL and anon key from Settings → API
4. Run the SQL schema in the SQL Editor
5. Configure your environment variables (next step)

### 4. Configure Environment Variables

1. Copy the example environment file:
```powershell
Copy-Item .env.example .env
```

2. Edit `.env` file and add your Supabase credentials:
```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
PORT=3000
```

Get these values from your Supabase dashboard under **Settings → API**.

## 🎯 Running the Application

### 1. Start the server

```powershell
npm start
```

Or for development with auto-restart:
```powershell
npm run dev
```

### 2. Access the application

Open your browser and navigate to:
```
http://localhost:3000
```

## 📊 Database Schema

The application uses the following tables:

### Departments
- `DEPT_ID` (Primary Key)
- `DEPT_NAME` (Unique)
- `created_at`

**Relation**: One Department → Many Doctors

### Doctors
- `Doctor_ID` (Primary Key)
- `Name`
- `Specialization`
- `DEPT_ID` (Foreign Key → Departments)
- `created_at`

**Relation**: One Doctor → Many Appointments

### Patients
- `Patient_ID` (Primary Key)
- `Name`
- `Age`
- `Gender`
- `Contact`
- `created_at`

**Relations**: 
- One Patient → Many Appointments
- One Patient → Many Dependents

### Dependents (Weak Entity)
- `DependentName` (Partial Key)
- `Patient_ID` (Foreign Key, part of composite Primary Key)
- `Relationship`
- `Age`
- `created_at`

**Primary Key**: (DependentName, Patient_ID)
**Note**: Dependents cannot exist without a patient

### Appointments
- `AppointmentID` (Primary Key)
- `Doctor_ID` (Foreign Key → Doctors)
- `Patient_ID` (Foreign Key → Patients)
- `AppointmentDate`
- `AppointmentTime`
- `Status`
- `created_at`

**Relation**: One Appointment → Many Prescriptions

### Prescriptions
- `PrescriptionNo` (Primary Key)
- `AppointmentID` (Foreign Key → Appointments)
- `Medicine`
- `Dosage`
- `Cost`
- `created_at`

## 🔌 API Endpoints

### Departments
- `GET /api/departments` - Get all departments
- `POST /api/departments` - Create new department

### Doctors
- `GET /api/doctors` - Get all doctors with department info
- `POST /api/doctors` - Create new doctor

### Patients
- `GET /api/patients` - Get all patients
- `POST /api/patients` - Create new patient

### Dependents
- `GET /api/dependents` - Get all dependents with patient info
- `POST /api/dependents` - Create new dependent

### Appointments
- `GET /api/appointments` - Get all appointments with doctor and patient info
- `POST /api/appointments` - Create new appointment

### Prescriptions
- `GET /api/prescriptions` - Get all prescriptions with appointment info
- `POST /api/prescriptions` - Create new prescription

### Statistics
- `GET /api/stats` - Get database statistics (counts for all tables)

## 💡 Usage Guide

### Adding a Department
1. Click on the "Departments" tab
2. Enter department name (e.g., "Cardiology", "Neurology")
3. Click "Add Department"
4. The new department will appear in the table below

### Adding a Doctor
1. Click on the "Doctors" tab
2. Fill in doctor name and specialization
3. Select a department from the dropdown
4. Click "Add Doctor"

### Adding a Patient
1. Click on the "Patients" tab
2. Fill in patient name, age, gender, and contact information
3. Click "Add Patient"

### Adding a Dependent (Weak Entity)
1. Click on the "Dependents" tab
2. Enter dependent name and age
3. Select the associated patient from the dropdown
4. Select the relationship type
5. Click "Add Dependent"
   - **Note**: A dependent must have a patient (weak entity)

### Adding an Appointment
1. Click on the "Appointments" tab
2. Select a doctor and patient from the dropdowns
3. Set appointment date and time
4. Choose status (Scheduled, Completed, Cancelled)
5. Click "Add Appointment"

### Adding a Prescription
1. Click on the "Prescriptions" tab
2. Select an appointment from the dropdown
3. Enter medicine name, dosage, and cost
4. Click "Add Prescription"

## 🐛 Troubleshooting

### Supabase Connection Issues
- Verify `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `.env` file
- Check that tables are created in Supabase dashboard (Table Editor)
- Ensure RLS policies are disabled or properly configured
- Check your internet connection

### Server Won't Start
- Check if port 3000 is already in use
- Verify all dependencies are installed: `npm install`
- Check Node.js version: `node --version`

### Data Not Displaying
- Open browser console (F12) to check for errors
- Verify the server is running
- Check Supabase dashboard to see if tables have data
- Verify RLS (Row Level Security) is disabled for development

### "Invalid API key" Error
- Double-check your Supabase anon key in `.env`
- Make sure there are no extra spaces or quotes
- Regenerate keys from Supabase dashboard if needed

## 📁 Project Structure

```
Mini-Project/
├── public/
│   ├── index.html      # Main HTML file
│   ├── styles.css      # Styling
│   └── script.js       # Frontend JavaScript
├── schema.sql          # Database schema (for Supabase SQL Editor)
├── server.js           # Express server with Supabase integration
├── package.json        # Dependencies
├── .env.example        # Environment template
├── .env                # Your environment variables (create this)
├── SUPABASE_SETUP.md   # Detailed Supabase setup guide
└── README.md           # This file
```

## 🔒 Security Notes

- Never commit `.env` file to version control
- Keep your Supabase anon key secure (don't share publicly)
- Use environment variables for sensitive data
- Enable RLS (Row Level Security) in production
- Implement proper authentication for production use

## 🌐 Deployment

### Deploy to Vercel/Netlify
1. Push your code to GitHub
2. Connect your repository to Vercel or Netlify
3. Add environment variables in the hosting platform
4. Deploy!

### Supabase Benefits for Deployment
- No need to manage database servers
- Automatic scaling
- Built-in backups
- Global CDN
- Real-time subscriptions available

## 📝 Sample Data

The schema includes sample data for:
- 5 Departments (Cardiology, Neurology, Orthopedics, Pediatrics, General Medicine)
- 5 Doctors with various specializations
- 4 Patients
- 3 Dependents (demonstrating weak entity relationship)
- 4 Appointments with different statuses
- 4 Prescriptions linked to appointments

You can add more data through the web interface or modify the `schema.sql` file.

## 🤝 Contributing

Feel free to fork this project and submit pull requests for any improvements.

## 📄 License

This project is open source and available under the ISC License.

## ✨ Features to Add (Future Enhancements)

- [ ] Edit and delete functionality
- [ ] Search and filter capabilities
- [ ] Pagination for large datasets
- [ ] Export data to CSV/PDF
- [ ] User authentication
- [ ] Grade analytics and reports
- [ ] Course prerequisites management
- [ ] Student attendance tracking

## 📞 Support

For issues or questions, please create an issue in the repository or contact the development team.

---

**Happy Coding! 🎓**
