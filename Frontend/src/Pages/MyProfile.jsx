
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:8080"; // set your base URL e.g. "http://localhost:8080"

function Avatar({ name }) {
  const initials = name
    ? name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "HI";
  return (
    <div className="w-18 h-18 rounded-full flex items-center justify-center text-2xl font-medium text-white"
      style={{ width: 72, height: 72, background: "linear-gradient(135deg, #534AB7, #7F77DD)" }}>
      {initials}
    </div>
  );
}

function SectionCard({ title, children }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden mb-3">
      <div className="px-3.5 pt-2.5 pb-1">
        <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">{title}</p>
      </div>
      {children}
    </div>
  );
}

function RowLink({ icon, iconBg = "bg-purple-50", iconColor = "text-purple-600", label, labelColor = "text-gray-800", right, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between px-3.5 py-3 border-t border-gray-50 hover:bg-gray-50 transition-colors"
    >
      <div className="flex items-center gap-2.5">
        <div className={`w-8 h-8 rounded-lg ${iconBg} flex items-center justify-center text-base ${iconColor}`}>
          {icon}
        </div>
        <span className={`text-sm ${labelColor}`}>{label}</span>
      </div>
      {right ?? (
        <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
        </svg>
      )}
    </button>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-9 h-5 rounded-full transition-colors ${checked ? "bg-purple-600" : "bg-gray-200"}`}
    >
      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-4" : "translate-x-0.5"}`} />
    </button>
  );
}

function ChangePasswordModal({ onClose, onSave }) {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSave = () => {
    if (!form.current || !form.next || !form.confirm) { setError("All fields are required."); return; }
    if (form.next.length < 8) { setError("New password must be at least 8 characters."); return; }
    if (form.next !== form.confirm) { setError("Passwords do not match."); return; }
    setError("");
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/45 flex items-center justify-center z-50" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl p-5 max-w-xs w-[90%]">
        <p className="text-sm font-medium text-gray-800 mb-4">Change password</p>
        <div className="space-y-3 mb-4">
          {[["current", "Current password"], ["next", "New password"], ["confirm", "Confirm new password"]].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs text-gray-400 mb-1">{label}</label>
              <input type="password" value={form[key]} onChange={set(key)} placeholder="••••••••"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100" />
            </div>
          ))}
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-500">Cancel</button>
          <button onClick={handleSave} className="px-4 py-1.5 text-xs bg-purple-600 hover:bg-purple-700 text-white rounded-lg">Update</button>
        </div>
      </div>
    </div>
  );
}

function DeleteModal({ onClose, onConfirm }) {
  return (
    <div className="fixed inset-0 bg-black/45 flex items-center justify-center z-50" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl p-5 max-w-xs w-[90%]">
        <p className="text-sm font-medium text-gray-800 mb-1.5">Delete your account?</p>
        <p className="text-xs text-gray-500 mb-4">This is permanent. All your bookings and data will be removed.</p>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-500">Cancel</button>
          <button onClick={onConfirm} className="px-4 py-1.5 text-xs bg-red-500 hover:bg-red-600 text-white rounded-lg">Delete account</button>
        </div>
      </div>
    </div>
  );
}

