"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type NotificationContextType = {
  showNotification: (message: string) => void;
};

const NotificationContext =
  createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotification must be used within a NotificationProvider");
  }
  return ctx;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [message, setMessage] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    setVisible(false);
    // Delay clearing the message until the fade-out is done
    window.setTimeout(() => setMessage(null), 200);
  }, []);

  const showNotification = useCallback((msg: string) => {
    setMessage(msg);
    setVisible(true);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      hide();
    }, 2000);
  }, [hide]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const contextValue = useMemo(
    () => ({
      showNotification,
    }),
    [showNotification]
  );

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      {message && (
        <div
          style={{
            position: "fixed",
            right: "1.5rem",
            top: "1.25rem",
            zIndex: 50,
            padding: "0.75rem 1.25rem",
            borderRadius: 9999,
            backgroundColor: "#16a34a",
            color: "white",
            fontSize: "0.9rem",
            fontWeight: 500,
            boxShadow: "0 10px 25px rgba(0,0,0,0.18)",
            opacity: visible ? 1 : 0,
            transform: visible
              ? "translateY(0px) scale(1)"
              : "translateY(-10px) scale(0.98)",
            transition: "opacity 0.2s ease-out, transform 0.2s ease-out",
          }}
        >
          {message}
        </div>
      )}
    </NotificationContext.Provider>
  );
};
