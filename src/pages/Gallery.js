import { useEffect, useState } from "react";
import GallerySec1 from "../components/GallerySections/GallerySec1";
import GallerySec2 from "../components/GallerySections/GallerySec2";
import Footer from "../components/Shared/Footer";
import { supabase } from "../supabaseClient";

/* the pictures come from the Supabase table  gallery_imgs  (add / delete them in the dashboard: Gallery).
   Until they load (or if Supabase can't be reached) the pictures inside src/assets are shown. */
export default function Gallery() {
  const [images, setImages] = useState(undefined);
  useEffect(() => {
    let off = false;
    supabase.from("gallery_imgs").select("id,img").order("id", { ascending: true }).then(({ data, error }) => {
      if (off || error || !data) return;
      const list = data.filter((d) => d.img).map((d) => ({
        src: d.img,
        alt: decodeURIComponent(d.img.split("/").pop().split("?")[0]).replace(/^\d+-/, "").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "),
      }));
      if (list.length) setImages(list);
    });
    return () => { off = true; };
  }, []);
  return (
    <>
      <GallerySec1 />
      {images ? <GallerySec2 images={images} /> : <GallerySec2 />}
      <Footer />
    </>
  );
}
