import { useEffect, useRef, useState } from "react";
import { Trash2, LoaderCircle, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../services/api";
import { formatDate, slotLabel } from "../../utils/format";

export default function DeleteDialog({
  reading,
  onClose,
  onSuccess,
}) {
  const dialogRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();

    return () => dialog.close();
  }, []);

  const handleDelete = async () => {
    setLoading(true);
    setError("");

    try {
      await api.delete(`/readings/${reading.id}`);
      toast.success("Reading deleted successfully.");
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
      aria-labelledby="delete-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!loading) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl p-0 shadow-2xl backdrop:bg-slate-900/45 backdrop:backdrop-blur-sm"
    >
      <div className="bg-white p-7">
        <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-5">
          <AlertTriangle size={27} />
        </div>

        <h2
          id="delete-title"
          className="text-2xl font-extrabold"
        >
          Delete this reading?
        </h2>

        <p className="text-sm text-slate-500 mt-3 leading-relaxed">
          This reading will be permanently removed from
          your history and reports. This action cannot
          be undone.
        </p>

        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mt-5">
          <p className="text-xs text-slate-500">
            {formatDate(reading.reading_date)}
          </p>

          <div className="flex items-center justify-between mt-2">
            <p className="text-sm font-semibold">
              {slotLabel(reading.time_slot)}
            </p>

            <p className="font-extrabold">
              {reading.value}
              <span className="text-xs text-slate-400 ml-1 font-normal">
                mg/dL
              </span>
            </p>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="text-sm text-red-700 bg-red-50 rounded-xl p-3 mt-4"
          >
            {error}
          </p>
        )}

        <div className="flex gap-3 mt-7">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 border border-slate-200 rounded-xl py-3 font-semibold text-sm hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            onClick={handleDelete}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white rounded-xl py-3 font-semibold text-sm"
          >
            {loading ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <Trash2 size={18} />
            )}

            Delete reading
          </button>
        </div>
      </div>
    </dialog>
  );
}