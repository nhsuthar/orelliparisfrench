'use client';

import { usePathname } from 'next/navigation';
import Script from 'next/script';

interface AnalyticsScriptsProps {
  gaMeasurementId?: string;
  gtmContainerId?: string;
  metaPixelId?: string;
}

export default function AnalyticsScripts({
  gaMeasurementId,
  gtmContainerId,
  metaPixelId,
}: AnalyticsScriptsProps) {
  const pathname = usePathname() || '/';

  const gaId = (gaMeasurementId || '').trim().toUpperCase();
  const gtmId = (gtmContainerId || '').trim().toUpperCase();
  const pixelId = (metaPixelId || '').trim();

  const validGa = /^(G|AW|DC|UA)-[A-Z0-9-]+$/.test(gaId) ? gaId : '';
  const validGtm = /^GTM-[A-Z0-9]+$/.test(gtmId) ? gtmId : '';
  const validPixel = /^\d{5,25}$/.test(pixelId) ? pixelId : '';

  if (pathname.startsWith('/admin') || (!validGa && !validGtm && !validPixel)) {
    return null;
  }

  return (
    <>
      {validGa && (
        <>
          <Script
            id="orelli-ga4-loader"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(validGa)}`}
            strategy="afterInteractive"
          />
          <Script id="orelli-ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${validGa}');
            `}
          </Script>
        </>
      )}

      {validGtm && (
        <Script id="orelli-gtm-init" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${validGtm}');
          `}
        </Script>
      )}

      {validPixel && (
        <Script id="orelli-meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${validPixel}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}
    </>
  );
}
