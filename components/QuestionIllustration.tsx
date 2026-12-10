import Image from "next/image";
import { useState } from "react";

export function QuestionIllustration({ id }: { id: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  const src = `/illustrations/${id}.png`;
  const mask = `url(${src}) center / contain no-repeat`;
  return <span aria-hidden="true" className="question-illustration"
    style={{ WebkitMask: mask, mask }}>
    <Image src={src} alt="" width={768} height={768} unoptimized loading="eager"
      className="invisible h-auto w-full" onError={() => setFailed(true)} />
  </span>;
}
