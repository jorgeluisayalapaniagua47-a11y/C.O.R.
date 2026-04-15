import Image from "next/image";

interface GalleryCardProps {
  title: string;
  description: string;
  imageCid: string;
}

export default function GalleryCard({ title, description, imageCid }: GalleryCardProps) {
  // Use gateway.pinata.cloud or provided env var
  const gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_URL || "https://gateway.pinata.cloud/ipfs/";
  const imageUrl = `${gatewayUrl}${imageCid}`;

  return (
    <div className="group overflow-hidden rounded-2xl bg-white shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      <div className="relative h-64 w-full overflow-hidden bg-sky-50">
        <Image
          src={imageUrl}
          alt={title}
          fill
          unoptimized
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-6">
        <h3 className="text-xl font-semibold text-slate-800 mb-2">{title}</h3>
        <p className="text-sm text-slate-500 line-clamp-3 leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}
