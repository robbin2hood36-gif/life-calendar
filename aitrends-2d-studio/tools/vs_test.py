import sys, time, torch, os
sys.path.insert(0, "/home/user/debpalash/voicestudio")
from omnivoice.models.omnivoice import OmniVoice
from omnivoice.utils.audio import save_audio  # noqa
torch.set_num_threads(4)
t0 = time.time()
m = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32, allow_tokenizer_fallback=True)
print("load", round(time.time() - t0, 1), flush=True)
text = "हर दिन जब तुम नहीं गए, वो थोड़ा और बड़ा हो गया।"
ref_text = "हर दिन जब तुम नहीं गए, वो थोड़ा और बड़ा हो गया।"
jobs = [("design_mid_low", dict(instruct="male, middle-aged, low pitch")),
        ("design_young", dict(instruct="male, young adult, moderate pitch")),
        ("clone_madhur", dict(ref_audio="ref_madhur.wav", ref_text=ref_text))]
for name, kw in jobs:
    t0 = time.time()
    a = m.generate(text="सुबह के पाँच बजे। अलार्म बजा। और आज... तुमने ठान लिया है।", language="hi", num_step=24, **kw)
    save_audio(name + ".wav", a[0], m.sampling_rate)
    print(name, round(time.time() - t0, 1), "s", flush=True)
