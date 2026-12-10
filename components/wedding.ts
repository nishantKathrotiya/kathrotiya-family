export const wedding = {
  muhurat: "2027-01-23T18:20:00+05:30",
  bride: "Vrutika",
  groom: "Meet",
  // RSVP goes to whoever sent the link: ?r=rajesh | vipul | sarthak (default: rajesh)
  rsvp: {
    default: "rajesh",
    people: {
      rajesh: "919429222900",
      vipul: "918200908550",
      sarthak: "919376608968",
    } as Record<string, string>,
  },
  events: [
    { id: "geet", en: "Geet Gunjan", gu: "ગીત ગુંજન" },
    { id: "mandap", en: "Mandap Muhurat", gu: "મંડપ મુહૂર્ત" },
    { id: "raas", en: "Raas Garba", gu: "રાસગરબા" },
    { id: "lagna", en: "Hast Melap", gu: "હસ્તમેળાપ" },
  ],
};
