from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import random
import time
import json
from pathlib import Path

# --- CONFIG ---
USE_TENSORFLOW = True
MODEL_PATH = Path("leaf_model_v2.keras")
LABEL_MAP_PATH = Path("label_map.json")

# Friendly mapping from training class keys -> display names
FRIENDLY_NAME_MAP = {
    "bacterial_blight": "Bacterial Leaf Blight",
    "blast": "Leaf Blast",
    "healthy": "Healthy",
    "tungro_virus": "Tungro Virus",
}

# Default order of classes (used if no label_map.json)
CLASS_KEYS = ["bacterial_blight", "blast", "healthy", "tungro_virus"]

# Friendly names list (will be updated if label_map.json changes CLASS_KEYS)
CLASS_NAMES_FRIENDLY = [FRIENDLY_NAME_MAP[k] for k in CLASS_KEYS]

model = None

# --- TENSORFLOW / KERAS INITIALIZATION ---
if USE_TENSORFLOW:
    try:
        import tensorflow as tf
        import numpy as np
        import keras  # Keras 3
        from PIL import Image
        import io

        # Load label_map.json if available (recommended)
        if LABEL_MAP_PATH.exists():
            with open(LABEL_MAP_PATH, "r") as f:
                label_map = json.load(f)  # { "0": "bacterial_blight", ... } or {0: ...}

            # Normalize keys to int and sort by index
            CLASS_KEYS = [
                label_map[str(i)] if str(i) in label_map else label_map[i]
                for i in sorted(map(int, label_map.keys()))
            ]
            print("✅ Loaded label_map.json:", CLASS_KEYS)
        else:
            # Fallback: use default fixed order
            CLASS_KEYS = ["bacterial_blight", "blast", "healthy", "tungro_virus"]
            print("⚠️ label_map.json not found. Using default CLASS_KEYS:", CLASS_KEYS)

        # Recompute friendly names based on final CLASS_KEYS
        CLASS_NAMES_FRIENDLY = [FRIENDLY_NAME_MAP.get(k, k) for k in CLASS_KEYS]

        # Load the Keras 3 model
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")

        model = keras.models.load_model(MODEL_PATH)
        print(f"✅ Keras model loaded from '{MODEL_PATH}'")

    except Exception as e:
        print(f"⚠️ TensorFlow/Keras initialization failed: {e}")
        print("➡️ Falling back to simulation mode.")
        USE_TENSORFLOW = False
        model = None

app = FastAPI()

# --- CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def preprocess_image(image_bytes):
    """
    Resize to 224x224 and make a float32 batch (1, 224, 224, 3).

    NOTE:
    During training, EfficientNet preprocessing was placed *inside the model*,
    so here we *only* resize & cast. No extra preprocess_input or /255 needed.
    """
    if not USE_TENSORFLOW or model is None:
        return None

    img = Image.open(io.BytesIO(image_bytes))
    img = img.convert("RGB")
    img = img.resize((224, 224))

    import numpy as np

    arr = np.array(img).astype("float32")  # 0–255
    arr = arr[np.newaxis, ...]            # (1, 224, 224, 3)
    return arr


def raw_key_to_friendly(raw_key: str) -> str:
    return FRIENDLY_NAME_MAP.get(raw_key, raw_key)


