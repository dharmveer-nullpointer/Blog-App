import Image from "next/image";
import { coverUrl } from "@/lib/journal";

export default function CoverImage({
  story,
  width = 1080,
  height = 720,
  alt = "",
  ...props
}) {
  return (
    <Image
      src={coverUrl(story)}
      alt={alt}
      width={width}
      height={height}
      unoptimized={story.cover === "upload"}
      {...props}
    />
  );
}
