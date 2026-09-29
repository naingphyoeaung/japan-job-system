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

function CropModal({
  image,
  onCancel,
  onConfirm,
}) {
  const imgRef = useRef(null);

  const [crop, setCrop] = useState();
  const [aspect, setAspect] = useState(3 / 4);

  // ==========================================
  // RESET CROP WHEN IMAGE CHANGES
  // ==========================================
  useEffect(() => {
    setCrop(undefined);
  }, [image]);

  // ==========================================
  // CREATE CENTER CROP
  // ==========================================
  const centerAspectCrop = (
    mediaWidth,
    mediaHeight,
    aspectRatio
  ) => {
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

  // ==========================================
  // IMAGE LOAD
  // ==========================================
  const handleImageLoad = (e) => {
    const imageElement =
      e.currentTarget;

    imgRef.current = imageElement;

    const {
      width,
      height,
    } = imageElement;

    setCrop(
      centerAspectCrop(
        width,
        height,
        aspect
      )
    );
  };

  // ==========================================
  // CHANGE ASPECT RATIO
  // ==========================================
  const handleAspectChange = (
    value
  ) => {
    setAspect(value);

    if (!imgRef.current) return;

    const {
      width,
      height,
    } = imgRef.current;

    setCrop(
      centerAspectCrop(
        width,
        height,
        value
      )
    );
  };

  // ==========================================
  // CONFIRM CROP
  // ==========================================
  const handleConfirm = () => {
    if (
      !imgRef.current ||
      !crop?.width ||
      !crop?.height
    ) {
      alert(
        "Please select a crop area first."
      );
      return;
    }

    const imageElement =
      imgRef.current;

    try {
      // ========================================
      // GET NATURAL IMAGE SIZE
      // ========================================
      const naturalWidth =
        imageElement.naturalWidth;

      const naturalHeight =
        imageElement.naturalHeight;

      if (
        !naturalWidth ||
        !naturalHeight
      ) {
        alert(
          "Image is not ready yet. Please try again."
        );
        return;
      }

      // ========================================
      // CONVERT % CROP TO NATURAL PIXELS
      // ========================================
      let cropX;
      let cropY;
      let cropWidth;
      let cropHeight;

      if (crop.unit === "%") {
        cropX =
          (crop.x / 100) *
          naturalWidth;

        cropY =
          (crop.y / 100) *
          naturalHeight;

        cropWidth =
          (crop.width / 100) *
          naturalWidth;

        cropHeight =
          (crop.height / 100) *
          naturalHeight;
      } else {
        // Fallback for pixel-based crop
        const renderedWidth =
          imageElement.width;

        const renderedHeight =
          imageElement.height;

        const scaleX =
          naturalWidth /
          renderedWidth;

        const scaleY =
          naturalHeight /
          renderedHeight;

        cropX =
          crop.x * scaleX;

        cropY =
          crop.y * scaleY;

        cropWidth =
          crop.width * scaleX;

        cropHeight =
          crop.height * scaleY;
      }

      // ========================================
      // SAFETY LIMITS
      // ========================================
      cropX = Math.max(
        0,
        Math.min(
          cropX,
          naturalWidth
        )
      );

      cropY = Math.max(
        0,
        Math.min(
          cropY,
          naturalHeight
        )
      );

      cropWidth = Math.min(
        cropWidth,
        naturalWidth - cropX
      );

      cropHeight = Math.min(
        cropHeight,
        naturalHeight - cropY
      );

      if (
        cropWidth <= 0 ||
        cropHeight <= 0
      ) {
        alert(
          "Invalid crop area."
        );
        return;
      }

      // ========================================
      // OUTPUT SIZE
      // ========================================
      const outputWidth = 600;

      const outputHeight =
        Math.round(
          outputWidth / aspect
        );

      const canvas =
        document.createElement(
          "canvas"
        );

      canvas.width =
        outputWidth;

      canvas.height =
        outputHeight;

      const ctx =
        canvas.getContext("2d");

      if (!ctx) {
        alert(
          "Failed to create image canvas."
        );
        return;
      }

      ctx.imageSmoothingEnabled =
        true;

      ctx.imageSmoothingQuality =
        "high";

      // ========================================
      // DRAW CROPPED IMAGE
      // ========================================
      ctx.drawImage(
        imageElement,

        cropX,
        cropY,
        cropWidth,
        cropHeight,

        0,
        0,
        outputWidth,
        outputHeight
      );

      // ========================================
      // CREATE JPEG DATA URL
      // ========================================
      const croppedImage =
        canvas.toDataURL(
          "image/jpeg",
          0.92
        );

      if (
        !croppedImage ||
        croppedImage ===
          "data:,"
      ) {
        alert(
          "Failed to create cropped image."
        );
        return;
      }

      console.log(
        "✅ Crop created successfully."
      );

      onConfirm(croppedImage);
    } catch (error) {
      console.error(
        "❌ Crop failed:",
        error
      );

      if (
        error?.name ===
        "SecurityError"
      ) {
        alert(
          "The image cannot be cropped because the image server does not allow canvas access."
        );
      } else {
        alert(
          `Failed to crop image.\n\n${
            error?.message ||
            "Unknown error"
          }`
        );
      }
    }
  };

  return (
    <div className="crop-modal-overlay">
      <div className="crop-modal">

        {/* HEADER */}

        <div className="crop-modal-header">

          <div>
            <h2>
              Crop Profile Photo
            </h2>

            <p>
              Adjust your photo before uploading
            </p>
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
                onChange={(nextCrop) =>
                  setCrop(nextCrop)
                }
                aspect={aspect}
                keepSelection
                ruleOfThirds
              >
                <img
                  ref={imgRef}
                  src={image}
                  alt="Crop Preview"

                  /*
                   * IMPORTANT:
                   * Existing photos come from
                   * Supabase Storage.
                   *
                   * This allows the image to be
                   * used by canvas when the
                   * storage server permits CORS.
                   */
                  crossOrigin="anonymous"

                  onLoad={
                    handleImageLoad
                  }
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

            {ASPECT_RATIOS.map(
              (item) => (
                <button
                  key={item.label}
                  type="button"
                  className={
                    aspect ===
                    item.value
                      ? "crop-ratio-button active"
                      : "crop-ratio-button"
                  }
                  onClick={() =>
                    handleAspectChange(
                      item.value
                    )
                  }
                >
                  {item.label}
                </button>
              )
            )}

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
