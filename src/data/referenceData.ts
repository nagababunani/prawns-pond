export interface SampleImage {
  id: string;
  label: string;
  subtitle: string;
  url: string;
  category: "water" | "prawn";
}

export const WATER_SAMPLES: SampleImage[] = [
  {
    id: "water-good",
    label: "Balanced Jade-Green Pond",
    subtitle: "Expected: Good · Healthy phytoplankton",
    url: "/src/assets/images/water_healthy_pond_1798530395513.jpg",
    category: "water",
  },
  {
    id: "water-poor",
    label: "Brown Algae & Foam Scum",
    subtitle: "Expected: Poor · High organic load",
    url: "/src/assets/images/water_poor_algae_1798530396356.jpg",
    category: "water",
  },
];

export const PRAWN_SAMPLES: SampleImage[] = [
  {
    id: "prawn-healthy",
    label: "Healthy Whiteleg Prawn",
    subtitle: "Clean carapace & translucent gills",
    url: "/src/assets/images/prawn_healthy_1798530395831.jpg",
    category: "prawn",
  },
  {
    id: "prawn-wssv",
    label: "White Spot Syndrome (WSSV)",
    subtitle: "Circular white spots on shell",
    url: "/src/assets/images/prawn_wssv_1798530395842.jpg",
    category: "prawn",
  },
  {
    id: "prawn-bgd",
    label: "Black Gill Disease (BGD)",
    subtitle: "Darkened gill melanization",
    url: "/src/assets/images/prawn_black_gill_1798530396583.jpg",
    category: "prawn",
  },
];

export interface ModelBenchmarkRow {
  model: string;
  params: string;
  inferenceMs: string;
  mobileReady: string;
  bestFor: string;
}

export const MODEL_COMPARISON: ModelBenchmarkRow[] = [
  {
    model: "MobileNetV2",
    params: "3.4M",
    inferenceMs: "~18 ms",
    mobileReady: "Yes (TFLite)",
    bestFor: "Best primary choice for student projects & farmer phones",
  },
  {
    model: "EfficientNetB0",
    params: "5.3M",
    inferenceMs: "~29 ms",
    mobileReady: "Yes (TFLite)",
    bestFor: "Highest accuracy-per-parameter for fine WSSV white spots",
  },
  {
    model: "ResNet50",
    params: "25.6M",
    inferenceMs: "~68 ms",
    mobileReady: "Heavy",
    bestFor: "Baseline comparison table in your major project paper",
  },
  {
    model: "Custom 4-Layer CNN",
    params: "1.2M",
    inferenceMs: "~11 ms",
    mobileReady: "Yes",
    bestFor: "Good baseline for water color classification (3–4 classes)",
  },
];

export interface VivaQuestion {
  q: string;
  a: string;
}

export const VIVA_QUESTIONS: VivaQuestion[] = [
  {
    q: "Why use two separate CNN models instead of one single model?",
    a: "Water surface images have macro color/texture patterns (phytoplankton tint, foam, turbidity), while prawn disease images require fine-grained local pathology cues (tiny circular white spots or gill darkening). Separate specialized models prevent label confusion, simplify debugging, and let each branch use its own augmentation pipeline.",
  },
  {
    q: "Why not just read RGB values for water color? Why Deep Learning?",
    a: "Sunlight glare, sky reflections, clouds, and camera white-balance shifts break simple RGB thresholds. A CNN trained with HSV/color jitter augmentation learns spatial texture patterns—like scum patches, aerator foam vs algae mats, and depth turbidity—in addition to color distribution.",
  },
  {
    q: "How do you prevent overfitting if your prawn disease dataset is small?",
    a: "Use Transfer Learning (frozen MobileNetV2 / EfficientNetB0 ImageNet backbone + custom dense head), strong data augmentation (random horizontal flips, slight rotation, brightness/contrast jitter), dropout (0.3–0.4), early stopping, and stratified 5-fold cross-validation instead of training from scratch.",
  },
  {
    q: "Why is Accuracy alone dangerous for WSSV detection?",
    a: "If 80% of images are Healthy and 20% are WSSV, a dumb model predicting 'Healthy' gets 80% accuracy while missing every deadly outbreak! Report Recall (Sensitivity), Precision, F1-Score, and the Confusion Matrix specifically for the WSSV class.",
  },
  {
    q: "Can a photo alone replace a laboratory PCR test?",
    a: "No. Present this honestly as a rapid early-warning farm screening tool that cuts response time and helps farmers isolate suspect ponds faster. Confirmed viral diagnoses (especially early WSSV before spots appear) still require RT-PCR testing.",
  },
];

export const COLAB_STARTER_CODE = `import tensorflow as tf
from tensorflow.keras import layers, models

# Module 2: Transfer Learning with MobileNetV2 (Prawn Disease Detection)
IMG_SIZE = (224, 224)
NUM_CLASSES = 3  # Healthy, WSSV, Black Gill

base_model = tf.keras.applications.MobileNetV2(
    input_shape=(*IMG_SIZE, 3),
    include_top=False,
    weights="imagenet"
)
base_model.trainable = False  # Phase 1: train classifier head

inputs = layers.Input(shape=(*IMG_SIZE, 3))
x = layers.RandomFlip("horizontal")(inputs)
x = layers.RandomRotation(0.1)(x)
x = layers.RandomContrast(0.15)(x)
x = tf.keras.applications.mobilenet_v2.preprocess_input(x)
x = base_model(x, training=False)
x = layers.GlobalAveragePooling2D()(x)
x = layers.Dropout(0.35)(x)
outputs = layers.Dense(NUM_CLASSES, activation="softmax")(x)

model = models.Model(inputs, outputs)
model.compile(
    optimizer=tf.keras.optimizers.Adam(1e-3),
    loss="categorical_crossentropy",
    metrics=["accuracy", tf.keras.metrics.Precision(), tf.keras.metrics.Recall()]
)

# Phase 2: Fine-tune top 30 layers at lower LR (1e-5) for white spots & gill texture
`;
