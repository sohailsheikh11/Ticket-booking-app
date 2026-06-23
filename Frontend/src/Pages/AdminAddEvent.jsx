import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SideBar from "../component/SideBar";

const API = "http://localhost:8080"; // set your base URL e.g. "http://localhost:8080"

const GENRES = ["Rock", "Jazz", "Electronic", "Folk", "Hip-hop", "Classical", "EDM"];
const CITIES = ["Mumbai", "Delhi", "Bangalore", "Pune", "Chennai", "Hyderabad"];

const NAV_ITEMS = [
  { icon: "layout-dashboard", label: "Dashboard", path: "/admin" },
  { icon: "calendar-plus", label: "Add event", path: "/admin/events/new", active: true },
  { icon: "list", label: "All events", path: "/admin/events" },
  { icon: "ticket", label: "Bookings", path: "/admin/bookings" },
  { icon: "users", label: "Users", path: "/admin/users" },
];

const INIT = {
  name: "", artist: "", genre: "", description: "",
  venue: "", city: "", totalSeats: "", eventDate: "", availableSeats: "",
  price: "", vipPrice: "", imageUrl: "",
};

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

function SectionCard({ icon, title, children }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 mb-3">
      <p className="text-sm font-medium text-gray-800 flex items-center gap-1.5 mb-3">
        <span className="text-purple-600">{icon}</span> {title}
      </p>
      {children}
    </div>
  );
}

