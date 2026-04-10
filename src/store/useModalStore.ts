import { create } from "zustand";

interface ModalState {
  isOpen: boolean;
  type: "confirm" | "prompt" | null;
  title: string;
  message: string;
  inputValue: string;
  onConfirm: (value?: string) => void;
  onCancel: () => void;
  
  showConfirm: (title: string, message: string, onConfirm: () => void) => void;
  showPrompt: (title: string, message: string, onConfirm: (value: string) => void) => void;
  closeModal: () => void;
  setInputValue: (value: string) => void;
}

export const useModalStore = create<ModalState>((set) => ({
  isOpen: false,
  type: null,
  title: "",
  message: "",
  inputValue: "",
  onConfirm: () => {},
  onCancel: () => {},

  showConfirm: (title, message, onConfirm) => set({
    isOpen: true,
    type: "confirm",
    title,
    message,
    onConfirm,
    inputValue: ""
  }),

  showPrompt: (title, message, onConfirm) => set({
    isOpen: true,
    type: "prompt",
    title,
    message,
    onConfirm,
    inputValue: ""
  }),

  closeModal: () => set({ isOpen: false, type: null }),
  setInputValue: (value) => set({ inputValue: value }),
}));
