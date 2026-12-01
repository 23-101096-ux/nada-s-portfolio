import ThanksHands from "../components/ThanksSections/ThanksHands";
import ThanksMessage from "../components/ThanksSections/ThanksMessage";
import "../components/ThanksSections/Thanks.css";

/*
  THANK YOU PAGE  (/thanks)
  The Hire form sends people here after the brief is saved.
  One section: two hands made of lime dots shake hands, then the thank-you message.
*/
export default function Thanks() {
  return (
    <main className="thx">
      <ThanksHands />
      <ThanksMessage />
    </main>
  );
}
