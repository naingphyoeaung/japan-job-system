import { useEffect, useRef, useState } from "react";
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import "./CropModal.css";

const ASPECT_RATIOS = [
  { label: "1:1", value: 1 },
  { label: "4:5", value: 4 / 5 },
  { label: "3:4", value: 3 / 4 },
  { label: "16:9", value: 16 / 9 },
];

function CropModal({ image, onCancel, onConfirm }) {
  const imgRef = useRef(null);

  const [crop, setCrop] = useState();
  const [aspect, setAspect] = useState(3 / 4);

  useEffect(() => {
    setCrop(undefined);
  }, [image]);

  const centerAspectCrop = (mediaWidth, mediaHeight, aspectRatio) => {
    return centerCrop(
      makeAspectCrop(
        {
          unit: "%",
          width: 80,
        },
        aspectRatio,
        mediaWidth,
        mediaHeight
      ),
      mediaWidth,
      mediaHeight
    );
  };

  const handleImageLoad = (e) => {
    const { width, height } = e.currentTarget;

    imgRef.current = e.currentTarget;

    setCrop(centerAspectCrop(width, height, aspect));
  };

  const handleAspectChange = (value) => {
    setAspect(value);

    if (!imgRef.current) return;

    const { width, height } = imgRef.current;

    setCrop(centerAspectCrop(width, height, value));
  };

  const handleConfirm = () => {
    if (!imgRef.current || !crop?.width || !crop?.height) return;

    const imageElement = imgRef.current;

    const scaleX = imageElement.naturalWidth / imageElement.width;
    const scaleY = imageElement.naturalHeight / imageElement.height;

    const canvas = document.createElement("canvas");

    const outputWidth = 600;
    const outputHeight = Math.round(outputWidth / aspect);

    canvas.width = outputWidth;
    canvas.height = outputHeight;

    const ctx = canvas.getContext("2d");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(
      imageElement,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      outputWidth,
      outputHeight
    );

    const croppedImage = canvas.toDataURL("image/jpeg", 0.92);

    onConfirm(croppedImage);
  };

  return (
    <div className="crop-modal-overlay">
      <div className="crop-modal">

        {/* HEADER */}
        <div className="crop-modal-header">
          <div>
            <h2>Crop Profile Photo</h2>
            <p>Adjust your photo before uploading</p>
          </div>

          <button
            type="button"
            className="crop-modal-close"
            onClick={onCancel}
          >
            ×
          </button>
        </div>

        {/* CANVAS / PREVIEW */}
        <div className="crop-preview-wrapper">
          <div className="crop-preview-box">
            {image && (
              <ReactCrop
                crop={crop}
                onChange={(nextCrop) => setCrop(nextCrop)}
                aspect={aspect}
                keepSelection
                ruleOfThirds
              >
                <img
                  src={image}
                  alt="Crop Preview"
                  onLoad={handleImageLoad}
                />
              </ReactCrop>
            )}
          </div>
        </div>

        {/* RATIO */}
        <div className="crop-ratio-section">
          <div className="crop-ratio-title">
            Aspect Ratio
          </div>

          <div className="crop-ratio-buttons">
            {ASPECT_RATIOS.map((item) => (
              <button
                key={item.label}
                type="button"
                className={
                  aspect === item.value
                    ? "crop-ratio-button active"
                    : "crop-ratio-button"
                }
                onClick={() =>
                  handleAspectChange(item.value)
                }
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* FOOTER */}
        <div className="crop-modal-footer">
          <button
            type="button"
            className="crop-cancel-button"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            type="button"
            className="crop-confirm-button"
            onClick={handleConfirm}
          >
            Crop Photo
          </button>
        </div>

      </div>
    </div>
  );
}

export default CropModal;