import { Fragment } from "react";

/** Wraps each word so it can be revealed from below (see [data-split] in Motion). */
export function Split({ text, scrub = false }: { text: string; scrub?: boolean }) {
  const words = text.split(" ");
  if (scrub)
    return (
      <>
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className="sw">{w}</span>{" "}
          </Fragment>
        ))}
      </>
    );
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w">
            <span>{w}</span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}
