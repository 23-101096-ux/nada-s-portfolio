/* Your contact details in ONE place (used by the footer and the Contact page).
   phone: international format, digits only, no "+" and no leading 0  (Egypt = 20 + the number without its 0). */
export const CONTACT = {
  phoneIntl: "201212577774",
  phoneShow: "012 1257 7774",
  get tel() { return `tel:+${this.phoneIntl}`; },
  get whatsapp() { return `https://wa.me/${this.phoneIntl}`; },
};
