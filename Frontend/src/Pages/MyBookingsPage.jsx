import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:8080"; // set your base URL e.g. ""

const TABS = ["upcoming", "past", "cancelled"];

const STATUS_STYLE = {
  Confirmed: "bg-green-50 text-green-800",
  Attended: "bg-gray-100 text-gray-600",
  Refunded: "bg-orange-50 text-orange-800",
};

const ACCENT_COLORS = ["#0a1a2a", "#2a1040", "#1a2a0a", "#2a0a1a", "#0f2a2a"];
const colorForId = (id) => ACCENT_COLORS[(id ?? 0) % ACCENT_COLORS.length];

function QrModal({ booking, onClose }) {
  if (!booking) return null;
  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl p-6 max-w-[280px] w-[90%] text-center">
        <p className="text-sm font-medium text-gray-800">{booking.eventName}</p>
        <p className="text-xs text-gray-400 mb-4">Booking #{booking.id}</p>
        <div className="bg-white border border-gray-100 rounded-xl p-4 flex items-center justify-center mb-3.5">
          {/* Replace with a real QR library, e.g. `qrcode.react` */}
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(`booking:${booking.id}`)}`}
            alt="Ticket QR code"
            width={140}
            height={140}
          />
        </div>
        <p className="text-xs text-gray-400 mb-4">Show this QR code at the venue entrance</p>
        <button
          onClick={onClose}
          className="w-full py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}

function BookingCard({ booking, tab, onCancel, onShowQr }) {
  const accent = colorForId(booking.bookingId);
  const status = booking.status ?? (tab === "upcoming" ? "Confirmed" : tab === "past" ? "Attended" : "Refunded");

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
      <div className="flex">
        <div className="w-1.5 shrink-0" style={{ background: accent }} />
        <div className="flex-1 min-w-0 p-3.5">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{booking.eventTitle}</p>
              <p className="text-xs text-gray-400">{booking.artist}</p>
            </div>
            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-medium whitespace-nowrap ${STATUS_STYLE[status] ?? "bg-gray-100 text-gray-500"}`}>
              {status}
            </span>
          </div>

          <div className="space-y-1 mb-1">
            <p className="text-xs text-gray-500">📍 {booking.venue}</p>
            <p className="text-xs text-gray-500">
              📅 {booking.bookingTime ? new Date(booking.bookingTime.split("T")[0]).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : ""}
              {booking.bookingTime ? ` · ${booking.bookingTime.split("T")[1]}` : ""}
            </p>
            <p className="text-xs text-gray-500">💺 Seats {(booking.numberOfSeats ?? [])}</p>
          </div>
        </div>
      </div>

      {/* Dashed divider with notches */}
      <div className="relative h-px mx-3.5" style={{
        backgroundImage: "repeating-linear-gradient(90deg, #e5e7eb 0 6px, transparent 6px 12px)"
      }}>
        <div className="absolute w-5 h-5 rounded-full bg-gray-50 -left-[21px] -top-2.5" />
        <div className="absolute w-5 h-5 rounded-full bg-gray-50 -right-[21px] -top-2.5" />
      </div>

      <div className="px-3.5 py-3 flex items-center justify-between gap-2 flex-wrap">
        <div>
          <p className="text-[10px] text-gray-400">Booking ID</p>
          <p className="text-xs text-gray-600 font-mono">{booking.bookingId}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-gray-400">Total paid</p>
          <p className="text-sm font-medium text-gray-800">₹{(booking.totalPrice ?? 0).toLocaleString("en-IN")}</p>
        </div>
      </div>

      <div className="px-3.5 pb-3.5 flex gap-2">
        {tab === "upcoming" && (
          <>
            <button
              onClick={() => onShowQr(booking)}
              className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              🎫 Show ticket
            </button>
            <button
              onClick={() => onCancel(booking)}
              className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg border border-gray-200 text-orange-600 hover:bg-orange-50 transition-colors"
            >
              ✕ Cancel
            </button>
          </>
        )}
        {tab === "past" && (
          <>
            <button className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
              ⬇ Receipt
            </button>
            <button className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
              ↻ Book again
            </button>
          </>
        )}
        {tab === "cancelled" && (
          <button className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
            🧾 Refund details
          </button>
        )}
      </div>
    </div>
  );
}

