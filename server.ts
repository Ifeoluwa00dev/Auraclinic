import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Files paths
const APPOINTMENTS_FILE = path.join(process.cwd(), "appointments.json");
const CONTACTS_FILE = path.join(process.cwd(), "contacts.json");
const EMAIL_LOG_FILE = path.join(process.cwd(), "emails.json");

// Define basic types
interface Appointment {
  id: string;
  serviceId: string;
  doctorId: string;
  date: string;
  timeSlot: string;
  patientName: string;
  patientAge: number;
  patientEmail: string;
  patientPhone: string;
  reason: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt: string;
}

interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
  status: 'New' | 'Replied' | 'Archived';
}

interface EmailLog {
  id: string;
  to: string;
  subject: string;
  html: string;
  sentAt: string;
}

// Doctor availability configurations
const DOCTORS_HOURS = {
  'dr-vance': { days: [1, 3, 5], hours: ["09:00", "09:45", "10:30", "11:15", "13:00", "13:45", "14:30", "15:15", "16:00"] }, // Mon, Wed, Fri
  'dr-chen': { days: [2, 4], hours: ["09:00", "09:45", "10:30", "11:15", "13:00", "13:45", "14:30", "15:15", "16:00"] },     // Tue, Thu
  'dr-karim': { days: [1, 2, 4], hours: ["09:00", "09:45", "10:30", "11:15", "13:00", "13:45", "14:30", "15:15", "16:00"] },  // Mon, Tue, Thu
};

// Helper to check day of week from YYYY-MM-DD
function getDayOfWeek(dateStr: string): number {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
}

// Load files helpers
function readData<T>(filePath: string, defaultData: T[]): T[] {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return defaultData;
  }
}

