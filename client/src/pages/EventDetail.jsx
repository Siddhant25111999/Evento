import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function EventDetail() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [err, setErr] = useState("");
  const [processingPayment, setProcessingPayment] = useState(false);
  const [numTickets, setNumTickets] = useState(1); // Default 1 ticket

  // Fetch event data
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/events/${id}`);
        const eventData = res.data.event || res.data;
        setEvent(eventData);
      } catch (e) {
        console.error("Fetch error:", e);
        setErr("Failed to load event.");
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleRazorpayPayment = async () => {
    const token = localStorage.getItem("token");
    if (!token) return toast.error("Please log in to book this event.");
    if (!event || event.price == null) return toast.error("Event data incomplete.");

    if (numTickets > event.tickets_remaining) {
      return toast.error(`Only ${event.tickets_remaining} tickets remaining.`);
    }

    try {
      setProcessingPayment(true);

      const { data } = await axios.post(
        "http://localhost:5000/api/payments/razorpay",
        { amount: Math.round(event.price * numTickets * 100), eventId: event._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!data.order) throw new Error("Order creation failed");

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "Evento",
        description: event.title,
        order_id: data.order.id,
        handler: async function (response) {
          try {
            const res = await axios.post(
              "http://localhost:5000/api/registrations/confirm",
              {
                eventId: event._id,
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature,
                numTickets,
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );

            toast.success("✅ Payment successful! Tickets sent to your email.");
            setAlreadyRegistered(true);
          } catch (err) {
            console.error(
              "❌ Payment confirmation failed:",
              err.response?.data || err.message
            );
            toast.error("Payment successful but registration failed. Contact support.");
          } finally {
            setProcessingPayment(false);
          }
        },
        prefill: { name: "John Doe", email: "john@example.com" },
        theme: { color: "#0A6CF9" },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (response) {
        toast.error(`Payment failed: ${response.error.description}`);
        setProcessingPayment(false);
      });

      rzp.open();
    } catch (err) {
      console.error("Payment initiation error:", err);
      toast.error(err.response?.data?.error || err.message);
      setProcessingPayment(false);
    }
  };

  if (loading) return <div>Loading event...</div>;
  if (!event) return <div>{err || "Event not found."}</div>;

  const totalPrice = event.price > 0 ? event.price * numTickets : 0;

  return (
    <div className="event-detail-container">
      {event.banner_image && (
        <img
          src={`http://localhost:5000${event.banner_image}`}
          alt={event.title}
          className="event-detail-image"
        />
      )}

      <h2>{event.title}</h2>
      <p>
        <b>Date:</b> {new Date(event.start_time).toLocaleString()} –{" "}
        {new Date(event.end_time).toLocaleString()}
      </p>
      <p>
        <b>Location:</b> {event.location}
      </p>

      {/* Price section with dynamic total */}
      <p>
        <b>Price:</b>{" "}
        {event.price > 0 ? (
          <>
            ₹{event.price} per ticket{" "}
            {numTickets > 1 && (
              <span>
                | <b>Total:</b> ₹{totalPrice}
              </span>
            )}
          </>
        ) : (
          "Free"
        )}
      </p>

      <p>{event.description}</p>

      {/* Number of Tickets */}
      <div style={{ margin: "1rem 0" }}>
        <label>
          <b>Number of Tickets:</b>{" "}
          <select
            value={numTickets}
            onChange={(e) => setNumTickets(parseInt(e.target.value))}
            disabled={alreadyRegistered || processingPayment}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Pay Now button with total price */}
      <motion.button
        onClick={handleRazorpayPayment}
        disabled={alreadyRegistered || processingPayment}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={
          processingPayment
            ? { scale: [1, 1.05, 1], transition: { repeat: Infinity, duration: 0.6 } }
            : {}
        }
        className={`pay-now-btn ${
          alreadyRegistered ? "disabled" : processingPayment ? "processing" : "normal"
        }`}
      >
        {alreadyRegistered
          ? "✅ Already Booked"
          : processingPayment
          ? "⏳ Processing..."
          : `💳 Pay Now – ₹${totalPrice} (${numTickets} Ticket${
              numTickets > 1 ? "s" : ""
            })`}
      </motion.button>

      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"
      />
    </div>
  );
}
