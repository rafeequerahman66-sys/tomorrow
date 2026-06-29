"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: number;
}

/**
 * Accessible modal built on Radix Dialog, animated with Framer Motion.
 * Matches the reference shell: blurred overlay, rounded surface card.
 */
export function Modal({ open, onClose, title, children, maxWidth = 460 }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(20,16,12,.34)",
                  backdropFilter: "blur(3px)",
                  zIndex: 50,
                }}
              />
            </Dialog.Overlay>
            <div
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 51,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 24,
                pointerEvents: "none",
              }}
            >
              <Dialog.Content asChild forceMount aria-describedby={undefined}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: 6 }}
                  transition={{ duration: 0.18, ease: [0.2, 0.7, 0.3, 1] }}
                  style={{
                    width: "100%",
                    maxWidth,
                    background: "var(--surface)",
                    borderRadius: 22,
                    boxShadow: "var(--shadow-lg)",
                    padding: 24,
                    maxHeight: "90vh",
                    overflow: "auto",
                    pointerEvents: "auto",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 18,
                    }}
                  >
                    <Dialog.Title
                      style={{
                        fontSize: 17,
                        fontWeight: 660,
                        letterSpacing: "-.01em",
                        margin: 0,
                      }}
                    >
                      {title}
                    </Dialog.Title>
                    <button
                      onClick={onClose}
                      aria-label="Close"
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 9,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "var(--surface2)",
                        color: "var(--muted)",
                      }}
                    >
                      <X size={17} />
                    </button>
                  </div>
                  {children}
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