function writeData<T>(filePath: string, data: T[]): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Error writing to ${filePath}:`, err);
  }
}

// Seed Initial Data
const initialAppointments: Appointment[] = [
  {
    id: "APT-1001",
    serviceId: "gen-consult",
    doctorId: "dr-vance",
    date: new Date().toISOString().split('T')[0], // Today
    timeSlot: "09:45",
    patientName: "John Doe",
    patientAge: 42,
    patientEmail: "patient@example.com",
    patientPhone: "+1 (555) 0192",
    reason: "Routine cardiovascular checkup and primary assessment.",
    status: "Confirmed",
    createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString()
  },
  {
    id: "APT-1002",
    serviceId: "derm-exam",
    doctorId: "dr-chen",
    date: new Date().toISOString().split('T')[0], // Today
    timeSlot: "11:15",
    patientName: "Emily Stark",
    patientAge: 29,
    patientEmail: "emily@example.com",
    patientPhone: "+1 (555) 0184",
    reason: "Mole examination on left upper shoulder back.",
    status: "Pending",
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  },
  {
    id: "APT-1003",
    serviceId: "dent-clean",
    doctorId: "dr-karim",
    date: new Date(Date.now() + 24 * 3600 * 1000).toISOString().split('T')[0], // Tomorrow
    timeSlot: "14:30",
    patientName: "Michael Scott",
    patientAge: 48,
    patientEmail: "michael@example.com",
    patientPhone: "+1 (555) 0177",
    reason: "Biannual dental cleaning and deep prophylaxis.",
    status: "Confirmed",
    createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
  },
  {
    id: "APT-1004",
    serviceId: "gen-consult",
    doctorId: "dr-vance",
    date: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString().split('T')[0], // 5 days ago
    timeSlot: "10:30",
    patientName: "Sarah Connor",
    patientAge: 35,
    patientEmail: "patient@example.com",
    patientPhone: "+1 (555) 0112",
    reason: "Wellness management consultation and baseline vitals assessment.",
    status: "Completed",
    createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
  }
];

const initialContacts: ContactSubmission[] = [
  {
    id: "CON-001",
    name: "Arthur Dent",
    email: "galaxy@example.com",
    phone: "+1 (555) 4242",
    message: "Do you accept Blue Cross Blue Shield insurance plans for dermatological screenings?",
    createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
    status: "New"
  }
];

// Initialize JSON stores
let appointments = readData<Appointment>(APPOINTMENTS_FILE, initialAppointments);
let contacts = readData<ContactSubmission>(CONTACTS_FILE, initialContacts);
let emails = readData<EmailLog>(EMAIL_LOG_FILE, []);

// Magic link requests database
const activeTokens: Record<string, { email: string; expires: number }> = {};

// Helper to log a simulated email and output details
function logEmail(to: string, subject: string, html: string) {
  const emailLog: EmailLog = {
    id: `EML-${Math.floor(100000 + Math.random() * 900000)}`,
    to,
    subject,
    html,
    sentAt: new Date().toISOString()
  };
  emails.push(emailLog);
  writeData(EMAIL_LOG_FILE, emails);
  console.log(`[Resend Email Triggered] Sent to ${to}, Subject: "${subject}"`);
}

// REST APIs
// 1. Get availability for a doctor on a specific date
app.get("/api/availability", (req, res) => {
  const { doctorId, date } = req.query as { doctorId: string; date: string };
  if (!doctorId || !date) {
    res.status(400).json({ error: "doctorId and date parameters are required." });
    return;
  }

  const doctorConfig = DOCTORS_HOURS[doctorId as keyof typeof DOCTORS_HOURS];
  if (!doctorConfig) {
    res.status(404).json({ error: "Doctor not found." });
    return;
  }

  // Check if clinic is open on that day of the week
  const dayOfWeek = getDayOfWeek(date); // 0=Sun, 6=Sat
  if (!doctorConfig.days.includes(dayOfWeek)) {
    res.json({ slots: [], message: "Doctor is not scheduled to work on this day." });
    return;
  }

  // Find already booked, confirmed, or pending appointments for this doctor on this day
  const appointmentsOnDate = appointments.filter(
    (apt) => apt.doctorId === doctorId && apt.date === date && apt.status !== "Cancelled"
  );
  
  const bookedSlots = appointmentsOnDate.map((apt) => apt.timeSlot);

  // Generate slots, marking booked as unavailable
  const processedSlots = doctorConfig.hours.map((slot) => ({
    time: slot,
    available: !bookedSlots.includes(slot)
  }));

  res.json({ slots: processedSlots });
});

// 2. Submit booking request
app.post("/api/appointments", (req, res) => {
  const {
    serviceId,
    doctorId,
    date,
    timeSlot,
    patientName,
    patientAge,
    patientEmail,
    patientPhone,
    reason
  } = req.body;

  if (!serviceId || !doctorId || !date || !timeSlot || !patientName || !patientEmail || !patientPhone) {
    res.status(400).json({ error: "Required patient & appointment details are missing." });
    return;
  }

  // Double check if slot is already booked
  const exists = appointments.some(
    (apt) => apt.doctorId === doctorId && apt.date === date && apt.timeSlot === timeSlot && apt.status !== "Cancelled"
  );

  if (exists) {
    res.status(409).json({ error: "This appointment slot has already been reserved." });
    return;
  }

  // Save new appointment
  const newAppointment: Appointment = {
    id: `APT-${Math.floor(1000 + Math.random() * 9000).toString()}`,
    serviceId,
    doctorId,
    date,
    timeSlot,
    patientName,
    patientAge: Number(patientAge) || 30,
    patientEmail: patientEmail.toLowerCase().trim(),
    patientPhone,
    reason: reason || "No description provided.",
    status: "Confirmed", // Auto-confirm in our premium user experience flow
    createdAt: new Date().toISOString()
  };

  appointments.push(newAppointment);
  writeData(APPOINTMENTS_FILE, appointments);

  // Trigger simulated Resend Confirmation emails!
  // To Patient
  const patientHtml = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <div style="text-align: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 16px;">
        <h2 style="color: #1e3a8a; margin: 0;">AURA Clinic Appointment Confirmed</h2>
        <span style="font-size: 14px; color: #64748b;">Premium Care, Seamless Integrity</span>
      </div>
      <div style="padding: 24px 0; line-height: 1.6; color: #334155;">
        <p>Dear <strong>${patientName}</strong>,</p>
        <p>Your appointment at Aura Specialist Clinic has been successfully confirmed. Below are your clinical booking details:</p>
        
        <div style="background-color: #f8fafc; border-left: 4px solid #10b981; padding: 16px; margin: 20px 0; border-radius: 0 4px 4px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="font-weight: 600; padding: 4px 0; color: #1e293b;">Appointment ID:</td>
              <td style="padding: 4px 0; color: #475569;">${newAppointment.id}</td>
            </tr>
            <tr>
              <td style="font-weight: 600; padding: 4px 0; color: #1e293b;">Consultant:</td>
              <td style="padding: 4px 0; color: #475569;">${doctorId === "dr-vance" ? "Dr. Sarah Vance, MD" : doctorId === "dr-chen" ? "Dr. Arthur Chen, MD" : "Dr. Amira Karim, DDS"}</td>
            </tr>
            <tr>
              <td style="font-weight: 600; padding: 4px 0; color: #1e293b;">Clinical Date:</td>
              <td style="padding: 4px 0; color: #475569;">${date}</td>
            </tr>
            <tr>
              <td style="font-weight: 600; padding: 4px 0; color: #1e293b;">Scheduled Time:</td>
              <td style="padding: 4px 0; color: #475569;">${timeSlot} (Clinical Local Time)</td>
            </tr>
          </table>
        </div>
        <p>Please arrive at least 10 minutes prior to your appointment time. Bring any relevant physical test details or skin record charts if applicable.</p>
        <p style="font-size: 12px; color: #94a3b8; display: inline-block; margin-top: 24px; border-top: 1px dashed #cbd5e1; padding-top: 12px; width: 100%;">
          Privacy notice: This confirmation complies with HIPAA guidelines. No detailed digital health conditions are transmitted. Cancel requests can be managed inside the Patient Portal.
        </p>
      </div>
    </div>
  `;
  logEmail(patientEmail, `Aura Clinic Confirmed: Appointment #${newAppointment.id}`, patientHtml);

  // To Admin
  const adminHtml = `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; padding: 24px; border: 1px solid #1e3a8a; border-radius: 8px; background-color: #f8fafc;">
      <h3 style="color: #1e3a8a; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-top: 0;">New Medical Appointment Blocked</h3>
      <table style="width: 100%; text-align: left; line-height: 1.6; font-size: 14px; color: #334155;">
        <tr><th>ID:</th><td>${newAppointment.id}</td></tr>
        <tr><th>Patient:</th><td>${patientName} (Age ${patientAge})</td></tr>
        <tr><th>Contact:</th><td>${patientEmail} | ${patientPhone}</td></tr>
        <tr><th>Doctor:</th><td>${doctorId}</td></tr>
        <tr><th>Date/Time:</th><td>${date} @ ${timeSlot}</td></tr>
        <tr><th>Reason:</th><td>${reason}</td></tr>
      </table>
    </div>
  `;
  logEmail("admin@auraclinic.com", `ALERT: New Appointment Booked [${newAppointment.id}]`, adminHtml);

  res.status(201).json({ appointment: newAppointment });
});

