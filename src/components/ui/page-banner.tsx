import Image from "next/image";

interface PageBannerProps {
  imageUrl: string;
  title: string;
  showTitle?: boolean;
}

export function PageBanner({ imageUrl, title, showTitle = true }: PageBannerProps) {
  if (!showTitle && imageUrl) {
    return (
      <div className="w-full overflow-hidden bg-brand-navy">
        <Image
          src={imageUrl}
          alt={title}
          width={1600}
          height={380}
          unoptimized
          priority
          className="h-auto max-h-[420px] w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="relative h-[200px] w-full overflow-hidden bg-brand-navy sm:h-[260px] md:h-[280px]">
      {imageUrl && (
        <Image
          src={imageUrl}
          alt={title}
          fill
          unoptimized
          priority
          className="object-cover"
        />
      )}
      {showTitle && (
        <div className="absolute inset-0 bg-gradient-to-r from-brand-navy/80 via-brand-navy/40 to-transparent">
          <div className="wrap flex h-full items-end pb-8">
            <h1 className="text-[28px] font-bold text-white sm:text-[38px] md:text-[44px]">
              {title}
            </h1>
          </div>
        </div>
      )}
    </div>
  );
}