export default function MyProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ id: null, name: "", email: "", role: "" });
  const [stats, setStats] = useState({ bookings: 0, upcoming: 0, spent: 0 });
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", email: "" });
  const [notifications, setNotifications] = useState(true);
  const [toast, setToast] = useState(null);
  const [showPwModal, setShowPwModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await fetch(`${API}/api/user`, { credentials: "include" });

      if(res.status == 403){
        navigate("/");
      }
      const data = await res.json();

      console.log("this is the data", data)
      setUser(data);
      setEditForm({ name: data.name, email: data.email });
      // Optional: fetch booking stats too
    } catch (err) {
      console.error("Failed to fetch user", err);
    }
  };

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const handleSaveProfile = async () => {
    try {
      // PUT /api/users  — matches your existing updatePassword endpoint style
      // You may need a separate endpoint for name/email update
      const res = await fetch(`${API}/api/users`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: editForm.email, name: editForm.name }),
      });
      if (res.ok) {
        setUser((u) => ({ ...u, ...editForm }));
        setEditing(false);
        showToast("Profile saved!");
      } else {
        showToast("Failed to save profile", "error");
      }
    } catch {
      showToast("Network error", "error");
    }
  };

  const handleChangePassword = async ({ current, next }) => {
    try {
      const res = await fetch(`${API}/api/users`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email, password: next }),
      });
      if (res.ok) {
        setShowPwModal(false);
        showToast("Password updated!");
      } else {
        showToast("Failed to update password", "error");
      }
    } catch {
      showToast("Network error", "error");
    }
  };

  const handleLogout = async () => {
    await fetch(`${API}/api/logout`, { credentials: "include" });
    navigate("/");
  };

  const handleDeleteAccount = async () => {
    try {
      const res = await fetch(`${API}/api/users`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) navigate("/login");
      else showToast("Failed to delete account", "error");
    } catch {
      showToast("Network error", "error");
    }
  };

  const inputCls = "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100";

  return (
    <div className="min-h-screen bg-purple-50 flex items-start justify-center py-6 px-4">
      <div className="w-full">

        {toast && (
          <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-lg text-sm font-medium text-white shadow ${
            toast.type === "error" ? "bg-red-500" : "bg-emerald-600"
          }`}>
            {toast.msg}
          </div>
        )}

        {/* Header */}
        <div className="flex items-center gap-2.5 mb-4">
          <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-700">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-base font-medium text-gray-800 flex-1">My Profile</h1>
          {!editing && (
            <button onClick={() => setEditing(true)} className="text-xs text-purple-600 hover:text-purple-800">
              Edit
            </button>
          )}
        </div>

        {/* Avatar */}
        <div className="text-center mb-4">
          <div className="relative inline-block">
            <Avatar name={user.name} />
          </div>
          <p className="text-base font-medium text-gray-800 mt-2.5">{user.name || "Hi, there"}</p>
          <p className="text-xs text-gray-400">{user.email || "hi@buzztix.io"}</p>
          <span className="inline-block mt-1.5 text-[10px] bg-purple-50 text-purple-800 px-2.5 py-0.5 rounded-full font-medium">
            {user.role ?? "User"}
          </span>
        </div>

        {/* Stats */}
        <div className="flex gap-2.5 mb-3">
          {[
            ["Bookings", stats.bookings || 4],
            ["Upcoming", stats.upcoming || 2],
            ["₹ Spent", `₹${(stats.spent || 3099).toLocaleString("en-IN")}`],
          ].map(([label, value]) => (
            <div key={label} className="flex-1 bg-white border border-gray-100 rounded-xl p-3 text-center">
              <p className="text-lg font-medium text-purple-600">{value}</p>
              <p className="text-[11px] text-gray-400">{label}</p>
            </div>
          ))}
        </div>

        {/* Account info */}
        <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden mb-3">
          <div className="px-3.5 pt-2.5 pb-1">
            <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">Account info</p>
          </div>
          <div className="border-t border-gray-50 px-3.5 py-3 space-y-3">
            {editing ? (
              <>
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Full name</label>
                  <input value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                    className={inputCls} placeholder="Your name" />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase tracking-wide mb-1">Email</label>
                  <input type="email" value={editForm.email} onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                    className={inputCls} placeholder="your@email.com" />
                </div>
                <div className="flex gap-2 justify-end pt-1">
                  <button onClick={() => { setEditForm({ name: user.name, email: user.email }); setEditing(false); }}
                    className="px-4 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-500">
                    Cancel
                  </button>
                  <button onClick={handleSaveProfile}
                    className="px-4 py-1.5 text-xs bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium">
                    Save changes
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide">Full name</p>
                  <p className="text-sm text-gray-800 mt-0.5">{user.name || "—"}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide">Email</p>
                  <p className="text-sm text-gray-800 mt-0.5">{user.email || "—"}</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Settings */}
        <SectionCard title="Settings">
          {/* inside SectionCard — replace the notifications RowLink with this */}
<div className="w-full flex items-center justify-between px-3.5 py-3 border-t border-gray-50 hover:bg-gray-50">
  <div className="flex items-center gap-2.5">
    <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center">🔔</div>
    <span className="text-sm text-gray-800">Notifications</span>
  </div>
  <Toggle checked={notifications} onChange={setNotifications} />
</div>
        </SectionCard>

        {/* Account */}
        <SectionCard title="Account">
          <RowLink icon="🚪" iconBg="bg-orange-50" iconColor="text-orange-600" label="Log out" labelColor="text-orange-600" onClick={handleLogout} />
          <RowLink icon="🗑️" iconBg="bg-red-50" iconColor="text-red-500" label="Delete account" labelColor="text-red-500" onClick={() => setShowDeleteModal(true)} />
        </SectionCard>

        <p className="text-center text-[11px] text-gray-400 mt-1">BuzzTix v1.0.0</p>
      </div>

      {showPwModal && <ChangePasswordModal onClose={() => setShowPwModal(false)} onSave={handleChangePassword} />}
      {showDeleteModal && <DeleteModal onClose={() => setShowDeleteModal(false)} onConfirm={handleDeleteAccount} />}
    </div>
  );
}
