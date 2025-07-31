import { useQuery } from '@tanstack/react-query';

interface HeroVideo {
  id: string;
  videoUrl: string;
  title?: string;
  description?: string;
}

export default function PromoVideo() {
  const { data: heroVideos = [] } = useQuery<HeroVideo[]>({
    queryKey: ["/api/hero-videos"],
  });

  // Use the first hero video if available
  const currentVideo = heroVideos.length > 0 ? heroVideos[0] : null;

  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Text content */}
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold text-white">
              MVM Gayrimenkul
            </h2>
            <h3 className="text-xl md:text-2xl text-mvm-yellow font-semibold">
              {currentVideo?.title || "Konya'da Emlak Sektörünün Öncü Firması"}
            </h3>
            <div className="space-y-4 text-gray-300 text-lg leading-relaxed">
              {currentVideo?.description ? (
                <p>{currentVideo.description}</p>
              ) : (
                <>
                  <p>
                    MVM Gayrimenkul olarak, güvene dayalı konut, arsa, ticari alan hizmetleri 
                    ve yatırım projelerini müşterilerimizle buluşturuyoruz.
                  </p>
                  <p>
                    Deneyimli ekibimiz ve profesyonel yaklaşımımız ile Konya'da emlak 
                    sektörünün güvenilir ismi olma yolunda emin adımlarla ilerliyoruz.
                  </p>
                  <p>
                    Müşteri memnuniyetini ön planda tutarak, sadece mülk değil, aynı zamanda 
                    bir yaşam tarzı ve kazançlı gelecek sunmayı hedefliyoruz.
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Right side - Video */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative w-80 h-96 md:w-96 md:h-[520px] bg-gray-900 rounded-lg overflow-hidden shadow-2xl">
              {currentVideo ? (
                <video 
                  className="w-full h-full object-cover"
                  controls
                  poster="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjUyMCIgdmlld0JveD0iMCAwIDQwMCA1MjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iNTIwIiBmaWxsPSIjMTExMTExIi8+CjxjaXJjbGUgY3g9IjIwMCIgY3k9IjI2MCIgcj0iNDAiIGZpbGw9IiNlYWQ4MjUiLz4KPHN2ZyB4PSIxODAiIHk9IjI0MCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiB2aWV3Qm94PSIwIDAgMjQgMjQiIGZpbGw9Im5vbmUiPgo8cGF0aCBkPSJNOCAxMkwxNiA4VjE2TDggMTJaIiBmaWxsPSIjMDAwIi8+Cjwvc3ZnPgo8dGV4dCB4PSIyMDAiIHk9IjMzMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI2VhZDgyNSIgZm9udC1zaXplPSIxOCIgZm9udC1mYW1pbHk9IkFyaWFsIj5UYW7EsXTEsW0gVmlkZW9zdTwvdGV4dD4KPHR5ZXh0IHg9IjIwMCIgeT0iMzUwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LXNpemU9IjE0IiBmb250LWZhbWlseT0iQXJpYWwiPkRpa2V5IEZvcm1hdDwvdGV4dD4KPC9zdmc+"
                >
                  <source src={currentVideo.videoUrl} type="video/mp4" />
                  Tarayıcınız video öğesini desteklemiyor.
                </video>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-mvm-yellow to-yellow-600 text-black">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-black bg-opacity-20 rounded-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <p className="font-semibold text-lg">Tanıtım Videosu</p>
                    <p className="text-sm opacity-80">Admin panelden video ekleyin</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}