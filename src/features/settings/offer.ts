export type HomeOffer = {
  enabled: boolean;
  eyebrow: string;
  title: string;
  highlight: string;
  message: string;
  buttonLabel: string;
  buttonHref: string;
  updatedAt: string;
};

export const DEFAULT_HOME_OFFER: HomeOffer = {
  enabled: false,
  eyebrow: "Today's offer",
  title: "Free delivery",
  highlight: "On orders of ₹200 or more",
  message: "Add a few more fresh items and we will deliver them with no delivery charge.",
  buttonLabel: "Shop now",
  buttonHref: "/",
  updatedAt: "",
};