// 3. Request magic link
app.post("/api/auth/request-link", (req, res) => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ error: "Email address is required." });
    return;
  }

  const cleanEmail = email.toLowerCase().trim();
  const token = `tok_${Math.floor(100000 + Math.random() * 900000)}`;
  activeTokens[token] = {
    email: cleanEmail,
    expires: Date.now() + 15 * 60 * 1000 // 15 mins expiry
  };

  // Build a beautiful email with magic link
  const magicLink = `http://localhost:3000/?magicToken=${token}`;
  const authHtml = `
    <div style="font-family: 'Inter', sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
      <h2 style="color: #1e3a8a; margin-top: 0;">Aura Patient Portal Access</h2>
      <p style="color: #475569; font-size: 15px; margin: 16px 0;">Use the button below to log in securely to your clinical health dashboard. This link will expire in 15 minutes.</p>
      <a href="${magicLink}" style="display: inline-block; padding: 12px 28px; background-color: #1e3a8a; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 16px 0;">Access Portal Now</a>
      <p style="font-size: 12px; color: #94a3b8; margin-top: 24px;">If you did not request this link, please ignore this email. No credentials have been shared.</p>
    </div>
  `;
  
  logEmail(cleanEmail, "Your Aura Patient Portal Magic Login Code", authHtml);
  res.json({ token, message: "Magic link generated and logged successfully." });
});

// 4. Verify magic link token
app.post("/api/auth/verify", (req, res) => {
  const { token } = req.body;
  if (!token) {
    res.status(400).json({ error: "Token is required." });
    return;
  }

  const session = activeTokens[token];
  if (!session) {
    res.status(401).json({ error: "Invalid or expired authorization link." });
    return;
  }

  if (Date.now() > session.expires) {
    delete activeTokens[token];
    res.status(410).json({ error: "Link expired. Please request a new magic link." });
    return;
  }

  const email = session.email;
  delete activeTokens[token]; // use once
  res.json({ email });
});

