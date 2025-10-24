import os
import time
import subprocess
from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename

# Import converters
from routers.step_to_obj_converter import convert_step_to_obj
from routers.igs_to_obj_converter import convert_igs_to_obj
from routers.sldprt_to_step_converter import convert_sldprt_to_step
from routers.dxf_to_glb_converter import convert_dxf_to_glb

UPLOAD_FOLDER = 'input'
OUTPUT_FOLDER = 'output'
ALLOWED_EXTENSIONS = {'step', 'stp', 'stl', 'sldprt', 'igs', 'iges', 'dxf'}

app = Flask(__name__)
CORS(app)

# Ensure directories exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def obj_to_glb_fast(obj_path: str, glb_path: str) -> bool:
    """
    Convert OBJ to GLB using obj2gltf (faster than trimesh for large files)
    Falls back to trimesh if obj2gltf is not available
    """
    try:
        # Method 1: Try obj2gltf (fastest)
        print("[Converter] Attempting obj2gltf conversion...")
        result = subprocess.run(
            ['obj2gltf', '-i', obj_path, '-o', glb_path],
            capture_output=True,
            text=True,
            timeout=60
        )

        if result.returncode == 0 and os.path.exists(glb_path):
            print("[Converter] ✓ Converted using obj2gltf")
            return True
        else:
            print(f"[Converter] obj2gltf failed: {result.stderr}")

    except (FileNotFoundError, subprocess.TimeoutExpired) as e:
        print(f"[Converter] obj2gltf not available: {e}")

    try:
        # Method 2: Use trimesh with optimization
        print("[Converter] Converting with trimesh (optimized)...")
        import trimesh

        # Load with minimal processing
        mesh = trimesh.load(obj_path, process=False, maintain_order=True)

        # Export directly without extra processing
        with open(glb_path, 'wb') as f:
            f.write(mesh.export(file_type='glb'))

        if os.path.exists(glb_path):
            print("[Converter] ✓ Converted using trimesh")
            return True

    except Exception as e:
        print(f"[Converter] Trimesh conversion failed: {e}")

    return False