@app.post("/scans/analyze")
async def analyze_scan(
    file: UploadFile = File(...),
    cropVariety: str = Form(None),
    notes: str = Form(None),
    language: str = Form("en"),
):
    print(f"📸 Received image: {file.filename} (Lang: {language})")

    # --- MODE A: REAL AI ---
    if USE_TENSORFLOW and model is not None:
        try:
            image_bytes = await file.read()
            arr = preprocess_image(image_bytes)
            if arr is None:
                raise RuntimeError("Preprocessing failed")

            import tensorflow as tf
            import numpy as np

            preds = model.predict(arr)   # (1, num_classes)
            logits = preds[0]
            probs = tf.nn.softmax(logits).numpy()

            pred_idx = int(np.argmax(probs))
            conf = float(np.max(probs))

            if 0 <= pred_idx < len(CLASS_KEYS):
                raw_key = CLASS_KEYS[pred_idx]
                predicted_class_name = raw_key_to_friendly(raw_key)
            else:
                predicted_class_name = "Unknown"

            recommendation = get_recommendation(predicted_class_name, language)

            print(
                f"🧠 AI Result: idx={pred_idx}, "
                f"class={predicted_class_name}, conf={conf:.3f}"
            )

            return {
                "diagnosis": predicted_class_name,
                "confidence": conf,
                "recommendation": recommendation,
                "metadata": {"crop": cropVariety, "notes": notes},
            }

        except Exception as e:
            print(f"❌ Prediction Error: {e}")
            # Fall through to simulation

    # --- MODE B: SIMULATION ---
    time.sleep(1.5)  # Simulate processing delay
    predicted_class_name = random.choice(CLASS_NAMES_FRIENDLY)
    confidence = round(random.uniform(0.80, 0.99), 2)
    recommendation = get_recommendation(predicted_class_name, language)

    print(f"🔹 Simulated Result: {predicted_class_name}")

    return {
        "diagnosis": predicted_class_name,
        "confidence": confidence,
        "recommendation": recommendation,
        "metadata": {"crop": cropVariety, "notes": notes},
    }


def get_recommendation(disease_name, lang):
    recs = {
        "Leaf Blast": {
            "en": "Avoid excessive nitrogen fertilizer. Maintain proper water level to suppress the disease.",
            "tl": "Iwasan ang sobrang pataba (Nitrogen). Panatilihin ang tamang lebel ng tubig.",
            "ceb": "Ayaw palabi sa abono (Nitrogen). Bantayi ang saktong tubig sa basakan.",
            "ilo": "Liklikan ti sobra a panag-abono (Nitrogen). Manteneren ti husto a lebel ti danum.",
        },
        "Bacterial Leaf Blight": {
            "en": "Drain the field to reduce humidity. Avoid nitrogen application during peak infection.",
            "tl": "Patuyuin ang bukid para mabawasan ang halumigmig. Huwag maglagay ng nitrogen.",
            "ceb": "Pahubasa ang tubig sa basakan. Ayaw pagbutang og nitrogen.",
            "ilo": "Pababaen ti danum tapno sa unay nabasa. Liklikan ti ag-abono ti nitrogen.",
        },
        "Tungro Virus": {
            "en": "Inspect for Green Leafhoppers. Remove infected plants immediately to stop spread.",
            "tl": "Bantayan ang Green Leafhoppers. Bunutin agad ang mga may sakit na tanim.",
            "ceb": "Bantayi ang Green Leafhoppers. Ibta dayon ang mga naay sakit.",
            "ilo": "Kitaen no adda Green Leafhoppers. Pargaen dagiti addaan sakit a mula.",
        },
        "Healthy": {
            "en": "Crop is healthy! Continue monitoring regular water and nutrient levels.",
            "tl": "Malusog ang palay! Ipagpatuloy ang tamang pag-aalaga.",
            "ceb": "Himsog ang humay! Ipadayon ang saktong pag-atiman.",
            "ilo": "Nasalun-at ti mula! Ituloy ti nasayaat a panangtaripato.",
        },
    }

    if disease_name in recs:
        return recs[disease_name].get(lang, recs[disease_name]["en"])

    return "Consult LGU for professional advice."


if __name__ == "__main__":
    print("🚀 Starting Farmer Aide Backend...")
    if USE_TENSORFLOW and model is not None:
        print("🧠 Mode: REAL AI (Keras .keras model enabled)")
    else:
        print("🧪 Mode: SIMULATION (TensorFlow Disabled)")

    uvicorn.run(app, host="127.0.0.1", port=8000)
