import { loadStripe } from "@stripe/stripe-js";

export const stripePromise = loadStripe(
  process.env.VITE_STRIPE_PUBLIC_KEY ||
    "pk_live_51NSRPkE55aZoZePJcXKK6qSzf41Igv861d6EBrG2xeH3iHSKcFjg2lslZVeiswSXTwPuEasKHS7h16d7MGqbArH400wilFMzJq"
);
