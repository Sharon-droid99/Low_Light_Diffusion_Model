import base64
import io
from typing import Optional
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from inference import LowLightRestorer

app = FastAPI(
    title="LuxAdapt Studio API",
    description="Backend API for Uncertainty-Guided Adaptive Diffusion Low-Light Restoration",
    version="1.0.0",
)

# Enable CORS for local Vite dev server and external clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize model singleton on startup
restorer: Optional[LowLightRestorer] = None


@app.on_event("startup")
def startup_event():
    global restorer
    try:
        restorer = LowLightRestorer(ckpt_path="cond_diff_v2_ema_epoch_100.pth", img_size=128)
        print(f"LuxAdapt Studio model loaded successfully on {restorer.device.upper()}.")
    except Exception as e:
        print(f"Warning: Model deferred or failed initialization: {e}")


def pil_to_base64_png(img: Image.Image) -> str:
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    b64_str = base64.b64encode(buf.getvalue()).decode("utf-8")
    return f"data:image/png;base64,{b64_str}"


@app.get("/health")
def health():
    global restorer
    if restorer is None:
        try:
            restorer = LowLightRestorer(ckpt_path="cond_diff_v2_ema_epoch_100.pth", img_size=128)
        except Exception as e:
            return {
                "status": "error",
                "message": f"Model failed to load: {str(e)}",
                "ready": False,
            }

    return {
        "status": "ready",
        "ready": True,
        "device": restorer.device.upper(),
        "model": "UNet2D v2 EMA (100 Epochs)",
        "dataset": "LOL-v2 Real",
    }


@app.post("/restore")
async def restore_image(
    file: UploadFile = File(...),
    mode: str = Form("Proposed Adaptive"),
    sampler: str = Form("DDIM"),
    tau: float = Form(0.000015),
    seed: int = Form(42),
):
    global restorer
    if restorer is None:
        restorer = LowLightRestorer(ckpt_path="cond_diff_v2_ema_epoch_100.pth", img_size=128)

    # Validate image format
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image.")

    try:
        contents = await file.read()
        pil_img = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to decode image: {str(e)}")

    orig_width, orig_height = pil_img.size

    # Validate mode
    valid_modes = ["Proposed Adaptive", "Fixed Few-Step (5)", "Fixed Multi-Step (20)"]
    if mode not in valid_modes:
        mode = "Proposed Adaptive"

    # Validate sampler
    valid_samplers = ["DDIM", "DPM-Solver++"]
    if sampler not in valid_samplers:
        sampler = "DDIM"

    try:
        result = restorer.restore(
            pil_img,
            mode=mode,
            sampler=sampler,
            tau=tau,
            seed=seed,
        )

        b64_output = pil_to_base64_png(result["image"])
        b64_input = pil_to_base64_png(pil_img)

        return {
            "success": True,
            "image": b64_output,
            "original_image": b64_input,
            "orig_width": orig_width,
            "orig_height": orig_height,
            "steps": result["steps"],
            "latency_ms": round(result["latency_ms"], 2),
            "uncertainty": result["uncertainty"],
            "refined": result["refined"],
            "device": result["device"],
            "mode": mode,
            "sampler": sampler,
            "tau": tau,
            "seed": seed,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")


@app.post("/compare")
async def compare_all_modes(
    file: UploadFile = File(...),
    sampler: str = Form("DDIM"),
    tau: float = Form(0.000015),
    seed: int = Form(42),
):
    global restorer
    if restorer is None:
        restorer = LowLightRestorer(ckpt_path="cond_diff_v2_ema_epoch_100.pth", img_size=128)

    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image.")

    try:
        contents = await file.read()
        pil_img = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to decode image: {str(e)}")

    valid_samplers = ["DDIM", "DPM-Solver++"]
    if sampler not in valid_samplers:
        sampler = "DDIM"

    modes = [
        "Fixed Few-Step (5)",
        "Proposed Adaptive",
        "Fixed Multi-Step (20)",
    ]

    try:
        results = {}
        for m in modes:
            r = restorer.restore(pil_img, mode=m, sampler=sampler, tau=tau, seed=seed)
            results[m] = {
                "image": pil_to_base64_png(r["image"]),
                "steps": r["steps"],
                "latency_ms": round(r["latency_ms"], 1),
                "uncertainty": r["uncertainty"],
                "refined": r["refined"],
                "device": r["device"],
            }

        lat_20 = results["Fixed Multi-Step (20)"]["latency_ms"]
        rows = []
        for m in modes:
            r = results[m]
            speedup = ((lat_20 - r["latency_ms"]) / lat_20) * 100.0 if lat_20 > 0 else 0.0
            rows.append({
                "mode": m,
                "steps": r["steps"],
                "latency_ms": r["latency_ms"],
                "speedup_pct": round(speedup, 1),
                "speedup_str": f"{speedup:.1f}%",
            })

        return {
            "success": True,
            "original_image": pil_to_base64_png(pil_img),
            "results": results,
            "comparison_table": rows,
            "lat_20": lat_20,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Comparison error: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("api:app", host="127.0.0.1", port=8000, reload=True)
