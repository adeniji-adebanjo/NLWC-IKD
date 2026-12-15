import React, { useEffect, useState } from "react";
import Image from "next/image";
import { toGoogleImageURL } from "@/utils/driveImage";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, ZoomIn } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
};

const DEFAULT_WIDTH = 600;
const DEFAULT_HEIGHT = 400;

const GalleryImage: React.FC<Props> = ({
  src,
  alt,
  width: initialWidth,
  height: initialHeight,
}) => {
  const [imgDims, setImgDims] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (initialWidth && initialHeight) {
      setImgDims({ width: initialWidth, height: initialHeight });
      return;
    }

    // Skip dimension probing - use defaults instead
    // This removes ~20+ unnecessary HTTP requests per gallery page load
    setImgDims({ width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT });
  }, [src, initialWidth, initialHeight]);

  const width = imgDims?.width || DEFAULT_WIDTH;
  const height = imgDims?.height || DEFAULT_HEIGHT;

  // Strip any existing size parameters from lh3 URLs (e.g. =w600-h315-p-k)
  // before we append our own size params
  let baseUrl = toGoogleImageURL(src);
  if (baseUrl.includes("lh3.googleusercontent.com")) {
    baseUrl = baseUrl.replace(/=[whspkno\d\-]+$/, "");
  }

  // Both Google Drive (/d/) and Google Photos (/pw/) use lh3.googleusercontent.com
  // and support the same size-parameter system (=wN, =s0, etc.)
  const isGoogleusercontent = baseUrl.includes("lh3.googleusercontent.com");

  // Use responsive width only, let image maintain natural aspect ratio
  // This works for both portrait and landscape images
  const displaySrc = isGoogleusercontent
    ? `${baseUrl}=w1200` // Responsive width, natural aspect ratio
    : baseUrl;
  const downloadSrc = isGoogleusercontent ? `${baseUrl}=s0` : baseUrl;

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setDownloading(true);
    try {
      const a = document.createElement("a");
      a.href = downloadSrc;
      a.download = downloadSrc.split("/").pop()?.split("?")[0] || "image";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error("Download failed", err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Dialog>
      <figure className="relative group overflow-hidden rounded-sm border border-ink/10 bg-ink/5 transition-colors duration-500 hover:border-primary/40">
        {!imgDims ? (
          <Skeleton
            className="w-full"
            style={{
              aspectRatio:
                initialWidth && initialHeight
                  ? `${initialWidth}/${initialHeight}`
                  : "3/2",
            }}
          />
        ) : (
          <>
            <DialogTrigger asChild>
              <div className="relative cursor-zoom-in overflow-hidden">
                <Image
                  src={displaySrc}
                  alt={alt || "Gallery image"}
                  width={width}
                  height={height}
                  // Reveal robustly: onLoad covers fresh loads, the ref check
                  // covers images already cached on mount (onLoad won't fire for
                  // those), and onError prevents a failed image staying hidden.
                  ref={(img) => {
                    if (img?.complete) setLoaded(true);
                  }}
                  onLoad={() => setLoaded(true)}
                  onError={() => setLoaded(true)}
                  className={cn(
                    "w-full block object-contain transition-all duration-700 group-hover:scale-[1.04]",
                    loaded ? "opacity-100" : "opacity-0",
                  )}
                  style={{
                    aspectRatio:
                      initialWidth && initialHeight
                        ? `${initialWidth}/${initialHeight}`
                        : "auto",
                  }}
                  unoptimized
                />

                {/* Visual Overlay on Hover */}
                <div className="absolute inset-0 bg-ink/40 opacity-0 group-hover:opacity-100 transition-all duration-500" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full border border-white/60 flex items-center justify-center opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500">
                    <ZoomIn className="text-white w-5 h-5" strokeWidth={1.5} />
                  </div>
                </div>
              </div>
            </DialogTrigger>

            <div className="absolute bottom-4 right-4 z-10 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 delay-100">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleDownload}
                disabled={downloading}
                className="bg-primary hover:bg-white hover:text-ink text-white border-0 font-semibold gap-2 h-10 px-5 rounded-full shadow-none transition-colors"
              >
                <Download
                  className={cn("h-4 w-4", downloading && "animate-bounce")}
                />
                <span className="text-[11px] uppercase tracking-[0.15em]">
                  {downloading ? "Saving..." : "Download"}
                </span>
              </Button>
            </div>
          </>
        )}
      </figure>

      <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 overflow-hidden rounded-sm bg-ink border-none shadow-none">
        <VisuallyHidden>
          <DialogTitle>{alt || "Gallery Image Preview"}</DialogTitle>
          <DialogDescription>
            High resolution preview of the gallery image. Use the download
            button to save the full resolution version.
          </DialogDescription>
        </VisuallyHidden>
        <div className="relative w-full h-[95vh] flex items-center justify-center p-4">
          <Image
            src={downloadSrc}
            alt={alt || "Full resolution gallery image"}
            width={1920}
            height={1080}
            className="max-w-full max-h-full object-contain rounded-sm animate-in zoom-in-95 duration-500"
            unoptimized
          />

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
            <Button
              variant="secondary"
              size="lg"
              onClick={handleDownload}
              className="bg-primary hover:bg-white hover:text-ink text-white border-0 font-semibold gap-3 h-12 px-7 rounded-full shadow-none transition-colors"
            >
              <Download className="h-5 w-5" />
              <span className="text-xs uppercase tracking-[0.15em]">
                Save High Resolution Image
              </span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GalleryImage;
