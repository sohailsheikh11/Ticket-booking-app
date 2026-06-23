import { useEffect, useState, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const API = "http://localhost:8080"; // set your base URL e.g. "http://localhost:8080"


const COLS = Array.from({ length: 11 }, (_, i) => i + 1);
const VIP_ROWS = ["A", "B"];
const TIMES = ["19:30", "20:00", "20:30", "21:00", "21:30"];
const PRICES = { vip: 1200, regular: 699 };


// Seats already booked — in real usage, fetch these from your API


function getSeatType(row) {
  return VIP_ROWS.includes(row) ? "vip" : "regular";
}

function SeatButton({ id, row, isReserved, isSelected, onToggle,price }) {
  const type = getSeatType(row);
  const isVip = type === "vip";

  

  let cls =
    "w-7 h-7 rounded-t-md rounded-b-sm text-[10px] font-medium transition-transform ";

  if (isReserved) {
    cls += "bg-gray-100 text-gray-300 cursor-not-allowed";
  } else if (isSelected) {
    cls += isVip
      ? "bg-orange-600 text-white scale-110"
      : "bg-purple-600 text-white scale-110";
  } else if (isVip) {
    cls += "bg-orange-50 text-orange-800 hover:scale-110 cursor-pointer border border-orange-200";
  } else {
    cls += "bg-purple-50 text-purple-800 hover:scale-110 cursor-pointer border border-purple-200";
  }

  return (
    <button
      disabled={isReserved}
      onClick={() => {!isReserved && onToggle(id, type);}}
      title={isReserved ? "Reserved" : `${id} — ₹${PRICES[type]}`}
      className={cls}
    >{price}</button>
  );
}

export default function SeatSelectionPage({ event = {}, onBack }) {
  const [selectedTime, setSelectedTime] = useState("20:00");
  const [selected, setSelected] = useState(new Set());
  const ROWS = ["A", "B", "C", "D", "E", "F", "G"];
  const [seats, setSeats] = useState([]);
  const location = useLocation();
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const eventId = location.state;



  async function getEvents(){

    
    try {

           const res = await fetch(API + "/api/events/"+ eventId+"/seats", {  method: "GET",
    credentials: "include"
    });


     if (res.status === 403) {
    setError("Please login");
    navigate("/");
    return;
}
    
    const data = await res.json();

    
    if (!data.seats || data.seats.length === 0) {
        setError("No seats available for this event");
        return;
    }
    setSeats(data.seats);
    
        
    } catch (error) {

        console.log("this is the error",error);
        setError(error.message);
        
    }
    

  }

  useEffect(()=>{

getEvents();




  },[])

  

  const groupedSeats = seats.reduce((acc, seat) => {

    if (!acc[seat.row]) {
        acc[seat.row] = [];
    }

    acc[seat.row].push(seat);

    return acc;

}, {});

useEffect(()=>{

   


  },[seats,selected]);

  

  const toggleSeat = (id, type) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearAll = () => setSelected(new Set());

  const total = useMemo(() => {

    return seats
        .filter(seat => selected.has(seat.id))
        .reduce((sum, seat) => sum + seat.price, 0);

}, [seats, selected]);

  /* const total = seats.reduce((sum, seat) => {

    console.log("this is a seat",seat.status === "BOOKED"?seat.price:0)

    
    
    return sum + seat.status == "BOOKED" ? seat.price: 0;
  }, 0); */

  const handleConfirm = async () => {
    // POST to your booking API
    // Body shape depends on your BookingDto — adjust as needed
    try {
      const res = await fetch(`${API}/api/bookings`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: eventId,
          showTime: selectedTime,
          numberOfSeats: Array.from(selected),
        }),
      });
      if (res.ok) alert("Booking confirmed!");
      else alert("Booking failed. Please try again.");
    } catch (err) {
      console.error("this is an error",err.message);
    }
  };

  return (
    <div className="min-h-screen bg-purple-50 flex items-start justify-center py-6 px-4">
      <div className="w-full bg-gray-50 rounded-2xl overflow-hidden shadow-sm border border-gray-200">

        {/* Nav */}
        <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-100">
          <button
            onClick={()=> navigate("/events")}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate">
              {event.name ?? "Sonic Fusion (AU)"}
            </p>
            <p className="text-xs text-gray-400">
              {event.venue ?? "Pulse Clubhouse"} · {event.date ?? "19/08/2025"}
            </p>
          </div>
          <button className="text-gray-400 hover:text-red-400 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 010-6.364z" />
            </svg>
          </button>
        </div>

        <div className="p-4 space-y-4">

          {/* Time selector */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {TIMES.map((t) => (
              <button
                key={t}
                onClick={() => { setSelectedTime(t); clearAll(); }}
                className={`shrink-0 px-4 py-1.5 rounded-full text-xs border transition-all ${
                  selectedTime === t
                    ? "bg-orange-600 text-white border-orange-600"
                    : "bg-white text-gray-500 border-gray-200 hover:border-orange-300"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Stage */}
          <div className="flex justify-center">
            <div className="bg-[#1a1030] text-purple-300 text-xs tracking-widest py-2 rounded-t-sm rounded-b-[20px] w-[85%] text-center">
              STAGE
            </div>
          </div>

          {/* Seat grid */}{error?<p>{error}</p>:
          <div className="space-y-1.5 px-1">
            {Object.entries(groupedSeats).map(([row, rowSeats]) => (
              <div key={row} className="flex items-center gap-1 justify-center">
                <span className="w-3.5 text-[10px] text-gray-400 text-right shrink-0">{row}</span>
                <div className="flex gap-1 justify-center">
                  {rowSeats.map((col) => {
                    const id = `${row}${col.seatNumber}`;
                    return (
                      <SeatButton
                        key={col.id}
                        id={col.id}
                        row={row}
                        isReserved={col.status === "BOOKED"}
                        isSelected={selected.has(col.id)}
                        onToggle={toggleSeat}
                        price={col.price}
                      />
                    );
                  })}
                </div>
                <span className="w-3.5 text-[10px] text-gray-400 shrink-0">{row}</span>
                
              </div>
              
            ))}
            
          </div>
}

          {/* Legend */}
          <div className="flex items-center justify-center gap-4 flex-wrap">
            {[
              { label: "Available", bg: "bg-purple-50 border border-purple-200" },
              { label: "VIP", bg: "bg-orange-50 border border-orange-200" },
              { label: "Reserved", bg: "bg-gray-100 border border-gray-200" },
              { label: "Selected", bg: "bg-purple-600" },
            ].map(({ label, bg }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className={`w-3.5 h-3.5 rounded-sm ${bg}`} />
                <span className="text-xs text-gray-400">{label}</span>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="bg-white rounded-xl border border-gray-100 p-3">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-800">Your selection</p>
              {selected.size > 0 && (
                <button
                  onClick={clearAll}
                  className="text-xs text-purple-600 hover:text-purple-800"
                >
                  Clear all
                </button>
              )}
            </div>

            {selected.size === 0 ? (
              <p className="text-xs text-gray-400">No seats selected</p>
            ) : (
              <div className="flex flex-wrap gap-1 mb-2">
                {Array.from(selected)
                  .sort()
                  .map((id) => {
                    const isVip = VIP_ROWS.includes(id[0]);
                    return (
                      <span
                        key={id}
                        className={`text-[11px] px-2 py-0.5 rounded ${
                          isVip
                            ? "bg-orange-50 text-orange-800"
                            : "bg-purple-50 text-purple-800"
                        }`}
                      >
                        {id}{isVip ? " ★" : ""}
                      </span>
                    );
                  })}
              </div>
            )}

            <div className="border-t border-gray-100 pt-2 mt-2 flex justify-between items-center">
              <span className="text-sm text-gray-500">Total</span>
              <span className="text-base font-medium text-gray-800">
                ₹{total.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* CTA */}
          <button
            disabled={selected.size === 0}
            onClick={handleConfirm}
            className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
          >
            Confirm {selected.size > 0 ? `${selected.size} seat${selected.size > 1 ? "s" : ""}` : "seats"}
            {selected.size > 0 && ` — ₹${total.toLocaleString("en-IN")}`}
          </button>

        </div>
      </div>
    </div>
  );
}