import { Fragment } from "react";

// The page copy marks bold passages as **text** (kept from the client's
// <strong> tags when the content was extracted).
export default function RichText({
  text,
  strongClassName,
}: {
  text: string;
  strongClassName?: string;
}) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className={strongClassName}>
            {part}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
