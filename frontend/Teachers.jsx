// frontend/src/pages/Teachers.jsx
import { useState, useEffect } from "react";
import axios from "axios";

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", gender: "Male", status: "Full-time",
    qualification: "", subjects: "", phone: "", email: "",
    teacherNumber: "", employmentDate: "", photo: ""
  });

  const API = "http://10.119.54.31:5000/api/teachers";

  useEffect(() => { fetchTeachers(); }, []);

  const fetchTeachers = async () => {
    try {
      const res = await axios.get(API);
      setTeachers(res.data);
    } catch (err) { console.error("Failed to fetch teachers", err); }
    finally { setLoading(false); }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) await axios.put(`${API}/${editingId}`, formData);
      else await axios.post(API, formData);
      resetForm();
      fetchTeachers();
    } catch (err) { alert("Error saving teacher"); }
  };

  const handleEdit = (t) => { setFormData(t); setEditingId(t.id); setShowForm(true); };
  
  const handleDelete = async (id) => {
    if (window.confirm("Delete this teacher record?")) {
      await axios.delete(`${API}/${id}`);
      fetchTeachers();
    }
  };

  const resetForm = () => {
    setFormData({ firstName: "", lastName: "", gender: "Male", status: "Full-time", qualification: "", subjects: "", phone: "", email: "", teacherNumber: "", employmentDate: "", photo: "" });
    setEditingId(null);
    setShowForm(false);
  };

  const filtered = teachers.filter(t =>
    `${t.firstName} ${t.lastName} ${t.teacherNumber} ${t.subjects}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const inputStyle = { width: "100%", padding: "10px", border: "1px solid #cbd5e1", borderRadius: "6px", marginTop: "4px", boxSizing: "border-box" };
  const labelStyle = { fontSize: "14px", fontWeight: "500", color: "#334155", display: "block", marginBottom: "2px" };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1 style={{ margin: 0, fontSize: "24px" }}>👨‍🏫 Teachers Directory</h1>
        <button onClick={() => setShowForm(true)} style={{ padding: "10px 18px", background: "#3b82f6", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>+ Add Teacher</button>
      </div>

      {/* Search */}
      <input placeholder="🔍 Search by name, teacher number, or subjects..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ ...inputStyle, marginBottom: "16px" }} />

      {/* Table */}
      {loading ? <p>Loading...</p> : (
        <div style={{ background: "white", borderRadius: "10px", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "900px" }}>
            <thead style={{ background: "#f8fafc" }}>
              <tr>
                {["Photo", "Name", "Tch No", "Status", "Qualification", "Subjects", "Phone", "Actions"].map(h => (
                  <th key={h} style={{ padding: "14px", textAlign: "left", borderBottom: "1px solid #e2e8f0", fontSize: "14px", color: "#475569" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "10px" }}><img src={t.photo || "https://ui-avatars.com/api/?name="+t.firstName+"+"+t.lastName} style={{ width: "45px", height: "45px", borderRadius: "50%", objectFit: "cover" }} alt=""/></td>
                  <td style={{ padding: "10px" }}><strong>{t.firstName} {t.lastName}</strong><br/><span style={{ fontSize: "12px", color: "#64748b" }}>{t.gender}</span></td>
                  <td style={{ padding: "10px", fontFamily: "monospace", color: "#64748b" }}>{t.teacherNumber}</td>
                  <td style={{ padding: "10px" }}><span style={{ background: t.status==="Full-time" ? "#dcfce7" : "#fef3c7", color: t.status==="Full-time" ? "#166534" : "#92400e", padding: "2px 8px", borderRadius: "12px", fontSize: "12px" }}>{t.status}</span></td>
                  <td style={{ padding: "10px", fontSize: "13px", maxWidth: "150px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.qualification || "-"}</td>
                  <td style={{ padding: "10px", fontSize: "13px", maxWidth: "200px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.subjects || "-"}</td>
                  <td style={{ padding: "10px", fontSize: "13px" }}>{t.phone}</td>
                  <td style={{ padding: "10px" }}>
                    <button onClick={() => handleEdit(t)} style={{ background: "#f59e0b", color: "white", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer", marginRight: "6px" }}>✏️</button>
                    <button onClick={() => handleDelete(t.id)} style={{ background: "#ef4444", color: "white", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer" }}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p style={{ padding: "20px", textAlign: "center", color: "#64748b" }}>No teachers found.</p>}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={resetForm}>
          <div style={{ background: "white", padding: "24px", borderRadius: "12px", width: "90%", maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: "center", marginBottom: "16px" }}>
              <img src={formData.photo || "https://ui-avatars.com/api/?name="+formData.firstName+"+"+formData.lastName+"&size=80"} style={{ width: "80px", height: "80px", borderRadius: "50%", objectFit: "cover", border: "3px solid #e2e8f0" }} alt="Passport"/>
              <h2 style={{ marginTop: "10px" }}>{editingId ? "✏️ Edit Teacher" : "🆕 Add New Teacher"}</h2>
            </div>
            <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div><label style={labelStyle}>First Name</label><input name="firstName" value={formData.firstName} onChange={handleChange} required style={inputStyle} /></div>
              <div><label style={labelStyle}>Last Name</label><input name="lastName" value={formData.lastName} onChange={handleChange} required style={inputStyle} /></div>
              <div><label style={labelStyle}>Teacher Number</label><input name="teacherNumber" value={formData.teacherNumber} onChange={handleChange} required style={inputStyle} /></div>
              <div><label style={labelStyle}>Gender</label><select name="gender" value={formData.gender} onChange={handleChange} style={inputStyle}><option>Male</option><option>Female</option></select></div>
              <div><label style={labelStyle}>Status</label><select name="status" value={formData.status} onChange={handleChange} style={inputStyle}><option>Full-time</option><option>Part-time</option></select></div>
              <div><label style={labelStyle}>Employment Date</label><input type="date" name="employmentDate" value={formData.employmentDate} onChange={handleChange} required style={inputStyle} /></div>
              <div style={{ gridColumn: "span 2" }}><label style={labelStyle}>Qualification</label><input name="qualification" value={formData.qualification} onChange={handleChange} required style={inputStyle} placeholder="e.g., B.Ed, Diploma, Masters" /></div>
              <div style={{ gridColumn: "span 2" }}><label style={labelStyle}>Subjects (comma separated)</label><input name="subjects" value={formData.subjects} onChange={handleChange} required style={inputStyle} placeholder="Mathematics, Physics, Chemistry" /></div>
              <div><label style={labelStyle}>Phone</label><input name="phone" value={formData.phone} onChange={handleChange} required style={inputStyle} /></div>
              <div><label style={labelStyle}>Email (optional)</label><input type="email" name="email" value={formData.email} onChange={handleChange} style={inputStyle} /></div>
              <div style={{ gridColumn: "span 2" }}><label style={labelStyle}>Passport Photo URL</label><input name="photo" value={formData.photo} onChange={handleChange} style={inputStyle} placeholder="https://..." /></div>
              
              <div style={{ gridColumn: "span 2", display: "flex", gap: "10px", marginTop: "10px" }}>
                <button type="submit" style={{ flex: 1, padding: "10px", background: "#3b82f6", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>{editingId ? "Update" : "Save Teacher"}</button>
                <button type="button" onClick={resetForm} style={{ flex: 1, padding: "10px", background: "#94a3b8", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}