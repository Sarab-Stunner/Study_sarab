from flask import Flask, Response, render_template, jsonify
from flask_cors import CORS
import cv2
import time
from ultralytics import YOLO
import threading

app = Flask(__name__)
CORS(app)

# ================= CONFIG =================
MODEL_PATH = "yolo11s.pt"
TARGET_CLASSES = {"cell phone", "remote"}
CONF_THRESHOLD = 0.4
STREAK_REQUIRED = 12
COOLDOWN_SEC = 4.0
MIN_BOX_AREA_RATIO = 0.01

# ================= LOAD MODEL =================
print("[INFO] Loading YOLO model...")
model = YOLO(MODEL_PATH)
id2name = model.names
wanted_ids = {i for i, name in id2name.items() if name in TARGET_CLASSES}
print("[INFO] Model loaded.")

# ================= GLOBAL STATE =================
phone_detected_flag = False
last_trigger = 0
streak_hits = 0
cap = None

def generate_frames():
    global phone_detected_flag, last_trigger, streak_hits, cap

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("[ERROR] Cannot open webcam")
        return

    while True:
        success, frame = cap.read()
        if not success:
            break

        frame_height, frame_width = frame.shape[:2]
        frame_area = float(frame_height * frame_width)

        results = model(frame, verbose=False)[0]
        annotated = results.plot()

        hit = False

        if results.boxes is not None and len(results.boxes) > 0:
            for class_id, conf, xyxy in zip(
                results.boxes.cls.tolist(),
                results.boxes.conf.tolist(),
                results.boxes.xyxy.tolist()
            ):
                class_id = int(class_id)
                if class_id not in wanted_ids:
                    continue
                if conf < CONF_THRESHOLD:
                    continue

                x1, y1, x2, y2 = xyxy
                box_area = max(0, x2 - x1) * max(0, y2 - y1)
                if (box_area / frame_area) >= MIN_BOX_AREA_RATIO:
                    hit = True
                    break

        if hit:
            streak_hits += 1
        else:
            streak_hits = 0

        current_time = time.time()
        if streak_hits >= STREAK_REQUIRED and (current_time - last_trigger) > COOLDOWN_SEC:
            last_trigger = current_time
            streak_hits = 0
            phone_detected_flag = True
            print("[EVENT] PHONE DETECTED!")

        # Encode frame
        ret, buffer = cv2.imencode('.jpg', annotated)
        frame = buffer.tobytes()

        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')

@app.route('/video_feed')
def video_feed():
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/check_phone')
def check_phone():
    global phone_detected_flag
    if phone_detected_flag:
        phone_detected_flag = False
        return jsonify({"detected": True})
    return jsonify({"detected": False})

@app.route('/')
def index():
    return "Phone Detector Backend is running. Go to your Study Mode page."

if __name__ == '__main__':
    print("[INFO] Starting backend on http://127.0.0.1:5050")
    app.run(host='0.0.0.0', port=5050, debug=False, threaded=True)