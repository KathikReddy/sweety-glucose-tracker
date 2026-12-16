import { useEffect, useRef, useState } from "react";
import {
  X,
  Droplets,
  LoaderCircle,
  AlertCircle,
  Check,
} from "lucide-react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../services/api";
import { todayDate, TIME_SLOTS } from "../../utils/format";

export default function ReadingModal({
  reading,
  initialDate,
  initialSlot,
  onClose,
  onSuccess,
}) {
  const dialogRef = useRef(null);

  const [form, setForm] = useState({
    reading_date:
      reading?.reading_date || initialDate || todayDate(),
    time_slot:
      reading?.time_slot || initialSlot || "morning",
    value: reading?.value ?? "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();

    return () => {
      dialog.close();
    };
  }, []);

  const update = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.reading_date) {
      return setError("Please select a date.");
    }

    if (form.reading_date > todayDate()) {
      return setError("Date cannot be in the future.");
    }

    if (String(form.value).trim() === "") {
      return setError("Please enter a glucose value.");
    }

    const value = Number(form.value);

    if (
      !Number.isInteger(value) ||
      value < 40 ||
      value > 600
    ) {
      return setError(
        "Enter a whole number between 40 and 600 mg/dL."
      );
    }

    setLoading(true);

    try {
      const payload = { ...form, value };

      if (reading) {
        await api.put(`/readings/${reading.id}`, payload);
      } else {
        await api.post("/readings", payload);
      }

      toast.success(
        reading
          ? "Reading updated successfully."
          : "Reading added successfully."
      );

      onSuccess();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="reading-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!loading) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl p-0 shadow-2xl backdrop:bg-slate-900/45 backdrop:backdrop-blur-sm"
    >
      <div className="bg-white p-6 sm:p-8">
        <div className="flex items-start justify-between">
          <div className="bg-teal-50 text-teal-700 p-3 rounded-2xl">
            <Droplets size={26} />
          </div>

          <button
            aria-label="Close dialog"
            onClick={onClose}
            disabled={loading}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-400"
          >
            <X size={22} />
          </button>
        </div>

        <h2
          id="reading-modal-title"
          className="text-2xl font-extrabold mt-5"
        >
          {reading ? "Edit reading" : "New glucose reading"}
        </h2>

        <p className="text-sm text-slate-500 mt-2 mb-6">
          Record your blood glucose measurement.
        </p>

        {error && (
          <div
            role="alert"
            className="bg-red-50 text-red-700 p-3 rounded-xl text-sm flex items-center gap-2 mb-5"
          >
            <AlertCircle size={19} className="shrink-0" />
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
          noValidate
        >
          <div>
            <label
              htmlFor="reading-date"
              className="block text-sm font-semibold mb-2"
            >
              Reading date
            </label>

            <input
              id="reading-date"
              type="date"
              max={todayDate()}
              value={form.reading_date}
              onChange={(e) =>
                update("reading_date", e.target.value)
              }
              className="field"
              required
            />
          </div>

          <div>
            <label
              htmlFor="reading-slot"
              className="block text-sm font-semibold mb-2"
            >
              Time slot
            </label>

            <select
              id="reading-slot"
              className="field"
              value={form.time_slot}
              onChange={(e) =>
                update("time_slot", e.target.value)
              }
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot.value} value={slot.value}>
                  {slot.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="glucose-value"
              className="block text-sm font-semibold mb-2"
            >
              Blood glucose
            </label>

            <div className="relative">
              <input
                id="glucose-value"
                type="number"
                min="40"
                max="600"
                step="1"
                value={form.value}
                onChange={(e) =>
                  update("value", e.target.value)
                }
                placeholder="e.g. 120"
                className="field !pr-20"
                required
              />

              <span className="absolute right-4 top-4 text-sm text-slate-400">
                mg/dL
              </span>
            </div>

            <p className="text-xs text-slate-400 mt-2">
              Accepted input: 40–600 mg/dL
            </p>
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 border border-slate-200 rounded-xl font-semibold text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="primary-button flex-[2]"
            >
              {loading ? (
                <LoaderCircle
                  size={19}
                  className="animate-spin"
                />
              ) : (
                <Check size={19} />
              )}

              {reading ? "Save changes" : "Save reading"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}