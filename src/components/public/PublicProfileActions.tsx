"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import { CopyOutlined, InfoCircleOutlined, QrcodeOutlined } from "@ant-design/icons";
import { getPublicBaseUrl } from "@/lib/public-url";
import PublicLandingPage from "@/components/public/PublicLandingPage";

export interface AboutField {
  id: string;
  title?: string | null;
  value: string;
  type?: string;
  url?: string | null;
}

export interface AboutData {
  id?: string;
  bio?: string | null;
  fields: AboutField[];
}

interface Props {
  userId: string;
  name: string;
  role?: string | null;
  avatarUrl?: string | null;
  about?: AboutData | null;
  children?: React.ReactNode;
}

const smallButtonStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 5,
  minHeight: 30,
  border: "1px solid rgba(255,255,255,.5)",
  background: "rgba(8,10,28,.55)",
  color: "#fff",
  borderRadius: 999,
  padding: "5px 10px",
  font: "inherit",
  fontSize: 11,
  fontWeight: 700,
  lineHeight: 1,
  letterSpacing: ".2px",
  cursor: "pointer",
  boxShadow: "0 4px 14px -8px rgba(0,0,0,.8)",
  backdropFilter: "blur(6px)",
  WebkitBackdropFilter: "blur(6px)",
  touchAction: "manipulation",
  WebkitTapHighlightColor: "transparent",
};

function formatRole(name?: string | null): string {
  if (!name) return "";
  return name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function PublicProfileActions({
  userId,
  name,
  role,
  avatarUrl,
  about,
  children,
}: Props) {
  const [open, setOpen] = useState<"qr" | "about" | null>(null);
  const [copied, setCopied] = useState(false);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);

  const profileUrl = useMemo(() => {
    const base = getPublicBaseUrl();
    if (!base && typeof window === "undefined") return "";
    const origin = base || window.location.origin;
    return `${origin}/public/user?userId=${encodeURIComponent(userId)}`;
  }, [userId]);

  /**
   * Place the buttons just under the role/VIP label of whichever template is
   * rendered. A portal keeps them inside the template's own scroll area so the
   * fold/scroll control in the top-right corner stays clickable.
   */
  useEffect(() => {
    const slotEl = document.createElement("div");
    slotEl.setAttribute("data-public-actions", "true");
    Object.assign(slotEl.style, {
      display: "flex",
      justifyContent: "center",
      flexWrap: "wrap",
      gap: "6px",
      margin: "4px 0 6px",
      position: "relative",
      zIndex: "30",
    } as React.CSSProperties);

    const findAnchor = (): Element | null => {
      const who = document.querySelector(".who");
      if (who) {
        const markers = Array.from(who.querySelectorAll(".role, .co, h1"));
        return markers[markers.length - 1] ?? who;
      }

      const formatted = formatRole(role);
      if (formatted) {
        const chip = Array.from(document.querySelectorAll("span")).find(
          (el) => el.textContent?.trim() === formatted,
        );
        if (chip?.parentElement) return chip.parentElement;
      }

      const heading = Array.from(document.querySelectorAll("h1, h2")).find(
        (el) => el.textContent?.trim() === name,
      );
      return heading ?? null;
    };

    let frame = 0;
    const place = () => {
      const anchor = findAnchor();
      if (!anchor?.parentNode) return;
      if (slotEl.previousSibling === anchor) return;
      anchor.parentNode.insertBefore(slotEl, anchor.nextSibling);
      setSlot(slotEl);
    };

    place();
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      slotEl.remove();
    };
  }, [name, role]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {children}

      {open === "about" && (
        <PublicLandingPage
          name={name}
          role={role}
          bio={about?.bio}
          avatarUrl={avatarUrl}
          fields={about?.fields ?? []}
          onClose={() => setOpen(null)}
        />
      )}

      {slot &&
        open !== "about" &&
        createPortal(
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6 }}>
            <button
              type="button"
              aria-label="Open landing page"
              style={smallButtonStyle}
              onClick={() => setOpen("about")}
            >
              <InfoCircleOutlined />
              Landing
            </button>
            <button
              type="button"
              aria-label="Show QR code"
              style={smallButtonStyle}
              onClick={() => setOpen("qr")}
            >
              <QrcodeOutlined />
              QR
            </button>
          </div>,
          slot,
        )}

      {open === "qr" && (
        <div
          role="presentation"
          onClick={() => setOpen(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2147483000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            background: "rgba(5,10,25,.66)",
            backdropFilter: "blur(4px)",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="QR code"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(420px, 100%)",
              maxHeight: "84dvh",
              overflowY: "auto",
              background: "#fff",
              color: "#172033",
              borderRadius: 18,
              padding: 22,
              boxShadow: "0 24px 80px -20px rgba(0,0,0,.65)",
              fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <strong style={{ fontSize: 18 }}>Scan this QR</strong>
              <button
                type="button"
                onClick={() => setOpen(null)}
                aria-label="Close"
                style={{
                  border: 0,
                  background: "#edf1f7",
                  color: "#172033",
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                ×
              </button>
            </div>

            <div style={{ textAlign: "center", marginTop: 18 }}>
              <div
                style={{
                  display: "inline-block",
                  padding: 14,
                  background: "#fff",
                  border: "1px solid #e3e8f0",
                  borderRadius: 14,
                }}
              >
                <QRCodeSVG value={profileUrl} size={210} level="M" marginSize={4} />
              </div>
              <p style={{ fontSize: 13, color: "#5c6b82", lineHeight: 1.5, marginTop: 14 }}>
                Scan with a phone that has no NFC chip to open this profile.
              </p>
              <code
                style={{
                  display: "block",
                  overflowWrap: "anywhere",
                  fontSize: 11,
                  color: "#3f4d63",
                  background: "#f5f7fb",
                  borderRadius: 8,
                  padding: 8,
                  marginTop: 10,
                }}
              >
                {profileUrl}
              </code>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(profileUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  } catch {
                    setCopied(false);
                  }
                }}
                style={{
                  marginTop: 12,
                  border: 0,
                  borderRadius: 10,
                  padding: "9px 14px",
                  cursor: "pointer",
                  fontWeight: 700,
                  background: "#1f4fa3",
                  color: "#fff",
                }}
              >
                {copied ? "Copied" : <><CopyOutlined /> Copy link</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
