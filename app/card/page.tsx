import type { Metadata } from "next";
import Invite from "@/components/Invite";
import { cardSections } from "@/components/cardSections";

const title = "Vrutika · શુભ લગ્ન · 22 January 2027";
const description = "Tap to open your invitation";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", locale: "gu_IN" },
  twitter: { card: "summary_large_image", title, description },
};

export default function Card() {
  return (
    <Invite
      sections={cardSections}
      countdownTo="2027-01-22T18:30:00+05:30"
      tightDate
      rsvpText={"જય શ્રી કૃષ્ણ 🙏\nOK, we will join you on 22 January for Vrutika's wedding celebrations."}
    />
  );
}