// 5. Get customer appointments for specific email
app.get("/api/patient/appointments", (req, res) => {
  const { email } = req.query as { email: string };
  if (!email) {
    res.status(400).json({ error: "Patient email is required." });
    return;
  }

  const cleanEmail = email.toLowerCase().trim();
  const patientApts = appointments.filter((apt) => apt.patientEmail === cleanEmail);
  res.json({ appointments: patientApts });
});

// 6. Submit Contact Submission
app.post("/api/contacts", (req, res) => {
  const { name, email, phone, message } = req.body;
  if (!name || !email || !message) {
    res.status(400).json({ error: "Required fields name, email and message are missing." });
    return;
  }

  const newSubmission: ContactSubmission = {
    id: `CON-${Math.floor(100 + Math.random() * 900).toString()}`,
    name,
    email: email.toLowerCase().trim(),
    phone: phone || "",
    message,
    createdAt: new Date().toISOString(),
    status: 'New'
  };

  contacts.push(newSubmission);
  writeData(CONTACTS_FILE, contacts);

  // Email notifications
  const patientContactHtml = `
    <div style="font-family: 'Inter', sans-serif; max-width: 500px; padding: 24px; border: 1px solid #10b981; border-radius: 8px;">
      <h3 style="color: #10b981;">Message Received</h3>
      <p>Hello <strong>${name}</strong>, thank you for contacting Aura Clinic. Our clinical desk reviews incoming inquiries within 24 business hours.</p>
      <p style="font-size: 12px; color: #94a3b8;">Copy of message: "${message}"</p>
    </div>
  `;
  logEmail(email, "We received your inquiry - Aura Specialist Clinic", patientContactHtml);

  res.status(201).json({ submission: newSubmission });
});


// ADMIN APIS (requires simple auth or standard visibility in this app)
// Get all appointments with filter
app.get("/api/admin/appointments", (req, res) => {
  res.json({ appointments });
});

// Update appointment status
app.patch("/api/admin/appointments/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const index = appointments.findIndex((apt) => apt.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Appointment not found." });
    return;
  }

  appointments[index].status = status;
  writeData(APPOINTMENTS_FILE, appointments);

  // Notify Patient of Status Update
  const patientStatusHtml = `
    <div style="font-family: 'Inter', sans-serif; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h3 style="color: #1e3a8a;">Appointment Status Updated: ${status}</h3>
      <p>Dear ${appointments[index].patientName}, the status of your clinic appointment <strong>#${id}</strong> has been updated to <strong>${status}</strong>.</p>
      <p style="font-weight: 500; color: #475569;">Slot: ${appointments[index].date} @ ${appointments[index].timeSlot}</p>
    </div>
  `;
  logEmail(appointments[index].patientEmail, `Aura Clinic Alert: Appointment Update (${status})`, patientStatusHtml);

  res.json({ appointment: appointments[index] });
});

// Export CSV Endpoint
app.get("/api/admin/export", (req, res) => {
  // Generate a valid CSV
  const headers = ["Appointment ID", "Date", "Selected Slot", "Patient Name", "Age", "Patient Email", "Patient Phone", "Medic", "Status", "Reason", "Booked At"];
  const rows = appointments.map((apt) => [
    apt.id,
    apt.date,
    apt.timeSlot,
    `"${apt.patientName.replace(/"/g, '""')}"`,
    apt.patientAge,
    apt.patientEmail,
    `"${apt.patientPhone}"`,
    apt.doctorId,
    apt.status,
    `"${apt.reason.substring(0, 100).replace(/"/g, '""')}"`,
    apt.createdAt
  ]);

  const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=aura_appointments_clinical.csv");
  res.send(csvContent);
});

// Delete appointment
app.delete("/api/admin/appointments/:id", (req, res) => {
  const { id } = req.params;
  const originalLength = appointments.length;
  appointments = appointments.filter((apt) => apt.id !== id);
  
  if (appointments.length === originalLength) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  writeData(APPOINTMENTS_FILE, appointments);
  res.json({ success: true });
});

// Fetch contacts list for Admin Dashboard
app.get("/api/admin/contacts", (req, res) => {
  res.json({ contacts });
});

// Update contact status
app.patch("/api/admin/contacts/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const index = contacts.findIndex((c) => c.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Contact submission not found" });
    return;
  }

  contacts[index].status = status;
  writeData(CONTACTS_FILE, contacts);
  res.json({ submission: contacts[index] });
});

// Fetch Emails log (live resend simulation log)
app.get("/api/emails", (req, res) => {
  res.json({ emails });
});


// Serve static assets & Vite setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