export default function MyBookingsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("upcoming");
  const [qrBooking, setQrBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    fetchBookings();

   
  },[]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      // Adjust to match your actual bookings endpoint, e.g. GET /api/bookings/me
      const res = await fetch(`${API}/api/my-booking`, { credentials: "include" });
      const data = await res.json();

      console.log("this is the data", data.content       );
      setBookings(data.content ?? data ?? []);

      console.log(data)

      console.log(data[0].bookingTime.split("T")[0])
    } catch (err) {
      console.error("Failed to fetch bookings", err);
    } finally {
      setLoading(false);
    }
  };

  const grouped = useMemo(() => {
    const today = new Date();
    return {
      upcoming: bookings.filter((b) => b.status !== "Refunded" && new Date(b.bookingTime.split("T")[0]) >= today),
      past: bookings.filter((b) => b.status !== "Refunded" && new Date(b.bookingTime.split("T"[0])) < today),
      cancelled: bookings.filter((b) => b.status === "Refunded"),
    };
  }, [bookings]);

  const list = grouped[tab];

  const handleCancel = async () => {
    if (!cancelTarget) return;
    try {
      const res = await fetch(`${API}/api/bookings/${cancelTarget.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === cancelTarget.id ? { ...b, status: "Refunded" } : b))
        );
      }
    } catch (err) {
      console.error("Failed to cancel booking", err);
    } finally {
      setCancelTarget(null);
    }
  };

  return (
    <div className="min-h-screen bg-purple-50 flex items-start justify-center py-6 px-4">
      <div className="w-full max-w-sm">

        {/* Header */}
        <div className="flex items-center gap-2.5 mb-4">
          <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-700">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-base font-medium text-gray-800">My Bookings</h1>
        </div>

        {/* Tabs */}
        <div className="inline-flex bg-gray-100 rounded-full p-1 mb-4 border border-gray-100">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 text-xs rounded-full capitalize transition-all ${
                tab === t ? "bg-purple-600 text-white" : "text-gray-500"
              }`}
            >
              {t}
              {grouped[t].length > 0 && (
                <span className={tab === t ? "opacity-80" : "opacity-60"}> ({grouped[t].length})</span>
              )}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : list.length === 0 ? (
          <div className="text-center py-12 px-5">
            <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center mx-auto mb-3.5 text-2xl">
              🎟️
            </div>
            <p className="text-sm font-medium text-gray-800 mb-1">
              No {tab} bookings{tab === "upcoming" ? "" : tab === "past" ? " yet" : ""}
            </p>
            <p className="text-xs text-gray-400 mb-4">Discover events and book your next experience</p>
            <button
              onClick={() => navigate("/events")}
              className="bg-purple-600 hover:bg-purple-700 text-white text-sm px-5 py-2 rounded-lg transition-colors"
            >
              Browse events
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((b) => (
              <BookingCard
                key={b.bookingId}
                booking={b}
                tab={tab}
                onCancel={setCancelTarget}
                onShowQr={setQrBooking}
              />
            ))}
          </div>
        )}
      </div>

      <QrModal booking={qrBooking} onClose={() => setQrBooking(null)} />

      {cancelTarget && (
        <div
          className="fixed inset-0 bg-black/45 flex items-center justify-center z-50"
          onClick={(e) => e.target === e.currentTarget && setCancelTarget(null)}
        >
          <div className="bg-white rounded-xl p-5 max-w-xs w-[90%]">
            <p className="text-sm font-medium text-gray-800 mb-1.5">Cancel this booking?</p>
            <p className="text-xs text-gray-500 mb-4">
              "{cancelTarget.eventName}" — refund policy may apply.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setCancelTarget(null)}
                className="px-3.5 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-600"
              >
                Keep booking
              </button>
              <button
                onClick={handleCancel}
                className="px-3.5 py-1.5 text-xs bg-orange-600 hover:bg-orange-700 text-white rounded-lg"
              >
                Cancel booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}