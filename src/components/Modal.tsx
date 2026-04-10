import React from "react";
import { useModalStore } from "../store/useModalStore";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";

export const Modal = () => {
  const { isOpen, type, title, message, inputValue, setInputValue, onConfirm, closeModal } = useModalStore();

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (type === "prompt") {
      onConfirm(inputValue);
    } else {
      onConfirm();
    }
    closeModal();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeModal}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-zinc-900 border border-white/10 rounded-2xl p-6 shadow-2xl"
        >
          <button 
            onClick={closeModal}
            className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>

          <h2 className="text-xl font-bold mb-2">{title}</h2>
          <p className="text-zinc-400 text-sm mb-6">{message}</p>

          {type === "prompt" && (
            <input 
              autoFocus
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleConfirm()}
              className="w-full bg-zinc-800 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 mb-6"
              placeholder="Type here..."
            />
          )}

          <div className="flex items-center justify-end gap-3">
            <button 
              onClick={closeModal}
              className="px-4 py-2 text-sm font-bold text-zinc-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleConfirm}
              className="px-6 py-2 bg-orange-500 text-black text-sm font-bold rounded-full hover:scale-105 transition-transform"
            >
              {type === "confirm" ? "Confirm" : "Create"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
