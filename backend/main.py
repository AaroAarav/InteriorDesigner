
import uvicorn
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from typing import Annotated
from PIL import Image
import io
import os
from datetime import datetime

from pipeline import AIPipelines

app = FastAPI()
origins = ["http://localhost:5173"]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

pipelines = AIPipelines()

STYLE_KEYWORDS = {
    "Modern": "featuring clean lines, minimalist furniture with metal and glass accents, a neutral color palette...",
    "Scandinavian": "characterized by light-colored wood floors, cozy textiles like wool and linen...",
    "Industrial": "with exposed brick walls, visible pipes and ductwork, high ceilings, large metal-framed windows...",
    "Bohemian": "filled with a rich tapestry of colors, textures, and patterns. Features layered rugs, eclectic furniture...",
    "Minimalist": "defined by extreme simplicity, a monochromatic color scheme (often white or grey), uncluttered spaces...",
    "Coastal": "inspired by the beach, with a light and airy color palette of whites, blues, and sandy neutrals..."
}

LIGHTING_PROMPTS = {
    "Natural Light": "The room is well-lit by soft, diffused natural light from large windows, creating a bright and airy feel.",
    "Studio Lighting": "The space features a sophisticated and professional lighting design with bright, even, gallery-style track lighting, creating a clean and modern atmosphere.",
    "Warm & Cozy": "The atmosphere is warm and inviting, with ambient light from stylish floor lamps, recessed ceiling lights, and accent lighting highlighting key features.",
    "No Windows": "The room is expertly lit with high-end artificial lighting, using a combination of layered ambient, task, and accent lights to create a spacious and luxurious feel despite the absence of windows."
}

def save_image(img: Image.Image) -> str:
    os.makedirs("outputs", exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filepath = os.path.join("outputs", f"redesign_{timestamp}.png")
    img.save(filepath)
    print(f"Image saved to {filepath}")
    return filepath

@app.get("/")
def read_root(): return {"message": "AI Interior Designer Backend is running."}

@app.post("/api/redesign")
async def handle_redesign(
    file: Annotated[UploadFile, File()],
    style: Annotated[str, Form()],
    lighting: Annotated[str, Form()],
    control_type: Annotated[str, Form()], # "canny" or "depth"
    redesign_mode: Annotated[str, Form()], # "creative" or "structural"
    custom_prompt: Annotated[str, Form()] = ""
):
    try:
        contents = await file.read()
        input_image = Image.open(io.BytesIO(contents)).convert("RGB")

        style_description = STYLE_KEYWORDS.get(style, f"in a {style} style")
        lighting_description = LIGHTING_PROMPTS.get(lighting, LIGHTING_PROMPTS["Studio Lighting"])
        
        prompt = (f"masterpiece, best quality, ultra-detailed, photorealistic interior photograph of a beautiful {style} living room. "
                  f"The design is {style_description} {lighting_description}")
        if custom_prompt: prompt += f", {custom_prompt.strip()}"
        
        negative_prompt = "blurry, grainy, low-resolution, distorted, deformed, disfigured, ugly, watermark, text, signature, amateur, poorly lit"
        
        # Translate the frontend mode into a numerical strength for ControlNet
        control_strength = 0.5 if redesign_mode == "creative" else 1.0

        generated_image = pipelines.generate_redesign(
            image=input_image,
            prompt=prompt,
            negative_prompt=negative_prompt,
            control_type=control_type,
            control_strength=control_strength
        )
        
        output_path = save_image(generated_image)
        return FileResponse(output_path, media_type="image/png")

    except Exception as e:
        print(f"Error in /api/redesign: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)