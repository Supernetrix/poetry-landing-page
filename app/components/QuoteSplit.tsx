import QuoteType from "./QuoteType";
import "./QuoteSplit.css";

type QuoteSplitProps = {
  imageSrc: string;
  imageAlt: string;
  lines: string[];
  imageSide?: "left" | "right";
  hideImageOnMobile?: boolean;
  tallImageOnMobile?: boolean;
  naturalImageOnMobile?: boolean;
  mobileQuoteSpacing?: boolean;
};

export default function QuoteSplit({
  imageSrc,
  imageAlt,
  lines,
  imageSide = "right",
  hideImageOnMobile = false,
  tallImageOnMobile = false,
  naturalImageOnMobile = false,
  mobileQuoteSpacing = false,
}: QuoteSplitProps) {
  return (
    <section
      className={`quote-split quote-split--image-${imageSide}${hideImageOnMobile ? " quote-split--hide-image-mobile" : ""}${tallImageOnMobile ? " quote-split--tall-image-mobile" : ""}${naturalImageOnMobile ? " quote-split--natural-image-mobile" : ""}`}
      aria-label={lines.join(" ")}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="quote-split__img" src={imageSrc} alt={imageAlt} />
      <div className={`quote-split__copy${naturalImageOnMobile ? " quote-split__copy--natural-image-mobile" : ""}${mobileQuoteSpacing ? " quote-split__copy--mobile-spacing" : ""}`}>
        <QuoteType lines={lines} />
      </div>
    </section>
  );
}
