import { createClient } from "./supabase/client";

// Get or generate session ID
export function getSessionId(): string {
  if (typeof window === "undefined") return "";

  let sessionId = sessionStorage.getItem("nicwin_session_id");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem("nicwin_session_id", sessionId);
  }
  return sessionId;
}

// Get cached UTM parameters
export function getUtmParams() {
  if (typeof window === "undefined") {
    return {
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
      utm_content: null,
    };
  }

  return {
    utm_source: sessionStorage.getItem("nicwin_utm_source"),
    utm_medium: sessionStorage.getItem("nicwin_utm_medium"),
    utm_campaign: sessionStorage.getItem("nicwin_utm_campaign"),
    utm_content: sessionStorage.getItem("nicwin_utm_content"),
  };
}

// Extract and cache UTM parameters from URL search queries
export function captureUtmParams(searchParams: URLSearchParams) {
  if (typeof window === "undefined") return;

  const utms = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  utms.forEach((param) => {
    const value = searchParams.get(param);
    if (value) {
      sessionStorage.setItem(`nicwin_${param}`, value);
    }
  });
}

// Log internal behaviour event into analytics_events table
export async function logEvent(
  eventName: string,
  pageUrl: string,
  eventData: Record<string, any> = {}
) {
  if (typeof window === "undefined") return;

  try {
    const supabase = createClient();
    const sessionId = getSessionId();
    
    // Simple device information parsing
    const userAgent = navigator.userAgent;
    let device = "Desktop";
    if (/android/i.test(userAgent)) {
      device = "Android Mobile";
    } else if (/iphone|ipad/i.test(userAgent)) {
      device = "iOS Mobile";
    } else if (/mobile/i.test(userAgent)) {
      device = "Mobile";
    }

    const { error } = await supabase.from("analytics_events").insert({
      session_id: sessionId,
      event_name: eventName,
      page: pageUrl,
      data: eventData,
      device: device,
      user_agent: userAgent,
    });

    if (error) {
      console.warn("Error inserting event log:", error.message);
    }
  } catch (err) {
    console.error("Failed to log analytics event:", err);
  }
}
