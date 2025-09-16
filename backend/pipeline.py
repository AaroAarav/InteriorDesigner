import torch
from PIL import Image
from diffusers import (
    ControlNetModel,
    StableDiffusionControlNetPipeline,
    UniPCMultistepScheduler,
)
from controlnet_aux import MidasDetector, CannyDetector
import os

os.makedirs("outputs", exist_ok=True)

class AIPipelines:
    def __init__(self):
        print("Initializing Stable Diffusion v1.5 Pipelines...")
        
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.torch_dtype = torch.float16 if self.device == "cuda" else torch.float32

        base_model_path = "runwayml/stable-diffusion-v1-5"

        # --- Load Canny ControlNet ---
        try:
            canny_controlnet = ControlNetModel.from_pretrained(
                "lllyasviel/sd-controlnet-canny", torch_dtype=self.torch_dtype
            )
            self.canny_pipe = StableDiffusionControlNetPipeline.from_pretrained(
                base_model_path, controlnet=canny_controlnet, torch_dtype=self.torch_dtype
            )
            self.canny_pipe.scheduler = UniPCMultistepScheduler.from_config(self.canny_pipe.scheduler.config)
            self.canny_pipe.enable_model_cpu_offload() # Efficient memory usage
            self.canny_detector = CannyDetector()
            print("✅ Canny Pipeline ready.")
        except Exception as e:
            print(f"❌ Failed to load Canny pipeline: {e}")
            self.canny_pipe = None

        # --- Load Depth ControlNet ---
        try:
            depth_controlnet = ControlNetModel.from_pretrained(
                "lllyasviel/sd-controlnet-depth", torch_dtype=self.torch_dtype
            )
            self.depth_pipe = StableDiffusionControlNetPipeline.from_pretrained(
                base_model_path, controlnet=depth_controlnet, torch_dtype=self.torch_dtype
            )
            self.depth_pipe.scheduler = UniPCMultistepScheduler.from_config(self.depth_pipe.scheduler.config)
            self.depth_pipe.enable_model_cpu_offload() # Efficient memory usage
            self.midas_detector = MidasDetector.from_pretrained("lllyasviel/Annotators").to(self.device)
            print("✅ Depth Pipeline ready.")
        except Exception as e:
            print(f"❌ Failed to load Depth pipeline: {e}")
            self.depth_pipe = None
        
        print("🚀 AI components initialized.")

    def generate_redesign(self, image: Image.Image, prompt: str, negative_prompt: str, control_type: str, control_strength: float) -> Image.Image:
        
        if control_type == "canny" and self.canny_pipe:
            print("Running with Canny (Edge Detection)...")
            processed_image = self.canny_detector(image, low_threshold=100, high_threshold=200)
            pipeline = self.canny_pipe
        elif control_type == "depth" and self.depth_pipe:
            print("Running with Depth (Structural Preservation)...")
            processed_image = self.midas_detector(image)
            pipeline = self.depth_pipe
        else:
            raise RuntimeError(f"The requested pipeline '{control_type}' is not available.")
        
        # Ensure pipeline is on the correct device for inference
        pipeline.to(self.device)

        return pipeline(
            prompt=prompt,
            negative_prompt=negative_prompt,
            image=processed_image,
            num_inference_steps=25,
            guidance_scale=9.0,
            controlnet_conditioning_scale=control_strength,
        ).images[0]