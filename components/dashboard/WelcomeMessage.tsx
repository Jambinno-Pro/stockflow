"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5250/api";

export default function WelcomeMessage() {
  const [firstName, setFirstName] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const token = sessionStorage.getItem("stockflow_access_token");

      if (!token) return;

      try {
        const response = await fetch(`${API_URL}/Auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) return;

        const profile = await response.json();

        const name = profile.fullName?.trim();

        if (name) {
          setFirstName(name.split(/\s+/)[0]);
        }
      } catch (error) {
        console.error("Unable to load welcome message:", error);
      }
    }

    loadProfile();
  }, []);

  return (
    <p className="mt-1 text-sm text-[var(--muted)]">
      Welcome back{firstName ? `, ${firstName}` : ""}!
    </p>
  );
}