export default function AdminAddEvent() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INIT);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setGenre = (g) => setForm((f) => ({ ...f, genre: f.genre === g ? "" : g }));

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Event name is required";
    if (!form.artist.trim()) e.artist = "Artist is required";
    if (!form.venue.trim()) e.venue = "Venue is required";
    if (!form.city) e.city = "City is required";
    if (!form.eventDate) e.eventDate = "Date is required";
    if (!form.availableSeats) e.availableSeats = "available seats are required";
    if (!form.price) e.price = "Regular price is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const inputCls = (field) =>
    `w-full px-3 py-2 text-sm border rounded-lg outline-none transition-all ${
      errors[field]
        ? "border-red-400 focus:ring-2 focus:ring-red-200"
        : "border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
    } bg-white text-gray-800`;

  const buildPayload = () => ({
    name: form.name,
    artist: form.artist,
    genre: form.genre,
    description: form.description,
    venue: form.venue,
    city: form.city.toLowerCase(),
    totalSeats: form.totalSeats ? parseInt(form.totalSeats) : null,
    eventDate: form.eventDate,        // "YYYY-MM-DD" — adjust to your LocalDate format
    availableSeats: form.availableSeats,        // "HH:mm"
    price: parseFloat(form.price),
    vipPrice: form.vipPrice ? parseFloat(form.vipPrice) : null,
    imageUrl: form.imageUrl || null,
  });

  const handlePublish = async () => {
    if (!validate()) { showToast("Please fill in all required fields", "error"); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/events/admin`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      if (res.ok) {
        showToast("Event published successfully!");
        setTimeout(() => navigate("/admin/events"), 1500);
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.message ?? "Failed to publish event", "error");
      }
    } catch {
      showToast("Network error. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDraft = () => showToast("Draft saved", "info");

  const hasPreview = form.name || form.artist;

  return (
    <div className="flex min-h-screen bg-gray-50">

      <SideBar NAV_ITEMS={NAV_ITEMS} navigate={navigate}/>

      {/* Main content */}
      <main className="flex-1 min-w-0 p-5 overflow-y-auto">

        {/* Toast */}
        {toast && (
          <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-lg text-sm font-medium text-white shadow ${
            toast.type === "error" ? "bg-red-500" : toast.type === "info" ? "bg-purple-600" : "bg-emerald-600"
          }`}>
            {toast.msg}
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-base font-medium text-gray-800">Add new event</h1>
            <p className="text-xs text-gray-400 mt-0.5">Fill in the details and publish</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleDraft}
              className="px-4 py-2 text-xs border border-gray-200 rounded-lg text-gray-500 bg-white hover:bg-gray-50 transition-colors"
            >
              Save draft
            </button>
            <button
              onClick={handlePublish}
              disabled={loading}
              className="px-4 py-2 text-xs bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
            >
              {loading ? "Publishing..." : "Publish event"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2 space-y-3">

            {/* Basic info */}
            <div className="bg-white border border-gray-100 rounded-xl p-4">
              <p className="text-sm font-medium text-gray-800 mb-3">Basic info</p>
              <div className="space-y-3">
                <Field label="Event name *" error={errors.name}>
                  <input value={form.name} onChange={set("name")} placeholder="e.g. Sonic Fusion Live" className={inputCls("name")} />
                </Field>
                <Field label="Artist / performer *" error={errors.artist}>
                  <input value={form.artist} onChange={set("artist")} placeholder="e.g. Collective AU" className={inputCls("artist")} />
                </Field>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2">Genre</label>
                  <div className="flex flex-wrap gap-2">
                    {GENRES.map((g) => (
                      <button
                        key={g}
                        onClick={() => setGenre(g)}
                        className={`px-3 py-1 rounded-full text-xs border transition-all ${
                          form.genre === g
                            ? "bg-purple-50 text-purple-800 border-purple-300"
                            : "bg-white text-gray-500 border-gray-200 hover:border-purple-300"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <Field label="Description">
                  <textarea
                    value={form.description}
                    onChange={set("description")}
                    rows={3}
                    placeholder="Brief description of the event..."
                    className={`${inputCls("description")} resize-vertical`}
                  />
                </Field>
              </div>
            </div>

            {/* Venue & date */}
            <div className="bg-white border border-gray-100 rounded-xl p-4">
              <p className="text-sm font-medium text-gray-800 mb-3">Venue &amp; date</p>
              <div className="space-y-3">
                <Field label="Venue name *" error={errors.venue}>
                  <input value={form.venue} onChange={set("venue")} placeholder="e.g. Pulse Clubhouse" className={inputCls("venue")} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="City *" error={errors.city}>
                    <select value={form.city} onChange={set("city")} className={inputCls("city")}>
                      <option value="">Select city</option>
                      {CITIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </Field>
                  <Field label="totalSeats">
                    <input type="number" value={form.totalSeats} onChange={set("totalSeats")} placeholder="500" min="1" className={inputCls("totalSeats")} />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Event date *" error={errors.eventDate}>
                    <input type="datetime-local" value={form.eventDate} onChange={set("eventDate")} className={inputCls("date")} />
                  </Field>
                  <Field label="available seats *" error={errors.available}>
                    <input type="number" value={form.availableSeats} onChange={set("availableSeats")} className={inputCls("time")} />
                  </Field>
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-white border border-gray-100 rounded-xl p-4">
              <p className="text-sm font-medium text-gray-800 mb-3">Pricing</p>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Regular price (₹) *" error={errors.price}>
                  <input type="number" value={form.price} onChange={set("price")} placeholder="699" min="0" className={inputCls("regularPrice")} />
                </Field>
                <Field label="VIP price (₹)">
                  <input type="number" value={form.vipPrice} onChange={set("vipPrice")} placeholder="1200" min="0" className={inputCls("vipPrice")} />
                </Field>
              </div>
            </div>

            {/* Image URL */}
            <div className="bg-white border border-gray-100 rounded-xl p-4">
              <p className="text-sm font-medium text-gray-800 mb-3">Cover image</p>
              <Field label="Image URL">
                <input value={form.imageUrl} onChange={set("imageUrl")} placeholder="https://..." className={inputCls("imageUrl")} />
              </Field>
            </div>

          </div>

          {/* Right column: preview */}
          <div>
            <div className="bg-white border border-gray-100 rounded-xl p-4 sticky top-5">
              <p className="text-sm font-medium text-gray-800 mb-3">Preview</p>
              {hasPreview ? (
                <div className="bg-gray-50 rounded-lg overflow-hidden border border-gray-100">
                  <div className="h-20 bg-[#1a1030] flex items-center justify-center">
                    {form.imageUrl
                      ? <img src={form.imageUrl} alt="" className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />
                      : <span className="text-white/20 text-2xl">♪</span>
                    }
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium text-gray-800">{form.name || "Event name"}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{form.artist || "Artist"}</p>
                    <div className="flex gap-3 mt-2">
                      {form.venue && <span className="text-xs text-gray-400">{form.venue}</span>}
                      {form.date && (
                        <span className="text-xs text-gray-400">
                          {new Date(form.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                        </span>
                      )}
                    </div>
                    {form.regularPrice && (
                      <div className="flex gap-2 mt-2">
                        <span className="text-[11px] bg-purple-50 text-purple-800 px-2 py-0.5 rounded-full">₹{form.regularPrice}</span>
                        {form.vipPrice && <span className="text-[11px] bg-orange-50 text-orange-800 px-2 py-0.5 rounded-full">VIP ₹{form.vipPrice}</span>}
                        {form.genre && <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{form.genre}</span>}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="border border-dashed border-gray-200 rounded-lg p-8 text-center">
                  <p className="text-xs text-gray-400">Start filling in the form to see a preview</p>
                </div>
              )}

              {/* Summary checklist */}
              <div className="mt-4 space-y-1.5">
                {[
                  ["Event name", !!form.name],
                  ["Artist", !!form.artist],
                  ["Venue & city", !!(form.venue && form.city)],
                  ["Date & time", !!(form.date && form.time)],
                  ["Pricing", !!form.regularPrice],
                ].map(([label, done]) => (
                  <div key={label} className="flex items-center gap-2 text-xs">
                    <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${done ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-400"}`}>
                      {done ? "✓" : "○"}
                    </span>
                    <span className={done ? "text-gray-600" : "text-gray-400"}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}