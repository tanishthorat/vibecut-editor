"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Wrench } from "lucide-react";
import { Button, Modal } from "@heroui/react";
import Image from "next/image";

interface MaintenancePopupProps {
  isMaintenanceMode?: boolean;
  onClose?: () => void;
}

export default function MaintenancePopup({
  isMaintenanceMode = true,
  onClose,
}: MaintenancePopupProps) {
  const [showMaintenance, setShowMaintenance] = useState(false);

  useEffect(() => {
    // You can set this based on an environment variable or API response
    const isMaintenance =
      process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true" || isMaintenanceMode;

    setShowMaintenance(isMaintenance);
  }, []);

  const handleClose = () => {
    setShowMaintenance(false);
    onClose?.();
  };

  return (
    <AnimatePresence>
      <Modal
        className="bg-transparent"
        isOpen={showMaintenance}
        size="md"
        onClose={() => {
          setShowMaintenance(false);
        }}
      >
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <motion.div
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative bg-[#0f0f0f] border border-[#9EFF3E]/20 text-white rounded-2xl shadow-xl p-8 w-[90%] max-w-md space-y-6"
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <button
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors duration-200"
              onClick={handleClose}
            >
              <X size={20} />
            </button>

            <div className="flex flex-col items-center text-center space-y-4">
              <div className="flex items-center justify-center w-24 h-24 bg-[#9EFF3E]/10 rounded-full">
                <Image
                  priority
                  alt="services down"
                  height={500}
                  src={"/images/service-down.webp"}
                  width={500}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2">
                  {" "}
                  <Wrench className="text-[#9EFF3E]" />
                  <h2 className="text-[#9EFF3E] text-xl font-semibold">
                    Services Under Maintenance!
                  </h2>
                </div>
                <p className="text-gray-300 leading-relaxed">
                  Our generation services are currently undergoing a quick
                  maintenance update.
                  {/* <br /> */}
                  You can still browse your projects, but new generations are
                  temporarily disabled.
                </p>
              </div>

              <div className="bg-[#9EFF3E]/5 border border-[#9EFF3E]/20 rounded-lg p-3 w-full">
                <p className="text-sm text-primary-300">
                  We&apos;ll be back shortly—brighter, faster, better.
                </p>
              </div>
            </div>

            <Button
              className="w-full bg-[#9EFF3E] text-black font-semibold rounded-full h-12 hover:bg-[#9EFF3E]/90 transition-colors duration-200"
              onPress={handleClose}
            >
              Got it!
            </Button>
          </motion.div>
        </div>
      </Modal>
    </AnimatePresence>
  );
}
