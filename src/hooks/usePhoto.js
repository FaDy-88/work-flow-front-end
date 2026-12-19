import { useEffect, useState } from "react";

const TYPES = ["image/png", "image/jpeg"];

export default function usePhoto({ maxMB = 2 } = {}) {
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState("");
  const url = photo?.url;

  useEffect(() => {
    if (!url) return undefined;
    return () => URL.revokeObjectURL(url);
  }, [url]);

  const select = (file) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) {
      setError("Use a PNG or JPG image.");
      return;
    }
    if (file.size > maxMB * 1024 * 1024) {
      setError(`The image must be smaller than ${maxMB} MB.`);
      return;
    }
    setError("");
    setPhoto({ file, url: URL.createObjectURL(file) });
  };

  const clear = () => {
    setPhoto(null);
    setError("");
  };

  return { photo, error, select, clear };
}
