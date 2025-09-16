import { useEffect, useState } from "react";
import api from "../api/client";

export default function Dashboard() {
  const [regs, setRegs] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/registrations/me");
        setRegs(data);
      } catch (err) {
        console.error("Failed to load registrations", err);
      }
    })();
  }, []);

  // Helper to format date/time nicely
  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "N/A";
    }
  };

  // Handle PDF download
  const handleDownloadPDF = async (regId) => {
    try {
      const res = await api.get(`/registrations/${regId}/ticket-pdf`, {
        responseType: "blob",
      });

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `tickets-${regId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download ticket PDF", err);
      alert("❌ Could not download ticket PDF. Please try again later.");
    }
  };

  return (
    <div className="dashboard">
      <h2 className="text-2xl font-bold mb-6 text-center">🎟️ My Tickets</h2>

      <div className="dashboard-grid grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {regs.length === 0 && (
          <p className="text-center text-gray-500">No tickets booked yet.</p>
        )}

        {regs.map((r) => {
          const ticketCount = r.tickets?.length || 0;
          const perTicketPrice = r.tickets?.[0]?.price || 0;
          const totalPaid = r.tickets?.reduce(
            (sum, t) => sum + (t.price || 0),
            0
          );

          return (
            <div
              key={r.registrationId}
              className="ticket-card bg-white shadow-md rounded-xl p-5 border border-gray-200"
            >
              <h3 className="text-xl font-semibold mb-2 text-indigo-600">
                {r.event?.title || "Untitled Event"}
              </h3>

              {/* Registered On */}
              <p className="text-sm text-gray-600 mb-1">
                📅 Registered On: {formatDateTime(r.registrationDate)}
              </p>

              {/* Location */}
              <p className="text-sm text-gray-600 mb-1">
                📍 Location: {r.event?.location || "TBA"}
              </p>

              {/* Event Time */}
              <p className="text-sm text-gray-600 mb-1">
                🕒 Event Time:{" "}
                {r.event?.startTime && r.event?.endTime
                  ? `${formatDateTime(r.event.startTime)} – ${formatDateTime(
                      r.event.endTime
                    )}`
                  : "TBA"}
              </p>

              {/* Tickets + Total Paid */}
              <p className="text-sm text-gray-600 mb-1">
                <b>Tickets:</b> {ticketCount}{" "}
                {ticketCount > 0 && (
                  <span>
                    | 💰 {ticketCount} × ₹{perTicketPrice} = ₹{totalPaid}
                  </span>
                )}
              </p>

              {/* Payment status */}
              <span
                className={`inline-block mt-3 px-3 py-1 text-xs font-semibold rounded ${
                  r.paymentStatus?.toLowerCase() === "paid"
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {r.paymentStatus?.toUpperCase()}
              </span>

           
              
            </div>
          );
        })}
      </div>
    </div>
  );
}