@app.route('/convert', methods=['POST'])
def handle_conversion():
    print("\n" + "=" * 80)
    print("[API] New conversion request received")
    print("=" * 80)

    if 'file' not in request.files:
        print("[API] ERROR: No file in request")
        return jsonify({"error": "No file part"}), 400

    file = request.files['file']
    if file.filename == '':
        print("[API] ERROR: Empty filename")
        return jsonify({"error": "No selected file"}), 400

    if not (file and allowed_file(file.filename)):
        print(f"[API] ERROR: Invalid file type: {file.filename}")
        return jsonify({"error": "File type not allowed"}), 400

    input_path = None
    step_path = None
    obj_path = None
    conversion_start_time = time.time()

    try:
        filename = secure_filename(file.filename)
        timestamp = str(int(time.time() * 1000))
        unique_filename = f"{timestamp}_{filename}"
        input_path = os.path.join(UPLOAD_FOLDER, unique_filename)

        # Save uploaded file
        file.save(input_path)
        file_size = os.path.getsize(input_path)
        print(f"[API] File saved: {input_path}")
        print(f"[API] File size: {file_size} bytes ({file_size / 1024 / 1024:.2f} MB)")

        # Get file extension
        file_ext = filename.rsplit('.', 1)[1].lower()
        print(f"[API] File extension: {file_ext}")

        # Prepare GLB filename
        glb_filename = f"{timestamp}_{os.path.splitext(filename)[0]}.glb"
        glb_path = os.path.join(OUTPUT_FOLDER, glb_filename)

        # DXF → GLB direct conversion
        if file_ext == 'dxf':
            print("[API] Starting DXF → GLB conversion...")
            print("-" * 80)

            # Convert DXF directly to GLB
            glb_result = convert_dxf_to_glb(
                input_path,
                OUTPUT_FOLDER,
                mesh_deviation=0.3,
                extrusion_height=50.0  # 50mm extrusion for 2D drawings
            )

            print("-" * 80)

            if not glb_result or not os.path.exists(glb_result):
                error_msg = "Failed to convert DXF file. The file may be empty, corrupted, or contain unsupported entities."
                print(f"[API] ERROR: {error_msg}")
                return jsonify({
                    "error": "DXF conversion failed",
                    "message": error_msg,
                    "details": "Supported entities: LINE, ARC, CIRCLE, POLYLINE, LWPOLYLINE, SPLINE, ELLIPSE, and INSERT (blocks)"
                }), 400

            # The converter might have generated a different filename
            if glb_result != glb_path:
                import shutil
                print(f"[API] Renaming {glb_result} to {glb_path}")
                shutil.move(glb_result, glb_path)

            result_size = os.path.getsize(glb_path)
            print(f"[API] ✓ GLB created: {glb_path} ({result_size} bytes)")

        # IGES → OBJ → GLB pipeline
        elif file_ext in ['igs', 'iges']:
            print("[API] Starting IGES → OBJ → GLB conversion...")

            # Convert IGES to OBJ with higher deviation for speed
            obj_path = convert_igs_to_obj(input_path, OUTPUT_FOLDER, mesh_deviation=0.3)

            if not obj_path or not os.path.exists(obj_path):
                print("[API] ERROR: IGES to OBJ conversion failed")
                return jsonify({
                    "error": "IGES to OBJ conversion failed",
                    "message": "Failed to convert IGES file. Please ensure the file is valid.",
                }), 400

            print(f"[API] ✓ OBJ created: {obj_path}")

            # Convert OBJ to GLB (fast method)
            if not obj_to_glb_fast(obj_path, glb_path):
                raise Exception("OBJ to GLB conversion failed")

            print(f"[API] ✓ GLB created: {glb_path}")

        # SLDPRT → STEP → OBJ → GLB pipeline
        elif file_ext == 'sldprt':
            print("[API] Starting SLDPRT → STEP → OBJ → GLB conversion...")

            step_filename = f"{timestamp}_{os.path.splitext(filename)[0]}.step"
            step_path = os.path.join(UPLOAD_FOLDER, step_filename)

            step_path = convert_sldprt_to_step(input_path, step_path)

            if not step_path or not os.path.exists(step_path):
                print("[API] ERROR: SLDPRT conversion failed")
                return jsonify({
                    "error": "SLDPRT conversion failed",
                    "message": "SLDPRT is a proprietary SolidWorks format. Please export as STEP format instead.",
                    "recommendation": "In SolidWorks: File → Save As → STEP (*.step, *.stp)"
                }), 400

            print(f"[API] ✓ STEP created: {step_path}")

            obj_path = convert_step_to_obj(step_path, OUTPUT_FOLDER, mesh_deviation=0.3)

            if not obj_path or not os.path.exists(obj_path):
                raise Exception("STEP to OBJ conversion failed")

            print(f"[API] ✓ OBJ created: {obj_path}")

            if not obj_to_glb_fast(obj_path, glb_path):
                raise Exception("OBJ to GLB conversion failed")

            print(f"[API] ✓ GLB created: {glb_path}")

        # STEP/STP/STL → OBJ → GLB pipeline
        else:
            print(f"[API] Starting {file_ext.upper()} → OBJ → GLB conversion...")

            obj_path = convert_step_to_obj(input_path, OUTPUT_FOLDER, mesh_deviation=0.3)

            if not obj_path or not os.path.exists(obj_path):
                raise Exception(f"{file_ext.upper()} to OBJ conversion failed")

            print(f"[API] ✓ OBJ created: {obj_path}")

            if not obj_to_glb_fast(obj_path, glb_path):
                raise Exception("OBJ to GLB conversion failed")

            print(f"[API] ✓ GLB created: {glb_path}")

        # Calculate conversion time
        conversion_time = time.time() - conversion_start_time
        print(f"\n[API] ✓ Total conversion time: {conversion_time:.2f} seconds")
        print("=" * 80 + "\n")

        # Clean up temporary files
        try:
            if input_path and os.path.exists(input_path):
                os.remove(input_path)
            if step_path and os.path.exists(step_path):
                os.remove(step_path)
            if obj_path and os.path.exists(obj_path):
                os.remove(obj_path)
            print("[API] Cleaned up temporary files")
        except Exception as e:
            print(f"[API] Cleanup warning: {e}")

        return jsonify({
            "success": True,
            "message": "Conversion successful",
            "model_id": glb_filename,
            "filename": filename,
            "conversion_time": f"{conversion_time:.2f}s"
        })

    except Exception as e:
        print(f"\n[API] ERROR: {e}")
        print("=" * 80 + "\n")
        import traceback
        traceback.print_exc()

        # Cleanup on error
        for path in [input_path, step_path, obj_path]:
            if path and os.path.exists(path):
                try:
                    os.remove(path)
                except:
                    pass

        return jsonify({
            "error": str(e),
            "message": "Conversion failed. Please check if the file is valid and contains geometry."
        }), 500


@app.route('/view/<model_id>', methods=['GET'])
def view_model(model_id):
    """Serve GLB file for viewing"""
    try:
        glb_path = os.path.join(OUTPUT_FOLDER, model_id)

        if not os.path.exists(glb_path):
            print(f"[API] ERROR: Model not found: {model_id}")
            return jsonify({"error": "Model not found"}), 404

        print(f"[API] Serving model: {model_id}")
        return send_file(
            glb_path,
            mimetype='model/gltf-binary',
            as_attachment=False
        )

    except Exception as e:
        print(f"[API] Error serving model: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/download/<model_id>', methods=['GET'])
def download_model(model_id):
    """Download GLB file"""
    try:
        glb_path = os.path.join(OUTPUT_FOLDER, model_id)

        if not os.path.exists(glb_path):
            return jsonify({"error": "Model not found"}), 404

        # Extract original name from timestamp prefix
        original_name = '_'.join(model_id.split('_')[1:])

        print(f"[API] Downloading model: {model_id} as {original_name}")
        return send_file(
            glb_path,
            mimetype='model/gltf-binary',
            as_attachment=True,
            download_name=original_name
        )

    except Exception as e:
        print(f"[API] Error downloading model: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "ok",
        "message": "CAD to GLB Converter API is running",
        "supported_formats": list(ALLOWED_EXTENSIONS)
    }), 200


if __name__ == '__main__':
    print("\n" + "=" * 80)
    print("CAD to GLB Converter API")
    print("=" * 80)
    print(f"Supported formats: {', '.join(ALLOWED_EXTENSIONS)}")
    print(f"Upload folder: {UPLOAD_FOLDER}")
    print(f"Output folder: {OUTPUT_FOLDER}")
    print("=" * 80 + "\n")

    app.run(host='0.0.0.0', port=5000, debug=True)