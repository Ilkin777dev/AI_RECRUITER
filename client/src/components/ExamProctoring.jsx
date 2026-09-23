// src/components/ExamProctoring/ExamProctoring.jsx
/* 
İmtahan qaydaları
Tab dəyişmək, pəncərəni kiçiltmək və tam ekran rejimindən çıxmaq proktorinq hadisəsi kimi qeydə alınır.
Sağ klik, kopyalama, kəsmə və yapışdırma funksiyaları qiymətləndirmə zamanı deaktiv edilir.
Ctrl+C, Ctrl+V, Ctrl+A, F12 və digər ümumi klaviatura qısayolları bloklanır və qeydə alınır.
*/
import { useCallback, useEffect, useRef } from "react";

function ExamProctoring({ active = false, children }) {
  const fullscreenStartedRef = useRef(false);

  const lastVisibilityEventRef = useRef(0);
  const lastBlurEventRef = useRef(0);

  /*
   * Record proctoring event
   *
   * Backend is not ready yet.
   * For now, we only log events to the browser console.
   */
  const recordEvent = useCallback(async (eventType, details = {}) => {
    const eventData = {
      event_type: eventType,
      details,
      occurred_at: new Date().toISOString(),
    };

    /*
     * BACKEND DISABLED FOR NOW
     *
     * When backend endpoint is ready, uncomment this:
     *
     * try {
     *   await api.post("/api/interviews/proctoring-events", eventData);
     * } catch (error) {
     *   console.error(
     *     "PROCTORING EVENT ERROR:",
     *     error.response?.data || error.message
     *   );
     * }
     */

    console.log("=================================");
    console.log("🛡️ PROCTORING EVENT");
    console.log("Event:", eventType);
    console.log("Details:", details);
    console.log("Time:", eventData.occurred_at);
    console.log("=================================");
  }, []);

  /*
   * Fullscreen change
   */
  useEffect(() => {
    if (!active) return;

    const handleFullscreenChange = () => {
      const isFullscreen = Boolean(document.fullscreenElement);

      if (isFullscreen) {
        fullscreenStartedRef.current = true;

        recordEvent("fullscreen_entered");

        return;
      }

      /*
       * User exited fullscreen.
       *
       * This includes pressing ESC.
       */
      if (fullscreenStartedRef.current) {
        recordEvent("fullscreen_exited", {
          reason: "user_exited_fullscreen",
        });
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    /*
     * If the page was already fullscreen when
     * ExamProctoring mounted, remember it.
     */
    if (document.fullscreenElement) {
      fullscreenStartedRef.current = true;
    }

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [active, recordEvent]);

  /*
   * Detect tab switching / minimizing
   */
  useEffect(() => {
    if (!active) return;

    const handleVisibilityChange = () => {
      const now = Date.now();

      if (now - lastVisibilityEventRef.current < 500) {
        return;
      }

      lastVisibilityEventRef.current = now;

      if (document.visibilityState === "hidden") {
        recordEvent("page_hidden", {
          reason: "tab_switch_or_window_hidden",
        });
      }

      if (document.visibilityState === "visible") {
        recordEvent("page_visible");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [active, recordEvent]);

  /*
   * Detect window losing focus
   */
  useEffect(() => {
    if (!active) return;

    const handleBlur = () => {
      const now = Date.now();

      if (now - lastBlurEventRef.current < 500) {
        return;
      }

      lastBlurEventRef.current = now;

      recordEvent("window_blur");
    };

    const handleFocus = () => {
      recordEvent("window_focus");
    };

    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
    };
  }, [active, recordEvent]);

  /*
   * Disable right click
   */
  useEffect(() => {
    if (!active) return;

    const handleContextMenu = (event) => {
      event.preventDefault();

      recordEvent("context_menu_blocked");
    };

    document.addEventListener("contextmenu", handleContextMenu);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [active, recordEvent]);

  /*
   * Disable copy
   */
  useEffect(() => {
    if (!active) return;

    const handleCopy = (event) => {
      event.preventDefault();

      recordEvent("copy_blocked");
    };

    document.addEventListener("copy", handleCopy);

    return () => {
      document.removeEventListener("copy", handleCopy);
    };
  }, [active, recordEvent]);

  /*
   * Disable cut
   */
  useEffect(() => {
    if (!active) return;

    const handleCut = (event) => {
      event.preventDefault();

      recordEvent("cut_blocked");
    };

    document.addEventListener("cut", handleCut);

    return () => {
      document.removeEventListener("cut", handleCut);
    };
  }, [active, recordEvent]);

  /*
   * Disable paste
   */
  useEffect(() => {
    if (!active) return;

    const handlePaste = (event) => {
      event.preventDefault();

      recordEvent("paste_blocked");
    };

    document.addEventListener("paste", handlePaste);

    return () => {
      document.removeEventListener("paste", handlePaste);
    };
  }, [active, recordEvent]);

  /*
   * Disable keyboard shortcuts
   */
  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase();
      const ctrlOrCommand = event.ctrlKey || event.metaKey;

      /*
       * Ctrl/Cmd + C
       */
      if (ctrlOrCommand && key === "c") {
        event.preventDefault();

        recordEvent("keyboard_shortcut_blocked", {
          key: event.metaKey ? "Cmd+C" : "Ctrl+C",
        });

        return;
      }

      /*
       * Ctrl/Cmd + V
       */
      if (ctrlOrCommand && key === "v") {
        event.preventDefault();

        recordEvent("keyboard_shortcut_blocked", {
          key: event.metaKey ? "Cmd+V" : "Ctrl+V",
        });

        return;
      }

      /*
       * Ctrl/Cmd + X
       */
      if (ctrlOrCommand && key === "x") {
        event.preventDefault();

        recordEvent("keyboard_shortcut_blocked", {
          key: event.metaKey ? "Cmd+X" : "Ctrl+X",
        });

        return;
      }

      /*
       * Ctrl/Cmd + A
       */
      if (ctrlOrCommand && key === "a") {
        event.preventDefault();

        recordEvent("keyboard_shortcut_blocked", {
          key: event.metaKey ? "Cmd+A" : "Ctrl+A",
        });

        return;
      }

      /*
       * Ctrl/Cmd + S
       */
      if (ctrlOrCommand && key === "s") {
        event.preventDefault();

        recordEvent("keyboard_shortcut_blocked", {
          key: event.metaKey ? "Cmd+S" : "Ctrl+S",
        });

        return;
      }

      /*
       * Ctrl/Cmd + P
       */
      if (ctrlOrCommand && key === "p") {
        event.preventDefault();

        recordEvent("keyboard_shortcut_blocked", {
          key: event.metaKey ? "Cmd+P" : "Ctrl+P",
        });

        return;
      }

      /*
       * F12
       */
      if (event.key === "F12") {
        event.preventDefault();

        recordEvent("keyboard_shortcut_blocked", {
          key: "F12",
          reason: "developer_tools",
        });

        return;
      }

      /*
       * Ctrl + Shift + I
       */
      if (event.ctrlKey && event.shiftKey && key === "i") {
        event.preventDefault();

        recordEvent("keyboard_shortcut_blocked", {
          key: "Ctrl+Shift+I",
          reason: "developer_tools",
        });

        return;
      }

      /*
       * Ctrl + Shift + J
       */
      if (event.ctrlKey && event.shiftKey && key === "j") {
        event.preventDefault();

        recordEvent("keyboard_shortcut_blocked", {
          key: "Ctrl+Shift+J",
          reason: "developer_tools",
        });

        return;
      }

      /*
       * Ctrl + Shift + C
       */
      if (event.ctrlKey && event.shiftKey && key === "c") {
        event.preventDefault();

        recordEvent("keyboard_shortcut_blocked", {
          key: "Ctrl+Shift+C",
          reason: "developer_tools",
        });

        return;
      }

      /*
       * F5
       */
      if (event.key === "F5") {
        event.preventDefault();

        recordEvent("keyboard_shortcut_blocked", {
          key: "F5",
          reason: "page_refresh",
        });

        return;
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [active, recordEvent]);

  /*
   * Disable dragging
   */
  useEffect(() => {
    if (!active) return;

    const handleDragStart = (event) => {
      event.preventDefault();

      recordEvent("drag_blocked");
    };

    document.addEventListener("dragstart", handleDragStart);

    return () => {
      document.removeEventListener("dragstart", handleDragStart);
    };
  }, [active, recordEvent]);

  return children;
}

export default ExamProctoring;
