import os
import time
import torch
from torchvision import transforms
from PIL import Image
from diffusers import UNet2DModel, DDIMScheduler, DPMSolverMultistepScheduler


class LowLightRestorer:
    def __init__(self, ckpt_path="cond_diff_v2_ema_epoch_100.pth", img_size=128):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.img_size = img_size

        # Auto-locate checkpoint in root or checkpoints/ folder
        if not os.path.exists(ckpt_path):
            alt_path = os.path.join("checkpoints", os.path.basename(ckpt_path))
            if os.path.exists(alt_path):
                ckpt_path = alt_path
            else:
                raise FileNotFoundError(
                    f"Checkpoint not found at '{ckpt_path}' or '{alt_path}'."
                )

        self.model = UNet2DModel(
            sample_size=img_size,
            in_channels=6,
            out_channels=3,
            layers_per_block=2,
            block_out_channels=(64, 128, 256, 256),
            down_block_types=("DownBlock2D", "DownBlock2D", "AttnDownBlock2D", "DownBlock2D"),
            up_block_types=("UpBlock2D", "AttnUpBlock2D", "UpBlock2D", "UpBlock2D"),
        ).to(self.device)

        self.model.load_state_dict(torch.load(ckpt_path, map_location=self.device))
        self.model.eval()

        self.preprocess = transforms.Compose([
            transforms.Resize((img_size, img_size)),
            transforms.ToTensor(),
            transforms.Normalize([0.5, 0.5, 0.5], [0.5, 0.5, 0.5]),
        ])

    def _get_scheduler(self, sampler_name):
        # Must match v2 training beta_schedule
        if sampler_name == "DPM-Solver++":
            return DPMSolverMultistepScheduler(
                num_train_timesteps=1000,
                beta_schedule="squaredcos_cap_v2",
            )
        return DDIMScheduler(
            num_train_timesteps=1000,
            beta_schedule="squaredcos_cap_v2",
        )

    def _tensor_to_pil(self, tensor, orig_size):
        img = (tensor.squeeze(0).cpu().clamp(-1, 1) + 1.0) / 2.0
        pil_img = transforms.ToPILImage()(img)
        return pil_img.resize(orig_size, Image.Resampling.BICUBIC)

    @torch.no_grad()
    def restore(self, pil_image, mode="Proposed Adaptive", sampler="DDIM", tau=0.000015, seed=42):
        orig_size = pil_image.size
        low_img = self.preprocess(pil_image.convert("RGB")).unsqueeze(0).to(self.device)
        scheduler = self._get_scheduler(sampler)

        generator = torch.Generator(device=self.device).manual_seed(seed)
        x = torch.randn(low_img.shape, generator=generator, device=self.device)

        if self.device == "cuda":
            torch.cuda.synchronize()
        t0 = time.perf_counter()

        uncertainty = None
        refined = False

        if mode == "Fixed Multi-Step (20)":
            steps = 20
            scheduler.set_timesteps(steps, device=self.device)
            for t in scheduler.timesteps:
                noise_pred = self.model(torch.cat([x, low_img], dim=1), t).sample
                x = scheduler.step(noise_pred, t, x).prev_sample
            out = x.clamp(-1, 1)

        elif mode == "Fixed Few-Step (5)":
            steps = 5
            scheduler.set_timesteps(steps, device=self.device)
            for t in scheduler.timesteps:
                noise_pred = self.model(torch.cat([x, low_img], dim=1), t).sample
                x = scheduler.step(noise_pred, t, x).prev_sample
            out = x.clamp(-1, 1)

        else:  # Proposed Adaptive
            fast_steps = 5
            scheduler.set_timesteps(fast_steps, device=self.device)
            prev_x0 = None
            uncertainty = 0.0

            for i, t in enumerate(scheduler.timesteps):
                noise_pred = self.model(torch.cat([x, low_img], dim=1), t).sample
                step_out = scheduler.step(noise_pred, t, x)
                x = step_out.prev_sample

                if hasattr(step_out, "pred_original_sample") and step_out.pred_original_sample is not None:
                    curr_x0 = step_out.pred_original_sample.clamp(-1, 1)
                else:
                    curr_x0 = x.clamp(-1, 1)

                if i == fast_steps - 1 and prev_x0 is not None:
                    uncertainty = torch.mean((curr_x0 - prev_x0) ** 2).item()
                prev_x0 = curr_x0

            x1 = x.clamp(-1, 1)

            if uncertainty <= tau:
                out = x1
                steps = fast_steps
                refined = False
            else:
                # Matched-grid refinement: last 8 steps of a 20-step schedule
                scheduler = self._get_scheduler(sampler)
                scheduler.set_timesteps(20, device=self.device)
                refine_timesteps = scheduler.timesteps[-8:]
                noise = torch.randn(x1.shape, generator=generator, device=self.device)
                x = scheduler.add_noise(x1, noise, refine_timesteps[0:1])

                for t in refine_timesteps:
                    noise_pred = self.model(torch.cat([x, low_img], dim=1), t).sample
                    x = scheduler.step(noise_pred, t, x).prev_sample

                out = x.clamp(-1, 1)
                steps = fast_steps + len(refine_timesteps)
                refined = True

        if self.device == "cuda":
            torch.cuda.synchronize()
        latency_ms = (time.perf_counter() - t0) * 1000.0

        return {
            "image": self._tensor_to_pil(out, orig_size),
            "steps": steps,
            "latency_ms": latency_ms,
            "uncertainty": uncertainty,
            "refined": refined,
            "device": self.device.upper(),
        }